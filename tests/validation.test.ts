import { describe, it, expect } from 'vitest';
import {
  contactSchema,
  projectDataSchema,
  inspectUpload,
  profileSchema,
  settingsSchema,
} from '../src/lib/validation';
import { safeUrl } from '../src/lib/utils';
import snapshot from '../src/data/portfolio.json';
const message = {
  name: 'Jane Recruiter',
  email: 'jane@example.com',
  subject: 'Engineering internship',
  message: 'I would like to discuss an engineering opportunity.',
  website: '',
  startedAt: Date.now() - 3000,
};
describe('contact validation', () => {
  it('accepts a complete message', () =>
    expect(contactSchema.safeParse(message).success).toBe(true));
  it.each([
    { email: 'invalid' },
    { message: 'short' },
    { website: 'https://spam.example' },
    { name: 'a' },
    { message: 'a'.repeat(5001) },
    { startedAt: NaN },
  ])('rejects malformed or bot input %j', (bad) =>
    expect(contactSchema.safeParse({ ...message, ...bad }).success).toBe(false),
  );
});
describe('safe project content', () => {
  it('rejects executable URLs and unsafe slugs', () => {
    expect(
      projectDataSchema.safeParse({ slug: 'good-slug', repository: 'javascript:alert(1)' }).success,
    ).toBe(false);
    expect(projectDataSchema.safeParse({ slug: '../../admin' }).success).toBe(false);
  });
  it('rejects unsafe links at rendering boundaries', () => {
    expect(safeUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeUrl('data:text/html,test')).toBeUndefined();
    expect(safeUrl('https://github.com/Barou-Charaf')).toBe('https://github.com/Barou-Charaf');
  });
  it('validates all initial projects and settings', () => {
    snapshot.projects.forEach((p) =>
      expect(projectDataSchema.safeParse(p.data).success, p.title).toBe(true),
    );
    expect(profileSchema.safeParse(snapshot.profile).success).toBe(true);
    expect(settingsSchema.safeParse(snapshot.settings).success).toBe(true);
  });
  it('does not invent missing repository links, screenshots or certifications', () => {
    expect(snapshot.certifications).toHaveLength(0);
    snapshot.projects.forEach((p) => {
      expect(p.data).not.toHaveProperty('repository');
      expect(p.data).not.toHaveProperty('demo');
      expect(p.data).not.toHaveProperty('status');
      expect(p.data).not.toHaveProperty('cover');
    });
  });
});
describe('upload signature checking', () => {
  it('rejects files whose bytes do not match their MIME type', () => {
    expect(inspectUpload(new TextEncoder().encode('<script>alert(1)</script>'), 'image/png')).toBe(
      false,
    );
    expect(inspectUpload(new TextEncoder().encode('<svg/>'), 'image/svg+xml')).toBe(false);
    expect(inspectUpload(new TextEncoder().encode('not PDF'), 'application/pdf')).toBe(false);
  });
  it('accepts recognized file signatures', () => {
    expect(inspectUpload(new TextEncoder().encode('%PDF-1.7'), 'application/pdf')).toBe(true);
    expect(inspectUpload(new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), 'image/png')).toBe(
      true,
    );
    expect(inspectUpload(new Uint8Array([255, 216, 255]), 'image/jpeg')).toBe(true);
    expect(inspectUpload(new TextEncoder().encode('RIFF1234WEBP'), 'image/webp')).toBe(true);
  });
});
