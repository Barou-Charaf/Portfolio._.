import { test, expect } from '@playwright/test';
import { build } from 'vite';
import { resolve } from 'node:path';
import { glob, readFile } from 'node:fs/promises';
import seed from '../../src/data/portfolio.json' with { type: 'json' };
let bundle = '';
let css = '';
test.beforeAll(async () => {
  const styles = await Array.fromAsync(glob('.next/static/**/*.css'));
  css = (await Promise.all(styles.map((path) => readFile(path, 'utf8')))).join('\n');
  const result = await build({
    configFile: false,
    logLevel: 'silent',
    resolve: {
      alias: { '@': resolve('src'), 'next/image': resolve('tests/fixtures/test-image.tsx') },
    },
    define: { 'process.env.NODE_ENV': '"production"' },
    build: {
      write: false,
      minify: false,
      lib: {
        entry: resolve('tests/fixtures/admin-editor.tsx'),
        name: 'AdminEditorTest',
        formats: ['iife'],
      },
    },
  });
  const output = Array.isArray(result) ? result[0] : result;
  if (!('output' in output)) throw new Error('Expected a test bundle');
  bundle = output.output
    .filter((item) => item.type === 'chunk')
    .map((item) => item.code)
    .join('\n');
});
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEElEQVR4nGNoSDgARAwQCgAsjgaBNuDCYgAAAABJRU5ErkJggg==',
  'base64',
);
test('project editor uploads, describes, reorders, removes and saves screenshots', async ({
  page,
}) => {
  const media: Record<string, unknown>[] = [];
  let saved: Record<string, unknown> | undefined;
  await page.route('**/__editor-test*', (route) =>
    route.fulfill({ contentType: 'text/html', body: `<style>${css}</style><div id="root"></div>` }),
  );
  await page.route('**/api/admin/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/upload')) {
      const id = `f18e8dbb-2345-4123-8123-${String(media.length + 1).padStart(12, '0')}`;
      const file = {
        id,
        title: `Screenshot ${media.length + 1}`,
        published: false,
        sort_order: 0,
        data: { url: `/api/media/${id}`, mime: 'image/png', alt: '' },
      };
      media.push(file);
      return route.fulfill({ json: { data: file } });
    }
    if (route.request().method() === 'POST') {
      saved = route.request().postDataJSON();
      return route.fulfill({ json: { data: saved } });
    }
    return route.fulfill({
      json: {
        data: path.endsWith('/media') ? media : path.endsWith('/projects') ? seed.projects : [],
      },
    });
  });
  await page.route('**/api/media/**', (route) =>
    route.fulfill({ contentType: 'image/png', body: png }),
  );
  await page.goto('/__editor-test');
  await page.addScriptTag({ content: bundle });
  await page.getByTitle('Edit', { exact: true }).first().click();
  await page.getByRole('button', { name: 'Add project screenshots & cover' }).click();
  const cover = page.getByRole('region', { name: 'Cover image', exact: true });
  await cover
    .getByLabel('Upload Cover image', { exact: true })
    .setInputFiles({ name: 'cover.png', mimeType: 'image/png', buffer: png });
  await expect(cover.getByRole('img')).toBeVisible();
  await cover.getByLabel('Image description (alt text)').fill('Project dashboard running locally');
  const gallery = page.getByRole('region', { name: 'Screenshot gallery', exact: true });
  await gallery.getByLabel('Upload Screenshot gallery', { exact: true }).setInputFiles([
    { name: 'one.png', mimeType: 'image/png', buffer: png },
    { name: 'two.png', mimeType: 'image/png', buffer: png },
  ]);
  await expect(gallery.getByRole('img')).toHaveCount(2);
  await gallery.getByRole('button', { name: 'Move image 2 up' }).click();
  await expect(gallery.getByRole('img').first()).toHaveAttribute('alt', 'Screenshot 3');
  await gallery.getByRole('button', { name: 'Remove', exact: true }).last().click();
  await expect(gallery.getByRole('img')).toHaveCount(1);
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  expect(saved?.publish_media).toBe(true);
  expect((saved?.data as { gallery: string[] }).gallery).toEqual([
    '/api/media/f18e8dbb-2345-4123-8123-000000000003',
  ]);
  expect(saved?.media_updates).toEqual(
    expect.arrayContaining([expect.objectContaining({ alt: 'Project dashboard running locally' })]),
  );
});

test('inline upload errors keep the editor open and allow retry', async ({ page }) => {
  await page.route('**/__editor-test*', (route) =>
    route.fulfill({ contentType: 'text/html', body: `<style>${css}</style><div id="root"></div>` }),
  );
  await page.route('**/api/admin/**', (route) =>
    route.request().url().endsWith('/upload')
      ? route.fulfill({ status: 500, json: { error: 'Storage unavailable. Retry upload.' } })
      : route.fulfill({ json: { data: [] } }),
  );
  await page.goto('/__editor-test?resource=experiences');
  await page.addScriptTag({ content: bundle });
  await page.getByTitle('Edit', { exact: true }).first().click();
  await page.getByRole('button', { name: 'Images & files', exact: true }).click();
  await page
    .getByLabel('Upload Company logo', { exact: true })
    .setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByRole('alert')).toContainText('Storage unavailable');
  await expect(page.getByRole('button', { name: 'Upload image', exact: true })).toBeEnabled();
  await expect(page.getByRole('dialog')).toBeVisible();
});
