import DocumentLayout, { metadata as baseMetadata } from '@/components/document-layout';
import type { Metadata } from 'next';
export const metadata: Metadata = {
  ...baseMetadata,
  title: 'Administration',
  robots: { index: false, follow: false },
};
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <DocumentLayout>{children}</DocumentLayout>;
}
