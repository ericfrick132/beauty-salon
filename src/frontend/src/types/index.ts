export interface ThemeConfiguration {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  errorColor: string;
  warningColor: string;
  infoColor: string;
  successColor: string;
  textPrimaryColor: string;
  textSecondaryColor: string;
  borderColor: string;
  fontFamily: string;
  /** Tipografía de títulos del look del rubro (config/businessLooks.ts). */
  headingFontFamily?: string | null;
  borderRadius: number;
  useShadows: boolean;
  autoContrastText: boolean;
}

export interface TenantConfig {
  tenantId: string;
  businessName: string;
  /** false = el negocio se ocultó del directorio público: su página de reservas va con noindex. */
  isListed?: boolean;
  /** Rubro elegido en el onboarding (barberia, salon_belleza…): fotos y look del panel y la página pública. */
  businessKind?: string | null;
  vertical: 'barbershop' | 'beautysalon' | 'aesthetics';
  /** Zona IANA del negocio (las viejas guardadas como "-3" vuelven ya convertidas). */
  timezone: string;
  /** País del negocio (AR, UY, MX, ES). Sin país = Argentina. */
  country?: string;
  currency?: string;
  locale?: string;
  dialCode?: string;
  documentLabel?: string;
  phonePlaceholder?: string;
  /** Features que existen solo en algunos países (ARCA, Chytapay, detección de transferencias = AR). */
  countryFeatures?: {
    arcaInvoicing: boolean;
    chytapay: boolean;
    transferDetection: boolean;
    /** 'oauth' (AR), 'credentials' (UY/MX) o 'none' (ES). Backends viejos no lo mandan → país. */
    mercadoPagoConnect?: 'oauth' | 'credentials' | 'none';
    stripeDeposits?: boolean;
    platformBilling?: 'mercadopago' | 'stripe';
    platformCurrency?: string;
  };
  theme: ThemeConfiguration;
  features: {
    onlinePayment: boolean;
    smsReminders: boolean;
    loyaltyProgram: boolean;
    multiLocation: boolean;
  };
  terminology: {
    employee: string;
    customer: string;
    service: string;
    booking: string;
  };
  /** Set once the user finishes /completar-perfil. Null = redirect to wizard. */
  onboardingCompletedAt?: string | null;
  /** Prefill from previous wizard runs; null before onboarding. */
  ownerName?: string | null;
  logoUrl?: string | null;
}

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

export interface Service {
  id: string;
  categoryId?: string;
  category?: { id: string; name: string } | null;
  name: string;
  description?: string;
  durationMinutes: number;
  price: number;
  isActive: boolean;
  createdAt: string;
}

export interface Employee {
  id: string;
  userId?: string;
  name: string;
  email?: string;
  phone?: string;
  employeeType: string;
  specialties?: string;
  workingHours?: string;
  commissionPercentage: number;
  serviceCommissionPercentage?: number;
  productCommissionPercentage?: number;
  fixedSalary: number;
  paymentMethod: string;
  canPerformServices: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface Customer {
  id: string;
  firstName: string;
  lastName?: string;
  email?: string;
  phone: string;
  birthDate?: string;
  notes?: string;
  tags?: string[];
  createdAt: string;
}

export interface Booking {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  employeeId: string;
  employeeName: string;
  serviceId: string;
  serviceName: string;
  startTime: string;
  endTime: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
  price?: number;
  notes?: string;
  hasPayment?: boolean;
  isPaymentSuccessful?: boolean;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}
