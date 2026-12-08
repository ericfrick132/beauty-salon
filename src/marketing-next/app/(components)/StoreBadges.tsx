import { APP_STORE_URL, PLAY_STORE_URL } from '@/app/(lib)/stores';

/**
 * Badges oficiales de App Store y Google Play. Sin MUI para poder usarlo en componentes de servidor y de
 * cliente. El de Google Play aparece solo cuando hay ficha pública (stores.ts → PLAY_STORE_URL).
 * El chequeo de SEO del build (scripts/seo-check.mjs) busca los data-store-badge en la home, los footers y /app.
 */
export default function StoreBadges({ height = 44, justify = 'flex-start' }: { height?: number; justify?: 'flex-start' | 'center' }) {
  // La imagen oficial de Google Play trae su propio margen transparente (~18% arriba y abajo):
  // se agranda y se compensa con margen negativo para que se vea del mismo alto que el de Apple.
  const playHeight = Math.round(height * 1.48);
  const playMargin = -Math.round((playHeight - height) / 2);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, justifyContent: justify }}>
      <a
        href={APP_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Descargar la app TurnosPro en el App Store"
        data-store-badge="app-store"
        style={{ display: 'inline-block', lineHeight: 0 }}
      >
        <img src="/landing/assets/img/app-store-badge.svg" alt="Consíguelo en el App Store" loading="lazy" decoding="async" height={height} style={{ height, width: 'auto', display: 'block' }} />
      </a>
      {PLAY_STORE_URL && (
        <a
          href={PLAY_STORE_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Descargar la app TurnosPro en Google Play"
          data-store-badge="google-play"
          style={{ display: 'inline-block', lineHeight: 0, margin: `${playMargin}px ${Math.round(playMargin / 2)}px` }}
        >
          <img src="/landing/assets/img/google-play-badge.png" alt="Disponible en Google Play" loading="lazy" decoding="async" height={playHeight} style={{ height: playHeight, width: 'auto', display: 'block' }} />
        </a>
      )}
    </div>
  );
}
