import { metadata as baseMetadata } from '@/components/document-layout';
export const metadata = {
  ...baseMetadata,
  title: 'Page not found',
  robots: { index: false, follow: false },
};
import DocumentLayout from '@/components/document-layout';
import NotFound from '@/components/not-found';
export default function GlobalNotFound() {
  return (
    <DocumentLayout>
      <NotFound />
    </DocumentLayout>
  );
}
