import type { Metadata, MetadataRoute } from 'next';
import {
  field,
  localized,
  strings,
  type ContentRecord,
  type Locale,
  type Portfolio,
} from './types';
import { isPreviewDeployment, languageAlternates, locales, siteUrl } from './site';

export function publicMetadata({
  title,
  description,
  locale,
  path = '',
  image,
  defaultLanguage = 'en',
}: {
  title: string;
  description: string;
  locale: Locale;
  path?: string;
  image?: string;
  defaultLanguage?: string;
}): Metadata {
  const url = `${siteUrl()}/${locale}${path}`;
  const imageUrl = new URL(image || '/opengraph-image', siteUrl()).href;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: languageAlternates(path, defaultLanguage) },
    robots: isPreviewDeployment()
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
        },
    openGraph: {
      title,
      description,
      url,
      siteName: 'Charaf Barou',
      type: 'website',
      locale: locale === 'fr' ? 'fr_FR' : 'en_US',
      alternateLocale: [locale === 'fr' ? 'en_US' : 'fr_FR'],
      images: [{ url: imageUrl, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [imageUrl] },
  };
}
export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
export function profileGraph(data: Portfolio, locale: Locale) {
  const p = data.profile,
    base = siteUrl();
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${base}/#person`,
        name: p.name,
        url: `${base}/${locale}`,
        description: locale === 'fr' ? p.biography_fr : p.biography,
        image: new URL(p.portrait || '/images/charaf-barou-portrait.png', base).href,
        sameAs: [p.github, p.linkedin].filter(Boolean),
      },
      {
        '@type': 'WebSite',
        '@id': `${base}/#website`,
        url: base,
        name: data.settings.title,
        inLanguage: [...locales],
        author: { '@id': `${base}/#person` },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${base}/${locale}#profile`,
        url: `${base}/${locale}`,
        name: data.settings.title,
        inLanguage: locale,
        isPartOf: { '@id': `${base}/#website` },
        mainEntity: { '@id': `${base}/#person` },
      },
    ],
  };
}
export function projectGraph(project: ContentRecord, locale: Locale, name: string) {
  const url = `${siteUrl()}/${locale}/projects/${field(project, 'slug')}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    '@id': `${url}#project`,
    url,
    name: localized(project, 'title', locale),
    description: localized(project, 'description', locale),
    inLanguage: locale,
    author: { '@type': 'Person', '@id': `${siteUrl()}/#person`, name },
    ...(field(project, 'repository') ? { codeRepository: field(project, 'repository') } : {}),
    ...(field(project, 'cover') ? { image: new URL(field(project, 'cover'), siteUrl()).href } : {}),
    keywords: strings(project.data.technologies).join(', '),
  };
}
export function portfolioSitemap(data: Portfolio): MetadataRoute.Sitemap {
  if (isPreviewDeployment()) return [];
  return locales.flatMap((locale) => [
    {
      url: `${siteUrl()}/${locale}`,
      changeFrequency: 'weekly' as const,
      priority: 1,
      alternates: { languages: languageAlternates('', data.settings.default_language) },
    },
    ...data.projects
      .filter((p) => p.published && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(field(p, 'slug')))
      .map((p) => {
        const path = `/projects/${field(p, 'slug')}`;
        const modified = p.updated_at || p.created_at;
        return {
          url: `${siteUrl()}/${locale}${path}`,
          changeFrequency: 'monthly' as const,
          priority: 0.8,
          ...(modified && Number.isFinite(Date.parse(modified)) ? { lastModified: modified } : {}),
          alternates: { languages: languageAlternates(path, data.settings.default_language) },
        };
      }),
  ]);
}
