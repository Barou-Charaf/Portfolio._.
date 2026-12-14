import Link from 'next/link';
import Image from 'next/image';
import {
  Download,
  ArrowRight,
  ArrowUpRight,
  Mail,
  Server,
  MapPin,
  GraduationCap,
  Briefcase,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from 'lucide-react';
import { Github, Linkedin } from '@/components/ui/brand-icons';
import type { Locale, Portfolio } from '@/lib/types';
import { field, localized, strings } from '@/lib/types';
import { dict } from '@/lib/i18n';
import { safeUrl } from '@/lib/utils';
import { Button } from './ui/button';
import { Navigation } from './navigation';
import { Reveal } from './effects';
import { Terminal } from './terminal';
import { Projects } from './projects';
import { Skills } from './skills';
import { Architecture } from './architecture';
import { Contact } from './contact';
import { Gallery } from './gallery';
import { TechnologyBadge } from './ui/technology-badge';
export function SectionHeading({
  kicker,
  title,
  description,
}: {
  kicker: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="section-heading">
      <p className="section-kicker">
        <span />
        {kicker}
      </p>
      <h2>{title}</h2>
      {description && <p className="muted">{description}</p>}
    </div>
  );
}
export function PortfolioPage({ data, locale }: { data: Portfolio; locale: Locale }) {
  const { profile: p } = data,
    t = dict(locale);
  const resume = data.resumes.find((r) => r.data.language === locale && r.data.active === true);
  const cv = resume ? field(resume, 'url') : undefined;
  const cvDownload = cv ? `${cv}${cv.includes('?') ? '&' : '?'}download=${locale}` : undefined;
  const sections: Record<string, React.ReactNode> = {
    about: (
      <section id="about" className="section">
        <Reveal>
          <SectionHeading kicker={t.aboutLabel} title={t.aboutTitle} description={t.aboutDesc} />
          <div className="about-editorial">
            <div className="about-biography">
              <p className="about-lead">{locale === 'fr' ? p.headline_fr : p.headline}</p>
              <p>{locale === 'fr' ? p.biography_fr : p.biography}</p>
              <a className="text-link" href="#experience">
                {locale === 'fr' ? 'Découvrir mon parcours' : 'Explore my experience'}{' '}
                <ExternalLink size={15} />
              </a>
            </div>
            <div className="about-facts">
              <div>
                <MapPin size={20} />
                <span>
                  <small>{locale === 'fr' ? 'Basé à' : 'Based in'}</small>
                  <strong>{p.location}</strong>
                  <p>{t.languages}</p>
                </span>
              </div>
              <div>
                <Server size={20} />
                <span>
                  <small>{locale === 'fr' ? 'Mon objectif' : 'What I’m working toward'}</small>
                  <p>{locale === 'fr' ? p.objectives_fr : p.objectives}</p>
                </span>
              </div>
              <div>
                <GraduationCap size={20} />
                <span>
                  <small>{locale === 'fr' ? 'Formation' : 'Education'}</small>
                  <strong>
                    {data.education[0] ? field(data.education[0], 'organization') : 'GLSID'}
                  </strong>
                  <p>
                    {data.education[0] ? localized(data.education[0], 'description', locale) : ''}
                  </p>
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    ),
    projects: (
      <section id="projects" className="section">
        <Reveal>
          <SectionHeading kicker={t.projects} title={t.work} description={t.workDesc} />
          <Projects projects={data.projects} locale={locale} media={data.media} />
        </Reveal>
      </section>
    ),
    architecture: (
      <section id="architecture" className="section">
        <Reveal>
          <SectionHeading
            kicker="SYSTEM DESIGN"
            title={t.architecture}
            description={t.architectureDesc}
          />
          <Architecture locale={locale} />
          <details className="technical-console">
            <summary>
              {locale === 'fr'
                ? 'Explorer le terminal interactif'
                : 'Explore the interactive terminal'}{' '}
              <ChevronDown size={17} />
            </summary>
            <Terminal profile={p} />
          </details>
        </Reveal>
      </section>
    ),
    skills: (
      <section id="skills" className="section">
        <Reveal>
          <SectionHeading kicker={t.skills} title={t.stack} description={t.stackDesc} />
          <Skills skills={data.skills} categories={data.skill_categories} locale={locale} />
        </Reveal>
      </section>
    ),
    experience: (
      <section id="experience" className="section">
        <Reveal>
          <SectionHeading kicker={t.experience} title={t.journey} description={t.journeyDesc} />
          <div className="timeline">
            {data.experiences.map((r, i) => (
              <details className="timeline-item" key={r.id} open={i === 0}>
                <summary>
                  <span className="timeline-icon">
                    {field(r, 'logo') ? (
                      <Image
                        src={field(r, 'logo')}
                        alt={field(r, 'organization')}
                        width={36}
                        height={36}
                        unoptimized
                      />
                    ) : (
                      <Briefcase size={18} />
                    )}
                  </span>
                  <div className="timeline-title">
                    <span className="timeline-date mono">
                      {field(r, 'start')} {field(r, 'end') && `— ${field(r, 'end')}`}
                    </span>
                    <h3>{localized(r, 'title', locale)}</h3>
                    <p>{field(r, 'organization')}</p>
                  </div>
                  <ChevronDown className="expand-icon" size={18} />
                </summary>
                <div className="timeline-body">
                  <span className="accent small">{field(r, 'project')}</span>
                  <p>{localized(r, 'description', locale)}</p>
                  <div className="badges">
                    {strings(r.data.technologies).map((tech) => (
                      <TechnologyBadge key={tech} name={tech} />
                    ))}
                  </div>
                  {strings(r.data.gallery).length > 0 && (
                    <Gallery
                      images={strings(r.data.gallery)}
                      title={localized(r, 'title', locale)}
                      alts={Object.fromEntries(
                        data.media.map((m) => [field(m, 'url'), field(m, 'alt')]),
                      )}
                    />
                  )}
                </div>
              </details>
            ))}
          </div>
        </Reveal>
      </section>
    ),
    education: (
      <section id="education" className="section">
        <Reveal>
          <SectionHeading kicker={t.education} title={t.educationTitle} />
          <div className="education-list">
            {data.education.map((r) => (
              <details key={r.id} className="panel education-card" open>
                <summary>
                  <span className="panel-icon">
                    {field(r, 'logo') ? (
                      <Image
                        src={field(r, 'logo')}
                        alt={field(r, 'organization')}
                        width={36}
                        height={36}
                        unoptimized
                      />
                    ) : (
                      <GraduationCap size={23} />
                    )}
                  </span>
                  <span className="mono muted small">
                    {field(r, 'start')} — {field(r, 'end')}
                  </span>
                  <ChevronDown size={17} />
                </summary>
                <h3>{localized(r, 'title', locale)}</h3>
                <p className="education-school">{field(r, 'organization')}</p>
                <p>{field(r, 'institution')}</p>
                <p className="muted">{localized(r, 'description', locale)}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>
    ),
    certifications:
      data.certifications.length > 0 ? (
        <section id="certifications" className="section">
          <SectionHeading kicker={t.certifications} title={t.certifications} />
          <div className="education-grid">
            {data.certifications.map((r) => (
              <article key={r.id} className="panel">
                <h3>{localized(r, 'title', locale)}</h3>
                <p>{field(r, 'organization')}</p>
                <p>
                  {field(r, 'issued')} {field(r, 'expires') && `— ${field(r, 'expires')}`}
                </p>
                {field(r, 'credential') && <p className="mono">{field(r, 'credential')}</p>}
                {safeUrl(r.data.verification) && (
                  <a
                    className="text-link"
                    href={safeUrl(r.data.verification)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t.details} <ExternalLink size={14} />
                  </a>
                )}
                {field(r, 'image') && (
                  <Image
                    src={field(r, 'image')}
                    width={500}
                    height={350}
                    alt={localized(r, 'title', locale)}
                    unoptimized
                  />
                )}
              </article>
            ))}
          </div>
        </section>
      ) : null,
    contact: (
      <section id="contact" className="section contact-section">
        <Reveal>
          <Contact profile={p} locale={locale} />
          {cv && (
            <Button asChild variant="outline" className="contact-resume">
              <a href={cv} target="_blank" rel="noreferrer">
                <ExternalLink size={15} />
                {locale === 'fr' ? 'Voir le CV' : 'View CV'}
              </a>
            </Button>
          )}
        </Reveal>
      </section>
    ),
  };
  return (
    <>
      <Navigation locale={locale} resume={cvDownload} sections={data.settings.sections} />
      <main className="portfolio-main">
        <div className="page-orbits" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <section id="home" className="folio-hero">
          <div className="hero-orbits" aria-hidden="true" />
          <div className="hero-composition">
            <div className="folio-hero-copy">
              {p.available && (
                <div className="folio-availability">
                  <i />
                  {locale === 'fr' ? p.availability_fr : p.availability}
                </div>
              )}
              <h1>
                <span className="sr-only">{p.name} — </span>
                {locale === 'fr' ? (
                  <>
                    DÉVELOPPEUR
                    <br />
                    LOGICIEL
                  </>
                ) : (
                  <>
                    SOFTWARE
                    <br />
                    DEVELOPER
                  </>
                )}
              </h1>
              <p className="folio-intro">{t.intro}</p>
              <div className="folio-hero-actions">
                <Button asChild>
                  <a href="#projects">
                    {locale === 'fr' ? 'Explorer mes projets' : 'Explore My Projects'}
                    <ArrowRight size={20} />
                  </a>
                </Button>
                <Button asChild variant="outline">
                  <a
                    href={cvDownload || '#cv'}
                    {...(cv ? { target: '_blank', rel: 'noreferrer' } : {})}
                  >
                    <Download size={19} />
                    {t.resume}
                    <ArrowRight size={19} />
                  </a>
                </Button>
              </div>
            </div>
            <div className="folio-portrait">
              <div className="portrait-backplate" aria-hidden="true" />
              <svg
                className="portrait-outline"
                viewBox="0 0 440 500"
                fill="none"
                aria-hidden="true"
              >
                <path d="M375 125h24c20 0 29 14 29 31v137c0 17-5 24-18 33l-49 33H218l-68 81c-7 9-13 12-27 12H38c-20 0-30-10-30-30v-57c0-19 10-30 30-30h38" />
              </svg>
              <span className="portrait-square" aria-hidden="true" />
              <div className="portrait-image">
                <Image
                  src={p.portrait || '/images/charaf-barou-portrait.png'}
                  width={1254}
                  height={1254}
                  alt={p.name}
                  priority
                  sizes="(max-width: 760px) 85vw, (max-width: 1200px) 40vw, 26vw"
                  unoptimized={Boolean(p.portrait)}
                />
              </div>
              <p className="portrait-caption">
                {p.name}
                <span>
                  {locale === 'fr' ? 'Génie logiciel · GLSID' : 'Software engineering · GLSID'}
                </span>
              </p>
            </div>
            <aside className="opportunity-card">
              <a className="opportunity-heading" href="#contact">
                <span>
                  <i />
                  {p.available
                    ? locale === 'fr'
                      ? 'Ouvert aux opportunités'
                      : 'Open to Opportunities'
                    : locale === 'fr'
                      ? 'Restons en contact'
                      : 'Let’s connect'}
                </span>
                <ArrowUpRight size={19} />
              </a>
              <h2>
                {locale === 'fr' ? 'Stage PFE' : 'PFE Internship'} —{' '}
                {new Date(p.internship_start + 'T12:00:00').toLocaleDateString(locale, {
                  month: 'short',
                  year: 'numeric',
                })}
              </h2>
              <p>Backend · Java/Spring Boot · DevOps</p>
              <div className="opportunity-links">
                <span>
                  <MapPin size={22} />
                  <span>{p.location}</span>
                </span>
                <a href={`mailto:${p.email}`}>
                  <Mail size={22} />
                  <span>{p.email}</span>
                </a>
                {safeUrl(p.github) && (
                  <a href={p.github} target="_blank" rel="noreferrer">
                    <Github size={22} />
                    <span>{p.github.replace(/^https?:\/\/(www\.)?/, '')}</span>
                    <ArrowUpRight size={15} />
                  </a>
                )}
                {safeUrl(p.linkedin) && (
                  <a href={p.linkedin} target="_blank" rel="noreferrer">
                    <Linkedin size={22} />
                    <span>LinkedIn · {p.name}</span>
                    <ArrowUpRight size={15} />
                  </a>
                )}
              </div>
            </aside>
          </div>
          <a className="folio-scroll" href={`#${data.settings.sections[0] || 'projects'}`}>
            <span />
            {locale === 'fr' ? 'Découvrir' : 'Scroll Down'}
            <ChevronDown size={17} />
          </a>
          <span className="hero-small-square" aria-hidden="true" />
        </section>
        <div className="container portfolio-sections">
          {data.settings.sections
            .filter((s) => sections[s])
            .map((s) => (
              <div key={s} className={`portfolio-section section-${s}`}>
                {sections[s]}
              </div>
            ))}
          <section id="cv" className="section folio-cv">
            <div>
              <p className="section-kicker">
                <span />
                CURRICULUM VITAE
              </p>
              <h2>
                {locale === 'fr' ? 'Mon parcours, en un document.' : 'My experience, at a glance.'}
              </h2>
              <p className="muted">{locale === 'fr' ? p.headline_fr : p.headline}</p>
            </div>
            <div className="cv-downloads">
              {(['en', 'fr'] as const).map((language) => {
                const version = data.resumes.find(
                  (record) =>
                    record.published &&
                    record.data.language === language &&
                    record.data.active === true,
                );
                const url = version ? field(version, 'url') : '';
                const label = language === 'en' ? 'English CV' : 'CV français';
                return url ? (
                  <Button key={language} asChild variant="outline">
                    <a
                      href={`${url}${url.includes('?') ? '&' : '?'}download=${language}`}
                      download={`Charaf-Barou-CV_${language}.pdf`}
                    >
                      <Download size={19} />
                      {locale === 'fr' ? 'Télécharger' : 'Download'} · {label}
                    </a>
                  </Button>
                ) : (
                  <Button key={language} variant="outline" disabled>
                    <Download size={19} />
                    {label} · {locale === 'fr' ? 'Bientôt disponible' : 'Coming soon'}
                  </Button>
                );
              })}
            </div>
          </section>
        </div>
      </main>
      <footer className="footer">
        <div className="container footer-main">
          <Link href={`/${locale}`} className="brand">
            <span className="folio-logo">
              CB<span>.</span>
            </span>
          </Link>
          <p>{t.footer}</p>
          <div>
            <a href="#projects">{t.projects}</a>
            <a href="#contact">{t.contact}</a>
            {data.social_links.map(
              (r) =>
                safeUrl(r.data.url) && (
                  <a href={safeUrl(r.data.url)} target="_blank" rel="noreferrer" key={r.id}>
                    {localized(r, 'title', locale)}
                  </a>
                ),
            )}
            <a href="#home" className="icon-button" aria-label="Back to top">
              <ChevronUp size={17} />
            </a>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>
            © {new Date().getFullYear()} {p.name}
          </span>
          <span className="mono">
            Made with intention <span className="accent">✦</span>
          </span>
        </div>
      </footer>
    </>
  );
}
