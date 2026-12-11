'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Code2, Download, Menu, X, Sun, Moon, Search } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { dict } from '@/lib/i18n';
import type { Locale } from '@/lib/types';
const nav = ['home', 'about', 'experience', 'projects', 'skills', 'education', 'contact'] as const;
export function Navigation({
  locale,
  resume,
  sections,
}: {
  locale: Locale;
  resume?: string;
  sections: string[];
}) {
  const t = dict(locale),
    path = usePathname();
  const [mobile, setMobile] = useState(false),
    [command, setCommand] = useState(false),
    [query, setQuery] = useState(''),
    [theme, setTheme] = useState('dark'),
    [active, setActive] = useState('home');
  const links: (typeof nav)[number][] = [
    'home',
    ...sections.filter(
      (section): section is Exclude<(typeof nav)[number], 'home'> =>
        section !== 'home' && nav.some((item) => item === section),
    ),
  ];
  useEffect(() => {
    document.documentElement.lang = locale;
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommand((o) => !o);
      }
    };
    window.addEventListener('keydown', key);
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        }),
      { rootMargin: '-10% 0px -60% 0px' },
    );
    document.querySelectorAll('section[id]').forEach((s) => observer.observe(s));
    return () => {
      window.removeEventListener('keydown', key);
      observer.disconnect();
    };
  }, [locale, path]);
  function toggleTheme() {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem('theme', next);
  }
  return (
    <>
      <header className="header">
        <div className="nav-wrap">
          <Link href={`/${locale}`} className="brand" aria-label="Charaf Barou home">
            <span className="brand-mark">
              <Code2 size={20} />
            </span>
            charaf<span className="accent">.dev</span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {links.map((n) => (
              <Link
                key={n}
                href={`/${locale}#${n}`}
                className={active === n ? 'nav-link active' : 'nav-link'}
              >
                {t[n]}
              </Link>
            ))}
          </nav>
          <div className="nav-actions">
            <button
              className="icon-button command-toggle"
              onClick={() => setCommand(true)}
              aria-label={t.command}
            >
              <Search size={16} />
            </button>
            <button className="icon-button" onClick={toggleTheme} aria-label={t.theme}>
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            </button>
            <Link
              className="language-switch"
              href={path.replace(/^\/(en|fr)/, locale === 'en' ? '/fr' : '/en')}
              hrefLang={locale === 'en' ? 'fr' : 'en'}
            >
              {locale === 'en' ? 'FR' : 'EN'}
            </Link>
            {resume && (
              <Button asChild variant="outline" size="sm" className="nav-resume">
                <a href={resume} target="_blank" rel="noreferrer">
                  <Download size={14} />
                  {t.resume}
                </a>
              </Button>
            )}
            <button
              className="icon-button mobile-toggle"
              aria-label="Toggle navigation"
              aria-expanded={mobile}
              onClick={() => setMobile(!mobile)}
            >
              {mobile ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {mobile && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {links.map((n) => (
              <Link onClick={() => setMobile(false)} key={n} href={`/${locale}#${n}`}>
                {t[n]}
              </Link>
            ))}
            <button
              onClick={() => {
                setMobile(false);
                setCommand(true);
              }}
            >
              {t.command} <kbd>Ctrl K</kbd>
            </button>
          </nav>
        )}
      </header>
      <Dialog open={command} onOpenChange={setCommand}>
        <DialogContent title={t.command}>
          <div className="search-box command-search">
            <Search size={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchNav}
              aria-label={t.searchNav}
            />
            <kbd>esc</kbd>
          </div>
          <div className="command-links">
            {links
              .filter((n) => t[n].toLowerCase().includes(query.toLowerCase()))
              .map((n) => (
                <Link onClick={() => setCommand(false)} href={`/${locale}#${n}`} key={n}>
                  <span>{t[n]}</span>
                  <span className="mono muted">#{n}</span>
                </Link>
              ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
