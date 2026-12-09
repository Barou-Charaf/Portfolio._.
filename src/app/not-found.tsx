import Link from 'next/link';
export default function NotFound() {
  return (
    <main className="error-page">
      <span className="mono accent">404 · NOT FOUND</span>
      <h1>This page isn’t here.</h1>
      <p className="muted">The link may have changed, or the project is not published.</p>
      <Link href="/en" className="button button-primary">
        Back to portfolio
      </Link>
    </main>
  );
}
