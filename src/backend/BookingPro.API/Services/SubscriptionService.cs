using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using BookingPro.API.Data;
using BookingPro.API.Models.Common;
using BookingPro.API.Models.DTOs;
using BookingPro.API.Models.Constants;
using BookingPro.API.Models.Entities;
using BookingPro.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using QRCoder;

using BookingPro.API.Utilities;

namespace BookingPro.API.Services
{
    public class SubscriptionService : ISubscriptionService
    {
        /// <summary>Días que un débito automático autorizado sigue dando el plan después del NextPaymentDate.</summary>
        private static readonly TimeSpan RecurringChargeGrace = TimeSpan.FromDays(3);

        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly ILogger<SubscriptionService> _logger;
        private readonly HttpClient _httpClient;
        private readonly IEmailService _emailService;
        private readonly IAppleAppStoreService _appleService;
        private readonly IStorePurchaseService _storePurchases;
        private readonly ICouponService _couponService;
        private readonly IPlatformPaymentConnectionService _platformConnections;
        private readonly IMetaCapiService _metaCapi;
        private readonly IPreapprovalService _preapprovals;

        public SubscriptionService(
            ApplicationDbContext context,
            IConfiguration configuration,
            ILogger<SubscriptionService> logger,
            IHttpClientFactory httpClientFactory,
            IEmailService emailService,
            IAppleAppStoreService appleService,
            ICouponService couponService,
            IPlatformPaymentConnectionService platformConnections,
            IMetaCapiService metaCapi,
            IPreapprovalService preapprovals,
            IStorePurchaseService storePurchases)
        {
            _storePurchases = storePurchases;
            _metaCapi = metaCapi;
            _preapprovals = preapprovals;
            _context = context;
            _configuration = configuration;
            _logger = logger;
            _httpClient = httpClientFactory.CreateClient();
            _emailService = emailService;
            _appleService = appleService;
            _couponService = couponService;
            _platformConnections = platformConnections;
        }

        /// <summary>
        /// Cuenta con la que la plataforma le cobra a los tenants. Se configura desde
        /// super admin → Cobros; cae a appsettings solo como fallback legacy.
        /// </summary>
        private Task<string?> GetPlatformAccessTokenAsync()
            => _platformConnections.GetAccessTokenAsync("mercadopago");

        private string BuildUpgradeUrl()
        {
            var frontend = (_configuration["FrontendUrl"] ?? "https://turnos-pro.com").TrimEnd('/');
            return $"{frontend}/subscription/upgrade";
        }

        private async Task TrySendPaymentEmailAsync(Guid tenantId, string paymentStatus, decimal amount, string currency)
        {
            try
            {
                var tenant = await _context.Tenants.FindAsync(tenantId);
                if (tenant == null || string.IsNullOrWhiteSpace(tenant.OwnerEmail)) return;

                var recipient = !string.IsNullOrWhiteSpace(tenant.BusinessName) ? tenant.BusinessName : tenant.OwnerEmail;

                if (paymentStatus == "approved" || paymentStatus == "active")
                {
                    await _emailService.SendPaymentSucceededAsync(
                        tenant.OwnerEmail, recipient, amount, currency, tenantId);
                }
                else if (paymentStatus == "rejected" || paymentStatus == "cancelled" || paymentStatus == "failed")
                {
                    await _emailService.SendPaymentFailedAsync(
                        tenant.OwnerEmail, recipient, BuildUpgradeUrl(), tenantId);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send payment lifecycle email for tenant {TenantId}", tenantId);
            }
        }

        /// <summary>
        /// Freemium: ya no hay prueba. Se mantiene la firma porque la llaman el alta de usuarios, el provisioning
        /// del super admin y POST /subscription/initialize-trial; no crea nada y responde el plan Gratuito, que es
        /// lo que tiene todo negocio sin un plan pago vigente.
        /// </summary>
        public Task<ServiceResult<SubscriptionResponseDto>> CreateTrialSubscriptionAsync(Guid tenantId)
        {
            return Task.FromResult(ServiceResult<SubscriptionResponseDto>.Ok(new SubscriptionResponseDto
            {
                Status = "active",
                PlanType = PlanCatalog.Free,
                PlanName = "Gratuito",
                MonthlyAmount = 0
            }));
        }

        public async Task<ServiceResult<bool>> InitializePlansAsync()
        {
            try
            {
                var plans = PlanCatalog.Seeds();

                // Pase a freemium (una sola vez, cuando todavía no existe Gratuito): se dejan de ofrecer el Pro viejo,
                // los planes por permanencia y los anteriores. Quien ya los paga los conserva: las renovaciones
                // buscan el plan por código sin mirar IsActive (IsActive = se ofrece para compras nuevas).
                if (!await _context.SubscriptionPlans.AnyAsync(p => p.Code == PlanCatalog.Free))
                {
                    var legacy = await _context.SubscriptionPlans
                        .Where(p => p.IsActive && !PlanCatalog.Codes.Contains(p.Code))
                        .ToListAsync();
                    foreach (var old in legacy) old.IsActive = false;
                    if (legacy.Count > 0)
                        _logger.LogInformation("Freemium: planes viejos que dejan de ofrecerse: {Codes}", string.Join(", ", legacy.Select(l => l.Code)));

                    // Los suspendidos lo estaban por no pagar (prueba vencida o débito caído; no hay suspensión
                    // manual): en freemium vuelven a estar activos en Gratuito, con su página de reservas. Los que
                    // cancelaron por su cuenta ("cancelled") quedan como están.
                    var revived = await _context.Tenants.Where(t => t.Status == "suspended" || t.Status == "trial").ToListAsync();
                    foreach (var t in revived) { t.Status = "active"; t.UpdatedAt = DateTime.UtcNow; }
                    if (revived.Count > 0)
                        _logger.LogInformation("Freemium: {Count} negocios suspendidos o en prueba pasan a activos (Gratuito)", revived.Count);
                }

                foreach (var plan in plans)
                {
                    var existingPlan = await _context.SubscriptionPlans
                        .FirstOrDefaultAsync(p => p.Code == plan.Code);

                    if (existingPlan == null)
                    {
                        // Create plan in MercadoPago if we have credentials (Gratuito no se cobra: sin plan de débito)
                        var accessToken = plan.Price > 0 ? await GetPlatformAccessTokenAsync() : null;
                        if (!string.IsNullOrEmpty(accessToken))
                        {
                            try
                            {
                                var mpPlanId = await CreateMercadoPagoPlanAsync(plan, accessToken);
                                plan.MercadoPagoPreapprovalPlanId = mpPlanId;
                            }
                            catch (Exception ex)
                            {
                                _logger.LogWarning(ex, $"Could not create MercadoPago plan for {plan.Code}");
                            }
                        }

                        _context.SubscriptionPlans.Add(plan);
                    }
                    // If the plan already exists, leave it alone — prices and limits
                    // are managed by the SuperAdmin through the UI; we must not
                    // overwrite their changes on every deploy.
                }

                await _context.SaveChangesAsync();
                return ServiceResult<bool>.Ok(true, "Planes inicializados correctamente");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error initializing subscription plans");
                return ServiceResult<bool>.Fail("Error al inicializar planes");
            }
        }

        private async Task<string?> CreateMercadoPagoPlanAsync(SubscriptionPlan plan, string accessToken)
        {
            var requestBody = new
            {
                reason = MercadoPagoText.TruncateForReason($"Turnos Pro - {plan.Name}"),
                auto_recurring = new
                {
                    frequency = 1,
                    frequency_type = "months",
                    transaction_amount = plan.Price,
                    currency_id = plan.Currency
                },
                back_url = $"{_configuration["FrontendUrl"]}/subscription/success",
                payment_methods_allowed = new
                {
                    payment_types = new[]
                    {
                        new { id = "credit_card" },
                        new { id = "debit_card" }
                    }
                }
            };

            var json = JsonSerializer.Serialize(requestBody);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            _httpClient.DefaultRequestHeaders.Authorization = 
                new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", accessToken);

            var response = await _httpClient.PostAsync(
                "https://api.mercadopago.com/preapproval_plan",
                content);

            if (response.IsSuccessStatusCode)
            {
                var responseContent = await response.Content.ReadAsStringAsync();
                var responseData = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(responseContent);
                return responseData?["id"].GetString();
            }

            return null;
        }

        public async Task<ServiceResult<SubscriptionResponseDto>> CreateSubscriptionAsync(Guid tenantId, string planCode)
        {
            try
            {
                // Get plan
                var plan = await _context.SubscriptionPlans
                    .FirstOrDefaultAsync(p => p.Code == planCode && p.IsActive);

                if (plan == null)
                    return ServiceResult<SubscriptionResponseDto>.Fail("Plan no encontrado");

                // Con el débito automático autorizado (tenant_preapprovals) no se crea otra preapproval, que MP
                // cobraría aparte: se cambia el plan de la misma. La conciliación va antes, como en
                // /api/preapproval/create: una pending que el negocio autorizó sin que llegara el webhook cuenta.
                if (await _preapprovals.ReconcileTenantPendingPreapprovalsAsync(tenantId))
                {
                    var change = await _preapprovals.ChangePlanAsync(tenantId, plan.Id);
                    if (!change.Success || change.Data == null)
                        return ServiceResult<SubscriptionResponseDto>.Fail(change.Message ?? "No se pudo cambiar el plan");

                    return ServiceResult<SubscriptionResponseDto>.Ok(new SubscriptionResponseDto
                    {
                        Id = change.Data.PreapprovalId,
                        Status = "active",
                        PlanType = change.Data.PlanCode,
                        PlanName = change.Data.PlanName,
                        MonthlyAmount = change.Data.Amount,
                        Currency = change.Data.CurrencyId,
                        NextPaymentDate = change.Data.NextPaymentDate,
                        PlanChanged = true
                    });
                }

                // Check for existing active subscription
                var existingSub = await _context.Subscriptions
                    .FirstOrDefaultAsync(s => s.TenantId == tenantId && 
                        (s.Status == "active" || s.Status == "pending"));

                if (existingSub != null)
                    return ServiceResult<SubscriptionResponseDto>.Fail("Ya tienes una suscripción activa o pendiente");

                // Get tenant
                var tenant = await _context.Tenants.FindAsync(tenantId);
                if (tenant == null)
                    return ServiceResult<SubscriptionResponseDto>.Fail("Tenant no encontrado");

                // Create subscription in database
                var subscription = new Subscription
                {
                    TenantId = tenantId,
                    PlanType = plan.Code,
                    MonthlyAmount = plan.Price,
                    PayerEmail = tenant.OwnerEmail,
                    // Freemium: pasarse a un plan pago cobra desde el día uno (la prueba gratis es el plan Gratuito).
                    Status = "pending",
                    IsTrialPeriod = false,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                // Create MercadoPago subscription if we have credentials
                var accessToken = await GetPlatformAccessTokenAsync();
                string? initPoint = null;
                if (!string.IsNullOrEmpty(accessToken))
                {
                    var mpResult = await CreateMercadoPagoSubscriptionAsync(subscription, plan, tenant, accessToken);
                    if (mpResult.PreapprovalId != null || mpResult.InitPoint != null)
                    {
                        subscription.MercadoPagoPreapprovalId = mpResult.PreapprovalId;
                        subscription.MercadoPagoPreapprovalPlanId = plan.MercadoPagoPreapprovalPlanId;
                        initPoint = mpResult.InitPoint;
                    }
                }
                else
                {
                    // For testing without MercadoPago, create a mock payment URL
                    _logger.LogWarning("MercadoPago access token not configured. Using test mode.");
                    initPoint = $"{_configuration["FrontendUrl"]}/subscription/payment-simulation?plan={planCode}&subscription={subscription.Id}";
                }

                _context.Subscriptions.Add(subscription);
                await _context.SaveChangesAsync();

                // Generate QR code for payment
                var qrCode = await GeneratePaymentQRCodeAsync(tenantId, planCode);

                return ServiceResult<SubscriptionResponseDto>.Ok(new SubscriptionResponseDto
                {
                    Id = subscription.Id,
                    Status = subscription.Status,
                    PlanType = subscription.PlanType,
                    MonthlyAmount = subscription.MonthlyAmount,
                    QrCode = qrCode.Success ? qrCode.Data : null,
                    InitPoint = initPoint
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating subscription");
                return ServiceResult<SubscriptionResponseDto>.Fail("Error al crear suscripción");
            }
        }

        private async Task<(string? PreapprovalId, string? InitPoint)> CreateMercadoPagoSubscriptionAsync(
            Subscription subscription, 
            SubscriptionPlan plan, 
            Tenant tenant,
            string accessToken)
        {
            try
            {
                var backendBaseUrl = _configuration["BackendUrl"] ?? _configuration["ApiUrl"] ?? string.Empty;
                var requestBody = new
                {
                    preapproval_plan_id = plan.MercadoPagoPreapprovalPlanId,
                    reason = MercadoPagoText.TruncateForReason($"Turnos Pro - {plan.Name}"),
                    external_reference = $"SUB-{tenant.Id}-{DateTime.UtcNow:yyyyMMdd}",
                    payer_email = tenant.OwnerEmail,
                    back_url = $"{_configuration["FrontendUrl"]}/subscription/success",
                    notification_url = string.IsNullOrEmpty(backendBaseUrl)
                        ? null
                        : $"{backendBaseUrl.TrimEnd('/')}/api/webhooks/mercadopago/subscription",
                    auto_recurring = new
                    {
                        frequency = 1,
                        frequency_type = "months",
                        transaction_amount = plan.Price,
                        currency_id = "ARS",
                        start_date = subscription.TrialEndsAt?.ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
                    },
                    status = "pending"
                };

                var json = JsonSerializer.Serialize(requestBody);
                var content = new StringContent(json, Encoding.UTF8, "application/json");

                _httpClient.DefaultRequestHeaders.Authorization = 
                    new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", accessToken);

                var response = await _httpClient.PostAsync(
                    "https://api.mercadopago.com/preapproval",
                    content);

                if (response.IsSuccessStatusCode)
                {
                    var responseContent = await response.Content.ReadAsStringAsync();
                    var responseData = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(responseContent);
                    
                    return (
                        responseData?["id"].GetString(),
                        responseData?["init_point"].GetString()
                    );
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating MercadoPago subscription");
            }

            return (null, null);
        }

        public async Task<ServiceResult<string>> GeneratePaymentQRCodeAsync(Guid tenantId, string planCode, string? promoCode = null)
        {
            try
            {
                var plan = await _context.SubscriptionPlans
                    .FirstOrDefaultAsync(p => p.Code == planCode);

                if (plan == null)
                    return ServiceResult<string>.Fail("Plan no encontrado");

                var tenant = await _context.Tenants.FindAsync(tenantId);
                if (tenant == null)
                    return ServiceResult<string>.Fail("Tenant no encontrado");

                // Create MercadoPago payment preference for QR
                var accessToken = await GetPlatformAccessTokenAsync();
                if (string.IsNullOrEmpty(accessToken))
                    return ServiceResult<string>.Fail("MercadoPago no configurado");

                // Apply promo code to the one-time entry payment if valid.
                var unitPrice = plan.Price;
                string? appliedCouponCode = null;
                if (!string.IsNullOrWhiteSpace(promoCode))
                {
                    var couponResult = await _couponService.ValidateCouponAsync(promoCode, plan.Code);
                    if (couponResult.IsValid)
                    {
                        unitPrice = couponResult.FinalPrice;
                        appliedCouponCode = couponResult.CouponCode;
                    }
                }

                var preferenceRequest = new
                {
                    items = new[]
                    {
                        new
                        {
                            title = $"Suscripción {plan.Name}",
                            description = plan.Description,
                            quantity = 1,
                            currency_id = "ARS",
                            unit_price = unitPrice
                        }
                    },
                    payer = new
                    {
                        email = tenant.OwnerEmail
                    },
                    external_reference = $"SUB-{tenantId}-{planCode}",
                    notification_url = $"{_configuration["MercadoPago:WebhookUrl"]}/subscription",
                    expires = true,
                    expiration_date_to = DateTime.UtcNow.AddHours(24).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
                };

                var json = JsonSerializer.Serialize(preferenceRequest);
                var content = new StringContent(json, Encoding.UTF8, "application/json");

                _httpClient.DefaultRequestHeaders.Authorization = 
                    new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", accessToken);

                var response = await _httpClient.PostAsync(
                    "https://api.mercadopago.com/checkout/preferences",
                    content);

                if (response.IsSuccessStatusCode)
                {
                    var responseContent = await response.Content.ReadAsStringAsync();
                    var responseData = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(responseContent);
                    
                    var initPoint = responseData?["init_point"].GetString();
                    
                    if (!string.IsNullOrEmpty(initPoint))
                    {
                        // Preference created successfully — redeem the coupon (counts a use).
                        if (!string.IsNullOrEmpty(appliedCouponCode))
                            await _couponService.RedeemCouponAsync(appliedCouponCode);

                        // Generate QR code
                        using var qrGenerator = new QRCodeGenerator();
                        var qrCodeData = qrGenerator.CreateQrCode(initPoint, QRCodeGenerator.ECCLevel.Q);
                        using var qrCode = new PngByteQRCode(qrCodeData);
                        var qrCodeImage = qrCode.GetGraphic(20);
                        var base64 = Convert.ToBase64String(qrCodeImage);

                        return ServiceResult<string>.Ok($"data:image/png;base64,{base64}");
                    }
                }

                return ServiceResult<string>.Fail("Error generando QR de pago");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error generating payment QR code");
                return ServiceResult<string>.Fail("Error al generar código QR");
            }
        }

        public async Task<ServiceResult<SubscriptionStatusDto>> GetSubscriptionStatusAsync(Guid tenantId, bool includePaymentLink = true)
        {
            try
            {
                var subscription = await _context.Subscriptions
                    .Where(s => s.TenantId == tenantId)
                    .OrderByDescending(s => s.CreatedAt)
                    .FirstOrDefaultAsync();

                var tenant = await _context.Tenants.FindAsync(tenantId);
                
                var requireCard = TrialSettings.RequireCard(_configuration);

                if (subscription == null || tenant == null)
                {
                    return ServiceResult<SubscriptionStatusDto>.Ok(await FreeStatusAsync());
                }

                var hasCard = await _context.TenantPreapprovals
                    .AnyAsync(pa => pa.TenantId == tenantId && pa.Status == "authorized");

                var plan = await _context.SubscriptionPlans
                    .FirstOrDefaultAsync(p => p.Code == subscription.PlanType);

                // Determinar si la suscripción está realmente activa
                bool isActive = false;
                DateTime? expirationDate = null;
                int daysRemaining = 0;

                if (subscription.IsTrialPeriod)
                {
                    // Para trial, verificar TrialEndsAt
                    expirationDate = subscription.TrialEndsAt;
                    if (expirationDate.HasValue)
                    {
                        isActive = expirationDate.Value > DateTime.UtcNow;
                        daysRemaining = Math.Max(0, (int)(expirationDate.Value - DateTime.UtcNow).TotalDays);
                    }
                }
                else
                {
                    // Para suscripciones pagas, verificar NextPaymentDate
                    expirationDate = subscription.NextPaymentDate;
                    if (expirationDate.HasValue)
                    {
                        // Solo está activa si el status es "active" Y la fecha no expiró
                        isActive = subscription.Status == "active" && expirationDate.Value > DateTime.UtcNow;
                        daysRemaining = Math.Max(0, (int)(expirationDate.Value - DateTime.UtcNow).TotalDays);

                        // Débito automático vivo: MP cobra en el NextPaymentDate y el cobro se registra después
                        // (webhook o PreapprovalSyncBackgroundService). Sin gracia el negocio caía a Gratuito justo
                        // al vencer, con la tarjeta cobrando. Si el cobro falla, MP reintenta; pasada la gracia queda
                        // en Gratuito y si MP la cancela el sync la marca cancelled (y deja de tener tarjeta).
                        if (!isActive && hasCard && subscription.Status == "active"
                            && expirationDate.Value.Add(RecurringChargeGrace) > DateTime.UtcNow)
                        {
                            isActive = true;
                        }
                    }
                    else
                    {
                        // Si no tiene fecha de próximo pago, verificar solo el status
                        isActive = subscription.Status == "active";
                    }
                }

                // Fallback: verificar Tenant.TrialEndsAt (usado por pagos manuales/plataforma)
                // Mismo fallback que tiene el SubscriptionMiddleware
                if (!isActive && tenant.TrialEndsAt.HasValue && tenant.TrialEndsAt.Value > DateTime.UtcNow)
                {
                    isActive = true;
                    expirationDate = tenant.TrialEndsAt.Value;
                    daysRemaining = Math.Max(0, (int)(tenant.TrialEndsAt.Value - DateTime.UtcNow).TotalDays);

                    // Usar el plan del tenant si está disponible
                    if (tenant.SubscriptionPlanId.HasValue)
                    {
                        var tenantPlan = await _context.SubscriptionPlans
                            .FirstOrDefaultAsync(p => p.Id == tenant.SubscriptionPlanId.Value);
                        if (tenantPlan != null)
                        {
                            plan = tenantPlan;
                        }
                    }
                }

                var status = new SubscriptionStatusDto
                {
                    IsActive = isActive,
                    PlanType = subscription.PlanType,
                    PlanName = plan?.Name ?? subscription.PlanType,
                    MonthlyAmount = subscription.MonthlyAmount,
                    IsTrialPeriod = subscription.IsTrialPeriod,
                    TrialEndsAt = subscription.TrialEndsAt,
                    CreatedAt = subscription.CreatedAt,
                    ExpiresAt = expirationDate,
                    DaysRemaining = daysRemaining,
                    RequireCard = requireCard,
                    TenantInTrial = string.Equals(tenant.Status, "trial", StringComparison.OrdinalIgnoreCase),
                    HasCard = hasCard,
                    AppleSubscriptionActive = subscription.PaidViaApple
                        && subscription.Status != "cancelled"
                        && subscription.AppleExpiresAt.HasValue
                        && subscription.AppleExpiresAt.Value > DateTime.UtcNow,
                    Features = plan != null ? PlanFeaturesDto.From(plan) : null
                };
                // Con pago manual el plan sale del tenant: el código tiene que ser el del plan que rige.
                if (plan != null) status.PlanType = plan.Code;

                // App Android: suscripción comprada con Google Play Billing (tabla aparte).
                var googlePlay = await _context.TenantGooglePlaySubscriptions.AsNoTracking()
                    .FirstOrDefaultAsync(g => g.TenantId == tenantId);
                if (googlePlay != null)
                {
                    status.GooglePlaySubscriptionActive = subscription.Status != "cancelled"
                        && (googlePlay.State == "SUBSCRIPTION_STATE_IN_GRACE_PERIOD"
                            || (googlePlay.ExpiresAt.HasValue && googlePlay.ExpiresAt.Value > DateTime.UtcNow
                                && googlePlay.State is "SUBSCRIPTION_STATE_ACTIVE" or "SUBSCRIPTION_STATE_CANCELED"));
                    status.GooglePlayProductId = googlePlay.ProductId;
                    status.GooglePlayBasePlanId = googlePlay.BasePlanId;
                    status.GooglePlayAutoRenewing = googlePlay.AutoRenewing;
                }

                // Freemium: sin plan pago vigente el negocio está en Gratuito (no se bloquea ni se le genera un
                // cobro). IsActive queda en true para las apps que bloqueaban con false; IsPaid dice si paga.
                status.IsPaid = isActive || status.AppleSubscriptionActive || status.GooglePlaySubscriptionActive;
                if (!status.IsPaid)
                {
                    var free = await FreeStatusAsync();
                    free.HasCard = hasCard;
                    free.CreatedAt = subscription.CreatedAt;
                    return ServiceResult<SubscriptionStatusDto>.Ok(free);
                }
                status.IsActive = true;

                return ServiceResult<SubscriptionStatusDto>.Ok(status);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting subscription status");
                return ServiceResult<SubscriptionStatusDto>.Fail("Error al obtener estado de suscripción");
            }
        }

        /// <summary>Estado de un negocio sin plan pago: plan Gratuito, con sus límites.</summary>
        private async Task<SubscriptionStatusDto> FreeStatusAsync()
        {
            var free = await _context.SubscriptionPlans.AsNoTracking().FirstOrDefaultAsync(p => p.Code == PlanCatalog.Free)
                ?? PlanCatalog.Seeds()[0];
            return new SubscriptionStatusDto
            {
                IsActive = true,
                IsPaid = false,
                PlanType = PlanCatalog.Free,
                PlanName = free.Name,
                MonthlyAmount = 0,
                IsTrialPeriod = false,
                Features = PlanFeaturesDto.From(free),
            };
        }

        public async Task<ServiceResult<bool>> ProcessSubscriptionWebhookAsync(Dictionary<string, object> data)
        {
            try
            {
                if (!data.ContainsKey("type"))
                    return ServiceResult<bool>.Ok(true);

                var type = data["type"]?.ToString();
                
                if (type == "payment")
                {
                    // Process subscription payment
                    var dataObj = data["data"] as JsonElement?;
                    if (dataObj?.TryGetProperty("id", out var idElement) == true)
                    {
                        var paymentId = idElement.GetString();
                        if (!string.IsNullOrEmpty(paymentId))
                        {
                            await ProcessSubscriptionPaymentAsync(paymentId);
                        }
                    }
                }
                else if (type == "subscription_preapproval")
                {
                    // Process subscription status change
                    var dataObj = data["data"] as JsonElement?;
                    if (dataObj?.TryGetProperty("id", out var idElement) == true)
                    {
                        var preapprovalId = idElement.GetString();
                        if (!string.IsNullOrEmpty(preapprovalId))
                        {
                            await UpdateSubscriptionStatusFromMercadoPagoAsync(preapprovalId);
                        }
                    }
                }

                return ServiceResult<bool>.Ok(true);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error processing subscription webhook");
                return ServiceResult<bool>.Fail("Error procesando webhook");
            }
        }

        private async Task ProcessSubscriptionPaymentAsync(string paymentId)
        {
            try
            {
                var accessToken = await GetPlatformAccessTokenAsync();
                
                _httpClient.DefaultRequestHeaders.Authorization = 
                    new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", accessToken);

                var response = await _httpClient.GetAsync(
                    $"https://api.mercadopago.com/v1/payments/{paymentId}");

                if (response.IsSuccessStatusCode)
                {
                    var json = await response.Content.ReadAsStringAsync();
                    var payment = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(json);
                    
                    var externalRef = payment?["external_reference"].GetString();
                    if (!string.IsNullOrEmpty(externalRef) && externalRef.StartsWith("SUB-"))
                    {
                        var parts = externalRef.Split('-');
                        if (parts.Length >= 2 && Guid.TryParse(parts[1], out var tenantId))
                        {
                            var subscription = await _context.Subscriptions
                                .FirstOrDefaultAsync(s => s.TenantId == tenantId);
                            
                            if (subscription != null)
                            {
                                // Record payment
                                var subPayment = new SubscriptionPayment
                                {
                                    TenantId = tenantId,
                                    SubscriptionId = subscription.Id,
                                    MercadoPagoPaymentId = paymentId,
                                    Amount = payment?["transaction_amount"].GetDecimal() ?? 0,
                                    Status = payment?["status"].GetString() ?? "unknown",
                                    PaymentDate = DateTime.UtcNow,
                                    PaymentMethod = payment?["payment_type_id"].GetString()
                                };
                                
                                _context.SubscriptionPayments.Add(subPayment);
                                
                                // Update subscription if payment approved
                                if (subPayment.Status == "approved")
                                {
                                    subscription.Status = "active";
                                    subscription.IsTrialPeriod = false;
                                    subscription.ActivatedAt = DateTime.UtcNow;
                                    subscription.NextPaymentDate = DateTime.UtcNow.AddMonths(1);

                                    // Update tenant
                                    var tenant = await _context.Tenants.FindAsync(tenantId);
                                    var wasTrial = tenant != null && tenant.Status != "active";
                                    if (tenant != null)
                                    {
                                        tenant.Status = "active";
                                    }

                                    // Meta CAPI: Purchase con monto (ROAS en Ads Manager) + Subscribe en la primera activación.
                                    if (tenant != null && subPayment.Amount > 0)
                                    {
                                        try
                                        {
                                            await _metaCapi.SendEventAsync(MetaAttribution.EventFor(tenant, "Purchase", $"purchase-{paymentId}", subPayment.Amount, "ARS", orderId: paymentId));
                                            if (wasTrial)
                                                await _metaCapi.SendEventAsync(MetaAttribution.EventFor(tenant, "Subscribe", $"purchase-{paymentId}-subscribe", subPayment.Amount, "ARS", predictedLtv: subPayment.Amount * 6));
                                        }
                                        catch (Exception capiEx)
                                        {
                                            _logger.LogWarning(capiEx, "Meta CAPI Purchase falló para tenant {TenantId}", tenantId);
                                        }
                                    }
                                }

                                await _context.SaveChangesAsync();

                                // Fire-and-log payment lifecycle email outside the save path
                                var paymentCurrency = "ARS";
                                if (payment != null && payment.TryGetValue("currency_id", out var curEl))
                                {
                                    paymentCurrency = curEl.GetString() ?? "ARS";
                                }
                                await TrySendPaymentEmailAsync(tenantId, subPayment.Status, subPayment.Amount, paymentCurrency);
                            }
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error processing payment {paymentId}");
            }
        }

        private async Task UpdateSubscriptionStatusFromMercadoPagoAsync(string preapprovalId)
        {
            try
            {
                var subscription = await _context.Subscriptions
                    .FirstOrDefaultAsync(s => s.MercadoPagoPreapprovalId == preapprovalId);
                
                if (subscription == null)
                    return;

                var accessToken = await GetPlatformAccessTokenAsync();
                
                _httpClient.DefaultRequestHeaders.Authorization = 
                    new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", accessToken);

                var response = await _httpClient.GetAsync(
                    $"https://api.mercadopago.com/preapproval/{preapprovalId}");

                if (response.IsSuccessStatusCode)
                {
                    var json = await response.Content.ReadAsStringAsync();
                    var preapproval = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(json);
                    
                    var mpStatus = preapproval?["status"].GetString();
                    var localStatus = MapMercadoPagoStatusToLocal(mpStatus);

                    // Una preapproval que no cobra (cancelada, pausada, pending) no degrada al negocio si tiene OTRA
                    // authorized en tenant_preapprovals: es la vieja de una duplicada que se canceló o una que dejó
                    // de usar. No se tocan tenant ni suscripción (nada de cancelled/suspended) ni sale el mail de
                    // pago fallido.
                    if (localStatus != "active")
                    {
                        var hasOtherAuthorized = await _context.TenantPreapprovals
                            .IgnoreQueryFilters()
                            .AnyAsync(p => p.TenantId == subscription.TenantId
                                && p.Status == "authorized"
                                && p.MercadoPagoPreapprovalId != preapprovalId);
                        if (hasOtherAuthorized)
                        {
                            _logger.LogInformation(
                                "Preapproval {PreapprovalId} is {MpStatus} but tenant {TenantId} has another authorized preapproval: subscription and tenant left as they are",
                                preapprovalId, mpStatus, subscription.TenantId);
                            return;
                        }
                    }

                    var previousStatus = subscription.Status;
                    subscription.Status = localStatus;

                    if (preapproval?["next_payment_date"].TryGetDateTime(out var nextPayment) == true)
                    {
                        subscription.NextPaymentDate = nextPayment;
                    }

                    subscription.UpdatedAt = DateTime.UtcNow;

                    // Freemium: dejar de pagar no suspende al negocio (eso le bajaba la página de reservas
                    // y el login). Sigue activo y, sin suscripción vigente, queda en Gratuito.
                    var tenant = await _context.Tenants.FindAsync(subscription.TenantId);
                    if (tenant != null && tenant.Status != "active")
                    {
                        tenant.Status = "active";
                    }

                    await _context.SaveChangesAsync();

                    // Notify owner on state transitions
                    if (previousStatus != subscription.Status)
                    {
                        if (subscription.Status == "active")
                        {
                            await TrySendPaymentEmailAsync(subscription.TenantId, "approved",
                                subscription.MonthlyAmount, "ARS");
                        }
                        else if (subscription.Status == "cancelled" || subscription.Status == "paused")
                        {
                            await TrySendPaymentEmailAsync(subscription.TenantId, "failed",
                                subscription.MonthlyAmount, "ARS");
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error updating subscription status for {preapprovalId}");
            }
        }

        public async Task<ServiceResult<bool>> CancelSubscriptionAsync(Guid tenantId)
        {
            try
            {
                var subscription = await _context.Subscriptions
                    .FirstOrDefaultAsync(s => s.TenantId == tenantId && s.Status == "active");

                if (subscription == null)
                    return ServiceResult<bool>.Fail("No hay suscripción activa para cancelar");

                // Cancel in MercadoPago if we have the ID
                if (!string.IsNullOrEmpty(subscription.MercadoPagoPreapprovalId))
                {
                    var accessToken = await GetPlatformAccessTokenAsync();
                    
                    var updateRequest = new { status = "cancelled" };
                    var json = JsonSerializer.Serialize(updateRequest);
                    var content = new StringContent(json, Encoding.UTF8, "application/json");
                    
                    _httpClient.DefaultRequestHeaders.Authorization = 
                        new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", accessToken);

                    await _httpClient.PutAsync(
                        $"https://api.mercadopago.com/preapproval/{subscription.MercadoPagoPreapprovalId}",
                        content);
                }

                // Update in database
                subscription.Status = "cancelled";
                subscription.CancelledAt = DateTime.UtcNow;
                subscription.UpdatedAt = DateTime.UtcNow;

                // Freemium: cancelar el plan pago lo deja en Gratuito, no lo da de baja.
                await _context.SaveChangesAsync();

                return ServiceResult<bool>.Ok(true, "Suscripción cancelada: tu negocio sigue en el plan Gratuito");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error cancelling subscription");
                return ServiceResult<bool>.Fail("Error al cancelar suscripción");
            }
        }

        public async Task<ServiceResult<bool>> CheckAndUpdateTrialStatusAsync(Guid tenantId)
        {
            try
            {
                var subscription = await _context.Subscriptions
                    .FirstOrDefaultAsync(s => s.TenantId == tenantId && s.IsTrialPeriod);

                if (subscription == null)
                    return ServiceResult<bool>.Ok(true);

                if (subscription.TrialEndsAt <= DateTime.UtcNow)
                {
                    // Una prueba vieja que vence pasa a Gratuito: la suscripción expira, el negocio sigue activo.
                    subscription.Status = "expired";
                    subscription.UpdatedAt = DateTime.UtcNow;
                    await _context.SaveChangesAsync();

                    return ServiceResult<bool>.Ok(false, "Período de prueba expirado");
                }

                return ServiceResult<bool>.Ok(true);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error checking trial status");
                return ServiceResult<bool>.Fail("Error al verificar estado de prueba");
            }
        }

        public async Task<ServiceResult<List<SubscriptionPlanDto>>> GetAvailablePlansAsync()
        {
            try
            {
                var rows = await _context.SubscriptionPlans
                    .Where(p => p.IsActive)
                    .OrderBy(p => p.DisplayOrder)
                    .ToListAsync();

                var plans = rows.Select(p => new SubscriptionPlanDto
                    {
                        Code = p.Code,
                        Name = p.Name,
                        Description = p.Description,
                        Tagline = p.Tagline,
                        Price = p.Price,
                        Currency = p.Currency,
                        MaxBookingsPerMonth = p.MaxBookingsPerMonth,
                        MaxServices = p.MaxServices,
                        MaxStaff = p.MaxStaff,
                        MaxCustomers = p.MaxCustomers,
                        AllowOnlinePayments = p.AllowOnlinePayments,
                        AllowCustomBranding = p.AllowCustomBranding,
                        AllowSmsNotifications = p.AllowSmsNotifications,
                        AllowEmailMarketing = p.AllowEmailMarketing,
                        AllowReports = p.AllowReports,
                        AllowMultiLocation = p.AllowMultiLocation,
                        AllowWhatsApp = p.AllowWhatsApp,
                        WhatsAppMonthlyLimit = p.WhatsAppMonthlyLimit,
                        WhatsAppExtraMessageCost = p.WhatsAppExtraMessageCost,
                        IsPopular = p.IsPopular,
                        TrialDays = p.TrialDays,
                        DisplayOrder = p.DisplayOrder,
                        Features = PlanFeaturesDto.From(p)
                    }).ToList();

                return ServiceResult<List<SubscriptionPlanDto>>.Ok(plans);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting available plans");
                return ServiceResult<List<SubscriptionPlanDto>>.Fail("Error al obtener planes disponibles");
            }
        }

        private string MapMercadoPagoStatusToLocal(string? mpStatus)
        {
            return mpStatus?.ToLower() switch
            {
                "authorized" => "active",
                "paused" => "paused",
                "cancelled" => "cancelled",
                "pending" => "pending",
                _ => "pending"
            };
        }

        public async Task<ServiceResult<PaymentQRResultDto>> GeneratePaymentQRWithUrlAsync(Guid tenantId, string planCode, string? promoCode = null)
        {
            try
            {
                var plan = await _context.SubscriptionPlans
                    .FirstOrDefaultAsync(p => p.Code == planCode);

                if (plan == null)
                    return ServiceResult<PaymentQRResultDto>.Fail("Plan no encontrado");

                var tenant = await _context.Tenants.FindAsync(tenantId);
                if (tenant == null)
                    return ServiceResult<PaymentQRResultDto>.Fail("Tenant no encontrado");

                // Create MercadoPago payment preference for QR
                var accessToken = await GetPlatformAccessTokenAsync();
                if (string.IsNullOrEmpty(accessToken))
                    return ServiceResult<PaymentQRResultDto>.Fail("MercadoPago no configurado");

                // Apply promo code to the one-time entry payment if valid.
                var unitPrice = plan.Price;
                string? appliedCouponCode = null;
                if (!string.IsNullOrWhiteSpace(promoCode))
                {
                    var couponResult = await _couponService.ValidateCouponAsync(promoCode, plan.Code);
                    if (couponResult.IsValid)
                    {
                        unitPrice = couponResult.FinalPrice;
                        appliedCouponCode = couponResult.CouponCode;
                    }
                }

                var preferenceRequest = new
                {
                    items = new[]
                    {
                        new
                        {
                            title = $"Suscripción {plan.Name}",
                            description = plan.Description ?? $"Plan {plan.Name} - Turnos Pro",
                            quantity = 1,
                            currency_id = "ARS",
                            unit_price = unitPrice
                        }
                    },
                    payer = new
                    {
                        email = tenant.OwnerEmail
                    },
                    external_reference = $"SUB-{tenantId}-{planCode}-{DateTime.UtcNow:yyyyMMddHHmmss}",
                    notification_url = $"{_configuration["MercadoPago:WebhookUrl"]}/subscription",
                    back_urls = new
                    {
                        success = $"{_configuration["FrontendUrl"]}/subscription/success",
                        failure = $"{_configuration["FrontendUrl"]}/subscription/failure",
                        pending = $"{_configuration["FrontendUrl"]}/subscription/pending"
                    },
                    auto_return = "approved",
                    expires = true,
                    expiration_date_to = DateTime.UtcNow.AddHours(24).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
                };

                var json = JsonSerializer.Serialize(preferenceRequest);
                var content = new StringContent(json, Encoding.UTF8, "application/json");

                _httpClient.DefaultRequestHeaders.Authorization =
                    new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", accessToken);

                var response = await _httpClient.PostAsync(
                    "https://api.mercadopago.com/checkout/preferences",
                    content);

                if (response.IsSuccessStatusCode)
                {
                    var responseContent = await response.Content.ReadAsStringAsync();
                    var responseData = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(responseContent);

                    var initPoint = responseData?["init_point"].GetString();

                    var result = new PaymentQRResultDto
                    {
                        PaymentUrl = initPoint
                    };

                    if (!string.IsNullOrEmpty(initPoint))
                    {
                        // Preference created successfully — redeem the coupon (counts a use).
                        if (!string.IsNullOrEmpty(appliedCouponCode))
                            await _couponService.RedeemCouponAsync(appliedCouponCode);

                        // Generate QR code
                        using var qrGenerator = new QRCodeGenerator();
                        var qrCodeData = qrGenerator.CreateQrCode(initPoint, QRCodeGenerator.ECCLevel.Q);
                        using var qrCode = new PngByteQRCode(qrCodeData);
                        var qrCodeImage = qrCode.GetGraphic(20);
                        var base64 = Convert.ToBase64String(qrCodeImage);

                        result.QrCode = $"data:image/png;base64,{base64}";
                    }

                    return ServiceResult<PaymentQRResultDto>.Ok(result);
                }

                var errorContent = await response.Content.ReadAsStringAsync();
                _logger.LogError("Error creating MercadoPago preference: {Error}", errorContent);
                return ServiceResult<PaymentQRResultDto>.Fail("Error generando preferencia de pago");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error generating payment QR code with URL");
                return ServiceResult<PaymentQRResultDto>.Fail("Error al generar código QR");
            }
        }

        // ===================== Apple In-App Purchase =====================
        //
        // Guarantees (same as DashFlow):
        //  - The purchased product decides the plan: com.ericfrick.turnospro.<code>.mensual → SubscriptionPlan.Code.
        //  - Dates are never pulled earlier: access paid on the web, or the App Review demo account
        //    (its sandbox purchase expires in minutes), keeps the furthest end date.
        //  - Sandbox expiries/refunds never cut access, nor do Apple expiries/refunds when the business
        //    has access that runs further (paid on the web / card authorized in Mercado Pago).
        //  - One Apple subscription activates one business only, and each Apple transaction is
        //    recorded once in SubscriptionPayments (restores and retries re-send the same one).
        //
        // Sandbox transactions (App Review, TestFlight, Xcode) extend access only up to their own
        // expiry: they never flip the subscription to a status-based "active", which the
        // SubscriptionMiddleware would honour forever for a purchase that nobody paid.

        /// <summary>
        /// PaymentMethod of the App Store rows in SubscriptionPayments. In those rows the
        /// MercadoPagoPaymentId column (the ledger's provider payment id) holds the Apple transactionId.
        /// </summary>
        private const string ApplePaymentMethod = "apple_iap";

        public async Task<ServiceResult<SubscriptionStatusDto>> ActivateAppleSubscriptionAsync(Guid tenantId, string transactionId)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(transactionId))
                    return ServiceResult<SubscriptionStatusDto>.Fail("transactionId requerido");

                if (!_appleService.IsConfigured)
                    return ServiceResult<SubscriptionStatusDto>.Fail("Apple IAP no está configurado en el servidor");

                var info = await _appleService.GetTransactionInfoAsync(transactionId);
                if (info == null || string.IsNullOrEmpty(info.OriginalTransactionId))
                    return ServiceResult<SubscriptionStatusDto>.Fail("No pudimos verificar la compra con Apple");

                // Validate the transaction really belongs to this app.
                if (!string.IsNullOrEmpty(_appleService.BundleId) &&
                    !string.Equals(info.BundleId, _appleService.BundleId, StringComparison.OrdinalIgnoreCase))
                {
                    _logger.LogWarning("Apple transaction bundleId mismatch: got {Got} expected {Expected}",
                        info.BundleId, _appleService.BundleId);
                    return ServiceResult<SubscriptionStatusDto>.Fail("La compra no corresponde a esta app");
                }

                if (info.RevocationDate.HasValue)
                    return ServiceResult<SubscriptionStatusDto>.Fail("Apple reembolsó o revocó esta compra");

                var now = DateTime.UtcNow;
                var expires = info.ExpiresDate ?? now.AddMonths(1);
                if (expires <= now)
                    return ServiceResult<SubscriptionStatusDto>.Fail("Esta suscripción de Apple ya venció");

                // The app ties each purchase to the business it was made from (appAccountToken = tenant id).
                if (Guid.TryParse(info.AppAccountToken, out var purchasedFor) && purchasedFor != tenantId)
                {
                    _logger.LogWarning("Apple transaction {Tx} was purchased for tenant {Other}, not {TenantId}",
                        info.TransactionId, purchasedFor, tenantId);
                    return ServiceResult<SubscriptionStatusDto>.Fail("Esta suscripción de Apple ya está asociada a otro negocio");
                }

                var tenant = await _context.Tenants.FindAsync(tenantId);
                if (tenant == null)
                    return ServiceResult<SubscriptionStatusDto>.Fail("Tenant no encontrado");

                // One Apple subscription pays for one business only.
                var claimedByOther = await _context.Subscriptions.AnyAsync(s =>
                    s.TenantId != tenantId && s.AppleOriginalTransactionId == info.OriginalTransactionId);
                if (claimedByOther)
                {
                    _logger.LogWarning("Apple originalTx {OTx} already activates another tenant; rejected for {TenantId}",
                        info.OriginalTransactionId, tenantId);
                    return ServiceResult<SubscriptionStatusDto>.Fail("Esta suscripción de Apple ya está asociada a otro negocio");
                }

                // Re-use the tenant's latest subscription row (the one the middleware reads).
                var subscription = await _context.Subscriptions
                    .Where(s => s.TenantId == tenantId)
                    .OrderByDescending(s => s.CreatedAt)
                    .FirstOrDefaultAsync();

                var plan = info.IsSandbox ? null : await ResolveApplePlanAsync(info.ProductId);

                if (subscription == null)
                {
                    var fallbackPlan = plan ?? await _context.SubscriptionPlans
                        .FirstOrDefaultAsync(p => p.Code == PlanCatalog.Pro);
                    subscription = new Subscription
                    {
                        Id = Guid.NewGuid(),
                        TenantId = tenantId,
                        PlanType = fallbackPlan?.Code ?? PlanCatalog.Pro,
                        MonthlyAmount = fallbackPlan?.Price ?? 0,
                        PayerEmail = tenant.OwnerEmail,
                        IsTrialPeriod = false,
                        CreatedAt = now
                    };
                    _context.Subscriptions.Add(subscription);
                }

                LinkAppleTransaction(subscription, info, expires);

                // Never shorten access that already runs further. Tenant.TrialEndsAt is the access
                // end date the middleware and the status fall back to.
                subscription.NextPaymentDate = Later(subscription.NextPaymentDate, expires);
                tenant.TrialEndsAt = Later(tenant.TrialEndsAt, expires);

                if (!info.IsSandbox)
                {
                    if (plan != null)
                    {
                        subscription.PlanType = plan.Code;
                        subscription.MonthlyAmount = plan.Price;
                        tenant.SubscriptionPlanId = plan.Id;
                    }
                    if (subscription.Status != "active") subscription.ActivatedAt = now;
                    subscription.Status = "active";
                    subscription.IsTrialPeriod = false;
                    tenant.Status = "active";
                }
                tenant.UpdatedAt = now;

                await RecordApplePaymentAsync(subscription, info, plan);
                await _context.SaveChangesAsync();

                _logger.LogInformation(
                    "Apple subscription activated for tenant {TenantId}: product {Product}, originalTx {OTx}, expires {Expires:o}, environment {Env}, access until {AccessEnds:o}",
                    tenantId, info.ProductId, info.OriginalTransactionId, expires, info.Environment, tenant.TrialEndsAt);

                return await GetSubscriptionStatusAsync(tenantId, includePaymentLink: false);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error activating Apple subscription for tenant {TenantId}", tenantId);
                return ServiceResult<SubscriptionStatusDto>.Fail("Error al activar la suscripción de Apple");
            }
        }

        public async Task<ServiceResult<bool>> ProcessAppleNotificationAsync(string signedPayload)
        {
            try
            {
                var notification = _appleService.DecodeNotification(signedPayload);
                if (notification?.Transaction?.OriginalTransactionId == null)
                {
                    _logger.LogWarning("Apple notification could not be decoded or had no transaction");
                    return ServiceResult<bool>.Ok(true);
                }

                // Harden: this webhook is anonymous, so do NOT trust the payload to
                // change billing state. Re-fetch the authoritative transaction from
                // Apple over TLS and act on that. If it can't be verified (or Apple
                // isn't configured), ignore the notification.
                if (!_appleService.IsConfigured)
                {
                    _logger.LogWarning("Apple not configured; ignoring notification {Type}", notification.NotificationType);
                    return ServiceResult<bool>.Ok(true);
                }

                var notifiedTxId = notification.Transaction.TransactionId;
                AppleTransactionInfo? authoritative = string.IsNullOrEmpty(notifiedTxId)
                    ? null
                    : await _appleService.GetTransactionInfoAsync(notifiedTxId);

                if (authoritative == null)
                {
                    _logger.LogWarning("Apple notification {Type}: transaction {Tx} not verifiable with Apple — ignored",
                        notification.NotificationType, notifiedTxId);
                    return ServiceResult<bool>.Ok(true);
                }
                if (!string.IsNullOrEmpty(_appleService.BundleId) &&
                    !string.Equals(authoritative.BundleId, _appleService.BundleId, StringComparison.OrdinalIgnoreCase))
                {
                    _logger.LogWarning("Apple notification bundleId mismatch ({Got}) — ignored", authoritative.BundleId);
                    return ServiceResult<bool>.Ok(true);
                }

                // Trust the authoritative transaction for all downstream state.
                var tx = authoritative;
                var originalTxId = tx.OriginalTransactionId;

                // The webhook runs without a tenant (the route is outside tenant resolution):
                // the business is correlated by the Apple original transaction id.
                var subscription = await _context.Subscriptions
                    .IgnoreQueryFilters()
                    .Where(s => s.AppleOriginalTransactionId == originalTxId)
                    .OrderByDescending(s => s.CreatedAt)
                    .FirstOrDefaultAsync();

                if (subscription == null)
                {
                    // Add-ons y créditos comprados in-app no son suscripciones: un reembolso los revierte.
                    var notifType = notification.NotificationType?.ToUpperInvariant();
                    if ((notifType == "REFUND" || notifType == "REVOKE") &&
                        await _storePurchases.ProcessAppleRefundAsync(tx.TransactionId))
                    {
                        return ServiceResult<bool>.Ok(true);
                    }

                    _logger.LogInformation(
                        "Apple notification {Type} for unknown originalTx {OTx} — ignored",
                        notification.NotificationType, originalTxId);
                    return ServiceResult<bool>.Ok(true);
                }

                var tenant = await _context.Tenants.FindAsync(subscription.TenantId);
                var type = notification.NotificationType?.ToUpperInvariant();
                var expires = tx.ExpiresDate;
                var now = DateTime.UtcNow;

                switch (type)
                {
                    case "SUBSCRIBED":
                    case "DID_RENEW":
                    case "DID_CHANGE_RENEWAL_PREF":
                    case "OFFER_REDEEMED":
                        if (tx.RevocationDate.HasValue || !expires.HasValue || expires.Value <= now)
                        {
                            _logger.LogInformation("Apple notification {Type}: transaction {Tx} is not current — no state change",
                                type, tx.TransactionId);
                            break;
                        }

                        LinkAppleTransaction(subscription, tx, expires.Value);
                        subscription.NextPaymentDate = Later(subscription.NextPaymentDate, expires.Value);
                        if (tenant != null)
                        {
                            tenant.TrialEndsAt = Later(tenant.TrialEndsAt, expires.Value);
                            tenant.UpdatedAt = now;
                        }

                        SubscriptionPlan? plan = null;
                        if (!tx.IsSandbox)
                        {
                            plan = await ResolveApplePlanAsync(tx.ProductId);
                            if (plan != null)
                            {
                                subscription.PlanType = plan.Code;
                                subscription.MonthlyAmount = plan.Price;
                                if (tenant != null) tenant.SubscriptionPlanId = plan.Id;
                            }
                            if (subscription.Status != "active") subscription.ActivatedAt = now;
                            subscription.Status = "active";
                            subscription.IsTrialPeriod = false;
                            if (tenant != null) tenant.Status = "active";
                        }

                        await RecordApplePaymentAsync(subscription, tx, plan);
                        break;

                    case "EXPIRED":
                    case "GRACE_PERIOD_EXPIRED":
                        if (await AccessOutlivesAppleAsync(tx, subscription, tenant))
                        {
                            _logger.LogInformation("Apple notification {Type} for tenant {TenantId}: access runs further — kept",
                                type, subscription.TenantId);
                            break;
                        }
                        // Only the subscription: suspending the tenant would make it unresolvable
                        // ("Tenant not found") and the owner could not log in to subscribe again.
                        subscription.Status = "expired";
                        break;

                    case "REFUND":
                    case "REVOKE":
                        await MarkApplePaymentRefundedAsync(tx);
                        if (await AccessOutlivesAppleAsync(tx, subscription, tenant))
                        {
                            _logger.LogInformation("Apple notification {Type} for tenant {TenantId}: access runs further — kept",
                                type, subscription.TenantId);
                            break;
                        }
                        subscription.Status = "cancelled";
                        subscription.CancelledAt = now;
                        // The refunded period no longer grants access (the middleware falls back to TrialEndsAt).
                        if (subscription.NextPaymentDate > now) subscription.NextPaymentDate = now;
                        if (tenant != null && tenant.TrialEndsAt > now)
                        {
                            tenant.TrialEndsAt = now;
                            tenant.UpdatedAt = now;
                        }
                        break;

                    case "DID_CHANGE_RENEWAL_STATUS":
                        // Auto-renew toggled. Access continues until expiry — just
                        // keep the expiry fresh if Apple sent one.
                        if (expires.HasValue) subscription.AppleExpiresAt = expires;
                        break;

                    default:
                        _logger.LogInformation("Apple notification {Type} — no state change", type);
                        break;
                }

                subscription.UpdatedAt = now;
                await _context.SaveChangesAsync();

                _logger.LogInformation(
                    "Processed Apple notification {Type} for tenant {TenantId} (originalTx {OTx}, environment {Env})",
                    type, subscription.TenantId, originalTxId, tx.Environment);

                return ServiceResult<bool>.Ok(true);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error processing Apple notification");
                return ServiceResult<bool>.Fail("Error procesando notificación de Apple");
            }
        }

        /// <summary>
        /// App Store product ids are com.ericfrick.turnospro.&lt;code&gt;.mensual; the code segment
        /// matches SubscriptionPlan.Code (e.g. "pro" → Pro viejo, "pro_v2" → Pro). Null for unknown products.
        /// Sin filtrar IsActive: un plan que ya no se ofrece igual tiene que renovar a quien lo compró.
        /// </summary>
        private async Task<SubscriptionPlan?> ResolveApplePlanAsync(string? productId)
        {
            var parts = (productId ?? string.Empty).Split('.');
            if (parts.Length < 5)
            {
                _logger.LogWarning("Apple product {Product} does not follow <bundle>.<plan>.<period>", productId);
                return null;
            }

            var code = parts[^2].ToLowerInvariant();
            var plan = await _context.SubscriptionPlans.FirstOrDefaultAsync(p => p.Code == code);
            if (plan == null)
                _logger.LogWarning("Apple product {Product} has no plan with code {Code}", productId, code);
            return plan;
        }

        private static void LinkAppleTransaction(Subscription subscription, AppleTransactionInfo tx, DateTime expires)
        {
            var sameSubscription = subscription.AppleOriginalTransactionId == tx.OriginalTransactionId;
            subscription.PaidViaApple = true;
            subscription.AppleOriginalTransactionId = tx.OriginalTransactionId;
            subscription.AppleTransactionId = tx.TransactionId;
            subscription.AppleProductId = tx.ProductId;
            // Out-of-order notifications must not move the Apple expiry back.
            subscription.AppleExpiresAt = sameSubscription ? Later(subscription.AppleExpiresAt, expires) : expires;
            subscription.UpdatedAt = DateTime.UtcNow;
        }

        /// <summary>
        /// Records the App Store charge once per Apple transaction (verify, restores, retries and
        /// DID_RENEW notifications can all deliver the same one). Amount is what Apple charged, in
        /// the App Store currency (logged), falling back to the plan price.
        /// </summary>
        private async Task RecordApplePaymentAsync(Subscription subscription, AppleTransactionInfo tx, SubscriptionPlan? plan)
        {
            if (string.IsNullOrEmpty(tx.TransactionId)) return;

            var alreadyRecorded = await _context.SubscriptionPayments.AnyAsync(p =>
                p.PaymentMethod == ApplePaymentMethod && p.MercadoPagoPaymentId == tx.TransactionId);
            if (alreadyRecorded) return;

            _context.SubscriptionPayments.Add(new SubscriptionPayment
            {
                TenantId = subscription.TenantId,
                SubscriptionId = subscription.Id,
                MercadoPagoPaymentId = tx.TransactionId,
                Amount = tx.Price ?? plan?.Price ?? subscription.MonthlyAmount,
                Status = tx.IsSandbox ? "sandbox" : "approved",
                PaymentDate = tx.PurchaseDate ?? DateTime.UtcNow,
                PaymentMethod = ApplePaymentMethod,
                CreatedAt = DateTime.UtcNow
            });

            _logger.LogInformation(
                "Apple payment recorded for tenant {TenantId}: tx {Tx}, {Amount} {Currency} ({Env})",
                subscription.TenantId, tx.TransactionId, tx.Price, tx.Currency, tx.Environment);
        }

        private async Task MarkApplePaymentRefundedAsync(AppleTransactionInfo tx)
        {
            if (string.IsNullOrEmpty(tx.TransactionId)) return;
            var payment = await _context.SubscriptionPayments.FirstOrDefaultAsync(p =>
                p.PaymentMethod == ApplePaymentMethod && p.MercadoPagoPaymentId == tx.TransactionId);
            if (payment != null) payment.Status = "refunded";
        }

        /// <summary>
        /// True when an Apple expiry or refund must not cut access: sandbox transactions, or a
        /// business whose access runs past the Apple period (paid on the web, or with a card
        /// authorized in Mercado Pago).
        /// </summary>
        private async Task<bool> AccessOutlivesAppleAsync(AppleTransactionInfo tx, Subscription subscription, Tenant? tenant)
        {
            if (tx.IsSandbox) return true;

            var appleEnds = Later(subscription.AppleExpiresAt, tx.ExpiresDate ?? DateTime.UtcNow);
            if (tenant?.TrialEndsAt.HasValue == true && tenant.TrialEndsAt.Value > appleEnds) return true;

            return await _context.TenantPreapprovals
                .IgnoreQueryFilters()
                .AnyAsync(p => p.TenantId == subscription.TenantId && p.Status == "authorized");
        }

        private static DateTime Later(DateTime? current, DateTime candidate) =>
            current.HasValue && current.Value > candidate ? current.Value : candidate;
    }
}
