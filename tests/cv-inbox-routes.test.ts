vi.mock('server-only', () => ({}));
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({
  signed: vi.fn(),
  media: vi.fn(),
  count: vi.fn(),
  requireAdmin: vi.fn(),
}));
vi.mock('@/lib/supabase/server', () => ({
  configured: () => true,
  sessionClient: async () => ({
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: mocks.media }) }) }),
  }),
  serviceClient: () => ({ storage: { from: () => ({ createSignedUrl: mocks.signed }) } }),
  requireAdmin: mocks.requireAdmin,
}));
import { GET as mediaGet } from '../src/app/api/media/[id]/route';
import { GET as adminGet } from '../src/app/api/admin/[resource]/route';
const id = '33333333-3333-4333-8333-333333333333';
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-only');
  mocks.media.mockResolvedValue({ data: { data: { path: 'original-upload.pdf' } }, error: null });
  mocks.signed.mockResolvedValue({
    data: { signedUrl: 'https://example.com/signed.pdf' },
    error: null,
  });
  mocks.count.mockResolvedValue({ count: 7, error: null });
  mocks.requireAdmin.mockResolvedValue({
    db: { from: () => ({ select: () => ({ eq: mocks.count }) }) },
  });
});
afterEach(() => vi.unstubAllEnvs());
describe('CV download response', () => {
  it.each(['en', 'fr'])('sets the exact %s filename on the storage response', async (language) => {
    const response = await mediaGet(
      new Request(`http://localhost/api/media/${id}?download=${language}`),
      { params: Promise.resolve({ id }) },
    );
    expect(response.status).toBe(307);
    expect(mocks.signed).toHaveBeenCalledWith('original-upload.pdf', 120, {
      download: `Charaf-Barou-CV_${language}.pdf`,
    });
  });
  it('keeps View CV inline', async () => {
    await mediaGet(new Request(`http://localhost/api/media/${id}`), {
      params: Promise.resolve({ id }),
    });
    expect(mocks.signed).toHaveBeenCalledWith('original-upload.pdf', 120, { download: false });
  });
  it('does not expose inaccessible media through download links', async () => {
    mocks.media.mockResolvedValue({ data: null, error: null });
    const response = await mediaGet(new Request(`http://localhost/api/media/${id}?download=fr`), {
      params: Promise.resolve({ id }),
    });
    expect(response.status).toBe(404);
    expect(mocks.signed).not.toHaveBeenCalled();
  });
});
describe('inbox unread count', () => {
  it('returns only the unread total without message contents', async () => {
    const response = await adminGet(
      new Request('http://localhost/api/admin/contact_messages?unread_count=1'),
      { params: Promise.resolve({ resource: 'contact_messages' }) },
    );
    expect(await response.json()).toEqual({ count: 7 });
    expect(mocks.count).toHaveBeenCalledWith('status', 'unread');
    expect(response.headers.get('Cache-Control')).toBe('no-store');
  });
  it('requires administrator access', async () => {
    mocks.requireAdmin.mockRejectedValue(new Error('Unauthorized'));
    const response = await adminGet(
      new Request('http://localhost/api/admin/contact_messages?unread_count=1'),
      { params: Promise.resolve({ resource: 'contact_messages' }) },
    );
    expect(response.status).toBe(401);
    expect(mocks.count).not.toHaveBeenCalled();
  });
});
