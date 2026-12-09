import type { MetadataRoute } from 'next';
import { getPortfolio, siteUrl } from '@/lib/data';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getPortfolio();
  return ['en', 'fr'].flatMap((locale) => [
    { url: `${siteUrl()}/${locale}`, changeFrequency: 'weekly' as const, priority: 1 },
    ...data.projects.map((p) => ({
      url: `${siteUrl()}/${locale}/projects/${p.data.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ]);
}
