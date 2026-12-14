'use client';
import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { AssetField } from './asset-field';
import { ResumeManager } from './resume-manager';
import { uploadFile } from '@/lib/upload';
import ReactMarkdown from 'react-markdown';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Copy,
  Eye,
  ChevronUp,
  ChevronDown,
  Upload,
  Check,
  FileText,
  Image as ImageIcon,
  Mail,
  Archive,
  LoaderCircle,
  Save,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import {
  sectionNames,
  editorFields,
  profileFields,
  settingsFields,
  type EditorField,
} from '@/lib/admin-config';
import type { Resource } from '@/lib/validation';
import { type ContentRecord, strings, field } from '@/lib/types';
type Row = ContentRecord & {
  email?: string;
  name?: string;
  subject?: string;
  message?: string;
  status?: string;
  action?: string;
  resource?: string;
};
async function api(resource: string, method = 'GET', body?: unknown) {
  const response = await fetch(`/api/admin/${resource}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Request failed');
  return result.data;
}
export function ContentManager({
  resource,
  initialRows,
  initialError,
}: {
  resource: Resource;
  initialRows: Row[];
  initialError?: string;
}) {
  const [rows, setRows] = useState(initialRows),
    [search, setSearch] = useState(''),
    [status, setStatus] = useState('all'),
    [editing, setEditing] = useState<Row | null>(null),
    [deleting, setDeleting] = useState<Row | null>(null),
    [preview, setPreview] = useState<Row | null>(null),
    [notice, setNotice] = useState(initialError || ''),
    [busy, setBusy] = useState(false),
    [assets, setAssets] = useState<Row[]>([]),
    [categories, setCategories] = useState<Row[]>([]),
    [tab, setTab] = useState('general');
  const singleton = resource === 'profiles' || resource === 'site_settings',
    inbox = resource === 'contact_messages',
    logs = resource === 'activity_logs',
    media = resource === 'media';
  const refresh = useCallback(async () => {
    setRows(await api(resource));
  }, [resource]);
  const editorOpen = Boolean(editing);
  useEffect(() => {
    if (!editorOpen) return;
    let active = true;
    api('media')
      .then((a) => {
        if (active)
          setAssets((current) => [
            ...a,
            ...current.filter((asset) => !a.some((saved: Row) => saved.id === asset.id)),
          ]);
      })
      .catch(() => {
        if (active)
          setNotice('Could not load the media library. You can retry by reopening the editor.');
      });
    if (resource === 'projects' || resource === 'skills')
      api(resource === 'skills' ? 'skill_categories' : 'project_categories')
        .then((c) => {
          if (active) setCategories(c);
        })
        .catch(() => {});
    return () => {
      active = false;
    };
  }, [editorOpen, resource]); // Refresh picker data when an editor opens.
  const filtered = rows.filter(
    (r) =>
      (status === 'all' ||
        (inbox ? r.status === status : status === 'published' ? r.published : !r.published)) &&
      `${r.title || ''} ${r.name || ''} ${r.email || ''} ${r.subject || ''} ${r.resource || ''} ${r.action || ''}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const fields = singleton
    ? resource === 'profiles'
      ? profileFields
      : settingsFields
    : (editorFields[resource] || []).map((f) =>
        f.key === 'category'
          ? {
              ...f,
              options: [...new Set([...categories.map((c) => c.title), ...(f.options || [])])],
            }
          : f,
      );
  function edit(row?: Row) {
    setEditing(
      row
        ? structuredClone(row)
        : {
            id: '',
            title: '',
            title_fr: '',
            description: '',
            description_fr: '',
            published: false,
            sort_order: Math.max(-1, ...rows.map((r) => r.sort_order)) + 1,
            data: {},
          },
    );
    setNotice('');
    setTab('general');
  }
  function setData(key: string, value: unknown) {
    setEditing((e) => (e ? { ...e, data: { ...e.data, [key]: value } } : null));
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    try {
      const { id, ...rest } = editing;
      await api(resource, 'POST', {
        ...(id ? editing : rest),
        publish_media: singleton || editing.published,
        media_updates: assets
          .filter((a) => JSON.stringify(editing.data).includes(`/api/media/${a.id}`))
          .map((a) => ({ id: a.id, alt: String(a.data.alt || '') })),
      });
      await refresh();
      setEditing(null);
      setNotice('Changes saved. Published content refreshes automatically.');
    } catch (error) {
      setNotice((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!deleting) return;
    setBusy(true);
    try {
      await api(`${resource}?id=${deleting.id}`, 'DELETE');
      if (inbox) window.dispatchEvent(new Event('portfolio:inbox-updated'));
      await refresh();
      setDeleting(null);
      setNotice('Record deleted.');
    } catch (error) {
      setNotice((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function duplicate(row: Row) {
    setBusy(true);
    try {
      const rest = {
        title: row.title,
        title_fr: row.title_fr,
        description: row.description,
        description_fr: row.description_fr,
      };
      await api(resource, 'POST', {
        ...rest,
        title: `${row.title} (copy)`,
        published: false,
        sort_order: rows.length,
        data: {
          ...row.data,
          ...(resource === 'projects'
            ? { slug: `${row.data.slug}-copy-${Date.now().toString(36)}` }
            : {}),
        },
      });
      await refresh();
      setNotice('Draft copy created.');
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function move(row: Row, delta: number) {
    const index = rows.findIndex((r) => r.id === row.id),
      other = rows[index + delta];
    if (!other) return;
    setBusy(true);
    try {
      await api(resource, 'POST', { ...row, sort_order: index + delta });
      await api(resource, 'POST', { ...other, sort_order: index });
      await refresh();
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function messageStatus(row: Row, status: string) {
    setBusy(true);
    try {
      await api(resource, 'POST', { id: row.id, status });
      window.dispatchEvent(new Event('portfolio:inbox-updated'));
      await refresh();
      setPreview((p) => (p?.id === row.id ? { ...p, status } : p));
      setNotice('Message updated.');
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function upload(files: FileList | File[] | null) {
    if (!files?.length) return;
    setBusy(true);
    let count = 0;
    try {
      for (const raw of Array.from(files)) {
        await uploadFile(raw);
        count++;
      }
      setNotice(
        `${count} file(s) uploaded privately. Edit a file to add alt text and publish it before using it publicly.`,
      );
    } catch (e) {
      setNotice(`${count} file(s) uploaded. ${(e as Error).message}`);
    } finally {
      await refresh();
      setBusy(false);
    }
  }
  function renderField(f: EditorField) {
    const value = editing?.data[f.key];
    const shared = { id: `field-${f.key}`, disabled: busy };
    if (f.type === 'checkbox')
      return (
        <label className="checkbox-field" key={f.key}>
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => setData(f.key, e.target.checked)}
            {...shared}
          />
          {f.label}
        </label>
      );
    if (f.type === 'asset' || f.type === 'gallery') {
      return (
        <AssetField
          key={f.key}
          field={f}
          value={value}
          assets={assets}
          pdf={resource === 'resumes'}
          disabled={busy}
          onChange={(value) => setData(f.key, value)}
          onBusy={setBusy}
          onUploaded={(asset) =>
            setAssets((current) => [...current.filter((a) => a.id !== asset.id), asset])
          }
          onAlt={(id, alt) =>
            setAssets((current) =>
              current.map((a) => (a.id === id ? { ...a, data: { ...a.data, alt } } : a)),
            )
          }
        />
      );
    }
    return (
      <label
        className={`form-field ${f.type === 'textarea' || f.type === 'list' ? 'field-wide' : ''}`}
        key={f.key}
      >
        {f.label}
        {f.type === 'select' ? (
          <select
            {...shared}
            value={String(value || '')}
            onChange={(e) => setData(f.key, e.target.value)}
          >
            <option value="">Select…</option>
            {f.options?.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : f.type === 'textarea' || f.type === 'list' ? (
          <textarea
            {...shared}
            rows={f.type === 'list' ? 4 : 6}
            value={f.type === 'list' ? strings(value).join('\n') : String(value || '')}
            onChange={(e) =>
              setData(f.key, f.type === 'list' ? e.target.value.split('\n') : e.target.value)
            }
          />
        ) : (
          <input
            {...shared}
            type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
            value={String(value ?? '')}
            onChange={(e) =>
              setData(f.key, f.type === 'number' ? Number(e.target.value) : e.target.value)
            }
          />
        )}
        <small>
          {f.hint || (f.type === 'textarea' ? 'Markdown supported. Raw HTML is not rendered.' : '')}
        </small>
      </label>
    );
  }
  if (resource === 'resumes') return <ResumeManager rows={rows} initialError={initialError} />;
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <p className="section-kicker">
            <span /> CONTENT MANAGEMENT
          </p>
          <h1>{sectionNames[resource]}</h1>
          <p className="muted">
            {singleton
              ? 'Keep your public information up to date.'
              : inbox
                ? 'Conversations and opportunities, in one place.'
                : media
                  ? 'Your images, diagrams, and CVs. Private until published.'
                  : logs
                    ? 'A database-backed record of content changes.'
                    : `${rows.length} records · Manage, organize, and publish your content.`}
          </p>
        </div>
        {!inbox && !logs && !media && !singleton && (
          <Button onClick={() => edit()}>
            <Plus size={16} />
            Add {resource === 'projects' ? 'project' : 'record'}
          </Button>
        )}
      </div>
      {notice && (
        <div className="admin-notice" role="status">
          <span>{notice}</span>
          <button aria-label="Dismiss notification" onClick={() => setNotice('')}>
            <X size={16} />
          </button>
        </div>
      )}
      {singleton ? (
        <div className="panel singleton-summary">
          <h2>
            {resource === 'profiles'
              ? String(rows[0]?.data.name || 'Your profile')
              : String(rows[0]?.data.title || 'Website settings')}
          </h2>
          <p>
            {resource === 'profiles'
              ? String(rows[0]?.data.biography || '')
              : String(rows[0]?.data.description || '')}
          </p>
          <Button onClick={() => edit(rows[0])}>
            <Pencil size={15} />
            Edit {resource === 'profiles' ? 'profile' : 'settings'}
          </Button>
        </div>
      ) : (
        <>
          {media && (
            <label
              className="upload-zone"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (!busy) void upload(e.dataTransfer.files);
              }}
            >
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,application/pdf"
                disabled={busy}
                onChange={(e) => {
                  void upload(e.target.files);
                  e.target.value = '';
                }}
              />
              {busy ? <LoaderCircle className="spin" /> : <Upload />}
              <strong>{busy ? 'Uploading…' : 'Drop files here or click to browse'}</strong>
              <span>JPEG, PNG, WebP, PDF · Images compressed automatically · 4 MB per upload</span>
            </label>
          )}
          <div className="admin-toolbar">
            <label className="search-box">
              <Search size={16} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${sectionNames[resource].toLowerCase()}…`}
                aria-label="Search records"
              />
            </label>
            {!logs && (
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="all">All statuses</option>
                {(inbox ? ['unread', 'read', 'archived'] : ['published', 'draft']).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            )}
            <span className="muted small">{filtered.length} results</span>
          </div>
          {media ? (
            <div className="media-grid">
              {filtered.map((r) => (
                <article key={r.id} className="media-card">
                  <a
                    href={field(r, 'url')}
                    target="_blank"
                    rel="noreferrer"
                    className="media-preview"
                  >
                    {r.data.mime === 'application/pdf' ? (
                      <FileText size={40} />
                    ) : (
                      <Image
                        src={field(r, 'url')}
                        alt={field(r, 'alt') || r.title}
                        width={400}
                        height={240}
                        unoptimized
                      />
                    )}
                  </a>
                  <div>
                    <h3>{r.title}</h3>
                    <p>
                      {Math.round(Number(r.data.size) / 1024)} KB ·{' '}
                      {r.published ? 'Public' : 'Private'}
                    </p>
                    <div className="table-actions">
                      <button title="Edit name, alt text and visibility" onClick={() => edit(r)}>
                        <Pencil size={15} />
                      </button>
                      <button
                        title="Copy file URL"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(
                              new URL(field(r, 'url'), location.origin).href,
                            );
                            setNotice('File URL copied.');
                          } catch {
                            setNotice('Could not access the clipboard.');
                          }
                        }}
                      >
                        <Copy size={15} />
                      </button>
                      <button title="Delete unused file" onClick={() => setDeleting(r)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{inbox ? 'Sender' : logs ? 'Action' : 'Title'}</th>
                    <th>{inbox ? 'Subject' : logs ? 'Resource' : 'Status'}</th>
                    <th>{logs ? 'Date' : 'Details'}</th>
                    {!logs && <th className="actions-heading">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <strong>{inbox ? r.name : logs ? r.action : r.title}</strong>
                        {inbox && <small>{r.email}</small>}
                        {!inbox && !logs && <small>{r.title_fr}</small>}
                      </td>
                      <td>
                        {inbox ? (
                          <span
                            className={`status-badge ${r.status === 'unread' ? 'published' : ''}`}
                          >
                            {r.status}
                          </span>
                        ) : logs ? (
                          r.resource
                        ) : (
                          <span className={`status-badge ${r.published ? 'published' : ''}`}>
                            {r.published ? 'Published' : 'Draft'}
                          </span>
                        )}
                      </td>
                      <td className="muted">
                        {inbox
                          ? r.subject
                          : logs
                            ? new Date(r.created_at!).toLocaleString('en-GB', {
                                timeZone: 'Africa/Casablanca',
                              })
                            : String(
                                r.data.category || r.data.organization || r.data.language || '—',
                              )}
                      </td>
                      {!logs && (
                        <td>
                          <div className="table-actions">
                            {inbox ? (
                              <>
                                <button
                                  title="Read message"
                                  disabled={busy}
                                  onClick={() => {
                                    setPreview(r);
                                    if (r.status === 'unread') void messageStatus(r, 'read');
                                  }}
                                >
                                  <Mail size={15} />
                                </button>
                                {r.status === 'unread' && (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    className="mark-message-read"
                                    aria-label={`Mark message from ${r.name || r.email || 'sender'} as read`}
                                    onClick={() => messageStatus(r, 'read')}
                                  >
                                    <Check size={15} /> Mark as read
                                  </button>
                                )}
                                <button
                                  title="Archive"
                                  disabled={busy}
                                  onClick={() => messageStatus(r, 'archived')}
                                >
                                  <Archive size={15} />
                                </button>
                              </>
                            ) : (
                              <>
                                <button title="Edit" onClick={() => edit(r)}>
                                  <Pencil size={15} />
                                </button>
                                {resource === 'projects' && (
                                  <>
                                    <button title="Preview" onClick={() => setPreview(r)}>
                                      <Eye size={15} />
                                    </button>
                                    <button
                                      title="Duplicate as draft"
                                      disabled={busy}
                                      onClick={() => duplicate(r)}
                                    >
                                      <Copy size={15} />
                                    </button>
                                  </>
                                )}
                                <button
                                  title="Move up"
                                  disabled={busy || rows.indexOf(r) === 0}
                                  onClick={() => move(r, -1)}
                                >
                                  <ChevronUp size={15} />
                                </button>
                                <button
                                  title="Move down"
                                  disabled={busy || rows.indexOf(r) === rows.length - 1}
                                  onClick={() => move(r, 1)}
                                >
                                  <ChevronDown size={15} />
                                </button>
                              </>
                            )}
                            <button title="Delete" onClick={() => setDeleting(r)}>
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {filtered.length === 0 && (
            <div className="empty-state">
              {media ? <ImageIcon /> : inbox ? <Mail /> : <FileText />}
              <h3>No records to display</h3>
              <p>
                {search
                  ? 'Try a different search.'
                  : inbox
                    ? 'New contact messages will appear here.'
                    : logs
                      ? 'Changes will appear here when you edit content.'
                      : 'Add your first record to get started.'}
              </p>
            </div>
          )}
        </>
      )}
      <Dialog
        open={!!editing}
        onOpenChange={(open) => {
          if (!open && !busy) setEditing(null);
        }}
      >
        <DialogContent
          title={`${editing?.id ? 'Edit' : 'Create'} ${singleton ? sectionNames[resource].toLowerCase() : 'record'}`}
          className="editor-dialog"
        >
          {editing && (
            <form onSubmit={save}>
              <div className="editor-tabs">
                <button
                  type="button"
                  className={tab === 'general' ? 'selected' : ''}
                  onClick={() => setTab('general')}
                >
                  General
                </button>
                {!singleton && (
                  <button
                    type="button"
                    className={tab === 'details' ? 'selected' : ''}
                    onClick={() => setTab('details')}
                  >
                    Content
                  </button>
                )}
                {fields.some((f) => f.type === 'asset' || f.type === 'gallery') && (
                  <button
                    type="button"
                    className={tab === 'images' ? 'selected' : ''}
                    onClick={() => setTab('images')}
                  >
                    <ImageIcon size={15} /> Images & files
                  </button>
                )}
              </div>
              {tab !== 'images' &&
                fields.some((f) => f.type === 'asset' || f.type === 'gallery') && (
                  <button
                    type="button"
                    className="editor-image-shortcut"
                    onClick={() => setTab('images')}
                  >
                    <ImageIcon size={20} />
                    <span>
                      <strong>
                        {resource === 'projects'
                          ? 'Add project screenshots & cover'
                          : resource === 'profiles'
                            ? 'Add your profile photo'
                            : 'Add images & files'}
                      </strong>
                      <small>Upload from your computer or choose from your library</small>
                    </span>
                    <Plus size={18} />
                  </button>
                )}
              {tab === 'images' ? (
                <div className="editor-fields">
                  {fields
                    .filter((f) => f.type === 'asset' || f.type === 'gallery')
                    .map(renderField)}
                </div>
              ) : singleton ? (
                <div className="editor-fields">
                  {fields
                    .filter((f) => f.type !== 'asset' && f.type !== 'gallery')
                    .map(renderField)}
                </div>
              ) : tab === 'general' ? (
                <div className="editor-fields">
                  <label className="form-field">
                    Title · English
                    <input
                      required
                      maxLength={200}
                      value={editing.title}
                      onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    />
                  </label>
                  <label className="form-field">
                    Title · French
                    <input
                      value={editing.title_fr || ''}
                      onChange={(e) => setEditing({ ...editing, title_fr: e.target.value })}
                    />
                  </label>
                  <label className="form-field field-wide">
                    Description · English
                    <textarea
                      rows={4}
                      value={editing.description || ''}
                      onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                    />
                  </label>
                  <label className="form-field field-wide">
                    Description · French
                    <textarea
                      rows={4}
                      value={editing.description_fr || ''}
                      onChange={(e) => setEditing({ ...editing, description_fr: e.target.value })}
                    />
                  </label>
                  <label className="checkbox-field">
                    <input
                      type="checkbox"
                      checked={editing.published}
                      onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                    />
                    {media
                      ? 'Make this file publicly accessible'
                      : 'Published on the public portfolio'}
                  </label>
                  <label className="form-field">
                    Display order
                    <input
                      type="number"
                      min={0}
                      value={editing.sort_order}
                      onChange={(e) =>
                        setEditing({ ...editing, sort_order: Number(e.target.value) })
                      }
                    />
                  </label>
                </div>
              ) : (
                <div className="editor-fields">
                  {fields
                    .filter((f) => f.type !== 'asset' && f.type !== 'gallery')
                    .map(renderField)}
                </div>
              )}
              <div className="editor-footer">
                <p className="muted small">
                  {singleton
                    ? 'Saving publishes your changes and selected files.'
                    : editing.published
                      ? 'Saving publishes this record and its selected files.'
                      : 'Drafts are only visible to administrators.'}
                </p>
                <Button type="submit" disabled={busy}>
                  {busy ? <LoaderCircle className="spin" size={16} /> : <Save size={16} />}Save
                  changes
                </Button>
              </div>
              {notice && (
                <p className="form-error" role="status">
                  {notice}
                </p>
              )}
            </form>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={!!deleting} onOpenChange={(open) => !open && !busy && setDeleting(null)}>
        <DialogContent
          title="Delete this record?"
          description="This action cannot be undone. Files in use cannot be deleted."
        >
          <p className="delete-name">{deleting?.title || deleting?.subject}</p>
          <div className="dialog-actions">
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button disabled={busy} onClick={remove}>
              <Trash2 size={15} />
              {busy ? 'Deleting…' : 'Delete permanently'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={!!preview} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent
          title={inbox ? preview?.subject || 'Message' : preview?.title || 'Project preview'}
          className="preview-dialog"
        >
          {preview &&
            (inbox ? (
              <div className="message-detail">
                <p className="muted">
                  {preview.name} · {preview.email}
                </p>
                <time className="small muted">
                  {new Date(preview.created_at!).toLocaleString('en-GB', {
                    timeZone: 'Africa/Casablanca',
                  })}
                </time>
                <p className="message-body">{preview.message}</p>
                <div className="dialog-actions">
                  <Button asChild>
                    <a
                      href={`mailto:${preview.email}?subject=${encodeURIComponent(`Re: ${preview.subject}`)}`}
                    >
                      <Mail size={15} />
                      Reply by email
                    </a>
                  </Button>
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() =>
                      messageStatus(preview, preview.status === 'unread' ? 'read' : 'unread')
                    }
                  >
                    <Check size={15} />
                    Mark {preview.status === 'unread' ? 'read' : 'unread'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="prose">
                <span className="badge">
                  Private preview · {preview.published ? 'Published' : 'Draft'}
                </span>
                <p>{preview.description}</p>
                {field(preview, 'cover') && (
                  <Image
                    src={field(preview, 'cover')}
                    alt={preview.title}
                    width={800}
                    height={400}
                    unoptimized
                  />
                )}
                {['overview', 'problem', 'solution', 'challenges', 'lessons'].map(
                  (key) =>
                    field(preview, key) && (
                      <section key={key}>
                        <h3>{key}</h3>
                        <ReactMarkdown>{field(preview, key)}</ReactMarkdown>
                      </section>
                    ),
                )}
                <ul>
                  {strings(preview.data.features).map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
            ))}
        </DialogContent>
      </Dialog>
    </>
  );
}
