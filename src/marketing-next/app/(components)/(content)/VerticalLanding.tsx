import Link from 'next/link';
import type { VerticalContent } from '@/app/(lib)/verticals';
import { verticalLinks, blogLinks, guideBySlug } from '@/app/(lib)/vertical-links';
import ContentShell from './ContentShell';
import PageHero from './PageHero';
import Prose from './Prose';
import TrialCta from './TrialCta';
import PricingSnippet from './PricingSnippet';
import RelatedVerticals from './RelatedVerticals';
import FaqSection from '../(sections)/FaqSection';
import FinalCta from '../(sections)/FinalCta';

/**
 * Plantilla de landing por vertical (server component). Renderiza el contenido
 * de verticals.ts con los componentes de la home. El JSON-LD lo emite cada page.tsx.
 */
export default function VerticalLanding({ v }: { v: VerticalContent }) {
  const others = verticalLinks.filter((x) => x.slug !== v.slug);
  const label = v.label.toLowerCase();
  const isFeature = v.kind === 'feature';

  return (
    <ContentShell>
      <PageHero
        number="01"
        label={v.eyebrow}
        h1={v.h1}
        intro={v.intro}
        crumbs={[
          { name: 'Inicio', path: '/' },
          { name: v.label, path: v.path },
        ]}
      >
        <TrialCta label="Empezar gratis" secondaryHref="/#precios" secondaryLabel="Ver precios" />
      </PageHero>

      <Prose>
        {v.sections.map((s) => (
          <section key={s.h2}>
            <h2>{s.h2}</h2>
            {s.paragraphs?.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {s.bullets && (
              <ul>
                {s.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
            {s.after?.map((p, i) => (
              <p key={`after-${i}`}>{p}</p>
            ))}
          </section>
        ))}

        {isFeature ? (
          <div className="tp-callout">
            <p>
              {v.featureCopy?.callout ?? 'Las señas vienen incluidas en el mismo plan que el resto de TurnosPro.'} Para ver cómo funcionan juntas
              la web de turnos, las señas y los recordatorios, mirá{' '}
              <Link href="/reservas-online">reservas online con recordatorio por WhatsApp</Link> o la{' '}
              <Link href="/">página principal de TurnosPro</Link>; si estás comparando opciones, leé{' '}
              <a href={blogLinks[0].path}>cuál es el mejor sistema de turnos online en Argentina</a>.
            </p>
          </div>
        ) : (
          <div className="tp-callout">
            <p>
              {v.callout ? (
                <strong>{v.callout}</strong>
              ) : (
                <strong>Arrancás gratis, sin tarjeta, y te pasás de plan cuando lo necesitás.</strong>
              )}{' '}
              Es el mismo producto para todos los
              rubros: si querés ver todas las funciones, mirá la <Link href="/">página principal de TurnosPro</Link>; si
              estás comparando opciones, leé{' '}
              <a href={blogLinks[0].path}>cuál es el mejor sistema de turnos online en Argentina</a>.
            </p>
          </div>
        )}
        {guideBySlug[v.slug] && (
          <p>
            Guía relacionada: <a href={guideBySlug[v.slug].path}>{guideBySlug[v.slug].label}</a>. Y si manejás el día
            desde el celular, mirá la <Link href="/app">app de TurnosPro para tu negocio</Link>.
          </p>
        )}
      </Prose>

      <PricingSnippet
        title={isFeature ? 'Precios de TurnosPro' : `Precios de TurnosPro para ${label}`}
        intro={
          isFeature
            ? v.featureCopy?.pricingIntro ?? 'Las señas con Mercado Pago vienen desde el plan Gratuito, sin tarjeta y para siempre. Cuando necesitás más reservas, recordatorios o WhatsApp, te pasás de plan desde el panel.'
            : `Los mismos planes para ${label} que para cualquier otro rubro. Empezás gratis, con 100 reservas por mes y cobros con MercadoPago, y te pasás a Plus, Advance o Pro cuando necesitás recordatorios, WhatsApp o agendas ilimitadas.`
        }
      />

      <RelatedVerticals items={others} />

      <FaqSection
        items={v.faqs}
        number="05"
        label="Preguntas"
        title={isFeature ? v.featureCopy?.faqTitle ?? 'Preguntas frecuentes sobre las señas' : `Preguntas frecuentes de ${label}`}
        titleAccent="antes de empezar."
      />

      <FinalCta />
    </ContentShell>
  );
}
