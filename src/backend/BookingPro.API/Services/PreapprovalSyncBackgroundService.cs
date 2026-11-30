using BookingPro.API.Data;
using Microsoft.EntityFrameworkCore;

namespace BookingPro.API.Services
{
    /// <summary>
    /// Red de seguridad del webhook de preapprovals: cada 15 minutos consulta a MP todas las
    /// preapprovals pending (las más nuevas primero, de a una con 500 ms de hueco) y aplica su estado
    /// real con ProcessPreapprovalWebhookAsync. Si el webhook no llegó o falló, el negocio que autorizó
    /// la tarjeta igual queda activo.
    ///
    /// Checkout abandonado: si después de consultar MP sigue pending a las 48 h, pasa a "expired" solo
    /// en la base (no se cancela en MP ni se toca el tenant) para no revisarla para siempre. Si igual se
    /// autoriza después, el webhook la encuentra por MercadoPagoPreapprovalId y la activa.
    ///
    /// Duplicadas: en el mismo tick, los negocios con más de una preapproval authorized (MP debita todas)
    /// se quedan con la más nueva y las demás se cancelan en MP
    /// (IPreapprovalService.ResolveDuplicateAuthorizedPreapprovalsAsync, lo mismo que hace el webhook).
    ///
    /// Cupones de promo: al final de cada tick corre PromoCouponService (aplica el descuento del cupón de
    /// /promo a la preapproval y lo saca cuando se cumplen los meses).
    /// </summary>
    public class PreapprovalSyncBackgroundService : BackgroundService
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly ILogger<PreapprovalSyncBackgroundService> _logger;
        private static readonly TimeSpan TickInterval = TimeSpan.FromMinutes(15);
        private static readonly TimeSpan DelayBetweenCalls = TimeSpan.FromMilliseconds(500);
        private static readonly TimeSpan AbandonedAfter = TimeSpan.FromHours(48);
        private static readonly TimeSpan UnreachableAfter = TimeSpan.FromDays(7);
        private static readonly TimeSpan DueLookback = TimeSpan.FromDays(15);

        public PreapprovalSyncBackgroundService(
            IServiceProvider serviceProvider,
            ILogger<PreapprovalSyncBackgroundService> logger)
        {
            _serviceProvider = serviceProvider;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("PreapprovalSyncBackgroundService started (interval={Minutes}m)", TickInterval.TotalMinutes);

            // Arranque diferido como los otros hosted services: no pegarle a la base durante las migraciones.
            try { await Task.Delay(TimeSpan.FromMinutes(1), stoppingToken); }
            catch (TaskCanceledException) { return; }

            while (!stoppingToken.IsCancellationRequested)
            {
                try { await RunTickAsync(stoppingToken); }
                catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { break; }
                catch (Exception ex) { _logger.LogError(ex, "PreapprovalSync tick failed"); }

                try { await Task.Delay(TickInterval, stoppingToken); }
                catch (TaskCanceledException) { break; }
            }
        }

        private async Task RunTickAsync(CancellationToken ct)
        {
            // Primero las pending (autorizar una ya resuelve sus duplicadas); si esa fase falla, igual se
            // buscan duplicadas: son las que cobran de más.
            try { await SyncPendingAsync(ct); }
            catch (Exception ex) when (!ct.IsCancellationRequested)
            {
                _logger.LogError(ex, "PreapprovalSync pending phase failed");
            }

            await ResolveDuplicateAuthorizedAsync(ct);

            // Cobros recurrentes: el aviso de MP del cobro mensual no llega (preapproval_payments estaba vacía
            // en prod y el único negocio con débito cayó a Gratuito el día del cobro, con el pago hecho).
            try { await SyncDueAuthorizedAsync(ct); }
            catch (Exception ex) when (!ct.IsCancellationRequested)
            {
                _logger.LogError(ex, "PreapprovalSync due authorized phase failed");
            }

            // Cupones de /promo: bajar el monto de la preapproval del que se suscribe con cupón y volverlo al
            // precio normal cuando se cumplen los meses de descuento (PromoCouponService).
            try
            {
                using var scope = _serviceProvider.CreateScope();
                var promoCoupons = ActivatorUtilities.CreateInstance<PromoCouponService>(scope.ServiceProvider);
                await promoCoupons.RunAsync(ct);
            }
            catch (Exception ex) when (!ct.IsCancellationRequested)
            {
                _logger.LogError(ex, "PreapprovalSync promo coupons phase failed");
            }
        }

        /// <summary>
        /// Negocios con más de una preapproval authorized: se queda la más nueva que MP confirma y las demás se
        /// cancelan en MP. Un scope por negocio, igual que las pending.
        /// </summary>
        private async Task ResolveDuplicateAuthorizedAsync(CancellationToken ct)
        {
            List<Guid> tenantIds;
            using (var scope = _serviceProvider.CreateScope())
            {
                var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                tenantIds = await db.TenantPreapprovals
                    .AsNoTracking()
                    .Where(p => p.Status == "authorized")
                    .GroupBy(p => p.TenantId)
                    .Where(g => g.Count() > 1)
                    .Select(g => g.Key)
                    .ToListAsync(ct);
            }

            if (tenantIds.Count == 0) return;

            var cancelled = 0;
            foreach (var tenantId in tenantIds)
            {
                ct.ThrowIfCancellationRequested();

                using (var itemScope = _serviceProvider.CreateScope())
                {
                    var preapprovals = itemScope.ServiceProvider.GetRequiredService<IPreapprovalService>();
                    cancelled += await preapprovals.ResolveDuplicateAuthorizedPreapprovalsAsync(tenantId);
                }

                await Task.Delay(DelayBetweenCalls, ct);
            }

            _logger.LogWarning(
                "PreapprovalSync tick: {Tenants} tenants with duplicate authorized preapprovals, {Cancelled} duplicates cancelled in MercadoPago",
                tenantIds.Count, cancelled);
        }

        /// <summary>
        /// Preapprovals authorized cuyo período pagado ya venció (o vence en la próxima hora): se consulta a MP
        /// el cobro del mes y, si está aprobado, se extiende el período (IPreapprovalService.SyncAuthorizedPreapprovalAsync).
        /// Solo las vencidas hace menos de <see cref="DueLookback"/>: más atrás MP ya reintentó y la canceló, o el
        /// negocio quedó en Gratuito y no tiene sentido consultarla cada 15 minutos para siempre.
        /// </summary>
        private async Task SyncDueAuthorizedAsync(CancellationToken ct)
        {
            var now = DateTime.UtcNow;
            var dueBefore = now.AddHours(1);
            var lookback = now - DueLookback;

            List<string> due;
            using (var scope = _serviceProvider.CreateScope())
            {
                var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                due = await db.TenantPreapprovals
                    .IgnoreQueryFilters()
                    .AsNoTracking()
                    .Where(p => p.Status == "authorized"
                        && (p.NextPaymentDate == null || (p.NextPaymentDate <= dueBefore && p.NextPaymentDate >= lookback)))
                    .OrderBy(p => p.NextPaymentDate)
                    .Select(p => p.MercadoPagoPreapprovalId)
                    .ToListAsync(ct);
            }

            if (due.Count == 0) return;

            var applied = 0;
            var failed = 0;
            foreach (var preapprovalId in due)
            {
                ct.ThrowIfCancellationRequested();
                using (var itemScope = _serviceProvider.CreateScope())
                {
                    var preapprovals = itemScope.ServiceProvider.GetRequiredService<IPreapprovalService>();
                    var result = await preapprovals.SyncAuthorizedPreapprovalAsync(preapprovalId);
                    if (result.Success) applied += result.Data; else failed++;
                }
                await Task.Delay(DelayBetweenCalls, ct);
            }

            _logger.LogInformation(
                "PreapprovalSync tick: {Due} authorized preapprovals due, {Applied} charges applied, {Failed} failed",
                due.Count, applied, failed);
        }

        private async Task SyncPendingAsync(CancellationToken ct)
        {
            using var scope = _serviceProvider.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

            // Todas las pending, las más nuevas primero: son las que tienen un negocio esperando del
            // otro lado del checkout. Las viejas se consultan igual y al final del tick se expiran.
            var pending = await db.TenantPreapprovals
                .AsNoTracking()
                .Where(p => p.Status == "pending")
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new { p.Id, p.MercadoPagoPreapprovalId, p.CreatedAt })
                .ToListAsync(ct);

            if (pending.Count == 0) return;

            var synced = 0;
            var failed = 0;
            var answeredIds = new HashSet<Guid>();
            foreach (var item in pending)
            {
                ct.ThrowIfCancellationRequested();

                // Un scope por preapproval: si un SaveChanges falla, la entidad no queda en el change
                // tracker arrastrando el error a todas las que siguen.
                using (var itemScope = _serviceProvider.CreateScope())
                {
                    var preapprovals = itemScope.ServiceProvider.GetRequiredService<IPreapprovalService>();
                    var result = await preapprovals.ProcessPreapprovalWebhookAsync(item.MercadoPagoPreapprovalId, "sync");
                    if (result.Success) { synced++; answeredIds.Add(item.Id); } else failed++;
                }

                await Task.Delay(DelayBetweenCalls, ct);
            }

            // Checkout abandonado: si MP contestó que sigue pending y tiene más de 48 h, pasa a expired. Si
            // la consulta a MP falló no se da por abandonada (podría estar autorizada), salvo que ya tenga
            // más de 7 días: una preapproval que MP no conoce no se consulta para siempre.
            var abandonedBefore = DateTime.UtcNow - AbandonedAfter;
            var unreachableBefore = DateTime.UtcNow - UnreachableAfter;
            var oldIds = pending
                .Where(p => p.CreatedAt < abandonedBefore && (answeredIds.Contains(p.Id) || p.CreatedAt < unreachableBefore))
                .Select(p => p.Id).ToList();
            var expired = 0;
            if (oldIds.Count > 0)
            {
                var stillPending = await db.TenantPreapprovals
                    .Where(p => oldIds.Contains(p.Id) && p.Status == "pending")
                    .ToListAsync(ct);
                foreach (var p in stillPending)
                {
                    p.Status = "expired";
                    p.UpdatedAt = DateTime.UtcNow;
                }
                await db.SaveChangesAsync(ct);
                expired = stillPending.Count;
            }

            _logger.LogInformation(
                "PreapprovalSync tick: {Total} pending checked, {Synced} synced, {Failed} failed, {Expired} expired",
                pending.Count, synced, failed, expired);
        }
    }
}
