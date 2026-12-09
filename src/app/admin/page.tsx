import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/supabase/server';
import { AdminShell } from '@/components/admin/shell';
import { Dashboard } from '@/components/admin/dashboard';
export default async function Admin() {
  let admin;
  try {
    admin = await requireAdmin();
  } catch {
    redirect('/admin/login');
  }
  const { db, user } = admin;
  const [projects, skills, messages, activity] = await Promise.all([
    db.from('projects').select('published,data'),
    db.from('skills').select('*', { count: 'exact', head: true }),
    db.from('contact_messages').select('*', { count: 'exact', head: true }).eq('status', 'unread'),
    db.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(6),
  ]);
  const failed = [projects, skills, messages, activity].some((r) => r.error);
  const list = projects.data || [];
  return (
    <AdminShell email={user.email || ''}>
      {failed ? (
        <div className="empty-state">
          <h1>Dashboard data unavailable</h1>
          <p>
            Your content is safe. Check your Supabase connection and migration status, then reload.
          </p>
          <Link className="button button-outline" href="/admin">
            Reload dashboard
          </Link>
        </div>
      ) : (
        <Dashboard
          stats={{
            total: list.length,
            published: list.filter((p) => p.published).length,
            draft: list.filter((p) => !p.published).length,
            featured: list.filter((p) => p.data.featured === true).length,
            skills: skills.count || 0,
            unread: messages.count || 0,
          }}
          activity={activity.data || []}
        />
      )}
    </AdminShell>
  );
}
