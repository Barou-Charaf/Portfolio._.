import type { SVGProps } from 'react';

type BrandIconProps = SVGProps<SVGSVGElement> & { size?: number };
// Brand marks are local vector assets: Lucide 1.x focuses on general-purpose UI icons.
export function Github({ size = 24, ...props }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M8 21v-4.2c-3.1-.5-4.5-2.4-4.5-5.1 0-1.5.5-2.8 1.6-3.8-.4-1.1-.3-2.5.2-3.8 1.7 0 3.2.8 4 1.5a11 11 0 0 1 5.4 0c.8-.7 2.3-1.5 4-1.5.5 1.3.6 2.7.2 3.8a5 5 0 0 1 1.6 3.8c0 2.7-1.4 4.6-4.5 5.1V21" />
      <path d="M8 19c-3.5.8-4.2-1.8-5.5-2.5M9 11h.01M15 11h.01" />
    </svg>
  );
}
export function Linkedin({ size = 24, ...props }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M7.5 10.5v7M11.5 17.5v-7m0 3a3 3 0 0 1 6 0v4" />
      <circle cx="7.5" cy="7" r=".8" fill="currentColor" stroke="none" />
    </svg>
  );
}
