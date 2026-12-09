import { notFound, redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/supabase/server';
import { isResource } from '@/lib/validation';
import { AdminShell } from '@/components/admin/shell';
import { ContentManager } from '@/components/admin/content-manager';
export default async function AdminSection({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!isResource(section)) notFound();
  let admin;
  try {
    admin = await requireAdmin();
  } catch {
    redirect('/admin/login');
  }
  const { db, user } = admin;
  const order = ['activity_logs', 'contact_messages'].includes(section)
    ? 'created_at'
    : ['profiles', 'site_settings'].includes(section)
      ? 'updated_at'
      : 'sort_order';
  const { data, error } = await db
    .from(section)
    .select('*')
    .order(order, { ascending: order !== 'created_at' })
    .limit(1000);
  return (
    <AdminShell email={user.email || ''}>
      <ContentManager
        key={section}
        resource={section}
        initialRows={data || []}
        initialError={
          error
            ? 'Unable to load content. Check the database connection and migrations.'
            : undefined
        }
      />
    </AdminShell>
  );
}
