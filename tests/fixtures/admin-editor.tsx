import { createRoot } from 'react-dom/client';
import { ContentManager } from '../../src/components/admin/content-manager';
import seed from '../../src/data/portfolio.json';
import type { Resource } from '../../src/lib/validation';
import type { ContentRecord } from '../../src/lib/types';
const resource = (new URLSearchParams(location.search).get('resource') as Resource) || 'projects';
const data =
  resource === 'profiles'
    ? [{ id: '11111111-1111-4111-8111-111111111111', data: seed.profile }]
    : seed[resource as keyof typeof seed];
createRoot(document.getElementById('root')!).render(
  <ContentManager resource={resource} initialRows={data as ContentRecord[]} />,
);
