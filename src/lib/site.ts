/** Canonical URLs must never depend on a request host or a Vercel preview URL. */
export const PRODUCTION_URL = 'https://www.charafbarou.dev';
export const locales = ['en', 'fr'] as const;
export function siteUrl() {
  return PRODUCTION_URL;
}
export function isPreviewDeployment() {
  return Boolean(process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production');
}
export function languageAlternates(path = '', defaultLanguage = 'en') {
  return {
    en: `${siteUrl()}/en${path}`,
    fr: `${siteUrl()}/fr${path}`,
    'x-default': `${siteUrl()}/${defaultLanguage === 'fr' ? 'fr' : 'en'}${path}`,
  };
}
