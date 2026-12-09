'use client';
import Link from 'next/link';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';
import {
  FolderKanban,
  Globe,
  FileEdit,
  Star,
  Layers,
  Mail,
  Plus,
  ExternalLink,
} from 'lucide-react';
export type DashboardStats = {
  total: number;
  published: number;
  draft: number;
  featured: number;
  skills: number;
  unread: number;
};
export function Dashboard({
  stats,
  activity,
}: {
  stats: DashboardStats;
  activity: { id: string; action: string; resource: string; created_at: string }[];
}) {
  const cards = [
    ['Total projects', stats.total, FolderKanban],
    ['Published', stats.published, Globe],
    ['Drafts', stats.draft, FileEdit],
    ['Featured', stats.featured, Star],
    ['Technical skills', stats.skills, Layers],
    ['Unread messages', stats.unread, Mail],
  ] as const;
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <p className="section-kicker">
            <span /> YOUR WORKSPACE
          </p>
          <h1>Overview</h1>
          <p className="muted">Your work, thoughtfully presented. Manage it all here.</p>
        </div>
        <Link href="/admin/projects" className="button button-primary">
          <Plus size={16} />
          Manage projects
        </Link>
      </div>
      <div className="stats-grid">
        {cards.map(([name, value, Icon]) => (
          <div key={name} className="stat-card">
            <div>
              <span>{name}</span>
              <Icon size={17} />
            </div>
            <strong>{value}</strong>
            <p>From your database</p>
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <h2>Publication overview</h2>
          <p className="muted small">Current project inventory</p>
          <div
            className="dashboard-chart"
            role="img"
            aria-label={`${stats.published} published projects and ${stats.draft} drafts`}
          >
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={[
                  { name: 'Published', count: stats.published },
                  { name: 'Drafts', count: stats.draft },
                  { name: 'Featured', count: stats.featured },
                ]}
              >
                <CartesianGrid stroke="#24242e" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#9ca3af', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#9ca3af', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#8b5cf610' }}
                  contentStyle={{
                    background: '#111217',
                    border: '1px solid #24242e',
                    borderRadius: 8,
                    color: '#f5f5f5',
                  }}
                />
                <Bar dataKey="count" fill="#8b5cf6" radius={[5, 5, 0, 0]} maxBarSize={65} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel">
          <h2>Recent activity</h2>
          <p className="muted small">Latest changes to your content</p>
          <div className="activity-list">
            {activity.length ? (
              activity.map((a) => (
                <div key={a.id}>
                  <span className="activity-icon">
                    <FileEdit size={14} />
                  </span>
                  <div>
                    <p>
                      <strong>{a.action}</strong> · {a.resource.replaceAll('_', ' ')}
                    </p>
                    <time>
                      {new Date(a.created_at).toLocaleString('en-GB', {
                        timeZone: 'Africa/Casablanca',
                      })}
                    </time>
                  </div>
                </div>
              ))
            ) : (
              <p className="empty-state">No administrative changes yet.</p>
            )}
          </div>
        </section>
      </div>
      <div className="dashboard-quick">
        <Link className="panel" href="/admin/profiles">
          <h3>Keep your profile current</h3>
          <p>Update your availability, biography, and contact details.</p>
        </Link>
        <Link className="panel" href="/en" target="_blank">
          <h3>
            See it in the wild <ExternalLink size={15} />
          </h3>
          <p>Open your public portfolio in a new tab.</p>
        </Link>
      </div>
    </>
  );
}
