import Link from 'next/link';
import Image from 'next/image';
import {
  Download,
  Code2,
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
import { Ambient, Reveal } from './effects';
import { Terminal } from './terminal';
import { Projects } from './projects';
import { Skills } from './skills';
import { Architecture } from './architecture';
import { Contact } from './contact';
import { Gallery } from './gallery';
import { TechnologyBadge } from './ui/technology-badge';
import { TypingHeading } from './typing-heading';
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
      <TypingHeading text={title} />
      {description && <p className="muted">{description}</p>}
    </div>
  );
}
export function PortfolioPage({ data, locale }: { data: Portfolio; locale: Locale }) {
  const { profile: p } = data,
    t = dict(locale);
  const resume = data.resumes.find((r) => r.data.language === locale && r.data.active === true);
  const cv = resume ? field(resume, 'url') : undefined;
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
                <Download size={15} />
                {t.resume}
              </a>
            </Button>
          )}
        </Reveal>
      </section>
    ),
  };
  return (
    <>
      <Navigation locale={locale} resume={cv} sections={data.settings.sections} />
      <main className="portfolio-main">
        <section id="home" className="hero">
          <Ambient />
          <div className="container hero-content">
            <div className="hero-copy">
              {p.available && (
                <div className="availability-pill">
                  <i className="status-dot" />
                  {locale === 'fr' ? p.availability_fr : p.availability}
                  <span>
                    {new Date(p.internship_start + 'T12:00:00').toLocaleDateString(locale, {
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              )}
              <p className="hero-eyebrow">
                {locale === 'fr' ? 'PORTFOLIO · GÉNIE LOGICIEL' : 'SOFTWARE ENGINEERING PORTFOLIO'}
              </p>
              <h1>
                {p.name}
                <span>{locale === 'fr' ? 'Développeur backend.' : 'Backend developer.'}</span>
              </h1>
              <p className="hero-description">{t.intro}</p>
              <div className="hero-stack badges">
                {['Java', 'Spring Boot', 'TypeScript', 'React', 'Docker'].map((tech) => (
                  <TechnologyBadge key={tech} name={tech} />
                ))}
              </div>
              <div className="hero-ctas">
                <Button asChild>
                  <a href="#projects">
                    <Code2 size={17} />
                    {t.viewProjects}
                  </a>
                </Button>
                {cv ? (
                  <Button asChild variant="outline">
                    <a href={cv} target="_blank" rel="noreferrer">
                      <Download size={16} />
                      {t.resume}
                    </a>
                  </Button>
                ) : (
                  <Button asChild variant="outline">
                    <a href="#contact">{locale === 'fr' ? 'Échangeons' : 'Let’s connect'}</a>
                  </Button>
                )}
              </div>
              <div className="hero-socials">
                {safeUrl(p.github) && (
                  <a href={p.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                    <Github size={19} />
                  </a>
                )}
                {safeUrl(p.linkedin) && (
                  <a href={p.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                    <Linkedin size={19} />
                  </a>
                )}
                <span className="vertical-divider" />
                <span>
                  <MapPin size={14} />
                  {t.location}
                </span>
              </div>
            </div>
            <div className="hero-visual">
              <div className={`hero-artwork ${p.portrait ? 'has-portrait' : ''}`}>
                <Image
                  src={p.portrait || '/images/engineering-sculpture.png'}
                  width={1448}
                  height={1086}
                  alt={p.portrait ? p.name : ''}
                  priority
                  unoptimized={Boolean(p.portrait)}
                  sizes="(max-width: 760px) 100vw, 48vw"
                />
              </div>
              <div className="hero-identity">
                <span className="identity-monogram">
                  CB
                  <span />
                </span>
                <div>
                  <strong>
                    {locale === 'fr'
                      ? 'Backend. Systèmes. Interfaces.'
                      : 'Backend. Systems. Interfaces.'}
                  </strong>
                  <p>Java / Spring Boot / React</p>
                </div>
              </div>
            </div>
          </div>
        </section>
        <div className="container portfolio-sections">
          {data.settings.sections
            .filter((s) => sections[s])
            .map((s) => (
              <div key={s} className={`portfolio-section section-${s}`}>
                {sections[s]}
              </div>
            ))}
        </div>
      </main>
      <footer className="footer">
        <div className="container footer-main">
          <Link href={`/${locale}`} className="brand">
            <span className="brand-mark">
              <Code2 size={18} />
            </span>
            charaf<span className="accent">.dev</span>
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
