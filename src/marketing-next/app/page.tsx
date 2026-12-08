import type { Metadata } from 'next';
import { brand } from '@/app/(lib)/brand';
import { countryAlternates } from '@/app/(lib)/seo';
import { HOME_TITLE, HOME_DESCRIPTION, HOME_OG_DESCRIPTION } from '@/app/(lib)/homeMeta';
import { organizationSchema, websiteSchema, softwareAppSchema, mobileAppSchema, faqSchema } from '@/app/(lib)/schema';
import { faqs, pricingContent } from '@/app/(lib)/content';
import LandingClient from '@/app/(components)/(sections)/LandingClient';

export const metadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  alternates: countryAlternates('/'),
  openGraph: {
    title: HOME_TITLE,
    description: HOME_OG_DESCRIPTION,
    url: `${brand.brand_domain}${brand.marketing_path}`,
    siteName: brand.brand_name,
    images: [{ url: brand.og_image, width: 1200, height: 630 }],
    locale: 'es_AR',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: HOME_TITLE, description: HOME_OG_DESCRIPTION, images: [brand.og_image] },
};

export default function Page() {
  const jsonLd = [
    organizationSchema(),
    websiteSchema(),
    softwareAppSchema(),
    mobileAppSchema(),
    // FAQ general + el de precios que muestra PricingSection (#precios).
    faqSchema([...faqs, ...pricingContent.comparison.faqs]),
  ];

  return (
    <>
      {jsonLd.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      {/* El póster del hero es un background por CSS (el navegador lo descubría tarde): precarga con prioridad alta. */}
      <link rel="preload" as="image" href="/media/hero-salon-v1.webp" fetchPriority="high" />
      <LandingClient />
    </>
  );
}
