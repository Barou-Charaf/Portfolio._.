'use client';

import { useRef, useState } from 'react';
import { FileText, LoaderCircle, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { uploadFile } from '@/lib/upload';
import { type ContentRecord, type Locale, field } from '@/lib/types';

function ResumeCard({ language, initial }: { language: Locale; initial?: ContentRecord }) {
  const label = language === 'en' ? 'English CV' : 'French CV';
  const [record, setRecord] = useState(initial);
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState(initial ? field(initial, 'url') : '');
  const [filename, setFilename] = useState('');
  const [published, setPublished] = useState(initial?.published ?? true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const lock = useRef(false);
  const input = useRef<HTMLInputElement>(null);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setNotice('');
    try {
      let nextUrl = url;
      if (file) {
        const asset = await uploadFile(file);
        nextUrl = field(asset, 'url');
        setUrl(nextUrl);
        setFilename(file.name);
        setFile(null);
        if (input.current) input.current.value = '';
      }
      if (!nextUrl) throw new Error('Choose a PDF first.');
      const response = await fetch('/api/admin/resumes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(record?.id ? { id: record.id } : {}),
          title: label,
          title_fr: language === 'en' ? 'CV anglais' : 'CV français',
          description: record?.description || '',
          description_fr: record?.description_fr || '',
          sort_order: record?.sort_order ?? (language === 'en' ? 0 : 1),
          published,
          publish_media: published,
          data: { language, url: nextUrl, active: true },
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not save this CV.');
      setRecord(result.data);
      setNotice(
        `${label} ${published ? 'published — its download is now available.' : 'saved as a draft.'}`,
      );
    } catch (error) {
      setNotice((error as Error).message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <form className="panel" onSubmit={save} aria-label={label} style={{ padding: 24, minWidth: 0 }}>
      <h2>
        <FileText size={22} /> {label}
      </h2>
      <p className="muted">
        {language === 'en' ? 'English version' : 'Version française'} · PDF, up to 4 MB
      </p>
      <p className="status-badge">
        {record ? (record.published ? 'Published' : 'Draft') : 'Not uploaded'}
      </p>
      {record && field(record, 'url') && (
        <p>
          <a href={field(record, 'url')} target="_blank" rel="noreferrer">
            View saved {label}
          </a>
        </p>
      )}
      <label className="form-field">
        {url ? `Replace ${label} PDF` : `Upload ${label} PDF`}
        <input
          ref={input}
          type="file"
          accept="application/pdf,.pdf"
          disabled={busy}
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            setNotice('');
            setFile(null);
            if (!chosen) return;
            if (chosen.type !== 'application/pdf' || chosen.size > 4 * 1024 * 1024) {
              setNotice('Choose a PDF file up to 4 MB.');
              event.target.value = '';
              return;
            }
            setFile(chosen);
          }}
        />
      </label>
      {(file || filename) && <p style={{ overflowWrap: 'anywhere' }}>{file?.name || filename}</p>}
      <label className="checkbox-field">
        <input
          type="checkbox"
          checked={published}
          disabled={busy}
          onChange={(event) => setPublished(event.target.checked)}
        />
        Enable public {language === 'en' ? 'English' : 'French'} download
      </label>
      <Button type="submit" disabled={busy || (!file && !url)}>
        {busy ? <LoaderCircle size={16} className="spin" /> : <Save size={16} />}
        {busy ? 'Saving…' : `Save ${label}`}
      </Button>
      {notice && <p role="status">{notice}</p>}
    </form>
  );
}

export function ResumeManager({
  rows,
  initialError,
}: {
  rows: ContentRecord[];
  initialError?: string;
}) {
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <h1>Resumes</h1>
          <p className="muted">
            Upload and save each language separately. Updating one CV keeps the other unchanged.
          </p>
        </div>
      </div>
      {initialError && (
        <p role="alert" className="admin-notice">
          {initialError}
        </p>
      )}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
          gap: 24,
        }}
      >
        {(['en', 'fr'] as const).map((language) => (
          <ResumeCard
            key={language}
            language={language}
            initial={
              rows.find((row) => row.data.language === language && row.data.active === true) ||
              rows.find((row) => row.data.language === language)
            }
          />
        ))}
      </div>
    </>
  );
}
