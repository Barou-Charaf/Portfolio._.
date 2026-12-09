import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { siteUrl } from '@/lib/data';
import '@fontsource/geist/400.css';
import '@fontsource/geist/500.css';
import '@fontsource/geist/600.css';
import '@fontsource/geist/700.css';
import '@fontsource/jetbrains-mono/400.css';
import './globals.css';
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'Charaf Barou — Software Engineer', template: '%s | Charaf Barou' },
  description:
    'Java, Spring Boot, distributed systems and DevOps. Software engineering portfolio of Charaf Barou.',
};
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const h = await headers();
  const locale = h.get('x-portfolio-locale') === 'fr' ? 'fr' : 'en';
  return (
    <html lang={locale} suppressHydrationWarning>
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
