/** Validate the browser origin against the public request authority, not only
 * Next's internal listen address (which can be 0.0.0.0 behind localhost/proxies).
 * Host is supplied by the browser's connection; untrusted forwarded-host headers
 * are deliberately not used as an allowlist.
 */
export function isAllowedOrigin(request: Request, siteUrl?: string): boolean {
  const raw = request.headers.get('origin');
  if (!raw || raw === 'null') return false;
  let origin: URL;
  try {
    origin = new URL(raw);
  } catch {
    return false;
  }
  if (!['http:', 'https:'].includes(origin.protocol) || raw !== origin.origin) return false;
  if (request.headers.get('sec-fetch-site') === 'cross-site') return false;
  const target = new URL(request.url);
  const allowed = new Set([target.origin]);
  const host = request.headers.get('host');
  if (host && /^[a-z0-9.\-:[\]]+$/i.test(host)) {
    try {
      allowed.add(new URL(`${target.protocol}//${host}`).origin);
    } catch {
      /* malformed host is never trusted */
    }
  }
  if (siteUrl) {
    try {
      allowed.add(new URL(siteUrl).origin);
    } catch {
      /* configuration errors do not disable checks */
    }
  }
  return allowed.has(origin.origin);
}
