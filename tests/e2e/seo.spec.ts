import { expect, test } from '@playwright/test';
const canonical = 'https://www.charafbarou.dev';
for (const locale of ['en', 'fr']) {
  test(`${locale} home and project have crawlable metadata and structured data`, async ({
    page,
  }) => {
    for (const path of [`/${locale}`, `/${locale}/projects/competition-hub`]) {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${canonical}${path}`,
      );
      await expect(page.locator('link[hreflang="en"]')).toHaveAttribute(
        'href',
        `${canonical}${path.replace(`/${locale}`, '/en')}`,
      );
      await expect(page.locator('link[hreflang="fr"]')).toHaveAttribute(
        'href',
        `${canonical}${path.replace(`/${locale}`, '/fr')}`,
      );
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /.+/);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
        'content',
        'summary_large_image',
      );
      const json = JSON.parse(await page.locator('script[type="application/ld+json"]').innerHTML());
      expect(json['@context']).toBe('https://schema.org');
      expect(await page.locator('h1').count()).toBe(1);
    }
  });
}
test('sitemap, robots, favicon, security headers and 404 are production-ready', async ({
  request,
}) => {
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  expect(xml).toContain(`${canonical}/fr/projects/competition-hub`);
  expect(xml).toContain('hreflang="en"');
  expect(xml).not.toContain('/admin');
  expect(xml).not.toContain('localhost');
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /admin');
  for (const path of ['/icon.svg', '/favicon.ico', '/apple-icon.png', '/opengraph-image'])
    expect((await request.get(path)).status()).toBe(200);
  const home = await request.get('/en');
  expect(home.headers()['content-security-policy']).not.toContain('unsafe-eval');
  expect(home.headers()['x-content-type-options']).toBe('nosniff');
  const admin = await request.get('/admin/login');
  expect(admin.headers()['x-robots-tag']).toContain('noindex');
  const missing = await request.get('/fr/projects/nonexistent-project');
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain('noindex');
});
test('skip link reaches main content, themes work and tablet layout fits', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto('/en');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.getByRole('button', { name: 'Light theme', exact: true }).first().click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Dark theme', exact: true }).first().click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('public form initializes and validates without CSP violations', async ({ page }) => {
  await page.addInitScript(() => {
    const violations: string[] = [];
    Object.assign(window, { portfolioCspViolations: violations });
    document.addEventListener('securitypolicyviolation', (event) =>
      violations.push(event.violatedDirective),
    );
  });
  await page.goto('/en');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await expect(page.locator('.contact-form [aria-invalid=true]').first()).toBeVisible();
  expect(
    await page.evaluate(
      () => (window as unknown as { portfolioCspViolations: string[] }).portfolioCspViolations,
    ),
  ).toEqual([]);
});

test('contact form preserves a failed message and resets only after confirmed delivery', async ({
  page,
}) => {
  let attempts = 0;
  await page.route('**/api/contact', async (route) => {
    const body = route.request().postDataJSON();
    expect(body.email).toBe('sender@example.com');
    expect(body.message).toContain('software engineering');
    expect(body.startedAt).toBeGreaterThan(0);
    attempts++;
    await route.fulfill({
      status: attempts === 1 ? 503 : 200,
      contentType: 'application/json',
      body: JSON.stringify(attempts === 1 ? { error: 'Please try again.' } : { ok: true }),
    });
  });
  await page.goto('/fr');
  const form = page.locator('.contact-form');
  await form.locator('[name="name"]').fill('Test sender');
  await form.locator('[name="email"]').fill('sender@example.com');
  await form.locator('[name="subject"]').fill('Internship opportunity');
  await form.locator('[name="message"]').fill('A message about a software engineering internship.');
  await form.locator('button[type="submit"]').click();
  await expect(form.getByRole('status')).toHaveText('Please try again.');
  await expect(form.locator('[name="email"]')).toHaveValue('sender@example.com');
  await form.locator('button[type="submit"]').click();
  await expect(form.getByRole('status')).toHaveText('Votre message a été transmis. Merci !');
  await expect(form.locator('[name="email"]')).toHaveValue('');
});
