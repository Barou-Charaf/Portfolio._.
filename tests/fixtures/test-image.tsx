import type { ImgHTMLAttributes } from 'react';
// The editor test exercises upload controls; image optimization belongs to Next.
export default function TestImage({
  unoptimized: _unoptimized,
  ...props
}: ImgHTMLAttributes<HTMLImageElement> & { unoptimized?: boolean }) {
  void _unoptimized;
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...props} alt={props.alt || ''} />;
}
