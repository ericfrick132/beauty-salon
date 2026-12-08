import type { Metadata } from 'next';
import Link from 'next/link';
import { brand } from '@/app/(lib)/brand';
import { pageAlternates } from '@/app/(lib)/seo';
import { breadcrumbSchema, faqSchema, mobileAppSchema } from '@/app/(lib)/schema';
import { PLAY_STORE_URL } from '@/app/(lib)/stores';
import ContentShell from '@/app/(components)/(content)/ContentShell';
import PageHero from '@/app/(components)/(content)/PageHero';
import Prose from '@/app/(components)/(content)/Prose';
import StoreBadges from '@/app/(components)/StoreBadges';
import FaqSection from '@/app/(components)/(sections)/FaqSection';
import FinalCta from '@/app/(components)/(sections)/FinalCta';

/**
 * /app: la app de TurnosPro para el dueño del negocio. Solo funciones que están en la app de iOS
 * (~/code/ios/turnospro: AgendaView, BlocksView, CustomersView, ServicesView, TeamView, PaymentsView,
 * ReportsViews, NotificationsView, LockView). Las capturas son las de la ficha del App Store.
 */
const PATH = '/app';
const TITLE = 'App de TurnosPro: tu agenda de turnos en el celular';
const DESCRIPTION =
  'La app de TurnosPro para el dueño del negocio: agenda del día, turnos nuevos, clientes, servicios, equipo y cobros desde el iPhone. Gratis para descargar.';

const ANDROID = PLAY_STORE_URL
  ? 'También está en Google Play para Android.'
  : 'La versión para Android todavía no tiene ficha pública en Google Play: mientras tanto, desde un Android entrás al panel con el navegador del celular y hacés lo mismo.';

const faqs = [
  {
    q: '¿La app de TurnosPro es gratis?',
    a: 'Sí, se descarga gratis. Entrás con la misma cuenta del panel web y funciona con cualquier plan, también con el Gratuito. Lo que podés hacer depende de tu plan, igual que en la web.',
  },
  {
    q: '¿Mis clientes tienen que descargar la app para reservar?',
    a: 'No. La app es para vos y tu equipo. Tus clientes reservan desde tu link (tunegocio.turnos-pro.com), eligen servicio, profesional y horario, y pagan la seña si la pedís, sin instalar nada ni crear una cuenta.',
  },
  {
    q: '¿Hay app de TurnosPro para Android?',
    a: PLAY_STORE_URL
      ? 'Sí, está en Google Play. Buscala como TurnosPro o entrá desde el botón de esta página.'
      : 'Está en prueba y todavía no tiene ficha pública en Google Play. Mientras tanto, desde un Android entrás al panel con el navegador del celular: tenés la agenda, los clientes y los cobros igual que en la app.',
  },
  {
    q: '¿Puedo crear mi cuenta desde la app?',
    a: 'Sí. Desde la app creás tu negocio, cargás tus servicios y horarios, y ya tenés tu link de reservas para compartir. También podés hacerlo desde la web y después entrar a la app con el mismo usuario.',
  },
  {
    q: '¿Me avisa cuando alguien reserva o cancela?',
    a: 'Sí. Si activás las notificaciones, la app te avisa al instante cuando entra un turno nuevo o cuando un cliente cancela, y te recuerda revisar la agenda a la mañana.',
  },
];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: pageAlternates(PATH),
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${brand.brand_domain}${PATH}`,
    siteName: brand.brand_name,
    images: [{ url: brand.og_image, width: 1200, height: 630 }],
    locale: brand.lang,
    type: 'website',
  },
};

const shot = { width: '100%', maxWidth: 260, height: 'auto', borderRadius: 28, boxShadow: '0 18px 40px rgba(20,20,20,0.18)', display: 'block', margin: '0 auto' } as const;

export default function Page() {
  const jsonLd = [
    breadcrumbSchema([
      { name: 'Inicio', path: '/' },
      { name: 'App para tu negocio', path: PATH },
    ]),
    mobileAppSchema(),
    faqSchema(faqs),
  ];

  return (
    <>
      {jsonLd.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}
      <ContentShell>
        <PageHero
          number="01"
          label="App para tu negocio"
          h1="La app de TurnosPro: tu agenda de turnos en el celular"
          intro={[
            'TurnosPro es un sistema de turnos online: tus clientes reservan solos desde tu link y vos manejás el negocio desde el panel web o desde la app. La app es para vos y tu equipo: la agenda del día, los clientes, los servicios y lo que cobraste, en el bolsillo.',
            `Está en el App Store para iPhone y se descarga gratis. ${ANDROID}`,
          ]}
          crumbs={[
            { name: 'Inicio', path: '/' },
            { name: 'App para tu negocio', path: PATH },
          ]}
        >
          <StoreBadges height={52} />
        </PageHero>

        <Prose>
          <section>
            <h2>Qué hacés desde la app</h2>
            <ul>
              <li>Ver la agenda del día y de la semana, con el estado de cada turno.</li>
              <li>Dar un turno nuevo o bloquear un horario: el almuerzo, un trámite, unas vacaciones.</li>
              <li>Buscar un cliente, ver sus datos y llamarlo o escribirle por WhatsApp.</li>
              <li>Cargar y editar tus servicios, con la duración y el precio de cada uno.</li>
              <li>Sumar a tu equipo y ver la agenda de cada profesional.</li>
              <li>Registrar cobros y ver qué turnos quedaron pendientes de pago.</li>
              <li>Ver cuántos turnos y cuánta plata entró en el día, y el resumen del período.</li>
              <li>Copiar y compartir tu link de reservas en Instagram o WhatsApp.</li>
              <li>Recibir un aviso al instante cuando entra o se cancela un turno.</li>
              <li>Bloquear la app con Face ID, para que nadie más vea tu agenda.</li>
            </ul>
          </section>

          <section>
            <h2>Así se ve</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24, margin: '24px 0' }}>
              <figure style={{ margin: 0 }}>
                <img src="/landing/assets/img/app/app-clientes.webp" alt="App TurnosPro en iPhone: lista de clientes con buscador y botón para llamar" width={600} height={1298} loading="lazy" style={shot} />
                <figcaption style={{ textAlign: 'center', marginTop: 12, fontSize: '0.92rem' }}>Tus clientes, con buscador y un toque para llamarlos.</figcaption>
              </figure>
              <figure style={{ margin: 0 }}>
                <img src="/landing/assets/img/app/app-servicios.webp" alt="App TurnosPro en iPhone: servicios con duración y precio" width={600} height={1298} loading="lazy" style={shot} />
                <figcaption style={{ textAlign: 'center', marginTop: 12, fontSize: '0.92rem' }}>Cada servicio con su duración y su precio.</figcaption>
              </figure>
            </div>
          </section>

          <section>
            <h2>La app es para el negocio; tus clientes reservan desde tu link</h2>
            <p>
              Tus clientes no descargan nada. Reservan desde tu página de turnos, eligen servicio, profesional y horario, y
              pagan la seña con Mercado Pago si la pedís. Del otro lado, vos ves el turno nuevo en la app al instante.
            </p>
            <p>
              Si querés ver cómo reservan, mirá la <Link href="/demo-app">demo de reservas</Link>. Para la seña y los
              recordatorios por WhatsApp, están las páginas de <Link href="/sistema-de-turnos-con-sena">turnos con seña por Mercado Pago</Link>{' '}
              y de <Link href="/reservas-online">recordatorio de turnos por WhatsApp</Link>.
            </p>
          </section>

          <section>
            <h2>Con qué plan funciona</h2>
            <p>
              Con todos. La app se descarga gratis y entrás con la misma cuenta del panel, también si estás en el plan
              Gratuito. Lo que podés hacer depende de tu plan, igual que en la web: los precios están en la{' '}
              <Link href="/#precios">página principal de TurnosPro</Link>.
            </p>
          </section>
        </Prose>

        <FaqSection items={faqs} number="03" label="Preguntas" title="Preguntas sobre la app" titleAccent="de TurnosPro." />

        <FinalCta />
      </ContentShell>
    </>
  );
}
