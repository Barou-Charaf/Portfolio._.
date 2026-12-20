import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
vi.mock('server-only', () => ({}));
const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  upload: vi.fn(),
  remove: vi.fn(),
  insert: vi.fn(),
  single: vi.fn(),
}));
vi.mock('@/lib/supabase/server', () => ({ requireAdmin: mocks.requireAdmin }));
import { POST } from '../src/app/api/admin/upload/route';
const origin = 'https://www.charafbarou.dev';
function uploadRequest(file: File) {
  const body = new FormData();
  body.set('file', file);
  return new Request(`${origin}/api/admin/upload`, {
    method: 'POST',
    headers: { Origin: origin },
    body,
  });
}
const png = () =>
  new File([new Uint8Array(readFileSync('src/app/apple-icon.png'))], 'test.png', {
    type: 'image/png',
  });
beforeEach(() => {
  vi.clearAllMocks();
  mocks.upload.mockResolvedValue({ error: null });
  mocks.remove.mockResolvedValue({ error: null });
  mocks.single.mockResolvedValue({ data: { id: 'saved-media' }, error: null });
  mocks.insert.mockReturnValue({ select: () => ({ single: mocks.single }) });
  mocks.requireAdmin.mockResolvedValue({
    db: {
      storage: { from: () => ({ upload: mocks.upload, remove: mocks.remove }) },
      from: () => ({ insert: mocks.insert }),
    },
  });
});
describe('real multipart upload handler with a mocked storage provider', () => {
  it('parses bounded multipart bytes and stores verified files as private', async () => {
    const response = await POST(uploadRequest(png()));
    expect(response.status).toBe(200);
    expect(mocks.upload).toHaveBeenCalledWith(
      expect.stringMatching(/\.png$/),
      expect.any(Uint8Array),
      { contentType: 'image/png', upsert: false },
    );
    expect(mocks.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'test.png',
        published: false,
        data: expect.objectContaining({ mime: 'image/png', alt: '' }),
      }),
    );
  });
  it('authorizes before parsing or storing files', async () => {
    mocks.requireAdmin.mockRejectedValue(new Error('Unauthorized'));
    expect((await POST(uploadRequest(png()))).status).toBe(401);
    expect(mocks.upload).not.toHaveBeenCalled();
  });
  it('rejects a spoofed image MIME type', async () => {
    expect(
      (
        await POST(
          uploadRequest(new File(['<html>not an image</html>'], 'fake.png', { type: 'image/png' })),
        )
      ).status,
    ).toBe(400);
    expect(mocks.upload).not.toHaveBeenCalled();
  });
  it('removes the stored file if its private metadata cannot be saved', async () => {
    mocks.single.mockResolvedValue({ data: null, error: { message: 'Database unavailable' } });
    expect((await POST(uploadRequest(png()))).status).toBe(400);
    expect(mocks.remove).toHaveBeenCalledWith([expect.stringMatching(/\.png$/)]);
  });
});
