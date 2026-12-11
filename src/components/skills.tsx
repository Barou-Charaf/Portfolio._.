import { type ContentRecord, type Locale, localized, field } from '@/lib/types';
import { TechnologyBadge } from './ui/technology-badge';

export function Skills({
  skills,
  categories,
  locale,
}: {
  skills: ContentRecord[];
  categories: ContentRecord[];
  locale: Locale;
}) {
  const groups = categories.map((category) => ({
    name: category.title,
    label: localized(category, 'title', locale),
    skills: skills.filter((skill) => field(skill, 'category') === category.title),
  }));

  // Keep newly added or uncategorized dashboard skills visible as well.
  for (const skill of skills) {
    const category = field(skill, 'category');
    if (categories.some((item) => item.title === category)) continue;
    const group = groups.find((item) => item.name === category);
    if (group) group.skills.push(skill);
    else
      groups.push({
        name: category,
        label: category || (locale === 'fr' ? 'Autres compétences' : 'Other skills'),
        skills: [skill],
      });
  }

  return (
    <div className="skill-collection">
      {groups
        .filter((group) => group.skills.length > 0)
        .map((group) => (
          <div className="skill-group" key={group.name}>
            <h3 className="skill-group-label">{group.label}</h3>
            <ul className="skill-badges" aria-label={group.label}>
              {group.skills.map((skill) => (
                <li key={skill.id}>
                  <TechnologyBadge
                    name={skill.title}
                    label={localized(skill, 'title', locale)}
                    description={localized(skill, 'description', locale) || undefined}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
    </div>
  );
}
