import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { stopAnalyticsIfPrivate } from './utils/funnelTracking';
import { Provider } from 'react-redux';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { es } from 'date-fns/locale';
import { store } from './store';
import { setUser } from './store/slices/authSlice';
import { TenantProvider } from './contexts/TenantContext';
import { createTurnosProTheme } from './theme/theme';
import { TenantConfig, ThemeConfiguration } from './types';
import { tenantApi } from './services/api';
import api from './services/api';
import LoadingScreen from './components/common/LoadingScreen';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import SuperAdminLogin from './pages/SuperAdminLogin';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import SuperAdminPlans from './pages/SuperAdminPlans';
import SuperAdminWhatsApp from './pages/SuperAdminWhatsApp';
import SuperAdminAddons from './pages/SuperAdminAddons';
import SuperAdminPayments from './pages/admin/SuperAdminPayments';
import SuperAdminEmails from './pages/admin/SuperAdminEmails';
import TrackingDashboard from './pages/TrackingDashboard';
import MessagePackagesAdmin from './pages/admin/MessagePackagesAdmin';
import NewBooking from './pages/NewBooking';
import Calendar from './pages/Calendar';
import Customers from './pages/Customers';
import RecurringBookings from './pages/RecurringBookings';
import TrackingSettings from './pages/TrackingSettings';
import NewCustomer from './pages/NewCustomer';
import Services from './pages/Services';
import Reports from './pages/Reports';
import BookingPage from './pages/public/BookingPage';
import TenantLanding from './pages/public/TenantLanding';
import InvitationPage from './pages/public/InvitationPage';
import SelfRegistration from './pages/SelfRegistration';
import RegisterCode from './pages/RegisterCode';
import Payments from './pages/Payments';
import Employees from './pages/Employees';
import FinancialReports from './pages/FinancialReports';
import Payroll from './pages/Payroll';
import ThemeSettings from './pages/ThemeSettings';
import MercadoPagoSettings from './pages/MercadoPagoSettings';
import StripeSettings from './pages/StripeSettings';
import ChytapaySettings from './pages/ChytapaySettings';
import Settings from './pages/Settings';
import SubscriptionPlans from './pages/SubscriptionPlans';
import SubscriptionSuccess from './pages/SubscriptionSuccess';
import SubscriptionManagement from './pages/SubscriptionManagement';
import SalesPOS from './pages/SalesPOS';
import Products from './pages/Products';
import SalesHistory from './pages/SalesHistory';
import InvoicingPage from './pages/InvoicingPage';
import MessagingCredits from './pages/MessagingCredits';
import MessagingSettings from './pages/MessagingSettings';
import WhatsAppSettings from './pages/WhatsAppSettings';
import ConfirmationBot from './pages/ConfirmationBot';
import TransferDetection from './pages/TransferDetection';
import BookingCoupons from './pages/BookingCoupons';
import Expenses from './pages/Expenses';
import BookingFormFields from './pages/BookingFormFields';
import WhatsAppBot from './pages/WhatsAppBot';
import AiAgent from './pages/AiAgent';
import MessageHistory from './pages/MessageHistory';
import MessagingHub from './pages/MessagingHub';
import TeamUsers from './pages/TeamUsers';
import RecurringSubscription from './pages/RecurringSubscription';
import TenantsManagement from './pages/TenantsManagement';
import Blocks from './pages/Blocks';
import LoginRedirect from './pages/LoginRedirect';
import CompletarPerfil from './pages/CompletarPerfil';
import { AdminLayout } from './components/layouts/AdminLayout';
import { SubscriptionProvider } from './contexts/SubscriptionContext';
import CountryFeatureGate from './components/common/CountryFeatureGate';

/**
 * Clarity/GA4 se cargan en index.html solo si la página arranca en una ruta pública del apex.
 * Si después la SPA navega a una ruta privada (panel, onboarding), cortamos los dos.
 */
function AnalyticsRouteGuard() {
  const { pathname } = useLocation();
  useEffect(() => {
    stopAnalyticsIfPrivate(pathname);
  }, [pathname]);
  return null;
}

/**
 * /empezar era la pantalla de la tarjeta para la prueba de 7 días. Con freemium no hay prueba: los links
 * viejos (mails, WhatsApp, apps) caen en los planes, conservando ?plan= como plan a resaltar.
 */
function EmpezarRedirect() {
  const { search } = useLocation();
  const plan = new URLSearchParams(search).get('plan');
  return <Navigate to={plan ? `/subscription/plans?highlight=${encodeURIComponent(plan)}` : '/subscription/plans'} replace />;
}

function App() {
  const [tenantConfig, setTenantConfig] = useState<TenantConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    handleLoginToken();
    handleImpersonationToken();
    loadTenantConfiguration();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-login for a NORMAL user arriving on a (possibly new) subdomain — e.g. after
  // the onboarding renames the tenant and redirects to the pretty subdomain. This is
  // NOT impersonation: it just rehydrates the user's own session in the new origin,
  // because localStorage is per-origin and the token doesn't cross subdomains.
  const handleLoginToken = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const loginToken = urlParams.get('loginToken');
    if (!loginToken) return;

    localStorage.setItem('authToken', loginToken);
    try {
      const payload = JSON.parse(atob(loginToken.split('.')[1]));
      const role =
        payload.role ||
        payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
        '';
      const email =
        payload.email ||
        payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] ||
        '';
      const id =
        payload.sub ||
        payload.nameid ||
        payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ||
        '';
      const user = {
        id,
        email,
        firstName: payload.first_name || '',
        lastName: payload.last_name || '',
        role,
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem('user', JSON.stringify(user));
      store.dispatch(setUser(user as any));
    } catch (e) {
      console.warn('Could not decode login JWT', e);
    }

    const newUrl = new URL(window.location.href);
    newUrl.searchParams.delete('loginToken');
    window.history.replaceState({}, '', newUrl.toString());
  };

  const handleImpersonationToken = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const impersonationToken = urlParams.get('impersonationToken');

    if (impersonationToken) {
      // Store the impersonation token as the auth token
      localStorage.setItem('authToken', impersonationToken);

      // Build a minimal `user` from the JWT so role-aware UI gating works
      // (sin esto, el sidebar trata al impersonado como sin rol y oculta items admin).
      try {
        const payload = JSON.parse(atob(impersonationToken.split('.')[1]));
        const role =
          payload.role ||
          payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
          '';
        const email =
          payload.email ||
          payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] ||
          '';
        const id =
          payload.sub ||
          payload.nameid ||
          payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ||
          '';
        const impersonatedUser = {
          id,
          email,
          firstName: payload.first_name || '',
          lastName: payload.last_name || '',
          role,
          isActive: true,
          createdAt: new Date().toISOString(),
        };
        localStorage.setItem('user', JSON.stringify(impersonatedUser));
        store.dispatch(setUser(impersonatedUser as any));
      } catch (e) {
        console.warn('Could not decode impersonation JWT', e);
      }

      // Clean up the URL by removing the token parameter
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('impersonationToken');
      window.history.replaceState({}, '', newUrl.toString());
    }
  };

  const isMainDomain = () => {
    const hostname = window.location.hostname;
    // Solo el dominio principal exacto (sin subdominio) es considerado main domain
    // Los subdominios (ej: cliente.turnos-pro.com) y localhost van directo a /login
    return hostname === 'turnos-pro.com' || hostname === 'www.turnos-pro.com';
  };

  const loadTenantConfiguration = async () => {
    try {
      // Verificar si es una ruta de super admin
      if (window.location.pathname.startsWith('/super-admin')) {
        setLoading(false);
        return;
      }

      // Check if we're on the main domain (for landing page or registration)
      if (isMainDomain() && (window.location.pathname === '/' || window.location.pathname === '/login' || window.location.pathname === '/register' || window.location.pathname.startsWith('/register/') || window.location.pathname === '/forgot-password' || window.location.pathname === '/reset-password')) {
        // We're on the main domain, no tenant config needed
        setLoading(false);
        return;
      }

      const config = await tenantApi.getConfig();
      
      // Only try to load theme configuration if user is authenticated
      const authToken = localStorage.getItem('authToken');
      if (authToken && !window.location.pathname.startsWith('/login')) {
        try {
          const themeResponse = await api.get('/ThemeConfiguration');
          if (themeResponse.data?.data) {
            config.theme = themeResponse.data.data;
          }
        } catch (themeError) {
          console.log('Theme endpoint not available, using tenant config theme');
        }
      }
      
      setTenantConfig(config);
      applyTheme(config.theme);
      document.title = config.businessName || 'Turnos Pro';
      // Un negocio que se ocultó del directorio de TurnosPro (Configuración → General) no quiere aparecer en Google:
      // su página de reservas sale con noindex. El login y el panel ya van con X-Robots-Tag desde nginx.
      if (config.isListed === false) {
        let robots = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
        if (!robots) {
          robots = document.createElement('meta');
          robots.name = 'robots';
          document.head.appendChild(robots);
        }
        robots.content = 'noindex';
      }
      
      // Cambiar favicon basado en el vertical
      const favicon = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
      if (favicon) {
        favicon.href = `/assets/${config.vertical}/favicon.ico`;
      }
      
    } catch (error) {
      console.error('Failed to load tenant configuration:', error);
      console.log('Current hostname:', window.location.hostname);
      
      // If we're on main domain and API fails, still allow access to landing/register
      if (isMainDomain() && (window.location.pathname === '/' || window.location.pathname === '/login' || window.location.pathname === '/register' || window.location.pathname.startsWith('/register/') || window.location.pathname === '/forgot-password' || window.location.pathname === '/reset-password')) {
        setLoading(false);
        return;
      }
      
      // Detectar el vertical basado en el hostname si la API falla
      let detectedVertical: 'barbershop' | 'beautysalon' | 'aesthetics' = 'barbershop';
      // Accessible, neutral defaults for all verticals
      let defaultTheme: ThemeConfiguration = {
        primaryColor: '#2563EB',        // blue-600
        secondaryColor: '#0EA5E9',      // sky-500
        accentColor: '#10B981',         // emerald-500
        backgroundColor: '#F8FAFC',     // slate-50
        surfaceColor: '#FFFFFF',
        errorColor: '#DC2626',          // red-600
        warningColor: '#F59E0B',        // amber-500
        infoColor: '#2563EB',           // match primary
        successColor: '#16A34A',        // green-600
        textPrimaryColor: '#0F172A',    // slate-900
        textSecondaryColor: '#475569',  // slate-600
        borderColor: '#E5E7EB',         // gray-200
        fontFamily: '"Space Grotesk", Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"',
        borderRadius: 8,
        useShadows: true,
        autoContrastText: true
      };

      if (window.location.hostname.includes('beautysalon') || 
          window.location.hostname.includes('beauty') ||
          window.location.hostname.includes('salon')) {
        detectedVertical = 'beautysalon';
      } else if (window.location.hostname.includes('aesthetics') || 
                 window.location.hostname.includes('spa')) {
        detectedVertical = 'aesthetics';
      }

      setTenantConfig({
        tenantId: '',
        businessName: detectedVertical === 'beautysalon' ? 'Salón de Belleza' : 
                     detectedVertical === 'aesthetics' ? 'Centro de Estética' : 'Turnos Pro',
        vertical: detectedVertical,
        timezone: 'America/Argentina/Buenos_Aires',
        theme: defaultTheme,
        features: {
          onlinePayment: true,
          smsReminders: true,
          loyaltyProgram: false,
          multiLocation: false
        },
        terminology: {
          employee: detectedVertical === 'beautysalon' ? 'Estilista' : 
                       detectedVertical === 'aesthetics' ? 'Esteticista' : 'Empleado',
          customer: 'Cliente',
          service: 'Servicio',
          booking: detectedVertical === 'beautysalon' ? 'Cita' : 
                  detectedVertical === 'aesthetics' ? 'Reserva' : 'Turno'
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const applyTheme = (theme: TenantConfig['theme']) => {
    const root = document.documentElement;
    
    // Colores principales
    root.style.setProperty('--color-primary', theme.primaryColor);
    root.style.setProperty('--color-secondary', theme.secondaryColor);
    root.style.setProperty('--color-accent', theme.accentColor);
    
    // Colores de fondo
    root.style.setProperty('--color-background', theme.backgroundColor || '#ffffff');
    root.style.setProperty('--color-surface', theme.surfaceColor || '#f5f5f5');
    
    // Colores de estado
    root.style.setProperty('--color-error', theme.errorColor || '#f44336');
    root.style.setProperty('--color-warning', theme.warningColor || '#ff9800');
    root.style.setProperty('--color-info', theme.infoColor || '#2196f3');
    root.style.setProperty('--color-success', theme.successColor || '#4caf50');
    
    // Colores de texto
    root.style.setProperty('--color-text-primary', theme.textPrimaryColor || '#000000');
    root.style.setProperty('--color-text-secondary', theme.textSecondaryColor || '#666666');
    
    // Colores de borde
    root.style.setProperty('--color-border', theme.borderColor || '#e0e0e0');
    
    // Fuentes
    if (theme.fontFamily) {
      const fontName = theme.fontFamily.split(',')[0].trim();
      if (fontName !== 'Roboto' && fontName !== 'Inter') {
        const link = document.createElement('link');
        link.href = `https://fonts.googleapis.com/css2?family=${fontName.replace(' ', '+')}&display=swap`;
        link.rel = 'stylesheet';
        document.head.appendChild(link);
      }
      root.style.setProperty('--font-family', theme.fontFamily);
    }
    
    // Radio de borde
    root.style.setProperty('--border-radius', `${theme.borderRadius || 8}px`);
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <Provider store={store}>
      <TenantProvider config={tenantConfig}>
        <ThemeProvider theme={createTurnosProTheme(tenantConfig || undefined)}>
          <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={es}>
            <CssBaseline />
            <Router>
              <AnalyticsRouteGuard />
              <SubscriptionProvider>
              <Routes>
                {/* Rutas Super Admin */}
                <Route path="/super-admin/login" element={<SuperAdminLogin />} />
                <Route path="/super-admin/dashboard" element={<SuperAdminDashboard />} />
                <Route path="/super-admin/message-packages" element={<MessagePackagesAdmin />} />
                <Route path="/super-admin/tenants" element={<TenantsManagement />} />
                <Route path="/super-admin/plans" element={<SuperAdminPlans />} />
                <Route path="/super-admin/payments" element={<SuperAdminPayments />} />
                <Route path="/super-admin/emails" element={<SuperAdminEmails />} />
                <Route path="/super-admin/marketing" element={<TrackingDashboard />} />
                <Route path="/super-admin/whatsapp" element={<SuperAdminWhatsApp />} />
                <Route path="/super-admin/addons" element={<SuperAdminAddons />} />

                {/* Main Domain Routes - Landing Page */}
                {isMainDomain() ? (
                  <>
                    <Route path="/login" element={<LoginRedirect />} />
                    <Route path="/register" element={<RegisterCode />} />
                    <Route path="/register/confirm" element={<SelfRegistration />} />
                    <Route path="/invitation/:token" element={<InvitationPage />} />
                    <Route path="/subscription/success" element={<SubscriptionSuccess />} />
                    {/* Auth por token: funcionan en el apex sin tenant (el token lleva el tenant). */}
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />
                  </>
                ) : (
                  <>
                    {/* Tenant Subdomain Routes */}
                    <Route path="/" element={<TenantLanding />} />
                    <Route path="/book" element={<BookingPage />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />
                    <Route path="/invitation/:token" element={<InvitationPage />} />
                    <Route path="/subscription/plans" element={<SubscriptionPlans />} />
                    <Route path="/subscription/success" element={<SubscriptionSuccess />} />
                    {/* Link que manda el backend por WhatsApp/email: nunca tuvo pantalla propia, va a los planes. */}
                    <Route path="/subscription/upgrade" element={<Navigate to="/subscription/plans" replace />} />
                    {/* Catch-all: cualquier link roto cae en la landing del tenant
                        en vez de una pantalla blanca. */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </>
                )}
                
                {/* Onboarding wizard: full-screen, NO admin layout.
                    Authenticated but shown before the user sees the dashboard. */}
                <Route path="/completar-perfil" element={<CompletarPerfil />} />
                {/* Links viejos de la prueba con tarjeta: ahora van a los planes (freemium, sin prueba). */}
                <Route path="/empezar" element={<EmpezarRedirect />} />

                {/* Rutas Admin con Layout */}
                <Route element={<AdminLayout />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/calendar" element={<Calendar />} />
                  <Route path="/blocks" element={<Blocks />} />
                  <Route path="/bookings/new" element={<NewBooking />} />
                  <Route path="/new-booking" element={<NewBooking />} />
                  <Route path="/recurring-bookings" element={<RecurringBookings />} />
                  <Route path="/customers" element={<Customers />} />
                  <Route path="/customers/new" element={<NewCustomer />} />
                  <Route path="/services" element={<Services />} />
                  <Route path="/reports" element={<Reports />} />
                  <Route path="/payments" element={<Payments />} />
                  <Route path="/employees" element={<Employees />} />
                  <Route path="/professionals" element={<Employees />} />
                  <Route path="/payroll" element={<Payroll />} />
                  <Route path="/financial-reports" element={<FinancialReports />} />
                  <Route path="/pos" element={<SalesPOS />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/sales-history" element={<SalesHistory />} />
                  <Route path="/invoicing" element={<CountryFeatureGate feature="arcaInvoicing"><InvoicingPage /></CountryFeatureGate>} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/coupons" element={<BookingCoupons />} />
                  <Route path="/expenses" element={<Expenses />} />
                  <Route path="/booking-form-fields" element={<BookingFormFields />} />
                  <Route path="/settings/tracking" element={<TrackingSettings />} />
                  <Route path="/theme-settings" element={<ThemeSettings />} />
                  <Route path="/mercadopago-settings" element={<MercadoPagoSettings />} />
                  <Route path="/stripe-settings" element={<StripeSettings />} />
                  <Route path="/chytapay-settings" element={<CountryFeatureGate feature="chytapay"><ChytapaySettings /></CountryFeatureGate>} />
                  <Route path="/subscription" element={<SubscriptionManagement />} />
                  <Route path="/subscription/recurring" element={<RecurringSubscription />} />
                  <Route path="/platform-subscription" element={<Navigate to="/subscription" replace />} />
                  <Route path="/team" element={<TeamUsers />} />
                  <Route path="/messaging" element={<MessagingHub />} />
                  <Route path="/messaging/credits" element={<MessagingCredits />} />
                  <Route path="/messaging/settings" element={<MessagingSettings />} />
                  <Route path="/messaging/history" element={<MessageHistory />} />
                  <Route path="/whatsapp" element={<WhatsAppSettings />} />
                  <Route path="/confirmation-bot" element={<ConfirmationBot />} />
                  <Route path="/transfer-detection" element={<CountryFeatureGate feature="transferDetection"><TransferDetection /></CountryFeatureGate>} />
                  <Route path="/whatsapp-bot" element={<WhatsAppBot />} />
                  <Route path="/agente-ia" element={<AiAgent />} />
                </Route>
              </Routes>
              </SubscriptionProvider>
            </Router>
          </LocalizationProvider>
        </ThemeProvider>
      </TenantProvider>
    </Provider>
  );
}

export default App;
