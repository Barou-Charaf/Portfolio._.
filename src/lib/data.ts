import 'server-only';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import seed from '@/data/portfolio.json';
import type { Portfolio } from './types';
import { configured, publicClient } from './supabase/server';
export const publicTables = [
  'projects',
  'skills',
  'experiences',
  'education',
  'certifications',
  'resumes',
  'social_links',
  'project_categories',
  'skill_categories',
  'technologies',
  'project_images',
  'media',
] as const;
const readLive = unstable_cache(
  async (): Promise<Portfolio> => {
    const db = publicClient();
    const results = await Promise.all([
      db.from('profiles').select('data').limit(1).single(),
      db.from('site_settings').select('data').limit(1).single(),
      ...publicTables.map((table) =>
        db.from(table).select('*').eq('published', true).order('sort_order'),
      ),
    ]);
    if (results.some((r) => r.error))
      throw new Error('Portfolio service unavailable; retain last successful cached snapshot.');
    const output = { profile: results[0].data!.data, settings: results[1].data!.data } as Portfolio;
    publicTables.forEach((key, i) => {
      output[key] = results[i + 2].data as unknown as Portfolio[typeof key];
    });
    return output;
  },
  ['published-portfolio-v1'],
  { revalidate: 3600, tags: ['portfolio'] },
);
export const getPortfolio = cache(async (): Promise<Portfolio> => {
  if (!configured()) return seed as Portfolio;
  try {
    return await readLive();
  } catch {
    return seed as Portfolio;
  }
});
export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
}
