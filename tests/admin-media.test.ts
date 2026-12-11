import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { prepareMedia } from '../src/lib/admin-media';
const id = 'f18e8dbb-2345-4123-8123-123456789abc';
const other = 'f18e8dbb-2345-4123-8123-123456789abd';
function database(files: { id: string; published: boolean; data: Record<string, unknown> }[]) {
  const writes: unknown[] = [];
  const db = {
    from: vi.fn(() => ({
      select: () => ({ in: async () => ({ data: files, error: null }) }),
      update: (value: unknown) => ({
        eq: async (column: string, id: string) => {
          writes.push({ id, value });
          return { error: null };
        },
      }),
    })),
  } as unknown as SupabaseClient;
  return { db, writes };
}
const file = (published = false, mime = 'image/png') => ({
  id,
  published,
  data: { path: 'original.png', mime, alt: '' },
});
describe('inline image publishing', () => {
  it('keeps uploads private when saving a draft and preserves verified metadata', async () => {
    const { db, writes } = database([file()]);
    await prepareMedia(db, { cover: `/api/media/${id}` }, false, {
      media_updates: [{ id, alt: 'Dashboard running locally' }],
    });
    expect(writes).toEqual([
      {
        id,
        value: { published: false, data: { ...file().data, alt: 'Dashboard running locally' } },
      },
    ]);
  });
  it('publishes a selected private image with explicit save consent', async () => {
    const { db, writes } = database([file()]);
    await prepareMedia(db, { portrait: `/api/media/${id}` }, true, { publish_media: true });
    expect(writes).toEqual([{ id, value: { published: true, data: file().data } }]);
  });
  it('does not publish a private file without consent', async () => {
    const { db, writes } = database([file()]);
    await expect(prepareMedia(db, { cover: `/api/media/${id}` }, true, {})).rejects.toThrow(
      'Publish the selected files',
    );
    expect(writes).toEqual([]);
  });
  it('does not edit unreferenced media or unpublish shared images when saving drafts', async () => {
    const { db, writes } = database([file(true)]);
    await prepareMedia(db, { gallery: [`/api/media/${id}`] }, false, {
      media_updates: [{ id: other, alt: 'Unrelated' }],
    });
    expect(writes).toEqual([]);
  });
  it('rejects missing files and incorrect image/PDF types before making changes', async () => {
    const missing = database([]);
    await expect(
      prepareMedia(missing.db, { cover: `/api/media/${id}` }, true, { publish_media: true }),
    ).rejects.toThrow('no longer exists');
    const pdf = database([file(false, 'application/pdf')]);
    await expect(
      prepareMedia(pdf.db, { cover: `/api/media/${id}` }, true, { publish_media: true }),
    ).rejects.toThrow('Choose image files');
    expect(pdf.writes).toEqual([]);
    await prepareMedia(pdf.db, { url: `/api/media/${id}` }, true, { publish_media: true }, true);
    expect(pdf.writes).toHaveLength(1);
  });
});
