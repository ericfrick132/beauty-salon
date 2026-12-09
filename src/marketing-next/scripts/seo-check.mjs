#!/usr/bin/env node
/**
 * Chequeo de SEO del sitio público de TurnosPro. Falla (exit 1) si una página pública pierde lo que la hace
 * indexable o si vuelve una afirmación que no se puede respaldar.
 *
 *   node scripts/seo-check.mjs                         → revisa el export estático (out/), después de `npm run build`
 *   node scripts/seo-check.mjs --live https://turnos-pro.com   → revisa el sitio en vivo, como Googlebot y sin JS
 *
 * Qué revisa en cada URL del sitemap (y en /turnos, que va con noindex):
 *   - title (≤ 65), meta description (50-165), canonical a sí misma, un H1 y texto renderizado sin JS.
 *   - sin noindex (meta o X-Robots-Tag en vivo).
 *   - JSON-LD que parsea, con los tipos esperados por página y sin AggregateRating ni Review (no hay reseñas reales).
 *   - hreflang recíproco entre /, /uy, /mx y /es, con x-default.
 *   - badges de las tiendas (data-store-badge) en la home, /app y el footer de las páginas internas.
 *   - frases prohibidas: el agente de IA discontinuado, el 80% sin fuente, el +1.200 turnos, la garantía que no existe.
 * Y además: robots.txt (sitio público abierto, áreas privadas bloqueadas, sitemaps) y lastmod del sitemap.
 * Sin dependencias: corre con el Node del build (18+).
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'out');
const DOMAIN = 'https://turnos-pro.com';
const liveIdx = process.argv.indexOf('--live');
const LIVE = liveIdx > -1 ? (process.argv[liveIdx + 1] || DOMAIN).replace(/\/$/, '') : null;
const UA = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';

const errors = [];
const fail = (url, msg) => errors.push(`${url.replace(DOMAIN, '') || '/'}: ${msg}`);

// ---------- Lectura ----------

async function get(path) {
  if (LIVE) {
    const res = await fetch(`${LIVE}${path}`, { headers: { 'User-Agent': UA }, redirect: 'manual' });
    return { status: res.status, robotsHeader: res.headers.get('x-robots-tag') || '', body: await res.text() };
  }
  const clean = path.split('?')[0].replace(/\/$/, '');
  const candidates = clean === '' ? ['index.html'] : [`${clean.slice(1)}.html`, `${clean.slice(1)}/index.html`, clean.slice(1)];
  for (const c of candidates) {
    const f = join(OUT, c);
    if (existsSync(f)) return { status: 200, robotsHeader: '', body: readFileSync(f, 'utf8') };
  }
  return { status: 404, robotsHeader: '', body: '' };
}

const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, ' ');
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'));
  return m ? decode(m[1]) : null;
};
const tags = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) || [];
const meta = (html, key, val) => {
  const t = tags(html, 'meta').find((x) => attr(x, key) === val);
  return t ? attr(t, 'content') : null;
};
const visibleText = (html) =>
  decode(
    html
      .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
const jsonLd = (html) =>
  [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);

function ldTypes(url, blocks) {
  const types = [];
  for (const raw of blocks) {
    let j;
    try {
      j = JSON.parse(raw);
    } catch {
      fail(url, 'JSON-LD que no parsea');
      continue;
    }
    const walk = (o) => {
      if (Array.isArray(o)) return o.forEach(walk);
      if (!o || typeof o !== 'object') return;
      if (o['@type']) types.push(...[].concat(o['@type']));
      Object.values(o).forEach(walk);
    };
    walk(j);
  }
  return types;
}

// ---------- Reglas ----------

const COUNTRY_PATHS = ['/', '/uy', '/mx', '/es'];
const HREFLANG = { 'es-AR': '/', 'es-UY': '/uy', 'es-MX': '/mx', 'es-ES': '/es', 'x-default': '/' };

/** Tipos de JSON-LD que tiene que tener cada página (además de lo que tenga). */
function expectedTypes(path) {
  if (path === '/') return ['Organization', 'WebSite', 'SoftwareApplication', 'MobileApplication', 'FAQPage'];
  if (['/uy', '/mx', '/es'].includes(path)) return ['BreadcrumbList', 'SoftwareApplication', 'FAQPage'];
  if (path === '/app') return ['BreadcrumbList', 'MobileApplication', 'FAQPage'];
  if (path.startsWith('/sistema-de-turnos') || path === '/reservas-online') return ['BreadcrumbList', 'SoftwareApplication', 'FAQPage'];
  if (path.startsWith('/alternativas/')) return ['BreadcrumbList', 'FAQPage'];
  if (path === '/ayuda') return ['BreadcrumbList'];
  return [];
}

/** Palabras mínimas de texto sin JS (las lecciones de ayuda y los legales son más cortos). */
function minWords(path) {
  if (path.startsWith('/ayuda/')) return 120;
  if (['/privacidad', '/terminos'].includes(path)) return 150;
  return 500;
}

/** Afirmaciones que no se pueden respaldar o que describen algo que no existe. */
const FORBIDDEN = [
  [/agente\s+(de\s+)?IA|Agente\s+IA|Agenda con IA|la IA (trabaje|confirm)/i, 'menciona el agente de IA (discontinuado)'],
  [/80\s?%\s+menos/i, '"80% menos …" sin fuente'],
  [/1\.200\s+turnos|\+1\.200/i, '"+1.200 turnos por mes" sin fuente'],
  [/sin descargas ni apps nativas/i, '"sin descargas ni apps nativas" (hay app)'],
  [/garant[ií]a\s+(de\s+)?30\s+d[ií]as/i, '"garantía 30 días" (no existe)'],
  // El plan A medida puede hablar de cadenas con sucursales; lo que no existe es cargar sucursales en Pro.
  [/(plan Pro|en Pro)[^.]{0,40}(cargás|cargar|varias|más de una)( las| tus)?\s+sucursal|(cargás|cargar|varias|más de una)( las| tus)?\s+sucursal[^.]{0,40}(plan Pro|en Pro)|por sucursal/i, 'promete sucursales en Pro (no existen)'],
  [/aggregateRating|"@type":\s*"Review"/i, 'AggregateRating/Review sin reseñas reales'],
  // Un solo número de contacto: la línea de ventas 2669. El +1 689 256 4251 era el viejo.
  [/16892564251|689 256 4251/, 'número de WhatsApp viejo (+1 689); usar la línea 2669'],
];

const APP_STORE_URL = (() => {
  const src = readFileSync(join(ROOT, 'app', '(lib)', 'stores.ts'), 'utf8');
  return src.match(/APP_STORE_URL = '([^']+)'/)[1];
})();
const PLAY_STORE_URL = (() => {
  const src = readFileSync(join(ROOT, 'app', '(lib)', 'stores.ts'), 'utf8');
  const m = src.match(/PLAY_STORE_URL: string \| null = '([^']+)'/);
  return m ? m[1] : null;
})();
const BADGE_PAGES = ['/', '/app', '/sistema-de-turnos-para-peluquerias', '/uy'];

function checkBadges(url, html) {
  const anchors = tags(html, 'a');
  const apple = anchors.filter((a) => attr(a, 'data-store-badge') === 'app-store');
  if (!apple.length) fail(url, 'sin badge de App Store');
  for (const a of apple) if (attr(a, 'href') !== APP_STORE_URL) fail(url, `badge de App Store con otro link: ${attr(a, 'href')}`);
  const play = anchors.filter((a) => attr(a, 'data-store-badge') === 'google-play');
  if (PLAY_STORE_URL && !play.length) fail(url, 'sin badge de Google Play (stores.ts tiene PLAY_STORE_URL)');
  if (!PLAY_STORE_URL && play.length) fail(url, 'badge de Google Play sin ficha pública');
  const otherApple = anchors.map((a) => attr(a, 'href') || '').filter((h) => /apps\.apple\.com/.test(h) && h !== APP_STORE_URL);
  if (otherApple.length) fail(url, `link a App Store en otro formato: ${otherApple[0]}`);
}

async function checkPage(path, { indexable = true } = {}) {
  const url = `${DOMAIN}${path === '/' ? '' : path}`;
  const { status, robotsHeader, body: html } = await get(path);
  if (status !== 200) return fail(url, `responde ${status}`);

  const title = decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').trim();
  if (!title) fail(url, 'sin <title>');
  else if (title.length > 65) fail(url, `title de ${title.length} caracteres (máx. 65): "${title}"`);

  const desc = meta(html, 'name', 'description');
  if (!desc) fail(url, 'sin meta description');
  else if (desc.length < 50 || desc.length > 165) fail(url, `meta description de ${desc.length} caracteres (50-165)`);

  const canonicals = tags(html, 'link').filter((l) => attr(l, 'rel') === 'canonical').map((l) => attr(l, 'href'));
  const robots = (meta(html, 'name', 'robots') || '') + ' ' + robotsHeader;

  if (!indexable) {
    if (!/noindex/i.test(robots)) fail(url, 'tendría que tener noindex');
    return;
  }
  if (/noindex/i.test(robots)) fail(url, `noindex en una página pública (${robots.trim()})`);
  const self = path === '/' ? [DOMAIN, `${DOMAIN}/`] : [url];
  if (canonicals.length !== 1) fail(url, `${canonicals.length} canonical`);
  else if (!self.includes(canonicals[0])) fail(url, `canonical a otra URL: ${canonicals[0]}`);

  const h1 = (html.match(/<h1\b/gi) || []).length;
  if (h1 !== 1) fail(url, `${h1} H1`);

  const text = visibleText(html);
  const words = text.split(' ').length;
  if (words < minWords(path)) fail(url, `solo ${words} palabras de texto sin JS (mín. ${minWords(path)})`);

  const types = ldTypes(url, jsonLd(html));
  for (const t of expectedTypes(path)) if (!types.includes(t)) fail(url, `falta JSON-LD ${t}`);

  const haystack = `${title} ${desc || ''} ${meta(html, 'property', 'og:description') || ''} ${meta(html, 'name', 'twitter:description') || ''} ${text} ${jsonLd(html).join(' ')}`;
  for (const [re, msg] of FORBIDDEN) if (re.test(haystack)) fail(url, msg);

  const alternates = Object.fromEntries(
    tags(html, 'link')
      .filter((l) => attr(l, 'rel') === 'alternate' && attr(l, 'hreflang'))
      .map((l) => [attr(l, 'hreflang'), attr(l, 'href')]),
  );
  if (COUNTRY_PATHS.includes(path)) {
    for (const [lang, p] of Object.entries(HREFLANG)) {
      const want = p === '/' ? [DOMAIN, `${DOMAIN}/`] : [`${DOMAIN}${p}`];
      if (!want.includes(alternates[lang])) fail(url, `hreflang ${lang} = ${alternates[lang] ?? 'falta'} (esperado ${want[0]})`);
    }
    const lang = (html.match(/<html[^>]*\slang="([^"]+)"/i) || [])[1];
    const wantLang = Object.entries(HREFLANG).find(([l, p]) => p === path && l !== 'x-default')[0];
    if (lang !== wantLang) fail(url, `<html lang="${lang}"> (esperado ${wantLang})`);
  } else if (Object.keys(alternates).length && !alternates['x-default']) {
    fail(url, 'hreflang sin x-default');
  }

  if (BADGE_PAGES.includes(path)) checkBadges(url, html);
}

/** El logo de la Organización (JSON-LD de la home) tiene que ser una imagen real: Google pide al menos 112×112. */
async function checkLogo() {
  const { body } = await get('/');
  const m = body.match(/"logo":"(https:\/\/turnos-pro\.com)?(\/[^"]+\.png)"/);
  if (!m) return fail(`${DOMAIN}/`, 'JSON-LD Organization sin logo .png');
  let buf;
  if (LIVE) buf = Buffer.from(await (await fetch(`${LIVE}${m[2]}`)).arrayBuffer());
  else {
    const f = join(OUT, m[2].slice(1));
    if (!existsSync(f)) return fail(`${DOMAIN}${m[2]}`, 'el logo del JSON-LD no existe');
    buf = readFileSync(f);
  }
  // PNG: ancho y alto en el chunk IHDR (bytes 16-23).
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
  if (w < 112 || h < 112) fail(`${DOMAIN}${m[2]}`, `logo de ${w}×${h} (mínimo 112×112)`);
}

async function checkRobots() {
  const { status, body } = await get('/robots.txt');
  if (status !== 200) return fail(`${DOMAIN}/robots.txt`, `responde ${status}`);
  const groups = body.split(/\n\s*\n/);
  for (const bot of ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'Googlebot', 'Bingbot']) {
    const g = groups.find((x) => new RegExp(`^User-Agent:\\s*${bot}\\s*$`, 'im').test(x));
    if (g && /^Disallow:\s*\/\s*$/im.test(g)) fail(`${DOMAIN}/robots.txt`, `${bot} bloqueado en todo el sitio`);
  }
  const star = groups.find((x) => /^User-Agent:\s*\*\s*$/im.test(x)) || '';
  if (/^Disallow:\s*\/\s*$/im.test(star)) fail(`${DOMAIN}/robots.txt`, 'User-Agent * bloqueado en todo el sitio');
  for (const p of ['/admin', '/dashboard', '/login', '/api/']) if (!star.includes(`Disallow: ${p}`)) fail(`${DOMAIN}/robots.txt`, `no bloquea ${p}`);
  for (const sm of ['/sitemap.xml', '/blog/sitemap.xml', '/negocios/sitemap.xml'])
    if (!body.includes(`Sitemap: ${DOMAIN}${sm}`)) fail(`${DOMAIN}/robots.txt`, `no anuncia ${sm}`);
}

async function main() {
  if (!LIVE && !existsSync(OUT)) {
    console.error('seo-check: no hay out/. Correr `npm run build` antes.');
    process.exit(2);
  }
  const { status, body: sitemap } = await get('/sitemap.xml');
  if (status !== 200) {
    console.error(`seo-check: /sitemap.xml responde ${status}`);
    process.exit(1);
  }
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (urls.length < 20) fail(`${DOMAIN}/sitemap.xml`, `solo ${urls.length} URLs`);
  for (const m of sitemap.matchAll(/<url>[\s\S]*?<loc>([^<]+)<\/loc>[\s\S]*?<lastmod>([^<]+)<\/lastmod>/g)) {
    // lastmod real = una fecha fija (medianoche UTC). Con new Date() sale la hora del build.
    if (!/T00:00:00(\.000)?Z$/.test(m[2])) fail(m[1], `lastmod con hora del build (${m[2]}): usar la fecha del último cambio`);
  }
  for (const p of ['/', '/app', '/uy', '/mx', '/es', '/sistema-de-turnos-para-peluquerias'])
    if (!urls.includes(`${DOMAIN}${p === '/' ? '/' : p}`)) fail(`${DOMAIN}${p}`, 'no está en el sitemap');

  for (const u of urls) await checkPage(u.replace(DOMAIN, '') || '/');
  await checkPage('/turnos', { indexable: false });
  await checkRobots();
  await checkLogo();

  if (LIVE) {
    // Las rutas de la app en el dominio principal no se indexan (nginx: X-Robots-Tag).
    for (const p of ['/register', '/login', '/ruta-que-no-existe']) {
      const { robotsHeader } = await get(p);
      if (!/noindex/i.test(robotsHeader)) fail(`${DOMAIN}${p}`, 'la SPA en el dominio principal tendría que salir con X-Robots-Tag: noindex');
    }
  }

  const where = LIVE ? LIVE : 'out/';
  if (errors.length) {
    console.error(`seo-check (${where}): ${errors.length} problema(s) en ${urls.length + 1} páginas:\n- ${errors.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`seo-check (${where}): OK, ${urls.length + 1} páginas, robots.txt y sitemap.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
