import { getPortfolio } from '@/lib/data';
import { portfolioSitemap } from '@/lib/seo';
export const revalidate = 3600;
export default async function sitemap() {
  return portfolioSitemap(await getPortfolio());
}
