'use client';
import { useState } from 'react';
import {
  Code2,
  Server,
  Database,
  Cloud,
  BrainCircuit,
  Boxes,
  Braces,
  Coffee,
  Leaf,
  Container,
  GitBranch,
  Globe,
} from 'lucide-react';
import { type ContentRecord, type Locale, localized, field } from '@/lib/types';
import { dict } from '@/lib/i18n';
const icons = [Server, Boxes, Code2, Database, Cloud, BrainCircuit, Braces];
export function Skills({
  skills,
  categories,
  locale,
}: {
  skills: ContentRecord[];
  categories: ContentRecord[];
  locale: Locale;
}) {
  const [selected, setSelected] = useState(categories[0]?.title || '');
  const t = dict(locale);
  return (
    <div className="skills-layout">
      <div className="skill-categories" role="group" aria-label={t.skills}>
        {categories.map((c, i) => {
          const Icon = icons[i % icons.length];
          return (
            <button
              key={c.id}
              aria-pressed={selected === c.title}
              className={selected === c.title ? 'selected' : ''}
              onClick={() => setSelected(c.title)}
            >
              <Icon size={18} />
              {localized(c, 'title', locale)}
              <span>{skills.filter((s) => field(s, 'category') === c.title).length}</span>
            </button>
          );
        })}
      </div>
      <div className="skills-panel">
        <div className="skills-panel-heading">
          <span className="mono accent">
            {locale === 'fr' ? 'outils_du_métier' : 'tools_of_the_trade'}
          </span>
          <span className="muted small">
            {locale === 'fr' ? 'Toujours en apprentissage' : 'Always learning'}
          </span>
        </div>
        <div className="skills-grid">
          {skills
            .filter((s) => field(s, 'category') === selected)
            .map((s) => {
              const iconName = field(s, 'icon');
              const Icon =
                iconName === 'database'
                  ? Database
                  : iconName === 'cloud'
                    ? Cloud
                    : iconName === 'server'
                      ? Server
                      : s.title === 'Java'
                        ? Coffee
                        : s.title.includes('Spring')
                          ? Leaf
                          : s.title.includes('Docker')
                            ? Container
                            : s.title === 'Git'
                              ? GitBranch
                              : s.title.includes('API')
                                ? Globe
                                : Code2;
              return (
                <div
                  className="skill-card"
                  key={s.id}
                  title={localized(s, 'description', locale) || field(s, 'proficiency')}
                >
                  <Icon size={23} />
                  <div>
                    <h3>{localized(s, 'title', locale)}</h3>
                    <p>
                      {field(s, 'proficiency') === 'Core Expertise'
                        ? t.core
                        : field(s, 'proficiency') === 'Currently Exploring'
                          ? t.exploring
                          : t.practical}
                    </p>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
