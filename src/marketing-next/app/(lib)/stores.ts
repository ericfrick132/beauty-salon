/**
 * Fichas de la app del negocio (TurnosPro para iPhone y Android) en las tiendas. Un solo lugar para los
 * links: los badges (StoreBadges), el JSON-LD (schema.ts), el Smart App Banner (layout.tsx) y llms.txt.
 *
 * App Store: link sin país; Apple redirige a la tienda del país de cada usuario (sirve igual en /uy, /mx y /es).
 * Google Play: la app (com.ericfrick.turnospro) está en prueba cerrada y no tiene ficha pública
 * (play.google.com/store/apps/details?id=com.ericfrick.turnospro da 404 al 08/12/2026). Cuando salga a
 * producción, cargar acá la URL: aparecen solos el badge, el sameAs y el installUrl de Android.
 */
export const APP_STORE_ID = '6775843253';
export const APP_STORE_URL = 'https://apps.apple.com/app/turnospro/id6775843253';

export const PLAY_PACKAGE = 'com.ericfrick.turnospro';
// TODO(Eric): ficha pública de Google Play. Hoy: null (prueba cerrada, 404).
export const PLAY_STORE_URL: string | null = null;

/** Sistemas operativos con ficha pública, para el JSON-LD de la app. */
export function appOperatingSystems(): string[] {
  return PLAY_STORE_URL ? ['iOS', 'Android'] : ['iOS'];
}
