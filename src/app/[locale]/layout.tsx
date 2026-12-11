import { notFound } from 'next/navigation';
import DocumentLayout from '@/components/document-layout';
export { metadata } from '@/components/document-layout';
export const revalidate = 3600;
export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'fr' }];
}
export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!['en', 'fr'].includes(locale)) notFound();
  return <DocumentLayout locale={locale}>{children}</DocumentLayout>;
}
