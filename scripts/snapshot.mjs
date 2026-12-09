import { createClient } from '@supabase/supabase-js';
import { writeFile, rename } from 'node:fs/promises';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error('Configure the public Supabase URL and publishable key.');
const db = createClient(url, key, { auth: { persistSession: false } });
const snapshot = {};
for (const [table, key] of [
  ['profiles', 'profile'],
  ['site_settings', 'settings'],
]) {
  const { data, error } = await db.from(table).select('data').limit(1).single();
  if (error) throw error;
  snapshot[key] = data.data;
}
for (const table of [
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
]) {
  const { data, error } = await db
    .from(table)
    .select('*')
    .eq('published', true)
    .order('sort_order');
  if (error) throw error;
  snapshot[table] = data;
}
// Atomic file replacement: a failed export never destroys the last known-good snapshot.
await writeFile('src/data/portfolio.json.tmp', JSON.stringify(snapshot, null, 2) + '\n');
await rename('src/data/portfolio.json.tmp', 'src/data/portfolio.json');
console.log(
  'Published snapshot saved. Commit it and redeploy to retain this fallback across cache resets.',
);
