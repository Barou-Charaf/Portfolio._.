import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getPortfolio } from '@/lib/data';
import { PortfolioPage } from '@/components/portfolio';
import { homeMetaDescription } from '@/lib/meta-descriptions';
import { publicMetadata, profileGraph, serializeJsonLd } from '@/lib/seo';
import type { Locale } from '@/lib/types';
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== 'en' && locale !== 'fr') notFound();
  const data = await getPortfolio();
  const s = data.settings;
  const description = homeMetaDescription(data.profile, s, locale);
  return publicMetadata({
    title: s.title,
    description,
    locale,
    image: s.og_image,
    defaultLanguage: s.default_language,
  });
}
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!['en', 'fr'].includes(locale)) notFound();
  const data = await getPortfolio();
  return (
    <div>
      <link
        rel="preload"
        href="/fonts/geist-latin-800-normal.woff2"
        as="font"
        type="font/woff2"
        crossOrigin="anonymous"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(profileGraph(data, locale as Locale)),
        }}
      />
      <PortfolioPage data={data} locale={locale as Locale} />
    </div>
  );
}
