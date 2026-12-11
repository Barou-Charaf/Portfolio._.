'use client';
import { useId, useRef, useState } from 'react';
import Image from 'next/image';
import { Upload, ImagePlus, X, ChevronUp, ChevronDown, FileText, LoaderCircle } from 'lucide-react';
import type { EditorField } from '@/lib/admin-config';
import { type ContentRecord, field as valueOf, strings } from '@/lib/types';
import { uploadFile } from '@/lib/upload';

export function AssetField({
  field,
  value,
  assets,
  pdf,
  disabled,
  onChange,
  onBusy,
  onUploaded,
  onAlt,
}: {
  field: EditorField;
  value: unknown;
  assets: ContentRecord[];
  pdf: boolean;
  disabled: boolean;
  onChange: (value: string | string[]) => void;
  onBusy: (busy: boolean) => void;
  onUploaded: (asset: ContentRecord) => void;
  onAlt: (id: string, alt: string) => void;
}) {
  const id = useId(),
    input = useRef<HTMLInputElement>(null),
    lock = useRef(false);
  const [error, setError] = useState(''),
    [progress, setProgress] = useState(''),
    [dragging, setDragging] = useState(false);
  const multiple = field.type === 'gallery';
  const selected = multiple ? strings(value) : value ? [String(value)] : [];
  const accepted = pdf ? 'application/pdf' : 'image/jpeg,image/png,image/webp';
  function update(next: string[]) {
    onChange(multiple ? next : next[0] || '');
  }
  async function upload(files: FileList | null) {
    if (!files?.length || disabled || lock.current) return;
    lock.current = true;
    onBusy(true);
    setError('');
    const batch = Array.from(files).slice(0, multiple ? Math.max(0, 30 - selected.length) : 1);
    let next = multiple ? [...selected] : [];
    try {
      if (!batch.length) throw new Error('A gallery can contain up to 30 images.');
      for (const [index, file] of batch.entries()) {
        if (!accepted.split(',').includes(file.type))
          throw new Error(pdf ? 'Choose a PDF file.' : 'Choose a JPG, PNG, or WebP image.');
        setProgress(`Uploading ${index + 1} of ${batch.length}…`);
        const asset = await uploadFile(file);
        onUploaded(asset);
        next = [...next, valueOf(asset, 'url')];
        update(next);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      lock.current = false;
      onBusy(false);
      setProgress('');
      if (input.current) input.current.value = '';
    }
  }
  return (
    <section className="asset-editor field-wide" aria-labelledby={`${id}-label`}>
      <div className="asset-heading">
        <h3 id={`${id}-label`}>{field.label}</h3>
        <span>
          {multiple ? `${selected.length} / 30 images` : pdf ? 'PDF document' : 'JPG · PNG · WebP'}
        </span>
      </div>
      <div
        className={`asset-dropzone ${dragging ? 'dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void upload(e.dataTransfer.files);
        }}
      >
        {progress ? <LoaderCircle className="spin" size={24} /> : <ImagePlus size={24} />}
        <strong>
          {progress || `Drop ${pdf ? 'a PDF' : multiple ? 'your screenshots' : 'an image'} here`}
        </strong>
        <span>{pdf ? 'Up to 4 MB' : 'Up to 10 MB per image · automatically optimized'}</span>
        <button
          type="button"
          className="button button-outline button-sm"
          disabled={disabled}
          onClick={() => input.current?.click()}
        >
          <Upload size={15} />
          {selected.length && !multiple
            ? 'Replace file'
            : multiple
              ? 'Upload screenshots'
              : pdf
                ? 'Upload PDF'
                : 'Upload image'}
        </button>
        <input
          ref={input}
          type="file"
          accept={accepted}
          multiple={multiple}
          disabled={disabled}
          aria-label={`Upload ${field.label}`}
          className="sr-only"
          onChange={(e) => void upload(e.target.files)}
        />
      </div>
      <label className="form-field asset-library">
        Or choose an existing file
        <select
          disabled={disabled}
          value=""
          onChange={(e) => {
            if (e.target.value) update(multiple ? [...selected, e.target.value] : [e.target.value]);
          }}
        >
          <option value="">Select from media library…</option>
          {assets
            .filter((a) =>
              pdf ? a.data.mime === 'application/pdf' : String(a.data.mime).startsWith('image/'),
            )
            .filter((a) => !selected.includes(valueOf(a, 'url')))
            .map((a) => (
              <option key={a.id} value={valueOf(a, 'url')}>
                {a.title}
                {a.published ? '' : ' · private'}
              </option>
            ))}
        </select>
      </label>
      <div className={`asset-previews ${multiple ? 'asset-gallery' : ''}`}>
        {selected.map((url, index) => {
          const asset = assets.find((a) => valueOf(a, 'url') === url);
          return (
            <div className="asset-preview" key={url}>
              <a
                className="asset-thumbnail"
                href={url}
                target="_blank"
                rel="noreferrer"
                aria-label={`Preview ${asset?.title || field.label}`}
              >
                {pdf ? (
                  <FileText size={40} />
                ) : (
                  <Image
                    src={url}
                    width={480}
                    height={270}
                    alt={asset ? valueOf(asset, 'alt') || asset.title : field.label}
                    unoptimized
                  />
                )}
              </a>
              <div className="asset-preview-info">
                <strong>{asset?.title || 'Selected file'}</strong>
                <small>
                  {asset?.published
                    ? 'Public file'
                    : 'Private · published when you save published content'}
                </small>
                {!pdf && asset && (
                  <label className="form-field">
                    Image description (alt text)
                    <input
                      value={String(asset.data.alt || '')}
                      maxLength={500}
                      disabled={disabled}
                      placeholder="Describe what this image shows"
                      onChange={(e) => onAlt(asset.id, e.target.value)}
                    />
                  </label>
                )}
                <div className="asset-actions">
                  {multiple && (
                    <>
                      <button
                        type="button"
                        className="button button-outline button-sm"
                        aria-label={`Move image ${index + 1} up`}
                        disabled={disabled || index === 0}
                        onClick={() => {
                          const next = [...selected];
                          [next[index - 1], next[index]] = [next[index], next[index - 1]];
                          update(next);
                        }}
                      >
                        <ChevronUp size={15} />
                      </button>
                      <button
                        type="button"
                        className="button button-outline button-sm"
                        aria-label={`Move image ${index + 1} down`}
                        disabled={disabled || index === selected.length - 1}
                        onClick={() => {
                          const next = [...selected];
                          [next[index + 1], next[index]] = [next[index], next[index + 1]];
                          update(next);
                        }}
                      >
                        <ChevronDown size={15} />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className="button button-ghost button-sm"
                    disabled={disabled}
                    onClick={() => update(selected.filter((_, i) => i !== index))}
                  >
                    <X size={15} />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <p className="muted small">
        Uploads are saved privately. Saving published content makes its selected files public.
        Removing a file here keeps it in your media library.
      </p>
    </section>
  );
}
