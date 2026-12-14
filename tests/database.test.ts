import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
let db: PGlite;
const admin = '11111111-1111-4111-8111-111111111111',
  outsider = '22222222-2222-4222-8222-222222222222';
async function role(name: string, id = '') {
  await db.exec(
    `reset role; set role ${name}; select set_config('request.jwt.claim.sub','${id}',false);`,
  );
}
beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create schema storage;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text);alter table storage.objects enable row level security;`,
  );
  const migration = readFileSync('supabase/migrations/202612090001_portfolio.sql', 'utf8').replace(
    'create extension if not exists pgcrypto;',
    '',
  );
  await db.exec(migration);
  await db.exec(readFileSync('supabase/migrations/202612090002_relations.sql', 'utf8'));
  await db.exec(readFileSync('supabase/seed.sql', 'utf8'));
  await db.exec(
    `insert into auth.users values('${admin}'),('${outsider}');insert into public.administrators values('${admin}',now());grant usage on schema public,auth,storage to anon,authenticated,service_role;grant all on all tables in schema public to anon,authenticated,service_role;grant all on all tables in schema storage to anon,authenticated,service_role;insert into public.projects(title,published,data) values('Private draft',false,'{"slug":"private-draft"}');`,
  );
});
afterAll(async () => {
  await db.close();
});
describe.sequential('real PostgreSQL authorization policies', () => {
  it('allows anonymous reads only of published projects', async () => {
    await role('anon');
    const { rows } = await db.query('select title from public.projects');
    expect(rows).toHaveLength(6);
    expect(rows).not.toContainEqual({ title: 'Private draft' });
  });
  it('keeps inbox, audit activity and admin list private', async () => {
    await role('anon');
    for (const table of ['contact_messages', 'activity_logs', 'administrators'])
      expect((await db.query(`select * from public.${table}`)).rows).toHaveLength(0);
  });
  it('prevents anonymous writes and direct contact submission', async () => {
    await role('anon');
    await expect(db.exec("insert into public.projects(title) values('injected')")).rejects.toThrow(
      /row-level security/,
    );
    await expect(
      db.exec(
        "insert into public.contact_messages(name,email,subject,message) values('Bot','b@x.co','spam','spam')",
      ),
    ).rejects.toThrow(/row-level security/);
    await expect(
      db.exec(
        "select public.submit_contact('k','Bot','b@x.co','spam','a sufficiently long spam message')",
      ),
    ).rejects.toThrow(/permission denied/);
  });
  it('prevents authenticated non-admin edits and self-promotion', async () => {
    await role('authenticated', outsider);
    expect((await db.query('select public.is_admin() as allowed')).rows).toEqual([
      { allowed: false },
    ]);
    await expect(db.exec("insert into public.projects(title) values('intrusion')")).rejects.toThrow(
      /row-level security/,
    );
    await expect(
      db.exec(`insert into public.administrators(user_id) values('${outsider}')`),
    ).rejects.toThrow(/row-level security/);
  });
  it('allows authorized administrators to edit and audit drafts', async () => {
    await role('authenticated', admin);
    await db.exec(
      "update public.projects set description='Admin edit' where title='Private draft'",
    );
    expect(
      (await db.query("select description from public.projects where title='Private draft'")).rows,
    ).toEqual([{ description: 'Admin edit' }]);
    expect(
      (
        await db.query(
          "select * from public.activity_logs where actor=auth.uid() and action='update'",
        )
      ).rows,
    ).toHaveLength(1);
  });
  it('maintains normalized project relationships', async () => {
    await role('authenticated', admin);
    const relations = await db.query('select * from public.project_technologies');
    expect(relations.rows.length).toBeGreaterThan(20);
    const projects = await db.query<{ category_id: string }>(
      'select category_id from public.projects where published',
    );
    expect(projects.rows.every((p) => p.category_id)).toBe(true);
  });
  it('selects only one active resume per language', async () => {
    await role('authenticated', admin);
    await db.exec(
      'insert into public.resumes(title,data) values(\'English one\',\'{"language":"en","active":true}\'),(\'English two\',\'{"language":"en","active":true}\'),(\'French one\',\'{"language":"fr","active":true}\')',
    );
    const active = await db.query(
      "select title from public.resumes where data->>'active'='true' order by title",
    );
    expect(active.rows).toEqual([{ title: 'English two' }, { title: 'French one' }]);
  });
  it('keeps the French CV unchanged when replacing the English PDF', async () => {
    await role('authenticated', admin);
    const before = await db.query(
      "select id, data, published from public.resumes where data->>'language'='fr'",
    );
    await db.exec(`update public.resumes set published=true,
      data=jsonb_set(data,'{url}','"/api/media/33333333-3333-4333-8333-333333333333"'::jsonb)
      where title='English two'`);
    const after = await db.query(
      "select id, data, published from public.resumes where data->>'language'='fr'",
    );
    expect(after.rows).toEqual(before.rows);
    const active = await db.query(
      "select title from public.resumes where data->>'active'='true' order by title",
    );
    expect(active.rows).toEqual([{ title: 'English two' }, { title: 'French one' }]);
  });
  it('enforces storage authorization', async () => {
    await role('authenticated', outsider);
    await expect(
      db.exec("insert into storage.objects(bucket_id) values('portfolio')"),
    ).rejects.toThrow(/row-level security/);
    await role('authenticated', admin);
    await db.exec("insert into storage.objects(bucket_id) values('portfolio')");
    await role('anon');
    expect((await db.query('select * from storage.objects')).rows).toHaveLength(0);
  });
  it('limits contact submissions atomically and preserves inbox privacy', async () => {
    await role('service_role');
    for (let i = 0; i < 5; i++)
      await db.query('select public.submit_contact($1,$2,$3,$4,$5)', [
        'test-hash',
        'Jane',
        'jane@example.com',
        'Internship',
        'A legitimate message about an engineering internship.',
      ]);
    await expect(
      db.query('select public.submit_contact($1,$2,$3,$4,$5)', [
        'test-hash',
        'Jane',
        'jane@example.com',
        'Internship',
        'A legitimate message about an engineering internship.',
      ]),
    ).rejects.toThrow(/Rate limit/);
    await role('anon');
    expect((await db.query('select * from public.contact_messages')).rows).toHaveLength(0);
    await role('authenticated', admin);
    expect((await db.query('select * from public.contact_messages')).rows).toHaveLength(5);
  });
});
