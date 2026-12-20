'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  Home,
  LayoutGrid,
  BriefcaseBusiness,
  GraduationCap,
  Layers,
  UserRound,
  FileText,
  Mail,
  Menu,
  Sun,
  Moon,
  Search,
  MessageSquare,
  ArrowUpRight,
} from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { VisitorCount } from './visitor-count';
import { dict } from '@/lib/i18n';
import type { Locale } from '@/lib/types';
const items = [
  { id: 'home', icon: Home },
  { id: 'projects', icon: LayoutGrid },
  { id: 'experience', icon: BriefcaseBusiness },
  { id: 'education', icon: GraduationCap },
  { id: 'skills', icon: Layers },
  { id: 'about', icon: UserRound },
  { id: 'cv', icon: FileText },
  { id: 'contact', icon: Mail },
] as const;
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
  const [menu, setMenu] = useState(false),
    [query, setQuery] = useState(''),
    [active, setActive] = useState('home');
  const current = path.includes('/projects/') ? 'projects' : active;
  const links = items.filter((n) => ['home', 'cv'].includes(n.id) || sections.includes(n.id));
  const label = (id: (typeof items)[number]['id']) =>
    id === 'cv'
      ? 'CV'
      : id === 'skills'
        ? locale === 'fr'
          ? 'Technologies'
          : 'Technologies'
        : id === 'education'
          ? locale === 'fr'
            ? 'Études'
            : 'Studies'
          : t[id];
  const href = (id: (typeof items)[number]['id']) =>
    id === 'cv' && resume ? resume : `/${locale}#${id}`;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setMenu((v) => !v);
      }
    };
    window.addEventListener('keydown', key);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-12% 0px -60% 0px' },
    );
    document.querySelectorAll('section[id]').forEach((s) => observer.observe(s));
    return () => {
      window.removeEventListener('keydown', key);
      observer.disconnect();
    };
  }, [path]);
  function theme(value: string) {
    document.documentElement.dataset.theme = value;
    try {
      localStorage.setItem('theme', value);
    } catch {
      /* Theme still works with storage disabled. */
    }
  }
  const themeControl = (
    <div className="folio-theme" role="group" aria-label={t.theme}>
      <button
        className="theme-light"
        onClick={() => theme('light')}
        aria-label={locale === 'fr' ? 'Thème clair' : 'Light theme'}
      >
        <Sun size={20} />
      </button>
      <button
        className="theme-dark"
        onClick={() => theme('dark')}
        aria-label={locale === 'fr' ? 'Thème sombre' : 'Dark theme'}
      >
        <Moon size={20} />
      </button>
    </div>
  );
  return (
    <>
      <aside className="folio-sidebar">
        <Link
          href={`/${locale}`}
          className="folio-logo"
          aria-label={locale === 'fr' ? 'CB. — Accueil de Charaf Barou' : 'CB. — Charaf Barou home'}
        >
          CB<span>.</span>
        </Link>
        <nav aria-label="Main navigation">
          {links.map((n) => (
            <Link
              key={n.id}
              href={href(n.id)}
              className={current === n.id ? 'selected' : ''}
              aria-current={current === n.id ? 'location' : undefined}
            >
              <n.icon size={21} />
              <span>{label(n.id)}</span>
            </Link>
          ))}
        </nav>
        {themeControl}
      </aside>
      <header className="folio-topbar">
        <Link
          href={`/${locale}`}
          className="folio-logo mobile-logo"
          aria-label={locale === 'fr' ? 'CB. — Accueil de Charaf Barou' : 'CB. — Charaf Barou home'}
        >
          CB<span>.</span>
        </Link>
        <VisitorCount locale={locale} />
        <span className="topbar-divider" />
        <Link href={`/${locale}#contact`} className="message-link">
          <MessageSquare size={18} />
          <span>{locale === 'fr' ? 'MESSAGE' : 'MESSAGES'}</span>
        </Link>
        <Link
          className="folio-language"
          href={path.replace(/^\/(en|fr)/, locale === 'en' ? '/fr' : '/en')}
          hrefLang={locale === 'en' ? 'fr' : 'en'}
        >
          {locale === 'en' ? 'FR' : 'EN'}
        </Link>
        <button
          className="folio-menu-button"
          aria-label={t.command}
          aria-expanded={menu}
          onClick={() => setMenu(true)}
        >
          <Menu size={26} />
        </button>
      </header>
      <nav
        className="folio-dock"
        aria-label={locale === 'fr' ? 'Navigation rapide' : 'Section shortcuts'}
      >
        {links
          .filter((n) => n.id !== 'about')
          .map((n) => (
            <Link
              key={n.id}
              href={href(n.id)}
              className={`${current === n.id ? 'selected' : ''} dock-${n.id}`}
              aria-current={current === n.id ? 'location' : undefined}
            >
              <n.icon size={21} />
              <span>{label(n.id)}</span>
            </Link>
          ))}
      </nav>
      <Dialog open={menu} onOpenChange={setMenu}>
        <DialogContent title={t.command} className="folio-menu">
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
              .filter((n) => label(n.id).toLowerCase().includes(query.toLowerCase()))
              .map((n) => (
                <Link onClick={() => setMenu(false)} href={href(n.id)} key={n.id}>
                  <n.icon size={19} />
                  <span>{label(n.id)}</span>
                  <ArrowUpRight size={16} />
                </Link>
              ))}
          </div>
          <div className="menu-preferences">
            <span>{t.theme}</span>
            {themeControl}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
