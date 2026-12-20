'use client';
import { useParams } from 'next/navigation';
export default function ErrorPage({ reset }: { reset: () => void }) {
  const fr = useParams().locale === 'fr';
  return (
    <main id="main-content" tabIndex={-1} className="error-page">
      <h1>{fr ? 'Une erreur est survenue.' : 'Something went wrong.'}</h1>
      <p className="muted">
        {fr ? 'Veuillez réessayer dans un instant.' : 'Please try again in a moment.'}
      </p>
      <button className="button button-primary" onClick={reset}>
        {fr ? 'Réessayer' : 'Try again'}
      </button>
    </main>
  );
}
