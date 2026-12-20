import { readLimitedText } from '@/lib/request-body';
import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { requireAdmin } from '@/lib/supabase/server';
import {
  isResource,
  recordSchema,
  profileSchema,
  settingsSchema,
  projectDataSchema,
  resourceDataSchemas,
} from '@/lib/validation';
import { checkOrigin, apiError } from '@/lib/admin-security';
import { z } from 'zod';
import { prepareMedia } from '@/lib/admin-media';
type Context = { params: Promise<{ resource: string }> };
export async function GET(request: Request, { params }: Context) {
  try {
    const { db } = await requireAdmin();
    const { resource } = await params;
    if (!isResource(resource)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (resource === 'contact_messages' && new URL(request.url).searchParams.has('unread_count')) {
      const { count, error } = await db
        .from('contact_messages')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'unread');
      if (error) throw new Error('Unable to load unread count.');
      return NextResponse.json({ count: count ?? 0 }, { headers: { 'Cache-Control': 'no-store' } });
    }
    const { data, error } = await db
      .from(resource)
      .select('*')
      .order(
        ['activity_logs', 'contact_messages'].includes(resource)
          ? 'created_at'
          : resource === 'profiles' || resource === 'site_settings'
            ? 'updated_at'
            : 'sort_order',
        { ascending: !['activity_logs', 'contact_messages'].includes(resource) },
      )
      .limit(1000);
    if (error) throw new Error('Unable to load records. Check database migrations.');
    return NextResponse.json({ data }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return apiError(e);
  }
}
export async function POST(request: Request, { params }: Context) {
  try {
    checkOrigin(request);
    const { db } = await requireAdmin();
    const { resource } = await params;
    if (!isResource(resource) || resource === 'activity_logs') throw new Error('Invalid resource');
    const raw = await readLimitedText(request, 200000);
    if (raw.length > 200000) throw new Error('Record is too large');
    const body = JSON.parse(raw);
    if (resource === 'contact_messages') {
      const item = z
        .object({ id: z.uuid(), status: z.enum(['read', 'unread', 'archived']) })
        .parse(body);
      const { error } = await db.from(resource).update({ status: item.status }).eq('id', item.id);
      if (error) throw new Error('Could not update message');
      return NextResponse.json({ ok: true });
    }
    if (resource === 'profiles' || resource === 'site_settings') {
      const data = (resource === 'profiles' ? profileSchema : settingsSchema).parse(body.data);
      const id = z.uuid().parse(body.id);
      await prepareMedia(db, data, true, body);
      const { error } = await db.from(resource).upsert({ id, data });
      if (error) throw new Error('Could not save settings');
      revalidateTag('portfolio', { expire: 0 });
      return NextResponse.json({ ok: true });
    }
    const record = recordSchema.parse(body);
    if (resource === 'projects') record.data = projectDataSchema.parse(record.data);
    const dataSchema = resourceDataSchemas[resource];
    if (dataSchema) record.data = dataSchema.parse(record.data);
    // Media paths and MIME metadata are immutable after a verified upload.
    if (resource === 'media') {
      if (!record.id) throw new Error('Use the upload endpoint to add media');
      const { data: old } = await db.from('media').select('data').eq('id', record.id).single();
      if (!old) throw new Error('Media not found');
      record.data = { ...old.data, alt: String(record.data.alt || '').slice(0, 500) };
    }
    for (const key of ['url', 'repository', 'demo', 'verification', 'logo', 'image', 'portrait']) {
      const value = record.data[key];
      if (
        typeof value === 'string' &&
        value &&
        !/^https?:\/\//.test(value) &&
        !/^\/api\/media\/[a-f0-9-]{36}$/.test(value)
      )
        throw new Error(`Invalid ${key}: use a web URL or an uploaded asset`);
    }
    if (resource === 'resumes' && record.published) {
      if (!['en', 'fr'].includes(String(record.data.language)))
        throw new Error('Select a resume language');
      const match = String(record.data.url || '').match(/^\/api\/media\/([a-f0-9-]{36})$/);
      if (!match) throw new Error('Choose an uploaded PDF');
      const { data: media } = await db
        .from('media')
        .select('data,published')
        .eq('id', match[1])
        .single();
      if (!media || media.data.mime !== 'application/pdf')
        throw new Error('Choose an uploaded PDF.');
    }
    if (resource !== 'media')
      await prepareMedia(db, record.data, record.published, body, resource === 'resumes');
    const { data, error } = await db.from(resource).upsert(record).select().single();
    if (error)
      throw new Error(
        error.code === '23505'
          ? 'This URL slug already exists. Choose a unique slug.'
          : 'Could not save record. Check required fields and relationships.',
      );
    revalidateTag('portfolio', { expire: 0 });
    return NextResponse.json({ data });
  } catch (e) {
    if (e instanceof z.ZodError)
      return NextResponse.json(
        { error: e.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') },
        { status: 400 },
      );
    return apiError(e);
  }
}
export async function DELETE(request: Request, { params }: Context) {
  try {
    checkOrigin(request);
    const { db } = await requireAdmin();
    const { resource } = await params;
    if (!isResource(resource) || ['activity_logs', 'profiles', 'site_settings'].includes(resource))
      throw new Error('This record cannot be deleted');
    const id = z.uuid().parse(new URL(request.url).searchParams.get('id'));
    if (resource === 'media') {
      const { data: media } = await db.from('media').select('*').eq('id', id).single();
      if (!media) throw new Error('Media not found');
      const url = `/api/media/${id}`;
      const tables = [
        'projects',
        'resumes',
        'profiles',
        'site_settings',
        'experiences',
        'education',
        'certifications',
        'project_images',
      ];
      for (const table of tables) {
        const { data, error } = await db.from(table).select('data');
        if (error) throw new Error('Could not verify file usage');
        if ((data || []).some((row) => JSON.stringify(row.data).includes(url)))
          throw new Error('This file is in use. Remove its content references before deleting it.');
      }
      const { error } = await db.storage.from('portfolio').remove([media.data.path]);
      if (error) throw new Error('Could not delete the stored file');
    }
    const { error } = await db.from(resource).delete().eq('id', id);
    if (error) throw new Error('Could not delete record');
    revalidateTag('portfolio', { expire: 0 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiError(e);
  }
}
