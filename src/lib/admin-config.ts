import type { Resource } from './validation';
export type EditorField = {
  key: string;
  label: string;
  type?:
    'text' | 'textarea' | 'list' | 'checkbox' | 'number' | 'select' | 'asset' | 'gallery' | 'date';
  options?: string[];
  hint?: string;
};
const tech: EditorField = {
  key: 'technologies',
  label: 'Technologies',
  type: 'list',
  hint: 'One technology per line',
};
const organization: EditorField = { key: 'organization', label: 'Organization' };
const dates: EditorField[] = [
  { key: 'start', label: 'Start date', hint: 'YYYY, YYYY-MM or YYYY-MM-DD' },
  { key: 'end', label: 'End date', hint: 'Leave empty if ongoing' },
];
export const editorFields: Partial<Record<Resource, EditorField[]>> = {
  projects: [
    { key: 'slug', label: 'URL slug', hint: 'Lowercase words separated by hyphens' },
    {
      key: 'category',
      label: 'Category',
      type: 'select',
      options: ['Full-Stack', 'Microservices', 'AI & Data'],
    },
    { key: 'featured', label: 'Featured project', type: 'checkbox' },
    { key: 'status', label: 'Project status', hint: 'Only enter a real, verified status' },
    tech,
    { key: 'features', label: 'Main features · English', type: 'list' },
    { key: 'features_fr', label: 'Main features · French', type: 'list' },
    { key: 'cover', label: 'Cover image', type: 'asset' },
    { key: 'gallery', label: 'Screenshot gallery', type: 'gallery' },
    { key: 'architecture', label: 'Architecture diagram', type: 'asset' },
    { key: 'repository', label: 'Repository URL' },
    { key: 'demo', label: 'Live demo URL' },
    ...['overview', 'problem', 'solution', 'challenges', 'lessons'].flatMap((key) => [
      { key, label: `${key[0].toUpperCase() + key.slice(1)} · English`, type: 'textarea' as const },
      {
        key: key + '_fr',
        label: `${key[0].toUpperCase() + key.slice(1)} · French`,
        type: 'textarea' as const,
      },
    ]),
  ],
  skills: [
    { key: 'category', label: 'Category', type: 'select', options: [] },
    {
      key: 'proficiency',
      label: 'Proficiency',
      type: 'select',
      options: ['Core Expertise', 'Practical Experience', 'Currently Exploring'],
    },
    {
      key: 'icon',
      label: 'Icon',
      type: 'select',
      options: ['code', 'server', 'database', 'cloud'],
    },
    { key: 'featured', label: 'Featured skill', type: 'checkbox' },
  ],
  experiences: [
    organization,
    ...dates,
    { key: 'project', label: 'Project' },
    tech,
    { key: 'logo', label: 'Company logo', type: 'asset' },
    { key: 'gallery', label: 'Experience photos & screenshots', type: 'gallery' },
  ],
  education: [
    organization,
    { key: 'institution', label: 'University' },
    ...dates,
    { key: 'logo', label: 'Institution logo', type: 'asset' },
  ],
  certifications: [
    organization,
    { key: 'issued', label: 'Issue date', type: 'date' },
    { key: 'expires', label: 'Expiration date', type: 'date' },
    { key: 'credential', label: 'Credential ID' },
    { key: 'verification', label: 'Verification URL' },
    { key: 'image', label: 'Certificate image', type: 'asset' },
  ],
  resumes: [
    { key: 'language', label: 'Language', type: 'select', options: ['en', 'fr'] },
    {
      key: 'url',
      label: 'PDF file',
      type: 'asset',
      hint: 'Choose an uploaded PDF from the media library',
    },
    { key: 'active', label: 'Current CV for this language', type: 'checkbox' },
  ],
  media: [
    { key: 'alt', label: 'Alternative text' },
    { key: 'filename', label: 'Original filename' },
    { key: 'url', label: 'File URL' },
  ],
  social_links: [{ key: 'url', label: 'Profile URL' }],
  project_images: [
    { key: 'project_slug', label: 'Project slug' },
    { key: 'url', label: 'Image URL', type: 'asset' },
    { key: 'alt', label: 'Alternative text' },
  ],
};
export const profileFields: EditorField[] = [
  { key: 'name', label: 'Full name' },
  { key: 'headline', label: 'Headline · English' },
  { key: 'headline_fr', label: 'Headline · French' },
  { key: 'biography', label: 'Biography · English', type: 'textarea' },
  { key: 'biography_fr', label: 'Biography · French', type: 'textarea' },
  { key: 'email', label: 'Professional email' },
  { key: 'location', label: 'Location' },
  { key: 'github', label: 'GitHub URL' },
  { key: 'linkedin', label: 'LinkedIn URL' },
  { key: 'portrait', label: 'Profile picture', type: 'asset' },
  { key: 'available', label: 'Available for opportunities', type: 'checkbox' },
  { key: 'availability', label: 'Availability badge · English' },
  { key: 'availability_fr', label: 'Availability badge · French' },
  { key: 'internship_start', label: 'Internship start', type: 'date' },
  { key: 'internship_months', label: 'Internship duration in months', type: 'number' },
  { key: 'objectives', label: 'Career objectives · English', type: 'textarea' },
  { key: 'objectives_fr', label: 'Career objectives · French', type: 'textarea' },
];
export const settingsFields: EditorField[] = [
  { key: 'title', label: 'Website title' },
  { key: 'description', label: 'SEO description · English', type: 'textarea' },
  { key: 'description_fr', label: 'SEO description · French', type: 'textarea' },
  { key: 'accent', label: 'Accent color', hint: 'Hex color, e.g. #8B5CF6' },
  { key: 'og_image', label: 'Social preview image', type: 'asset' },
  { key: 'default_language', label: 'Default language', type: 'select', options: ['en', 'fr'] },
  {
    key: 'sections',
    label: 'Visible sections in display order',
    type: 'list',
    hint: 'One per line: about, projects, architecture, skills, experience, education, certifications, contact. Remove a section to hide it.',
  },
];
export const sectionNames: Record<Resource, string> = {
  projects: 'Projects',
  skills: 'Skills',
  experiences: 'Experience',
  education: 'Education',
  certifications: 'Certifications',
  resumes: 'Resumes',
  media: 'Media library',
  social_links: 'Social links',
  project_categories: 'Project categories',
  skill_categories: 'Skill categories',
  technologies: 'Technologies',
  project_images: 'Project images',
  profiles: 'Profile',
  site_settings: 'Website settings',
  contact_messages: 'Inbox',
  activity_logs: 'Activity log',
};
