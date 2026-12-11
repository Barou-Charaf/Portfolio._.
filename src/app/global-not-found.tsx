export { metadata } from '@/components/document-layout';
import DocumentLayout from '@/components/document-layout';
import NotFound from '@/components/not-found';
export default function GlobalNotFound() {
  return (
    <DocumentLayout>
      <NotFound />
    </DocumentLayout>
  );
}
