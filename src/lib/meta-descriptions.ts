import {
  localized,
  strings,
  type ContentRecord,
  type Locale,
  type Profile,
  type Settings,
} from './types';

const MAX_LENGTH = 160;
const TARGET_MIN = 140;
const clean = (value: string) => value.replace(/\s+/gu, ' ').trim();
const length = (value: string) => Array.from(value).length;
const sentence = (value: string) => (/[.!?…]$/u.test(value) ? value : `${value}.`);

/** Keep future CMS edits bounded without splitting words or UTF-16 surrogate pairs. */
function bounded(value: string): string {
  const text = clean(value);
  if (length(text) <= MAX_LENGTH) return text;
  const prefix = Array.from(text)
    .slice(0, MAX_LENGTH - 1)
    .join('');
  const boundary = prefix.lastIndexOf(' ');
  return (boundary > 0 ? prefix.slice(0, boundary) : prefix).replace(/[\s.,:;!?…–—-]+$/u, '') + '…';
}
function firstSentence(value: string, locale: Locale): string {
  const text = clean(value);
  const first = new Intl.Segmenter(locale, { granularity: 'sentence' })
    .segment(text)
    [Symbol.iterator]()
    .next().value;
  return first?.segment.trim() || text;
}

export function homeMetaDescription(profile: Profile, settings: Settings, locale: Locale): string {
  const source =
    (locale === 'fr' ? settings.description_fr : settings.description) ||
    (locale === 'fr' ? profile.biography_fr : profile.biography);
  const summary = firstSentence(source, locale);
  const location =
    locale === 'fr'
      ? clean(profile.location).replace(/\bMorocco$/u, 'Maroc')
      : clean(profile.location);
  const intro = `${locale === 'fr' ? 'Portfolio de' : 'Portfolio of'} ${clean(profile.name)}.`;
  const place = location ? `${locale === 'fr' ? 'Basé à' : 'Based in'} ${location}.` : '';
  return bounded([intro, summary && sentence(summary), place].filter(Boolean).join(' '));
}

export function projectMetaDescription(
  project: ContentRecord,
  locale: Locale,
  owner: string,
): string {
  const title = clean(localized(project, 'title', locale));
  const summary = clean(localized(project, 'description', locale));
  const attribution = locale === 'fr' ? 'un projet de' : 'a project by';
  const authored = `${title}, ${attribution} ${clean(owner)}.`;
  const overview =
    summary ||
    (locale === 'fr'
      ? 'Découvrez ce projet du portfolio.'
      : 'Explore this project in the portfolio.');
  const full = clean(`${authored} ${sentence(overview)}`);
  const compact = clean(`${title}${locale === 'fr' ? ' :' : ':'} ${sentence(overview)}`);
  // Prefer a complete summary over cutting it simply to retain an author credit.
  let result = length(full) <= MAX_LENGTH ? full : compact;
  if (length(result) < TARGET_MIN) {
    const technologies = [...new Set(strings(project.data.technologies))]
      .map(clean)
      .filter(Boolean);
    for (let count = Math.min(3, technologies.length); count > 0; count--) {
      const candidate = `${result} Technologies: ${technologies.slice(0, count).join(', ')}.`;
      if (length(candidate) <= MAX_LENGTH) {
        result = candidate;
        break;
      }
    }
  }
  return bounded(result);
}
