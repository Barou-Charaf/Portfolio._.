import { test, expect } from '@playwright/test';
test('public portfolio, language and mobile layout', async ({ page }) => {
  await page.goto('/en');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Charaf Barou');
  await expect(page.locator('.project-card')).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.getByRole('link', { name: 'FR', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Développeur backend.');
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
  await page.goto('http://127.0.0.1:3000/fr');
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
  expect(
    await page
      .locator('.wire-object')
      .first()
      .evaluate((e) => getComputedStyle(e).animationName),
  ).toBe('none');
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
  await expect(page.locator('.hero-artwork img')).toBeVisible();
  expect(
    await page.locator('.hero-artwork img').evaluate((e) => (e as HTMLImageElement).naturalWidth),
  ).toBeGreaterThan(0);
});

test('real mutation routes accept localhost and loopback origins, but reject cross-site requests', async ({
  request,
}) => {
  for (const host of ['localhost:3000', '127.0.0.1:3000']) {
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
