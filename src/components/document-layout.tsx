import type { Metadata } from 'next';
import { isPreviewDeployment, siteUrl } from '@/lib/site';
import '@fontsource/geist/latin-400.css';
import '@fontsource/geist/latin-500.css';
import '@fontsource/geist/latin-600.css';
import '@fontsource/geist/latin-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@/app/globals.css';
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  applicationName: 'Charaf Barou Portfolio',
  robots: isPreviewDeployment() ? { index: false, follow: false } : undefined,
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION
      ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
  title: { default: 'Charaf Barou — Software Engineer', template: '%s | Charaf Barou' },
  description:
    'Java, Spring Boot, distributed systems and DevOps. Software engineering portfolio of Charaf Barou.',
};
export default function DocumentLayout({
  children,
  locale = 'en',
}: {
  children: React.ReactNode;
  locale?: string;
}) {
  return (
    <html lang={locale} data-scroll-behavior="smooth" suppressHydrationWarning>
      {/* Shared document shell used by App Router root layouts. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{document.documentElement.dataset.theme=localStorage.getItem('theme')||'dark'}catch(e){}",
          }}
        />
      </head>
      <body>
        <a className="skip-link" href="#main-content">
          {locale === 'fr' ? 'Aller au contenu' : 'Skip to content'}
        </a>
        {children}
      </body>
    </html>
  );
}
