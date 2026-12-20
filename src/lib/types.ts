export type Locale = 'en' | 'fr';
export type ContentRecord = {
  id: string;
  title: string;
  title_fr?: string;
  description?: string;
  description_fr?: string;
  published: boolean;
  sort_order: number;
  data: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
};
export type Profile = {
  name: string;
  headline: string;
  headline_fr: string;
  biography: string;
  biography_fr: string;
  email: string;
  location: string;
  github: string;
  linkedin: string;
  available: boolean;
  availability: string;
  availability_fr: string;
  internship_start: string;
  internship_months: number;
  objectives: string;
  objectives_fr: string;
  portrait?: string;
};
export type Settings = {
  title: string;
  description: string;
  description_fr: string;
  accent: string;
  default_language: Locale;
  sections: string[];
  og_image?: string;
};
export type Portfolio = {
  profile: Profile;
  settings: Settings;
  projects: ContentRecord[];
  skills: ContentRecord[];
  experiences: ContentRecord[];
  education: ContentRecord[];
  certifications: ContentRecord[];
  resumes: ContentRecord[];
  social_links: ContentRecord[];
  project_categories: ContentRecord[];
  skill_categories: ContentRecord[];
  technologies: ContentRecord[];
  project_images: ContentRecord[];
  media: ContentRecord[];
};
export const localized = (r: ContentRecord, key: 'title' | 'description', locale: Locale) =>
  String(locale === 'fr' && r[`${key}_fr`] ? r[`${key}_fr`] : r[key] || '');
export function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}
export function field(r: ContentRecord, key: string, locale?: Locale): string {
  return String((locale === 'fr' && r.data[`${key}_fr`]) || r.data[key] || '');
}
