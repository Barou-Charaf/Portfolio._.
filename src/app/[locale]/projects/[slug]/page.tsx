import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import ReactMarkdown from 'react-markdown';
import { ExternalLink, ChevronLeft, Check } from 'lucide-react';
import { Github } from '@/components/ui/brand-icons';
import { getPortfolio } from '@/lib/data';
import { projectMetaDescription } from '@/lib/meta-descriptions';
import { publicMetadata, projectGraph, serializeJsonLd } from '@/lib/seo';
import { dict } from '@/lib/i18n';
import { field, localized, strings, type Locale } from '@/lib/types';
import { safeUrl } from '@/lib/utils';
import { Navigation } from '@/components/navigation';
import { ProjectArt } from '@/components/project-art';
import { ProjectCard } from '@/components/projects';
import { Gallery } from '@/components/gallery';
import { Button } from '@/components/ui/button';
import { TechnologyBadge } from '@/components/ui/technology-badge';
type Props = { params: Promise<{ locale: string; slug: string }> };
export async function generateStaticParams() {
  const data = await getPortfolio();
  return data.projects
    .filter((p) => p.published)
    .map((project) => ({ slug: field(project, 'slug') }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (locale !== 'en' && locale !== 'fr') notFound();
  const data = await getPortfolio();
  const p = data.projects.find((p) => p.published && p.data.slug === slug);
  if (!p) notFound();
  return publicMetadata({
    title: `${localized(p, 'title', locale)} | ${data.profile.name}`,
    description: projectMetaDescription(p, locale, data.profile.name),
    locale,
    path: `/projects/${slug}`,
    image: field(p, 'cover'),
    defaultLanguage: data.settings.default_language,
  });
}
export default async function Project({ params }: Props) {
  const { locale: l, slug } = await params;
  if (!['en', 'fr'].includes(l)) notFound();
  const locale = l as Locale,
    t = dict(locale),
    data = await getPortfolio(),
    p = data.projects.find((p) => p.published && p.data.slug === slug);
  if (!p) notFound();
  const index = data.projects.indexOf(p);
  const alts = Object.fromEntries(
    (data.media || []).map((m) => [field(m, 'url'), field(m, 'alt')]),
  );
  const images = [
    ...new Set([
      ...strings(p.data.gallery),
      ...data.project_images
        .filter((i) => i.data.project_slug === slug)
        .map((i) => field(i, 'url')),
    ]),
  ];
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(projectGraph(p, locale, data.profile.name)),
        }}
      />
      <Navigation
        locale={locale}
        sections={data.settings.sections}
        resume={
          data.resumes.find((r) => r.data.language === locale && r.data.active === true)
            ? field(
                data.resumes.find((r) => r.data.language === locale && r.data.active === true)!,
                'url',
              )
            : undefined
        }
      />
      <main id="main-content" tabIndex={-1} className="container project-detail">
        <Link href={`/${locale}#projects`} className="back-link">
          <ChevronLeft size={16} />
          {t.back}
        </Link>
        <div className="project-detail-header">
          <p className="section-kicker">
            <span />
            {field(p, 'category')}
          </p>
          <h1>{localized(p, 'title', locale)}</h1>
          <p className="muted">{localized(p, 'description', locale)}</p>
          <div className="badges">
            {strings(p.data.technologies).map((tech) => (
              <TechnologyBadge key={tech} name={tech} />
            ))}
          </div>
          <div className="detail-actions">
            {safeUrl(p.data.repository) && (
              <Button asChild variant="outline">
                <a href={safeUrl(p.data.repository)} target="_blank" rel="noreferrer">
                  <Github size={16} />
                  GitHub
                </a>
              </Button>
            )}
            {safeUrl(p.data.demo) && (
              <Button asChild>
                <a href={safeUrl(p.data.demo)} target="_blank" rel="noreferrer">
                  <ExternalLink size={16} />
                  Live demo
                </a>
              </Button>
            )}
          </div>
        </div>
        <div className="detail-cover">
          {field(p, 'cover') ? (
            <Image
              src={field(p, 'cover')}
              alt={alts[field(p, 'cover')] || localized(p, 'title', locale)}
              width={1400}
              height={700}
              unoptimized
              preload
              fetchPriority="high"
            />
          ) : (
            <>
              <ProjectArt index={index} />
              <p className="muted small">{t.illustration}</p>
            </>
          )}
        </div>
        <div className="detail-layout">
          <div>
            {(['overview', 'problem', 'solution', 'challenges', 'lessons'] as const).map(
              (key) =>
                field(p, key, locale) && (
                  <section className="prose" key={key}>
                    <h2>{t[key]}</h2>
                    <ReactMarkdown>{field(p, key, locale)}</ReactMarkdown>
                  </section>
                ),
            )}
            {!field(p, 'overview', locale) && (
              <section className="prose">
                <h2>{t.overview}</h2>
                <p>{localized(p, 'description', locale)}</p>
              </section>
            )}
            <section className="prose">
              <h2>{t.features}</h2>
              <ul className="detail-features">
                {strings(
                  locale === 'fr' && p.data.features_fr ? p.data.features_fr : p.data.features,
                ).map((f) => (
                  <li key={f}>
                    <Check size={16} />
                    {f}
                  </li>
                ))}
              </ul>
            </section>
            {field(p, 'architecture') && (
              <section className="prose">
                <h2>{t.architecture}</h2>
                <Gallery images={[field(p, 'architecture')]} title={t.architecture} alts={alts} />
              </section>
            )}
            {images.length > 0 && (
              <section className="prose">
                <h2>{t.gallery}</h2>
                <Gallery images={images} title={localized(p, 'title', locale)} alts={alts} />
              </section>
            )}
          </div>
          <aside className="panel project-aside">
            <p className="section-kicker">{t.tech}</p>
            {strings(p.data.technologies).map((tech) => (
              <p key={tech}>
                <span className="accent mono">◆</span> {tech}
              </p>
            ))}
            {field(p, 'status') && <p>{field(p, 'status', locale)}</p>}
          </aside>
        </div>
        <section className="section">
          <h2>{t.related}</h2>
          <div className="project-grid related-grid">
            {data.projects
              .filter((r) => r.id !== p.id)
              .sort(
                (a, b) =>
                  Number(b.data.category === p.data.category) -
                  Number(a.data.category === p.data.category),
              )
              .slice(0, 3)
              .map((r) => (
                <ProjectCard
                  key={r.id}
                  project={r}
                  index={data.projects.indexOf(r)}
                  locale={locale}
                />
              ))}
          </div>
        </section>
      </main>
    </>
  );
}
