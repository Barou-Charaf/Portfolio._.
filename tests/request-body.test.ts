import { expect, it } from 'vitest';
import { BodyTooLargeError, readLimitedBody, readLimitedText } from '../src/lib/request-body';
it('counts bytes, cancels oversized streams and preserves UTF-8 text', async () => {
  const req = (body: string) => new Request('https://example.com', { method: 'POST', body });
  expect(await readLimitedText(req('été'), 5)).toBe('été');
  await expect(readLimitedText(req('été'), 4)).rejects.toBeInstanceOf(BodyTooLargeError);
  await expect(
    readLimitedBody(
      new Request('https://example.com', {
        method: 'POST',
        headers: { 'content-length': '999' },
        body: 'x',
      }),
      8,
    ),
  ).rejects.toBeInstanceOf(BodyTooLargeError);
});
