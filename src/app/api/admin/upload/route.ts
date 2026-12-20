import { readLimitedBody } from '@/lib/request-body';
import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { requireAdmin } from '@/lib/supabase/server';
import { checkOrigin, apiError } from '@/lib/admin-security';
import { inspectUpload } from '@/lib/validation';
export async function POST(request: Request) {
  try {
    checkOrigin(request);
    const { db } = await requireAdmin();
    if (Number(request.headers.get('content-length') || 0) > 4500000)
      throw new Error('Upload limit is 4 MB per request');
    const bytesBody = await readLimitedBody(request, 4500000);
    const form = await new Response(bytesBody, {
      headers: { 'Content-Type': request.headers.get('content-type') || '' },
    }).formData();
    const file = form.get('file');
    if (!(file instanceof File) || file.size > 4 * 1024 * 1024 || file.size === 0)
      throw new Error('Choose a nonempty file under 4 MB');
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!inspectUpload(bytes, file.type))
      throw new Error('Only valid JPEG, PNG, WebP images and PDF files are accepted');
    const id = randomUUID(),
      ext = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp',
        'application/pdf': 'pdf',
      }[file.type]!;
    const path = `${id}.${ext}`;
    const { error: uploadError } = await db.storage
      .from('portfolio')
      .upload(path, bytes, { contentType: file.type, upsert: false });
    if (uploadError) throw new Error('Storage upload failed. Check your bucket configuration.');
    const { data, error } = await db
      .from('media')
      .insert({
        id,
        title: file.name.slice(0, 200),
        published: false,
        data: {
          path,
          url: `/api/media/${id}`,
          mime: file.type,
          size: file.size,
          filename: file.name,
          alt: '',
        },
      })
      .select()
      .single();
    if (error) {
      await db.storage.from('portfolio').remove([path]);
      throw new Error('Media record could not be saved');
    }
    return NextResponse.json({ data });
  } catch (e) {
    return apiError(e);
  }
}
