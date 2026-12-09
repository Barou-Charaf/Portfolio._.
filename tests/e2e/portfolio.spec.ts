import { test, expect } from '@playwright/test';
test('public portfolio, language and mobile layout', async ({ page }) => {
  await page.goto('/en');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Building scalable software');
  await expect(page.locator('.project-card')).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.getByRole('link', { name: 'FR', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Des logiciels évolutifs');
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
