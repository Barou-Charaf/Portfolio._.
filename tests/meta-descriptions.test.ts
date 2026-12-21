import { describe, expect, it } from 'vitest';
import snapshot from '../src/data/portfolio.json';
import type { Locale, Portfolio } from '../src/lib/types';
import { homeMetaDescription, projectMetaDescription } from '../src/lib/meta-descriptions';
import { publicMetadata } from '../src/lib/seo';
const data = snapshot as Portfolio;

describe('bilingual public meta descriptions', () => {
  it('gives every current indexable page a unique description of 140–160 characters', () => {
    const descriptions: string[] = [];
    for (const locale of ['en', 'fr'] as const) {
      const home = homeMetaDescription(data.profile, data.settings, locale);
      const projects = data.projects
        .filter((p) => p.published)
        .map((p) => projectMetaDescription(p, locale, data.profile.name));
      for (const description of [home, ...projects]) {
        expect(Array.from(description).length, description).toBeGreaterThanOrEqual(140);
        expect(Array.from(description).length, description).toBeLessThanOrEqual(160);
        expect(description).not.toContain('…');
        descriptions.push(description);
      }
    }
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });
  it.each(['en', 'fr'] as Locale[])(
    'preserves the metadata configuration and synchronizes social descriptions in %s',
    (locale) => {
      const description = projectMetaDescription(data.projects[0], locale, data.profile.name);
      const metadata = publicMetadata({
        title: 'Competition Hub',
        description,
        locale,
        path: '/projects/competition-hub',
      });
      expect(metadata.description).toBe(description);
      expect(metadata.openGraph).toMatchObject({ description, type: 'website' });
      expect(metadata.twitter).toMatchObject({ description, card: 'summary_large_image' });
      expect(metadata.alternates?.canonical).toBe(
        `https://www.charafbarou.dev/${locale}/projects/competition-hub`,
      );
      expect(metadata.alternates?.languages).toHaveProperty('en');
      expect(metadata.alternates?.languages).toHaveProperty('fr');
    },
  );
  it('responds to CMS edits without rewriting the visible descriptions', () => {
    const project = {
      ...data.projects[0],
      title: 'Updated project',
      description: 'An updated project summary covering a new application and its implementation.',
    };
    const original = project.description;
    expect(projectMetaDescription(project, 'en', 'New Owner')).toContain('Updated project');
    expect(projectMetaDescription(project, 'en', 'New Owner')).toContain('New Owner');
    expect(project.description).toBe(original);
    expect(
      homeMetaDescription({ ...data.profile, name: 'New Owner' }, data.settings, 'en'),
    ).toContain('New Owner');
  });
  it('normalizes whitespace and safely bounds long or sparse future content', () => {
    const project = {
      ...data.projects[0],
      description: '  New\n\tcontent ' + 'with a detailed explanation '.repeat(30),
    };
    const long = projectMetaDescription(project, 'en', data.profile.name);
    expect(long.length).toBeLessThanOrEqual(160);
    expect(long).toMatch(/\b\w+…$/u);
    expect(long).not.toMatch(/\s{2}/u);
    const short = projectMetaDescription(
      { ...project, description: 'A workflow application.' },
      'en',
      data.profile.name,
    );
    expect(short).toContain('Java, Spring Boot, Spring Security');
    expect(short.length).toBeLessThanOrEqual(160);
    expect(
      projectMetaDescription({ ...project, description: '', data: {} }, 'en', data.profile.name),
    ).toContain('Explore this project');
  });
});
