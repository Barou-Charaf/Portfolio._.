import { test, expect } from '@playwright/test';
const testOrigin = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3000';
const testPort = new URL(testOrigin).port;
test('public portfolio, language and mobile layout', async ({ page }) => {
  await page.goto('/en');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Charaf Barou');
  await expect(page.locator('.project-card')).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.getByRole('link', { name: 'FR', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('DÉVELOPPEUR');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
});
test('filters, expandable cards, details and command palette', async ({ page }) => {
  await page.goto('/en');
  await page.getByRole('button', { name: 'Microservices', exact: true }).click();
  await expect(page.locator('.project-card')).toHaveCount(2);
  await page.getByRole('textbox', { name: 'Search projects…' }).fill('banking');
  await expect(page.locator('.project-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Engineering details' }).click();
  await expect(page.locator('.feature-list')).toContainText('Service discovery');
  await page.locator('.project-bottom').getByRole('link', { name: 'Explore project' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Distributed Banking System');
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});
test('architecture, terminal and contact validation work', async ({ page }) => {
  await page.goto('/en');
  await page.getByRole('button', { name: /Event streaming/ }).click();
  await expect(page.locator('.architecture-description')).toContainText('Decouples producers');
  await page.locator('.technical-console > summary').click();
  await page.getByRole('textbox', { name: 'Terminal command' }).fill('contact');
  await page.getByRole('textbox', { name: 'Terminal command' }).press('Enter');
  await expect(page.locator('.terminal')).toContainText('cber808@gmail.com');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await expect(page.locator('.contact-form [aria-invalid=true]').first()).toBeVisible();
});
test('admin routes and endpoints never expose data without authentication', async ({
  page,
  request,
}) => {
  await page.goto('/admin/projects');
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
  const response = await request.get('/api/admin/contact_messages');
  expect([401, 503]).toContain(response.status());
  expect(await response.text()).not.toContain('data');
  const mutation = await request.post('/api/admin/projects', { data: { title: 'Unauthorized' } });
  expect(mutation.status()).toBe(403);
});

test('public content and French language are present without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${testOrigin}/fr`);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('#about h2')).toBeVisible();
  await expect(page.locator('#skills h2')).toBeVisible();
  await expect(page.locator('#projects .project-card').first()).toBeVisible();
  await expect(page.locator('#contact h2')).toBeVisible();
  await context.close();
});

test('terminal accepts input immediately and reduced motion keeps content visible', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en');
  await expect(page.locator('#projects h2')).toBeVisible();
  await page.locator('.technical-console > summary').click();
  await page.getByRole('textbox', { name: 'Terminal command' }).fill('whoami');
  await page.getByRole('textbox', { name: 'Terminal command' }).press('Enter');
  await expect(page.locator('.terminal')).toContainText('Charaf Barou');
  await expect(page.locator('.folio-portrait')).toBeVisible();
});

test('projects and skills occupy separate full-width sections with breathing room', async ({
  page,
}) => {
  await page.goto('/en');
  const projects = await page.locator('.section-projects').boundingBox();
  const skills = await page.locator('.section-skills').boundingBox();
  expect(projects).not.toBeNull();
  expect(skills).not.toBeNull();
  expect(Math.abs(projects!.x - skills!.x)).toBeLessThan(2);
  expect(Math.abs(projects!.width - skills!.width)).toBeLessThan(2);
  expect(skills!.y).toBeGreaterThanOrEqual(projects!.y + projects!.height);
  const spacing = await page
    .locator('#projects')
    .evaluate((e) => parseFloat(getComputedStyle(e).paddingTop));
  expect(spacing).toBeGreaterThanOrEqual(64);
  await expect(page.locator('.project-cover')).toHaveCount(6);
  await expect(page.locator('.portrait-image img')).toBeVisible();
  expect(
    await page.locator('.portrait-image img').evaluate((e) => (e as HTMLImageElement).naturalWidth),
  ).toBeGreaterThan(0);
});

test('real mutation routes accept localhost and loopback origins, but reject cross-site requests', async ({
  request,
}) => {
  for (const host of [`localhost:${testPort}`, `127.0.0.1:${testPort}`]) {
    for (const path of ['/api/admin/upload', '/api/admin/projects']) {
      const result = await request.post(path, {
        headers: { Origin: `http://${host}`, Host: host },
        data: {},
      });
      // No auth cookie is supplied: passing CSRF must lead to authentication,
      // never to Invalid origin, a database mutation, or a storage upload.
      expect([401, 503]).toContain(result.status());
      expect(await result.text()).not.toContain('Invalid origin');
    }
  }
  const blocked = await request.post('/api/admin/upload', {
    headers: { Origin: 'https://attacker.example' },
    data: {},
  });
  expect(blocked.status()).toBe(403);
});

test('reference themes, portrait, navigation and project pages remain consistent', async ({
  page,
  isMobile,
}) => {
  // This journey crosses several pages and themes; retain short per-assertion timeouts.
  test.setTimeout(60000);
  await page.goto('/en');
  await expect(page.locator('.portrait-image img')).toHaveAttribute('alt', 'Charaf Barou');
  await expect(page.locator('.visitor-count')).not.toContainText('active users');
  const initial = await page.locator('body').evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(initial).toBe('rgb(13, 15, 16)');
  await page.getByRole('button', { name: 'Quick navigation', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Light theme', exact: true }).click();
  await page.keyboard.press('Escape');
  expect(await page.locator('body').evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(
    'rgb(247, 244, 238)',
  );
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('link', { name: 'Explore My Projects', exact: true }).click();
  await expect(page.locator('#projects h2')).toBeInViewport();
  await page
    .locator('.project-bottom')
    .getByRole('link', { name: 'Explore project' })
    .first()
    .click();
  await expect(page.locator('.project-detail h1')).toBeVisible();
  expect(await page.locator('body').evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(
    'rgb(247, 244, 238)',
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Quick navigation', exact: true }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Studies', exact: true }).click();
  await expect(page.locator('#education h2')).toBeInViewport();
  if (isMobile) await expect(page.locator('.folio-sidebar')).toBeHidden();
  await page.goto('/admin/login');
  expect(await page.locator('body').evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(
    'rgb(248, 248, 251)',
  );
  await expect(page.locator('.public-portfolio')).toHaveCount(0);
});

test('visitor endpoint counts once per browser and rejects invalid or cross-site writes', async ({
  request,
}) => {
  const headers = { Origin: testOrigin, 'User-Agent': 'Portfolio verification' };
  const id = crypto.randomUUID();
  const first = await request.post('/api/visitors', { headers, data: { id } });
  expect(first.status()).toBe(200);
  const total = (await first.json()).count;
  expect(total).toBeGreaterThan(0);
  const repeat = await request.post('/api/visitors', { headers, data: { id } });
  // Other parallel browser tests can register visitors; an isolated store test checks exact deduplication.
  expect((await repeat.json()).count).toBeGreaterThanOrEqual(total);
  const invalid = await request.post('/api/visitors', { headers, data: { id: 'not-a-uuid' } });
  expect(invalid.status()).toBe(400);
  const crossSite = await request.post('/api/visitors', {
    headers: { ...headers, Origin: 'https://elsewhere.example' },
    data: { id },
  });
  expect(crossSite.status()).toBe(403);
});
