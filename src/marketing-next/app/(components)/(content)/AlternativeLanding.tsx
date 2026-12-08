import type { Metadata } from 'next';
import Link from 'next/link';
import { brand } from '@/app/(lib)/brand';
import { pageAlternates } from '@/app/(lib)/seo';
import { breadcrumbSchema, faqSchema } from '@/app/(lib)/schema';
import type { AlternativeContent } from '@/app/(lib)/alternativas';
import ContentShell from './ContentShell';
import PageHero from './PageHero';
import Prose from './Prose';
import TrialCta from './TrialCta';
import FaqSection from '../(sections)/FaqSection';
import FinalCta from '../(sections)/FinalCta';

export function alternativeMetadata(a: AlternativeContent): Metadata {
  return {
    title: a.title,
    description: a.description,
    alternates: pageAlternates(a.path),
    openGraph: {
      title: a.title,
      description: a.description,
      url: `${brand.brand_domain}${a.path}`,
      siteName: brand.brand_name,
      images: [{ url: brand.og_image, width: 1200, height: 630 }],
      locale: 'es_AR',
      type: 'article',
    },
  };
}

/** /alternativas/<competidor>: tabla con la fuente del competidor, cuándo conviene cada uno y FAQ. */
export default function AlternativeLanding({ a }: { a: AlternativeContent }) {
  const crumbs = [
    { name: 'Inicio', path: '/' },
    { name: `Alternativa a ${a.competitor}`, path: a.path },
  ];
  const jsonLd = [breadcrumbSchema(crumbs), faqSchema(a.faqs)];
  return (
    <>
      {jsonLd.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}
      <ContentShell>
        <PageHero number="01" label={`Alternativa a ${a.competitor}`} h1={a.h1} intro={a.intro} crumbs={crumbs}>
          <TrialCta label="Empezar gratis" secondaryHref="/#precios" secondaryLabel="Ver precios" />
        </PageHero>

        <Prose>
          <section>
            <h2>TurnosPro y {a.competitor}, punto por punto</h2>
            <div className="tp-table">
              <table>
                <thead>
                  <tr>
                    <th />
                    <th>TurnosPro</th>
                    <th>{a.competitor}</th>
                  </tr>
                </thead>
                <tbody>
                  {a.rows.map((r) => (
                    <tr key={r.label}>
                      <td>
                        <strong>{r.label}</strong>
                      </td>
                      <td>{r.turnospro}</td>
                      <td>{r.competitor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              Datos de {a.competitor}: <a href={a.source.url} rel="nofollow noopener" target="_blank">{a.source.url.replace('https://', '')}</a>, leído el{' '}
              {a.source.checkedAt}. Datos de TurnosPro: la <Link href="/#precios">página de precios</Link>.
            </p>
          </section>

          {a.sections.map((s) => (
            <section key={s.h2}>
              <h2>{s.h2}</h2>
              {s.paragraphs?.map((p, i) => <p key={i}>{p}</p>)}
              {s.bullets && (
                <ul>
                  {s.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <div className="tp-callout">
            <p>
              Si estás comparando más opciones, leé <a href="/blog/mejor-sistema-de-turnos-online-argentina/">cuál es el mejor sistema de turnos online en Argentina</a>
              {a.slug === 'agendapro' ? (
                <>
                  {' '}o la <a href="/blog/turnospro-vs-agendapro/">comparativa completa TurnosPro vs AgendaPro</a>
                </>
              ) : null}
              . Para ver cómo cobra la seña TurnosPro, mirá <Link href="/sistema-de-turnos-con-sena">turnos con seña por Mercado Pago</Link>.
            </p>
          </div>
        </Prose>

        <FaqSection items={a.faqs} number="03" label="Preguntas" title={`TurnosPro o ${a.competitor}:`} titleAccent="lo que más preguntan." />
        <FinalCta />
      </ContentShell>
    </>
  );
}
