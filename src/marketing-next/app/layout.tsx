import type { Metadata } from 'next';
import Script from 'next/script';
import { brand } from '@/app/(lib)/brand';
import { APP_STORE_ID } from '@/app/(lib)/stores';
import ThemeRegistry from '@/app/(components)/ThemeRegistry';
import WhatsAppFloat from '@/app/(components)/WhatsAppFloat';
import TurnstileInstaller from '@/app/(components)/TurnstileInstaller';
import { CssBaseline, ThemeProvider } from '@mui/material';
import theme from '@/app/(lib)/theme';
import { Space_Grotesk, Fraunces, JetBrains_Mono, Inter } from 'next/font/google';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-grotesk',
});
const fraunces = Fraunces({
  subsets: ['latin'],
  display: 'swap',
  // Variable font — weight + opsz/SOFT axes controlled via font-variation-settings inline.
  axes: ['SOFT', 'opsz'],
  variable: '--font-fraunces',
  // 121 KB y solo para títulos de las páginas internas: sin preload, para que no compita con el primer pintado
  // (el fallback Georgia viene con métricas ajustadas por next/font, sin salto de layout).
  preload: false,
});
// Títulos sans de la home (estilo Ascend: grotesk con tracking negativo, sin itálicas).
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});
const mono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500'],
  variable: '--font-mono',
  preload: false,
});

const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
// GA4 + Search Console: se activan solo si la env está seteada en el build (ver src/frontend/Dockerfile).
const ga4Id = process.env.NEXT_PUBLIC_GA4_ID;
const gscVerification = process.env.NEXT_PUBLIC_GSC_VERIFICATION;
// Bing Webmaster Tools (meta msvalidate.01): el código que da Bing al agregar el sitio. Build var en DO, igual que GSC.
const bingVerification = process.env.NEXT_PUBLIC_BING_VERIFICATION;

// Canonical + hreflang se definen por página (ver app/(lib)/seo.ts → pageAlternates)
// para que cada URL sea auto-referencial y no apunte a la home.
export const metadata: Metadata = {
  metadataBase: new URL(brand.brand_domain),
  // Imagen al compartir por defecto: la heredan las páginas sin openGraph propio
  // (privacidad, términos, demos). Las que definen openGraph ya la incluyen.
  openGraph: {
    siteName: 'TurnosPro',
    type: 'website',
    images: [{ url: brand.og_image, width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', images: [brand.og_image] },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: { url: '/apple-touch-icon.png', sizes: '180x180' },
  },
  ...(gscVerification || bingVerification
    ? {
        verification: {
          ...(gscVerification ? { google: gscVerification } : {}),
          ...(bingVerification ? { other: { 'msvalidate.01': bingVerification } } : {}),
        },
      }
    : {}),
  // Smart App Banner de Safari en iPhone: ofrece la app del negocio (App Store 6775843253) a quien entra al sitio.
  itunes: { appId: APP_STORE_ID },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang={brand.lang}
      className={`${spaceGrotesk.variable} ${fraunces.variable} ${mono.variable} ${inter.variable}`}
    >
      <body className={spaceGrotesk.className}>
        <ThemeRegistry>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            {children}
            <WhatsAppFloat />
            {/* Captcha de Cloudflare en el alta (SignupModal): ver (lib)/turnstile. */}
            <TurnstileInstaller />
          </ThemeProvider>
        </ThemeRegistry>
        {/* Analítica (Clarity, GA4, pixel de Meta) con lazyOnload: carga después del evento load y no compite con el
            primer pintado (Lighthouse mobile contaba los 166 KB de gtag dentro del LCP). Clarity y el pixel, además, piden su
            script recién con la primera interacción (scroll, toque, tecla o mouse): los eventos quedan en cola y se mandan
            ahí. Eran ~300-500 ms de bloqueo en mobile. Una visita que se va sin tocar nada no llega a Meta ni a Clarity. */}
        {/* Microsoft Clarity: solo en el dominio principal. Nunca en los subdominios de los
            negocios (panel y /book con datos de clientes); www ya redirige al apex. */}
        {/* id distinto de "clarity": un elemento con id="clarity" queda como window.clarity y el
            snippet (c[a]=c[a]||function…) ya no crearía la función. */}
        <Script id="ms-clarity-init" strategy="lazyOnload">
          {`
            if (location.hostname === 'turnos-pro.com') {
              function onFirstInteraction(fn){var done=false,ev=['pointerdown','keydown','scroll','touchstart','mousemove'];function run(){if(done)return;done=true;ev.forEach(function(e){removeEventListener(e,run,true)});fn();}ev.forEach(function(e){addEventListener(e,run,{passive:true,capture:true})});}
              (function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};onFirstInteraction(function(){t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);});})(window,document,"clarity","script","yy5mznhtru");
            }
          `}
        </Script>
        {ga4Id && (
          <>
            <Script
              id="ga4-src"
              src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
              strategy="lazyOnload"
            />
            <Script id="ga4-init" strategy="lazyOnload">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${ga4Id}');
              `}
            </Script>
          </>
        )}
        {pixelId && (
          <>
            <Script id="meta-pixel" strategy="lazyOnload">
              {`
                function onFirstInteraction(fn){var done=false,ev=['pointerdown','keydown','scroll','touchstart','mousemove'];function run(){if(done)return;done=true;ev.forEach(function(e){removeEventListener(e,run,true)});fn();}ev.forEach(function(e){addEventListener(e,run,{passive:true,capture:true})});}
                !function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];onFirstInteraction(function(){t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)})}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '${pixelId}');

                // Bot detection — skip ALL tracking for crawlers/headless browsers.
                // UA regex catches most bots; navigator.webdriver flags automation tools
                // (Selenium/Puppeteer/Playwright); missing navigator.languages is a
                // common headless Chrome signal.
                var _isBot = (function() {
                  try {
                    var ua = navigator.userAgent || '';
                    if (/bot|crawler|spider|crawling|headless|puppeteer|selenium|playwright|lighthouse|phantomjs|slurp|bingpreview|chrome-lighthouse|google page speed|gtmetrix|pingdom|monitor/i.test(ua)) return true;
                    if (navigator.webdriver === true) return true;
                    if (!navigator.languages || navigator.languages.length === 0) return true;
                    return false;
                  } catch (e) { return false; }
                })();

                // Track PageView in our DB
                try {
                  if (_isBot) throw new Error('bot');
                  var p = new URLSearchParams(window.location.search);
                  var utms = {};
                  if (p.get('utm_source')) { utms.utmSource = p.get('utm_source'); sessionStorage.setItem('utm_source', p.get('utm_source')); }
                  if (p.get('utm_medium')) { utms.utmMedium = p.get('utm_medium'); sessionStorage.setItem('utm_medium', p.get('utm_medium')); }
                  if (p.get('utm_campaign')) { utms.utmCampaign = p.get('utm_campaign'); sessionStorage.setItem('utm_campaign', p.get('utm_campaign')); }
                  // utm_content = {{ad.id}} en los links de Meta: es el id del anuncio que trajo al visitante.
                  if (p.get('utm_content')) { sessionStorage.setItem('utm_content', p.get('utm_content')); }
                  var fbclid = p.get('fbclid'); if (fbclid) sessionStorage.setItem('fbclid', fbclid);
                  var sid = sessionStorage.getItem('_track_sid');
                  if (!sid) { sid = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem('_track_sid', sid); }

                  // Browser pixel PageView with eventID matching MetaCapiService backend format
                  // ({sessionId}-{eventType}). Meta dedupes the pixel hit with the CAPI hit
                  // within 48h instead of double-counting.
                  fbq('track', 'PageView', {}, { eventID: sid + '-PageView' });
                  fetch('/api/tracking/event', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(Object.assign({ eventType: 'PageView', url: window.location.href, device: window.innerWidth < 768 ? 'mobile' : 'desktop', referrer: document.referrer || undefined, sessionId: sid, fbclid: fbclid || sessionStorage.getItem('fbclid') || undefined, screenResolution: window.screen.width+'x'+window.screen.height, language: navigator.language, pageTitle: document.title }, utms))
                  }).catch(function(){});
                } catch(e) {}

                // Session interaction tracking
                try {
                  if (_isBot) throw new Error('bot');
                  var _sess = { start: Date.now(), maxScroll: 0, clicks: [], sections: {} };
                  var _sessSent = false;
                  window.addEventListener('scroll', function() {
                    var pct = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
                    if (pct > _sess.maxScroll) _sess.maxScroll = pct;
                    document.querySelectorAll('section[id]').forEach(function(el) {
                      var r = el.getBoundingClientRect();
                      if (r.top < window.innerHeight && r.bottom > 0) _sess.sections[el.id] = 1;
                    });
                  }, { passive: true });
                  document.addEventListener('click', function(e) {
                    var el = e.target.closest('button, a, .faq-item');
                    if (!el) return;
                    var label = el.matches('button') ? 'CTA: ' + (el.textContent || '').trim().slice(0,30) : el.matches('a') ? 'Link: ' + (el.textContent || '').trim().slice(0,25) : (el.textContent || '').trim().slice(0,30);
                    if (label && _sess.clicks.indexOf(label) === -1) _sess.clicks.push(label);
                  });
                  function _sendExit() {
                    if (_sessSent) return; _sessSent = true;
                    var dur = Math.round((Date.now() - _sess.start) / 1000);
                    if (dur < 3) return;
                    var sects = Object.keys(_sess.sections).join(', ') || 'Solo hero';
                    var clicks = _sess.clicks.length > 0 ? _sess.clicks.slice(0,5).join(' | ') : 'Ninguno';
                    var summary = dur + 's | Scroll ' + _sess.maxScroll + '% | Vio: ' + sects + ' | Clicks: ' + clicks;
                    var sid = sessionStorage.getItem('_track_sid') || '';
                    navigator.sendBeacon('/api/tracking/event', new Blob([JSON.stringify({
                      eventType: 'SessionExit', url: window.location.href, name: summary,
                      device: window.innerWidth < 768 ? 'mobile' : 'desktop', sessionId: sid,
                      utmSource: sessionStorage.getItem('utm_source') || undefined,
                      utmMedium: sessionStorage.getItem('utm_medium') || undefined,
                      utmCampaign: sessionStorage.getItem('utm_campaign') || undefined,
                      referrer: document.referrer || undefined
                    })], { type: 'application/json' }));
                  }
                  window.addEventListener('beforeunload', _sendExit);
                  document.addEventListener('visibilitychange', function() { if (document.visibilityState === 'hidden') _sendExit(); });
                } catch(e) {}
              `}
            </Script>
            <noscript>
              <img height="1" width="1" style={{ display: 'none' }}
                src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`} alt="" />
            </noscript>
          </>
        )}
      </body>
    </html>
  );
}
