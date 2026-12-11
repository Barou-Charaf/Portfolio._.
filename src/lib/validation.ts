import { z } from 'zod';
export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(254),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(20).max(5000),
  website: z.string().max(0).optional(),
  startedAt: z.number().finite(),
});
const url = z.union([
  z.literal(''),
  z.url().refine((v) => /^https?:\/\//.test(v), 'Use an HTTPS or HTTP URL'),
]);
const asset = z.union([z.literal(''), z.string().regex(/^\/api\/media\/[a-f0-9-]{36}$/), url]);
export const recordSchema = z.object({
  id: z.uuid().optional(),
  title: z.string().trim().min(1).max(200),
  title_fr: z.string().max(200).default(''),
  description: z.string().max(30000).default(''),
  description_fr: z.string().max(30000).default(''),
  published: z.boolean().default(false),
  sort_order: z.number().int().min(0).max(10000).default(0),
  data: z.record(z.string(), z.unknown()),
  project_id: z.uuid().optional(),
  media_id: z.uuid().optional(),
});
export const projectDataSchema = z.object({
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(150),
  category: z.string().max(100).default(''),
  technologies: z.array(z.string().max(80)).max(100).default([]),
  features: z.array(z.string().max(500)).max(50).default([]),
  features_fr: z.array(z.string().max(500)).max(50).default([]),
  featured: z.boolean().default(false),
  repository: url.optional(),
  demo: url.optional(),
  cover: asset.optional(),
  gallery: z.array(asset).max(30).optional(),
  architecture: asset.optional(),
  status: z.string().max(100).optional(),
  overview: z.string().max(30000).optional(),
  overview_fr: z.string().max(30000).optional(),
  problem: z.string().max(10000).optional(),
  problem_fr: z.string().max(10000).optional(),
  solution: z.string().max(10000).optional(),
  solution_fr: z.string().max(10000).optional(),
  challenges: z.string().max(10000).optional(),
  challenges_fr: z.string().max(10000).optional(),
  lessons: z.string().max(10000).optional(),
  lessons_fr: z.string().max(10000).optional(),
});
export const profileSchema = z.object({
  name: z.string().min(1).max(120),
  headline: z.string().max(300),
  headline_fr: z.string().max(300),
  biography: z.string().max(10000),
  biography_fr: z.string().max(10000),
  email: z.email(),
  location: z.string().max(200),
  github: url,
  linkedin: url,
  available: z.boolean(),
  availability: z.string().max(150),
  availability_fr: z.string().max(150),
  internship_start: z.iso.date(),
  internship_months: z.coerce.number().int().min(1).max(24),
  objectives: z.string().max(3000),
  objectives_fr: z.string().max(3000),
  portrait: asset.optional(),
});
export const settingsSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(500),
  description_fr: z.string().max(500),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  default_language: z.enum(['en', 'fr']),
  sections: z
    .array(
      z.enum([
        'about',
        'projects',
        'architecture',
        'skills',
        'experience',
        'education',
        'certifications',
        'contact',
      ]),
    )
    .max(8)
    .refine((a) => new Set(a).size === a.length),
  og_image: asset.optional(),
});
export const resources = [
  'projects',
  'skills',
  'experiences',
  'education',
  'certifications',
  'resumes',
  'media',
  'social_links',
  'project_categories',
  'skill_categories',
  'technologies',
  'project_images',
  'profiles',
  'site_settings',
  'contact_messages',
  'activity_logs',
] as const;
export type Resource = (typeof resources)[number];
export function isResource(s: string): s is Resource {
  return (resources as readonly string[]).includes(s);
}
export function inspectUpload(bytes: Uint8Array, mime: string) {
  if (mime === 'application/pdf') return new TextDecoder().decode(bytes.slice(0, 5)) === '%PDF-';
  if (mime === 'image/png')
    return [137, 80, 78, 71, 13, 10, 26, 10].every((b, i) => bytes[i] === b);
  if (mime === 'image/jpeg') return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (mime === 'image/webp')
    return (
      new TextDecoder().decode(bytes.slice(0, 4)) === 'RIFF' &&
      new TextDecoder().decode(bytes.slice(8, 12)) === 'WEBP'
    );
  return false;
}

const shortText = z.string().max(300).default('');
const editorialDate = z
  .string()
  .regex(/^$|^\d{4}(-\d{2})?(-\d{2})?$/)
  .default('');
export const resourceDataSchemas: Partial<Record<Resource, z.ZodType<Record<string, unknown>>>> = {
  skills: z.object({
    category: shortText,
    proficiency: z.enum(['Core Expertise', 'Practical Experience', 'Currently Exploring']),
    icon: z.enum(['code', 'server', 'database', 'cloud']).default('code'),
    featured: z.boolean().default(false),
  }),
  experiences: z.object({
    organization: shortText,
    start: editorialDate,
    end: editorialDate,
    project: shortText,
    technologies: z.array(z.string().max(80)).max(100).default([]),
    logo: asset.optional(),
    gallery: z.array(asset).max(30).optional(),
  }),
  education: z.object({
    organization: shortText,
    institution: shortText,
    start: editorialDate,
    end: editorialDate,
    logo: asset.optional(),
  }),
  certifications: z.object({
    organization: shortText,
    issued: editorialDate,
    expires: editorialDate,
    credential: shortText,
    verification: url.optional(),
    image: asset.optional(),
  }),
  resumes: z.object({
    language: z.enum(['en', 'fr']),
    url: asset,
    active: z.boolean().default(false),
  }),
  social_links: z.object({ url }),
};
