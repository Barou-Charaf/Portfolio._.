import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
const editsSchema = z.array(z.object({ id: z.uuid(), alt: z.string().max(500) })).max(1000);

// Only media actually referenced by the validated record may be changed.
export async function prepareMedia(
  db: SupabaseClient,
  data: Record<string, unknown>,
  publish: boolean,
  raw: { publish_media?: unknown; media_updates?: unknown },
  pdf = false,
) {
  const ids = [...new Set(JSON.stringify(data).match(/(?<=\/api\/media\/)[a-f0-9-]{36}/g) || [])];
  const edits = editsSchema.parse(raw.media_updates || []);
  if (!ids.length) return;
  const { data: files, error } = await db.from('media').select('*').in('id', ids);
  if (error || !files || files.length !== ids.length)
    throw new Error('A selected file no longer exists. Upload it again or select another file.');
  if (
    files.some((file) =>
      pdf ? file.data.mime !== 'application/pdf' : !String(file.data.mime).startsWith('image/'),
    )
  )
    throw new Error(pdf ? 'Choose an uploaded PDF.' : 'Choose image files for this content.');
  if (publish && files.some((file) => !file.published) && raw.publish_media !== true)
    throw new Error('Publish the selected files before publishing this record.');
  for (const file of files) {
    const edit = edits.find((item) => item.id === file.id);
    const alt = edit?.alt ?? file.data.alt ?? '';
    if ((publish && !file.published) || alt !== (file.data.alt || '')) {
      const { error } = await db
        .from('media')
        .update({ published: publish || file.published, data: { ...file.data, alt } })
        .eq('id', file.id);
      if (error) throw new Error('Could not save image details. Please try again.');
    }
  }
}
