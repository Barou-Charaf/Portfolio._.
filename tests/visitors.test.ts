import { afterAll, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { localVisitorCount, visitorIdPattern, visitorKey } from '../src/lib/visitor-store';
const directory = mkdtempSync(join(tmpdir(), 'portfolio-visitors-'));
afterAll(() => rmSync(directory, { recursive: true, force: true }));
describe('persistent visitor counts', () => {
  it('deduplicates browsers and survives database reopen without storing raw IDs', () => {
    const file = join(directory, 'visitors.sqlite');
    const key = visitorKey('11111111-1111-4111-8111-111111111111');
    expect(key).toHaveLength(64);
    expect(localVisitorCount(undefined, file)).toBe(0);
    expect(localVisitorCount(key, file)).toBe(1);
    expect(localVisitorCount(key, file)).toBe(1);
    expect(localVisitorCount(visitorKey('22222222-2222-4222-8222-222222222222'), file)).toBe(2);
    expect(localVisitorCount(undefined, file)).toBe(2);
    expect(readFileSync(file).includes('11111111-1111-4111-8111-111111111111')).toBe(false);
  });
  it('accepts only random UUID visitor IDs', () => {
    expect(visitorIdPattern.test('11111111-1111-4111-8111-111111111111')).toBe(true);
    expect(visitorIdPattern.test('a'.repeat(36))).toBe(false);
    expect(visitorIdPattern.test('user@example.com')).toBe(false);
  });
  it.each(['202612140001_visitors.sql', '202612210001_repair_visitor_counter.sql'])(
    'migration %s preserves counts and blocks anonymous access',
    async (migration) => {
      const db = new PGlite();
      try {
        await db.exec(
          'create role anon; create role authenticated; create role service_role bypassrls; grant usage on schema public to anon, authenticated, service_role;',
        );
        await db.exec(readFileSync(`supabase/migrations/${migration}`, 'utf8'));
        await db.exec(
          readFileSync('supabase/migrations/202612210001_repair_visitor_counter.sql', 'utf8'),
        );
        await db.exec('set role service_role');
        const key = visitorKey('11111111-1111-4111-8111-111111111111');
        for (let i = 0; i < 3; i++)
          expect(
            (
              await db.query<{ count: string }>(
                'select public.record_portfolio_visitor($1) as count',
                [key],
              )
            ).rows[0].count,
          ).toBe(1);
        expect(
          (
            await db.query<{ count: string }>(
              'select public.record_portfolio_visitor($1) as count',
              [visitorKey('another')],
            )
          ).rows[0].count,
        ).toBe(2);
        await db.exec('reset role');
        await db.exec(
          readFileSync('supabase/migrations/202612210001_repair_visitor_counter.sql', 'utf8'),
        );
        await db.exec('set role service_role');
        expect(
          (await db.query('select count(*)::int as count from public.portfolio_visitors')).rows,
        ).toEqual([{ count: 2 }]);
        await expect(
          db.query('select public.record_portfolio_visitor($1)', ['invalid']),
        ).rejects.toThrow('Invalid visitor key');
        for (const role of ['anon', 'authenticated']) {
          await db.exec(`reset role; set role ${role}`);
          await expect(db.query('select * from public.portfolio_visitors')).rejects.toThrow(
            /permission denied/,
          );
          await expect(
            db.query('select public.record_portfolio_visitor($1)', [key]),
          ).rejects.toThrow(/permission denied/);
        }
      } finally {
        await db.close();
      }
    },
  );
});
