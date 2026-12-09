'use client';
import { useState } from 'react';
import {
  Monitor,
  Waypoints,
  ShieldCheck,
  Server,
  Database,
  Cloud,
  Radio,
  Info,
} from 'lucide-react';
import type { Locale } from '@/lib/types';
const nodes = [
  {
    id: 'frontend',
    name: 'Frontend',
    icon: Monitor,
    stack: 'React · TypeScript',
    description:
      'The user interface sends requests to a single API entry point and presents application data.',
    fr: 'L’interface utilisateur envoie les requêtes à une entrée API unique et présente les données.',
  },
  {
    id: 'gateway',
    name: 'API Gateway',
    icon: Waypoints,
    stack: 'Spring Cloud Gateway',
    description:
      'Routes incoming requests to the appropriate services and applies cross-cutting policies.',
    fr: 'Oriente les requêtes vers les services appropriés et applique les politiques transversales.',
  },
  {
    id: 'auth',
    name: 'Authentication',
    icon: ShieldCheck,
    stack: 'Spring Security · JWT',
    description: 'Verifies identities and enforces role-based access to protected resources.',
    fr: 'Vérifie les identités et contrôle l’accès aux ressources selon les rôles.',
  },
  {
    id: 'services',
    name: 'Microservices',
    icon: Server,
    stack: 'Spring Boot · OpenFeign',
    description:
      'Independent services encapsulate business capabilities and communicate through explicit contracts.',
    fr: 'Des services indépendants encapsulent les fonctions métier et communiquent par contrats explicites.',
  },
  {
    id: 'events',
    name: 'Event streaming',
    icon: Radio,
    stack: 'Apache Kafka',
    description:
      'Decouples producers and consumers through durable topics and asynchronous events.',
    fr: 'Découple les producteurs et consommateurs grâce aux topics persistants et aux événements asynchrones.',
  },
  {
    id: 'database',
    name: 'Persistence',
    icon: Database,
    stack: 'PostgreSQL',
    description:
      'Stores structured application data with transactional integrity and service-level ownership.',
    fr: 'Stocke les données structurées avec une intégrité transactionnelle et une propriété par service.',
  },
  {
    id: 'cloud',
    name: 'Infrastructure',
    icon: Cloud,
    stack: 'Docker · Cloud',
    description:
      'Packages services into containers and provides a consistent deployment environment.',
    fr: 'Conteneurise les services et fournit un environnement de déploiement cohérent.',
  },
];
export function Architecture({ locale = 'en' }: { locale?: Locale }) {
  const [selected, setSelected] = useState('gateway');
  const node = nodes.find((n) => n.id === selected)!;
  return (
    <div className="architecture-card">
      <div className="architecture-bar">
        <span className="mono">
          <span className="accent">◈</span> system.architecture
        </span>
        <span className="badge">
          {locale === 'fr' ? 'Illustration interactive' : 'Interactive illustration'}
        </span>
      </div>
      <div className="architecture-grid">
        {nodes.map((n) => (
          <button
            key={n.id}
            onClick={() => setSelected(n.id)}
            aria-pressed={n.id === selected}
            className={`architecture-node node-${n.id} ${n.id === selected ? 'selected' : ''}`}
          >
            <n.icon size={22} />
            <span>{n.name}</span>
            <small>{n.stack}</small>
          </button>
        ))}
      </div>
      <div className="architecture-description" aria-live="polite">
        <Info size={17} />
        <p>
          <strong>{node.name}.</strong> {locale === 'fr' ? node.fr : node.description}
        </p>
      </div>
    </div>
  );
}
