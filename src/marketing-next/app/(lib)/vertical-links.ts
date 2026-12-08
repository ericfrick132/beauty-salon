// Registro liviano de las landings por vertical. Lo importan componentes cliente
// (BusinessTypes, Footer) sin arrastrar todo el copy de verticals.ts al bundle.
export type VerticalLink = { slug: string; path: string; label: string; businessTypeLabel: string };

export const verticalLinks: VerticalLink[] = [
  { slug: 'sistema-de-turnos-para-peluquerias', path: '/sistema-de-turnos-para-peluquerias', label: 'Peluquerías', businessTypeLabel: 'Peluquerías' },
  { slug: 'sistema-de-turnos-para-barberias', path: '/sistema-de-turnos-para-barberias', label: 'Barberías', businessTypeLabel: 'Barberías' },
  { slug: 'sistema-de-turnos-para-centros-de-estetica', path: '/sistema-de-turnos-para-centros-de-estetica', label: 'Centros de estética', businessTypeLabel: 'Estética' },
  { slug: 'sistema-de-turnos-para-consultorios', path: '/sistema-de-turnos-para-consultorios', label: 'Consultorios', businessTypeLabel: 'Consultorios' },
  { slug: 'sistema-de-turnos-para-manicuras', path: '/sistema-de-turnos-para-manicuras', label: 'Salones de uñas', businessTypeLabel: 'Uñas' },
  { slug: 'sistema-de-turnos-para-spa', path: '/sistema-de-turnos-para-spa', label: 'Spa y masajes', businessTypeLabel: 'Spa' },
  { slug: 'sistema-de-turnos-para-psicologos', path: '/sistema-de-turnos-para-psicologos', label: 'Psicólogos', businessTypeLabel: 'Psicólogos' },
];

// Landings de funcionalidad (no son rubros): van al Footer pero no a BusinessTypes ni a RelatedVerticals.
export const featureLinks = [
  { path: '/reservas-online', label: 'Recordatorio de turnos por WhatsApp' },
  { path: '/sistema-de-turnos-con-sena', label: 'Turnos con seña por Mercado Pago' },
  { path: '/sistema-de-turnos-online-gratis', label: 'Sistema de turnos online gratis' },
];

/** Etiqueta de BusinessTypes → path de la landing vertical (si existe). */
export const verticalPathByBusinessType: Record<string, string> = Object.fromEntries(
  verticalLinks.map((v) => [v.businessTypeLabel, v.path]),
);

// /blog lo sirve el backend (blog central), no el export: se linkea con <a> común, no con next/link.
export const blogLinks = [
  { path: '/blog/mejor-sistema-de-turnos-online-argentina/', label: 'Mejor sistema de turnos online en Argentina' },
  { path: '/blog/como-cobrar-sena-turno-mercado-pago/', label: 'Cómo cobrar seña con Mercado Pago' },
  { path: '/blog/como-bajar-el-ausentismo-con-recordatorios-por-whatsapp/', label: 'Cómo bajar el ausentismo con WhatsApp' },
  { path: '/blog/turnos-online-gratis-que-incluye-y-cuando-conviene-pagar/', label: 'Turnos online gratis: cuándo conviene pagar' },
];

const GUIDE_SENA = { path: '/blog/como-cobrar-sena-turno-mercado-pago/', label: 'cómo cobrar seña por un turno con Mercado Pago' };
const GUIDE_AUSENTISMO = { path: '/blog/como-bajar-el-ausentismo-con-recordatorios-por-whatsapp/', label: 'cómo bajar el ausentismo con recordatorios por WhatsApp' };
const GUIDE_GRATIS = { path: '/blog/turnos-online-gratis-que-incluye-y-cuando-conviene-pagar/', label: 'turnos online gratis: qué incluye y cuándo conviene pagar' };

/** Guía del blog que acompaña cada landing (enlazado interno landing → blog; el blog ya enlaza a las landings). */
export const guideBySlug: Record<string, { path: string; label: string }> = {
  'sistema-de-turnos-para-peluquerias': GUIDE_SENA,
  'sistema-de-turnos-para-centros-de-estetica': GUIDE_SENA,
  'sistema-de-turnos-para-manicuras': GUIDE_SENA,
  'sistema-de-turnos-para-spa': GUIDE_SENA,
  'sistema-de-turnos-para-barberias': GUIDE_AUSENTISMO,
  'sistema-de-turnos-para-consultorios': GUIDE_AUSENTISMO,
  'sistema-de-turnos-para-psicologos': GUIDE_AUSENTISMO,
  'reservas-online': GUIDE_AUSENTISMO,
  'sistema-de-turnos-con-sena': GUIDE_SENA,
  'sistema-de-turnos-online-gratis': GUIDE_GRATIS,
};

/** Comparativas /alternativas/<competidor> (export Next): footers. */
export const alternativeLinks = [
  { path: '/alternativas/agendapro', label: 'Alternativa a AgendaPro' },
  { path: '/alternativas/booksy', label: 'Alternativa a Booksy' },
];
