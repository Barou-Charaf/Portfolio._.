import DocumentLayout from '@/components/document-layout';
export { metadata } from '@/components/document-layout';
export const revalidate = 3600;
export default function EntryLayout({ children }: { children: React.ReactNode }) {
  return <DocumentLayout>{children}</DocumentLayout>;
}
