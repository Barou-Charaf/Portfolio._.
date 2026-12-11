'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, ExternalLink, Star, Plus, Minus } from 'lucide-react';
import { Github } from '@/components/ui/brand-icons';
import { type ContentRecord, type Locale, localized, strings, field } from '@/lib/types';
import { dict } from '@/lib/i18n';
import { safeUrl } from '@/lib/utils';
import { ProjectArt } from './project-art';
import { TechnologyBadge } from './ui/technology-badge';
export function ProjectCard({
  project,
  index,
  locale,
  coverAlt,
}: {
  project: ContentRecord;
  index: number;
  locale: Locale;
  coverAlt?: string;
}) {
  const t = dict(locale);
  const [expanded, setExpanded] = useState(false);
  return (
    <article
      className="project-card tilt-card"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches)
          return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          '--rx',
          `${-(e.clientY - r.top - r.height / 2) / 130}deg`,
        );
        e.currentTarget.style.setProperty('--ry', `${(e.clientX - r.left - r.width / 2) / 130}deg`);
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.setProperty('--rx', '0deg');
        e.currentTarget.style.setProperty('--ry', '0deg');
      }}
    >
      {
        <Link
          href={`/${locale}/projects/${field(project, 'slug')}`}
          className="project-cover"
          aria-label={`${t.caseStudy}: ${localized(project, 'title', locale)}`}
        >
          {field(project, 'cover') ? (
            <Image
              src={field(project, 'cover')}
              alt={coverAlt || localized(project, 'title', locale)}
              width={720}
              height={400}
              unoptimized
            />
          ) : (
            <ProjectArt index={index} />
          )}
        </Link>
      }
      <div className="project-content">
        <div className="project-meta">
          <span className="eyebrow">{field(project, 'category')}</span>
          {project.data.featured === true && (
            <span className="featured">
              <Star size={11} /> {locale === 'fr' ? 'À la une' : 'Featured'}
            </span>
          )}
        </div>
        <h3>
          <Link href={`/${locale}/projects/${field(project, 'slug')}`}>
            {localized(project, 'title', locale)}
          </Link>
        </h3>
        <p>{localized(project, 'description', locale)}</p>
        <div className="badges">
          {strings(project.data.technologies)
            .slice(0, 4)
            .map((tech) => (
              <TechnologyBadge key={tech} name={tech} />
            ))}
          {strings(project.data.technologies).length > 4 && (
            <span className="badge">+{strings(project.data.technologies).length - 4}</span>
          )}
        </div>
        {field(project, 'status') && (
          <span className="badge">{field(project, 'status', locale)}</span>
        )}
        <div className="project-bottom">
          <Link className="text-link" href={`/${locale}/projects/${field(project, 'slug')}`}>
            {t.caseStudy} <ExternalLink size={13} />
          </Link>
          <div className="project-links">
            {safeUrl(project.data.repository) && (
              <a
                href={safeUrl(project.data.repository)}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
              >
                <Github size={16} />
              </a>
            )}
            {safeUrl(project.data.demo) && (
              <a
                href={safeUrl(project.data.demo)}
                target="_blank"
                rel="noreferrer"
                aria-label="Live demo"
              >
                <ExternalLink size={16} />
              </a>
            )}
            <button
              className="icon-button"
              aria-expanded={expanded}
              aria-label={t.readMore}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? <Minus size={16} /> : <Plus size={16} />}
            </button>
          </div>
        </div>
        {expanded && (
          <ul className="feature-list">
            {strings(
              locale === 'fr' && project.data.features_fr
                ? project.data.features_fr
                : project.data.features,
            ).map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
export function Projects({
  projects,
  locale,
  media = [],
}: {
  projects: ContentRecord[];
  locale: Locale;
  media?: ContentRecord[];
}) {
  const [filter, setFilter] = useState('all'),
    [search, setSearch] = useState('');
  const t = dict(locale);
  const categories = [...new Set(projects.map((p) => field(p, 'category')))];
  const visible = projects.filter(
    (p) =>
      (filter === 'all' || field(p, 'category') === filter) &&
      `${localized(p, 'title', locale)} ${localized(p, 'description', locale)} ${strings(p.data.technologies).join(' ')}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <>
      <div className="project-toolbar">
        <div className="filter-tabs" role="group" aria-label="Project category">
          {['all', ...categories].map((c) => (
            <button
              key={c}
              aria-pressed={filter === c}
              className={filter === c ? 'selected' : ''}
              onClick={() => setFilter(c)}
            >
              {c === 'all' ? t.all : c}
            </button>
          ))}
        </div>
        <label className="search-box">
          <Search size={15} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={t.search}
            placeholder={t.search}
          />
        </label>
      </div>
      <div className="project-grid">
        {visible.map((p) => (
          <ProjectCard
            key={p.id}
            project={p}
            index={projects.indexOf(p)}
            locale={locale}
            coverAlt={field(media.find((m) => field(m, 'url') === field(p, 'cover')) || p, 'alt')}
          />
        ))}
      </div>
      {!visible.length && (
        <div className="empty-state">
          <Search />
          <p>{t.noProjects}</p>
          <button
            className="text-link"
            onClick={() => {
              setSearch('');
              setFilter('all');
            }}
          >
            {t.reset}
          </button>
        </div>
      )}
    </>
  );
}
