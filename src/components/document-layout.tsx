import type { Metadata } from 'next';
import { siteUrl } from '@/lib/data';
import '@fontsource/geist/400.css';
import '@fontsource/geist/500.css';
import '@fontsource/geist/600.css';
import '@fontsource/geist/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@/app/globals.css';
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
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
          Skip to content
        </a>
        <div id="main-content">{children}</div>
      </body>
    </html>
  );
}
