import { afterEach, describe, expect, it, vi } from 'vitest';
import seed from '../src/data/portfolio.json';
import type { Portfolio } from '../src/lib/types';
import { languageAlternates, siteUrl } from '../src/lib/site';
import {
  portfolioSitemap,
  profileGraph,
  projectGraph,
  publicMetadata,
  serializeJsonLd,
} from '../src/lib/seo';
const data = seed as Portfolio;
afterEach(() => vi.unstubAllEnvs());
describe('public search metadata', () => {
  it('keeps canonicals on production even with a local or preview origin', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'http://localhost:3000');
    expect(siteUrl()).toBe('https://www.charafbarou.dev');
    const result = publicMetadata({
      title: 'Projet',
      description: 'Description',
      locale: 'fr',
      path: '/projects/demo',
    });
    expect(result.alternates?.canonical).toBe('https://www.charafbarou.dev/fr/projects/demo');
    expect(result.alternates?.languages).toEqual(languageAlternates('/projects/demo'));
    expect(result.twitter).toMatchObject({
      card: 'summary_large_image',
      title: 'Projet',
      description: 'Description',
    });
    expect(result.openGraph).toMatchObject({ locale: 'fr_FR', alternateLocale: ['en_US'] });
  });
  it('only includes published, valid project routes with true update dates', () => {
    const project = { ...data.projects[0], updated_at: '2026-12-20T10:00:00Z' };
    const map = portfolioSitemap({
      ...data,
      projects: [
        project,
        { ...project, published: false },
        { ...project, data: { slug: '../admin' } },
      ],
    });
    expect(map).toHaveLength(4);
    expect(map[1].lastModified).toBe(project.updated_at);
    expect(map[1].alternates?.languages?.fr).toContain('/fr/projects/competition-hub');
    expect(map[0].lastModified).toBeUndefined();
  });
  it('does not index Vercel preview deployments', () => {
    vi.stubEnv('VERCEL_ENV', 'preview');
    expect(portfolioSitemap(data)).toEqual([]);
    expect(publicMetadata({ title: 'Preview', description: '', locale: 'en' }).robots).toEqual({
      index: false,
      follow: false,
    });
  });
  it('connects truthful person, site, profile and project entities without invented ratings', () => {
    const graph = profileGraph(data, 'fr');
    expect(graph['@graph'].map((item) => item['@type'])).toEqual([
      'Person',
      'WebSite',
      'ProfilePage',
    ]);
    expect(graph['@graph'][0].name).toBe(data.profile.name);
    const project = projectGraph(data.projects[0], 'fr', data.profile.name);
    expect(project['@type']).toBe('SoftwareSourceCode');
    expect(project.author['@id']).toBe(graph['@graph'][0]['@id']);
    expect(project).not.toHaveProperty('aggregateRating');
    expect(serializeJsonLd({ title: '</script><script>alert(1)</script>' })).not.toContain('<');
  });
});
