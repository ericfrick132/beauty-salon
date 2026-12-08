import { brand } from '@/app/(lib)/brand';
import { pricingContent } from '@/app/(lib)/content';
import { APP_STORE_URL, PLAY_STORE_URL, appOperatingSystems } from '@/app/(lib)/stores';

/** Un Offer por plan (Gratuito, Plus, Advance, Pro), precio mensual. */
export function planOffers(
  currency: string,
  priceOf: (ars: number) => number = (ars) => ars,
  taglineOf: (code: string) => string | undefined = () => undefined,
) {
  return pricingContent.plans.map((p) => ({
    '@type': 'Offer',
    name: `Plan ${p.name}`,
    description: taglineOf(p.code) ?? p.tagline,
    price: String(p.price === 0 ? 0 : priceOf(p.price)),
    priceCurrency: currency,
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: String(p.price === 0 ? 0 : priceOf(p.price)),
      priceCurrency: currency,
      unitCode: 'MON',
      referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' },
    },
  }));
}

const ORG_ID = `${brand.brand_domain}/#organization`;

/**
 * TurnosPro como marca. sameAs: solo perfiles que son nuestros (Instagram @turnos.pro, la página de Facebook y
 * las fichas de las tiendas; Google Play cuando tenga ficha pública). El LinkedIn es de EFCloud, la empresa.
 */
export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: brand.brand_name,
    alternateName: 'Turnos Pro',
    description: 'TurnosPro, sistema de turnos online para negocios que trabajan con turnos: peluquerías, barberías, estética, consultorios y más.',
    url: brand.brand_domain,
    logo: `${brand.brand_domain}${brand.logo_url}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Buenos Aires', addressCountry: 'AR' },
    areaServed: ['AR', 'UY', 'MX', 'ES'],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: brand.support_email,
        telephone: brand.support_phone,
        areaServed: 'AR',
        availableLanguage: 'es',
      },
    ],
    sameAs: [brand.instagram_url, brand.facebook_url, APP_STORE_URL, ...(PLAY_STORE_URL ? [PLAY_STORE_URL] : [])],
    parentOrganization: { '@type': 'Organization', name: 'EFCloud', url: 'https://efcloud.tech', sameAs: [brand.linkedin_url] },
  };
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'TurnosPro',
    alternateName: 'TurnosPro, sistema de turnos online',
    url: `${brand.brand_domain}/`,
    inLanguage: brand.lang,
    publisher: { '@id': ORG_ID },
  };
}

/** El sistema web (panel + página de reservas de cada negocio), con un Offer por plan en ARS. */
export function softwareAppSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: brand.brand_name,
    description: 'Sistema de turnos online: página de reservas propia, señas con Mercado Pago, recordatorios y confirmación por WhatsApp, agenda por profesional y métricas.',
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'Sistema de turnos online',
    operatingSystem: 'Web',
    inLanguage: brand.lang,
    offers: planOffers('ARS'),
    url: `${brand.brand_domain}${brand.marketing_path}`,
    publisher: { '@id': ORG_ID },
    featureList: [
      'Plan Gratuito para siempre, sin tarjeta',
      'Página de reservas propia (tunegocio.turnos-pro.com)',
      'Señas con Mercado Pago en la cuenta del negocio',
      'Recordatorios y confirmación por WhatsApp desde el número del negocio (desde Plus)',
      'Asistente por menú en WhatsApp (add-on)',
      'Agenda por profesional',
      'Turnos recurrentes (desde Advance)',
      'Cupones de descuento (desde Advance)',
      'Ficha e historial de clientes (Pro)',
      'Métricas y reportes',
    ],
  };
}

/** App del negocio (iPhone y, cuando tenga ficha pública, Android). Gratis de descargar: el plan se paga aparte. */
export function mobileAppSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'MobileApplication',
    name: 'TurnosPro',
    description: 'App de TurnosPro para el dueño del negocio: agenda del día, turnos nuevos y bloqueos, clientes, servicios, equipo, cobros y avisos al instante cuando entra o se cancela un turno.',
    operatingSystem: appOperatingSystems().join(', '),
    applicationCategory: 'BusinessApplication',
    inLanguage: 'es',
    installUrl: [APP_STORE_URL, ...(PLAY_STORE_URL ? [PLAY_STORE_URL] : [])],
    downloadUrl: [APP_STORE_URL, ...(PLAY_STORE_URL ? [PLAY_STORE_URL] : [])],
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'ARS' },
    publisher: { '@id': ORG_ID },
  };
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  } as const;
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: new URL(it.path, brand.brand_domain).toString(),
    })),
  } as const;
}
