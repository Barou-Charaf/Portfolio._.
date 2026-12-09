import Link from 'next/link';
import Image from 'next/image';
import {
  Download,
  Code2,
  Server,
  MapPin,
  GraduationCap,
  BookOpen,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Terminal as TerminalIcon,
  Leaf,
  Database,
  Container,
  GitBranch,
  Check,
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
  const sections: Record<string, React.ReactNode> = {
    about: (
      <section id="about" className="section">
        <Reveal>
          <SectionHeading kicker={t.aboutLabel} title={t.aboutTitle} description={t.aboutDesc} />
          <div className="bento">
            <article className="bento-intro panel">
              <div className="panel-icon">
                <Code2 size={22} />
              </div>
              <h3>
                {locale === 'fr'
                  ? 'Une approche centrée sur le backend.'
                  : 'A backend-first mindset.'}
              </h3>
              <p className="profile-headline">{locale === 'fr' ? p.headline_fr : p.headline}</p>
              <p>{locale === 'fr' ? p.biography_fr : p.biography}</p>
              <div className="bento-foot">
                <span className="badge">Java</span>
                <span className="badge">Spring Boot</span>
                <span className="badge">Microservices</span>
              </div>
            </article>
            <article className="panel bento-location">
              <MapPin size={22} className="accent" />
              <div className="map-art" aria-hidden="true">
                ⌖<i />
                <i />
                <i />
              </div>
              <h3>{p.location}</h3>
              <p>{t.languages}</p>
            </article>
            <article className="panel">
              <GraduationCap size={22} className="accent" />
              <h3>{data.education[0] ? field(data.education[0], 'organization') : 'GLSID'}</h3>
              <p>{data.education[0] ? localized(data.education[0], 'description', locale) : ''}</p>
            </article>
            <article className="panel">
              <BookOpen size={22} className="accent" />
              <h3>{t.current}</h3>
              <p>
                Spring AI · MCP · Event Sourcing
                <br />
                Cloud & distributed architectures
              </p>
            </article>
            <article className="panel bento-goal">
              <Server size={22} className="accent" />
              <div>
                <h3>
                  {locale === 'fr'
                    ? 'Des systèmes fiables. Une progression continue.'
                    : 'Reliable systems. Continuous growth.'}
                </h3>
                <p>{locale === 'fr' ? p.objectives_fr : p.objectives}</p>
              </div>
            </article>
            {p.portrait && (
              <article className="panel">
                <Image src={p.portrait} width={300} height={300} alt={p.name} unoptimized />
              </article>
            )}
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
                      <span className="badge" key={tech}>
                        {tech}
                      </span>
                    ))}
                  </div>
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
          <div className="education-grid">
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
      <main>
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
              <p className="hero-greeting">
                {t.hello} <strong>{p.name}.</strong>
                <span className="wave" aria-hidden="true">
                  ✦
                </span>
              </p>
              <h1>
                {t.hero}
                <br />
                <span>{t.heroAccent}</span>
              </h1>
              <div className="role-line">
                <span className="mono">&lt;</span>
                <span className="role-rotator">
                  <span>
                    {(locale === 'fr'
                      ? [
                          'Développeur Backend',
                          'Java & Spring Boot',
                          'Étudiant en génie logiciel',
                          'Systèmes distribués',
                          'Passionné de DevOps',
                        ]
                      : [
                          'Backend Developer',
                          'Java & Spring Boot Developer',
                          'Software Engineering Student',
                          'Distributed Systems Enthusiast',
                          'DevOps Enthusiast',
                        ]
                    ).map((role) => (
                      <span key={role}>{role}</span>
                    ))}
                  </span>
                </span>
                <span className="mono">/&gt;</span>
              </div>
              <p className="hero-description">{t.intro}</p>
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
            <div className="hero-terminal">
              <Terminal profile={p} />
              <div className="terminal-caption">
                <span>
                  <TerminalIcon size={13} /> {t.technical}
                </span>
                <span>
                  <Check size={12} />{' '}
                  {locale === 'fr' ? 'Toujours en construction' : 'Always building'}
                </span>
              </div>
            </div>
          </div>
          <div className="container hero-bottom">
            <div className="hero-tech">
              <span className="mono">{locale === 'fr' ? 'CONÇU AVEC' : 'BUILDING WITH'}</span>
              {[
                [Code2, 'Java'],
                [Leaf, 'Spring Boot'],
                [Database, 'PostgreSQL'],
                [Container, 'Docker'],
                [GitBranch, 'Git'],
              ].map(([Icon, name]) => {
                const I = Icon as typeof Code2;
                return (
                  <span key={String(name)}>
                    <I size={16} />
                    {String(name)}
                  </span>
                );
              })}
            </div>
            <a href="#about" className="scroll-link">
              {t.scroll}
              <ChevronDown size={14} />
            </a>
          </div>
        </section>
        <div className="container">
          {data.settings.sections.map((s) => (
            <div key={s}>{sections[s]}</div>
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
