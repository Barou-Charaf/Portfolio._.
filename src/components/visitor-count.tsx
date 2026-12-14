'use client';
import { useEffect, useState } from 'react';
import { UsersRound } from 'lucide-react';
import type { Locale } from '@/lib/types';
export function VisitorCount({ locale }: { locale: Locale }) {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        let id: string | null = null;
        try {
          id = localStorage.getItem('portfolio-visitor');
          if (
            !id ||
            !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
          ) {
            id = crypto.randomUUID();
            localStorage.setItem('portfolio-visitor', id);
          }
        } catch {
          id = null; // Without persistent storage, read the total without overcounting.
        }
        const response = await fetch('/api/visitors', {
          method: id ? 'POST' : 'GET',
          ...(id
            ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) }
            : {}),
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = await response.json();
        if (Number.isSafeInteger(data.count) && data.count >= 0) setCount(data.count);
      } catch {
        /* Statistics never prevent the portfolio from rendering. */
      }
    }
    void load();
    return () => controller.abort();
  }, []);
  return (
    <span
      className="visitor-count"
      title={
        locale === 'fr'
          ? 'Navigateurs distincts depuis l’activation du compteur. Aucun nom ni adresse IP conservé.'
          : 'Distinct browsers since tracking began. No names or IP addresses stored.'
      }
    >
      <UsersRound size={18} />
      <span>
        <strong>{count === null ? '—' : new Intl.NumberFormat(locale).format(count)}</strong>{' '}
        {locale === 'fr' ? 'visiteurs' : 'visitors'}
      </span>
    </span>
  );
}
