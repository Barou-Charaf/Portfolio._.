'use client';
import Image from 'next/image';
import { useState } from 'react';
import { Dialog, DialogContent } from './ui/dialog';
export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState<string | null>(null);
  return (
    <>
      <div className="gallery">
        {images.map((src, i) => (
          <button key={src + i} onClick={() => setActive(src)} aria-label={`${title} ${i + 1}`}>
            <Image src={src} width={600} height={400} alt={`${title} ${i + 1}`} unoptimized />
          </button>
        ))}
      </div>
      <Dialog open={!!active} onOpenChange={(open) => !open && setActive(null)}>
        <DialogContent title={title} className="lightbox">
          {active && <Image src={active} width={1400} height={900} alt={title} unoptimized />}
        </DialogContent>
      </Dialog>
    </>
  );
}
