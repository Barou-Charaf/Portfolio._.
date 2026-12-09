import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getPortfolio, siteUrl } from '@/lib/data';
import { PortfolioPage } from '@/components/portfolio';
import type { Locale } from '@/lib/types';
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const { settings: s } = await getPortfolio();
  const description = locale === 'fr' ? s.description_fr : s.description;
  return {
    title: { absolute: s.title },
    description,
    alternates: {
      canonical: `${siteUrl()}/${locale}`,
      languages: { en: `${siteUrl()}/en`, fr: `${siteUrl()}/fr` },
    },
    openGraph: {
      title: s.title,
      description,
      url: `${siteUrl()}/${locale}`,
      type: 'website',
      locale: locale === 'fr' ? 'fr_FR' : 'en_US',
      images: [s.og_image || '/opengraph-image'],
    },
    twitter: { card: 'summary_large_image' },
  };
}
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!['en', 'fr'].includes(locale)) notFound();
  const data = await getPortfolio();
  return (
    <div style={{ '--accent': data.settings.accent } as React.CSSProperties}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: data.profile.name,
            url: siteUrl(),
            email: data.profile.email,
            jobTitle: 'Software Engineering Student',
            sameAs: [data.profile.github, data.profile.linkedin],
          }).replace(/</g, '\\u003c'),
        }}
      />
      <PortfolioPage data={data} locale={locale as Locale} />
    </div>
  );
}
