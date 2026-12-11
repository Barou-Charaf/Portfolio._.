export async function compressImage(file: File): Promise<File> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return file;
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', 0.86),
    );
    return blob && blob.size < file.size
      ? new File([blob], file.name.replace(/\.[^.]+$/, '.webp'), { type: 'image/webp' })
      : file;
  } finally {
    bitmap.close();
  }
}

export async function uploadFile(raw: File) {
  if (raw.size > 10 * 1024 * 1024) throw new Error(`${raw.name}: original file exceeds 10 MB`);
  const file = await compressImage(raw);
  if (file.size > 4 * 1024 * 1024)
    throw new Error(`${raw.name}: file must be under 4 MB after compression`);
  const form = new FormData();
  form.set('file', file);
  const response = await fetch('/api/admin/upload', { method: 'POST', body: form });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Upload failed. Please try again.');
  return result.data as import('./types').ContentRecord;
}
