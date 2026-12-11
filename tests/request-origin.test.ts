import { describe, expect, it } from 'vitest';
import { isAllowedOrigin } from '../src/lib/request-origin';
function request(
  origin?: string,
  host = 'localhost:3000',
  extra: Record<string, string> = {},
  url = 'http://0.0.0.0:3000/api/admin/upload',
) {
  return new Request(url, {
    method: 'POST',
    headers: { host, ...(origin ? { origin } : {}), ...extra },
  });
}
describe('browser origin validation behind Next listen addresses', () => {
  it.each(['localhost:3000', '127.0.0.1:3000', '192.168.1.20:3000', '[::1]:3000'])(
    'allows the actual browser host %s',
    (host) => {
      expect(isAllowedOrigin(request(`http://${host}`, host))).toBe(true);
    },
  );
  it('allows an explicitly configured HTTPS origin behind an internal proxy', () => {
    expect(
      isAllowedOrigin(
        request('https://portfolio.example', 'internal:3000'),
        'https://portfolio.example',
      ),
    ).toBe(true);
  });
  it('rejects absent, opaque, malformed, or cross-site origins', () => {
    for (const origin of [
      undefined,
      'null',
      'https://evil.example',
      'http://localhost:3000.evil.example',
      'http://localhost:3001',
      'http://localhost:3000/path',
      'http://user@localhost:3000',
    ]) {
      expect(isAllowedOrigin(request(origin))).toBe(false);
    }
    expect(
      isAllowedOrigin(
        request('http://localhost:3000', 'localhost:3000', { 'sec-fetch-site': 'cross-site' }),
      ),
    ).toBe(false);
  });
  it('does not trust spoofed forwarding headers or invalid configuration', () => {
    expect(
      isAllowedOrigin(
        request('https://evil.example', 'localhost:3000', {
          'x-forwarded-host': 'evil.example',
          'x-forwarded-proto': 'https',
        }),
        'not a URL',
      ),
    ).toBe(false);
  });
});
