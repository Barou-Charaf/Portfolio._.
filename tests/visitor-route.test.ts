import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({
  read: vi.fn(),
  write: vi.fn(),
  select: vi.fn(),
  storage: vi.fn(),
  local: vi.fn(),
}));
vi.mock('@/lib/visitor-store', () => ({
  visitorStorage: mocks.storage,
  localVisitorCount: mocks.local,
  visitorIdPattern: /^[0-9a-f-]{36}$/,
  visitorKey: () => 'a'.repeat(64),
}));
vi.mock('@/lib/supabase/server', () => ({
  serviceClient: () => ({
    from: () => ({ select: mocks.select }),
    rpc: () => ({ abortSignal: mocks.write }),
  }),
}));
import { GET, POST } from '../src/app/api/visitors/route';
const request = () =>
  new Request('https://www.charafbarou.dev/api/visitors', {
    method: 'POST',
    headers: { Origin: 'https://www.charafbarou.dev', 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: '11111111-1111-4111-8111-111111111111' }),
  });
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-only');
  mocks.storage.mockReturnValue('supabase');
  mocks.select.mockReturnValue({ limit: () => ({ abortSignal: mocks.read }) });
  mocks.read.mockResolvedValue({ count: 12, error: null });
  mocks.write.mockResolvedValue({ data: '13', error: null });
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});
describe('visitor endpoint persistence responses', () => {
  it('returns real totals, including a legitimate zero, with a GET count query', async () => {
    expect(await (await GET()).json()).toEqual({ count: 12 });
    expect(mocks.select).toHaveBeenCalledWith('key', { count: 'exact' });
    mocks.read.mockResolvedValue({ count: 0, error: null });
    expect(await (await GET()).json()).toEqual({ count: 0 });
    expect(await (await POST(request())).json()).toEqual({ count: 13 });
  });
  it('reports the missing table and function as setup failures', async () => {
    mocks.read.mockResolvedValue({
      count: null,
      error: { code: 'PGRST205', message: 'private backend details' },
    });
    mocks.write.mockResolvedValue({ data: null, error: { code: 'PGRST202' } });
    for (const response of [await GET(), await POST(request())]) {
      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({
        count: null,
        code: 'VISITOR_SETUP_REQUIRED',
        error: 'Visitor counter setup is incomplete.',
      });
    }
  });
  it('does not treat missing count metadata or a null RPC result as success or zero', async () => {
    mocks.read.mockResolvedValue({ count: null, error: null });
    mocks.write.mockResolvedValue({ data: null, error: null });
    for (const response of [await GET(), await POST(request())]) {
      expect(response.status).toBe(503);
      expect((await response.json()).count).toBeNull();
    }
  });
  it('rejects invalid counts and reports missing server configuration', async () => {
    for (const count of [-1, 0.5, Number.MAX_SAFE_INTEGER + 1]) {
      mocks.read.mockResolvedValue({ count, error: null });
      expect((await GET()).status).toBe(503);
    }
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
    expect((await (await GET()).json()).code).toBe('VISITOR_SETUP_REQUIRED');
  });
  it('preserves local counting without requiring hosted credentials', async () => {
    mocks.storage.mockReturnValue('local');
    mocks.local.mockReturnValue(3);
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
    expect(await (await POST(request())).json()).toEqual({ count: 3 });
  });
});
