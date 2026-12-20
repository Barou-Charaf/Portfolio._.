'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
export default function NotFound() {
  const fr = usePathname().split('/')[1] === 'fr';
  return (
    <main id="main-content" tabIndex={-1} className="error-page">
      <span className="mono accent">{fr ? '404 · PAGE INTROUVABLE' : '404 · NOT FOUND'}</span>
      <h1>{fr ? 'Cette page est introuvable.' : 'This page isn’t here.'}</h1>
      <p className="muted">
        {fr
          ? 'Le lien a changé ou le projet n’est pas publié.'
          : 'The link may have changed, or the project is not published.'}
      </p>
      <Link href={fr ? '/fr' : '/en'} className="button button-primary">
        {fr ? 'Retour au portfolio' : 'Back to portfolio'}
      </Link>
    </main>
  );
}
