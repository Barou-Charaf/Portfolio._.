import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ rpc: vi.fn(), configured: vi.fn() }));
vi.mock('@/lib/supabase/server', () => ({
  configured: mocks.configured,
  serviceClient: () => ({ rpc: mocks.rpc }),
}));
import { POST } from '../src/app/api/contact/route';
const origin = 'https://www.charafbarou.dev';
const valid = () => ({
  name: 'Test sender',
  email: 'test@example.com',
  subject: 'An opportunity',
  message: 'A legitimate message about a software internship.',
  startedAt: Date.now() - 4000,
  website: '',
});
const request = (data: unknown, from = origin) =>
  new Request(`${origin}/api/contact`, {
    method: 'POST',
    headers: { Origin: from, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-only');
  vi.stubEnv('CONTACT_HASH_SECRET', 'test-only');
  mocks.configured.mockReturnValue(true);
  mocks.rpc.mockResolvedValue({ error: null });
});
afterEach(() => vi.unstubAllEnvs());
describe('contact request boundary', () => {
  it('rejects foreign origins without calling the database', async () => {
    expect((await POST(request(valid(), 'https://foreign.example'))).status).toBe(403);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it('validates message, timing and bot field before delivery', async () => {
    for (const patch of [
      { message: 'short' },
      { website: 'bot.example' },
      { startedAt: Date.now() + 10000 },
    ])
      expect((await POST(request({ ...valid(), ...patch }))).status).toBe(400);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it('rejects oversized requests even without Content-Length', async () => {
    expect((await POST(request({ message: 'a'.repeat(21000) }))).status).toBe(413);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it('delivers a valid submission and returns a retry interval when throttled', async () => {
    expect((await POST(request(valid()))).status).toBe(200);
    expect(mocks.rpc).toHaveBeenCalledWith(
      'submit_contact',
      expect.objectContaining({ p_email: 'test@example.com' }),
    );
    mocks.rpc.mockResolvedValue({ error: { message: 'Rate limit exceeded' } });
    const response = await POST(request(valid()));
    expect(response.status).toBe(429);
    expect(response.headers.get('Retry-After')).toBe('3600');
  });
  it('does not expose database errors or pretend an unavailable service sent a message', async () => {
    mocks.rpc.mockResolvedValue({ error: { message: 'sensitive database diagnostic' } });
    const response = await POST(request(valid()));
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain('sensitive');
    mocks.configured.mockReturnValue(false);
    expect((await POST(request(valid()))).status).toBe(503);
  });
});
