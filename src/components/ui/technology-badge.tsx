import Image from 'next/image';
import { Code2 } from 'lucide-react';

const technologyIcons: Record<string, string> = {
  java: 'java',
  hibernate: 'hibernate',
  graphql: 'graphql',
  jwt: 'jwt',
  maven: 'maven',
  python: 'python',
  django: 'django',
  'apache kafka': 'apachekafka',
  kafka: 'apachekafka',
  react: 'react',
  typescript: 'typescript',
  javascript: 'javascript',
  html5: 'html5',
  html: 'html5',
  css3: 'css3',
  css: 'css3',
  'tailwind css': 'tailwindcss',
  tailwind: 'tailwindcss',
  postgresql: 'postgresql',
  postgres: 'postgresql',
  mysql: 'mysql',
  'oracle database': 'oracle',
  oracle: 'oracle',
  'pl/sql': 'oracle',
  flyway: 'flyway',
  docker: 'docker',
  'docker compose': 'docker',
  git: 'git',
  github: 'github',
  linux: 'linux',
  junit: 'junit',
  ollama: 'ollama',
  mcp: 'modelcontextprotocol',
  'model context protocol': 'modelcontextprotocol',
};
const monochrome = new Set([
  'github',
  'apachekafka',
  'django',
  'ollama',
  'amazonwebservices',
  'modelcontextprotocol',
]);

export function TechnologyBadge({
  name,
  label = name,
  description,
}: {
  name: string;
  label?: string;
  description?: string;
}) {
  const key = name.trim().toLowerCase();
  const icon =
    key === 'spring' || key.startsWith('spring ')
      ? 'spring'
      : key === 'aws' || key.startsWith('aws ')
        ? 'amazonwebservices'
        : technologyIcons[key];

  return (
    <span className="badge technology-badge" title={description}>
      {icon ? (
        <Image
          src={`/icons/technologies/${icon}.svg`}
          alt=""
          aria-hidden="true"
          width={18}
          height={18}
          unoptimized
          className={`technology-mark${monochrome.has(icon) ? ' technology-mark--mono' : ''}${icon === 'oracle' ? ' technology-mark--wordmark' : ''}`}
        />
      ) : (
        <Code2 size={16} className="technology-mark technology-mark--generic" aria-hidden="true" />
      )}
      <span>{label}</span>
    </span>
  );
}
