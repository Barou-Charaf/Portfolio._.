import { createHash } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export const visitorIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const visitorKey = (id: string) => createHash('sha256').update(id).digest('hex');

/** SQLite is for local previews or a single Node server with persistent disk.
 * Hosted/serverless installations use the Supabase store instead. */
export function localVisitorCount(
  key?: string,
  file = process.env.VISITOR_DB_PATH || '.data/visitors.sqlite',
): number {
  const path = resolve(file);
  mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  try {
    db.exec(
      'PRAGMA busy_timeout = 5000; CREATE TABLE IF NOT EXISTS visitors (key TEXT PRIMARY KEY)',
    );
    if (key) db.prepare('INSERT OR IGNORE INTO visitors (key) VALUES (?)').run(key);
    return Number(
      (db.prepare('SELECT COUNT(*) AS total FROM visitors').get() as { total: number }).total,
    );
  } finally {
    db.close();
  }
}
export function visitorStorage(): 'local' | 'supabase' {
  if (process.env.VISITOR_STORAGE === 'supabase') return 'supabase';
  if (process.env.VISITOR_STORAGE === 'local') return 'local';
  // Never rely on a request Host header to choose persistence.
  if (process.env.VERCEL || process.env.NETLIFY) return 'supabase';
  try {
    const host = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').hostname;
    return ['localhost', '127.0.0.1', '[::1]'].includes(host) ? 'local' : 'supabase';
  } catch {
    return 'supabase';
  }
}
