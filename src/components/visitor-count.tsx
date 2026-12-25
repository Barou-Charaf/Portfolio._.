'use client';
import { useEffect, useState } from 'react';
import { UsersRound } from 'lucide-react';
import type { Locale } from '@/lib/types';
export function VisitorCount({ locale }: { locale: Locale }) {
  const [count, setCount] = useState<number | null>(null);
  const formattedCount = count === null ? '—' : new Intl.NumberFormat(locale).format(count);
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
          ? `${formattedCount} ${count === 1 ? 'visiteur est passé par ici, vous compris ! 👋' : 'visiteurs sont passés par ici, vous compris ! 👋'}`
          : `${formattedCount} ${count === 1 ? 'visitor has stopped by, including you! 👋' : 'visitors have stopped by, including you! 👋'}`
      }
    >
      <UsersRound size={18} />
      <span>
        <strong>{formattedCount}</strong>{' '}
        {locale === 'fr'
          ? count === 1
            ? 'visiteur'
            : 'visiteurs'
          : count === 1
            ? 'visitor'
            : 'visitors'}
      </span>
    </span>
  );
}
