'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Code2,
  LayoutDashboard,
  FolderKanban,
  Image as ImageIcon,
  UserRound,
  Layers,
  Briefcase,
  GraduationCap,
  Award,
  FileText,
  Inbox,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  ExternalLink,
  Tags,
  History,
  Link as LinkIcon,
} from 'lucide-react';
import { logout } from '@/app/admin/actions';
const items = [
  ['', 'Overview', LayoutDashboard],
  ['projects', 'Projects', FolderKanban],
  ['media', 'Media library', ImageIcon],
  ['profiles', 'Profile', UserRound],
  ['skills', 'Skills', Layers],
  ['experiences', 'Experience', Briefcase],
  ['education', 'Education', GraduationCap],
  ['certifications', 'Certifications', Award],
  ['resumes', 'Resumes', FileText],
  ['contact_messages', 'Inbox', Inbox],
  ['project_categories', 'Project categories', Tags],
  ['skill_categories', 'Skill categories', Tags],
  ['technologies', 'Technologies', Code2],
  ['social_links', 'Social links', LinkIcon],
  ['site_settings', 'Settings', Settings],
  ['activity_logs', 'Activity log', History],
] as const;
export function AdminShell({ children, email }: { children: React.ReactNode; email: string }) {
  const [collapsed, setCollapsed] = useState(false);
  const path = usePathname();
  const [unread, setUnread] = useState<number | null>(null);
  useEffect(() => {
    let controller: AbortController | undefined;
    async function refreshUnread() {
      controller?.abort();
      controller = new AbortController();
      try {
        const response = await fetch('/api/admin/contact_messages?unread_count=1', {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) return;
        const result = await response.json();
        if (typeof result.count === 'number') setUnread(result.count);
      } catch {
        /* Keep the last count when offline; retry on focus or the next interval. */
      }
    }
    void refreshUnread();
    const interval = window.setInterval(refreshUnread, 30000);
    window.addEventListener('focus', refreshUnread);
    window.addEventListener('portfolio:inbox-updated', refreshUnread);
    return () => {
      controller?.abort();
      window.clearInterval(interval);
      window.removeEventListener('focus', refreshUnread);
      window.removeEventListener('portfolio:inbox-updated', refreshUnread);
    };
  }, [path]);
  return (
    <div className={`admin-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <aside className="admin-sidebar">
        <Link href="/admin" className="brand">
          <span className="brand-mark">
            <Code2 size={22} />
          </span>
          <span className="sidebar-label">
            charaf<span className="accent">.dev</span>
          </span>
        </Link>
        <p className="sidebar-caption sidebar-label">PORTFOLIO WORKSPACE</p>
        <nav aria-label="Administration">
          {items.map(([route, label, Icon]) => (
            <Link
              key={route}
              href={`/admin${route ? '/' + route : ''}`}
              title={label}
              className={path === `/admin${route ? '/' + route : ''}` ? 'selected' : ''}
            >
              <Icon size={17} />
              <span className="sidebar-label">{label}</span>
              {route === 'contact_messages' && unread !== null && unread > 0 && (
                <span className="inbox-unread-count" aria-label={`${unread} unread messages`}>
                  {unread > 99 ? '99+' : unread}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <Link href="/en" target="_blank">
            <ExternalLink size={16} />
            <span className="sidebar-label">View portfolio</span>
          </Link>
          <form action={logout}>
            <button type="submit">
              <LogOut size={16} />
              <span className="sidebar-label">Sign out</span>
            </button>
          </form>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-header">
          <button
            className="icon-button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Toggle sidebar"
          >
            {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
          </button>
          <span className="muted small">
            Workspace <span className="breadcrumb-slash">/</span>{' '}
            <span className="admin-breadcrumb">
              {items.find((i) => path === `/admin${i[0] ? '/' + i[0] : ''}`)?.[1] || 'Content'}
            </span>
          </span>
          <span className="admin-email">{email}</span>
          <div className="admin-avatar">CB</div>
        </header>
        <main id="main-content" tabIndex={-1} className="admin-content">{children}</main>
      </div>
    </div>
  );
}
