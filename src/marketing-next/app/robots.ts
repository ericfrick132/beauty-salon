import { brand } from '@/app/(lib)/brand';

// Bots de entrenamiento de IA que siguen bloqueados (decisión del 10/11/2026). Desde el 08/12/2026 GPTBot, ClaudeBot,
// anthropic-ai y Google-Extended pueden leer el sitio público (pedido de Eric: que TurnosPro aparezca cuando
// alguien le pregunta a un asistente por un sistema de turnos). PerplexityBot, OAI-SearchBot, ChatGPT-User y
// Claude-SearchBot nunca estuvieron bloqueados. Todos respetan los Disallow de '*' (paneles, demos, API).
const AI_TRAINING_BOTS = [
  'CCBot',
  'Applebot-Extended',
  'Bytespider',
  'meta-externalagent',
  'cohere-ai',
  'cohere-training-data-crawler',
  'Diffbot',
  'Omgilibot',
  'ImagesiftBot',
  'AI2Bot',
  'PanguBot',
];

/** Lo que no se rastrea: el panel, el login, las demos interactivas y la API. */
const PRIVATE_PATHS = ['/admin', '/dashboard', '/demo-admin', '/demo-app', '/login', '/api/'];

export default function robots() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    rules: isProd
      ? [
          {
            userAgent: '*',
            allow: '/',
            // Demos y paneles: no hace falta que los rastreen.
            disallow: PRIVATE_PATHS,
          },
          { userAgent: AI_TRAINING_BOTS, disallow: '/' },
        ]
      : [{ userAgent: '*', disallow: '/' }],
    // El blog central (/blog) y el directorio de negocios (/negocios) los sirve el backend, cada uno con su sitemap.
    sitemap: [
      `${brand.brand_domain}/sitemap.xml`,
      `${brand.brand_domain}/blog/sitemap.xml`,
      `${brand.brand_domain}/negocios/sitemap.xml`,
    ],
  };
}
