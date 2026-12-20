'use client';
import { useState } from 'react';
import dynamic from 'next/dynamic';
import { ChevronDown } from 'lucide-react';
import type { Locale, Profile } from '@/lib/types';
const Terminal = dynamic(() => import('./terminal').then((module) => module.Terminal), {
  loading: () => (
    <p role="status" className="muted">
      …
    </p>
  ),
});
export function TechnicalConsole({ profile, locale }: { profile: Profile; locale: Locale }) {
  const [open, setOpen] = useState(false);
  return (
    <details className="technical-console" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>
        {locale === 'fr' ? 'Explorer le terminal interactif' : 'Explore the interactive terminal'}{' '}
        <ChevronDown size={17} />
      </summary>
      {open && <Terminal profile={profile} />}
    </details>
  );
}
