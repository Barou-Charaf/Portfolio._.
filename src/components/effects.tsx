'use client';
import { useEffect, useRef } from 'react';

// Content is visible in the server HTML. Only off-screen content receives a
// short transform animation, so hydration can never leave a section invisible.
export function Reveal({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (
      !element ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    )
      return;
    if (element.getBoundingClientRect().top < window.innerHeight) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          element.animate([{ transform: 'translateY(10px)' }, { transform: 'translateY(0)' }], {
            duration: 240,
            easing: 'ease-out',
          });
          observer.disconnect();
        }
      },
      { rootMargin: '80px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
function Wireframe({ className }: { className: string }) {
  return (
    <svg
      className={`wire-object ${className}`}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
    >
      <path d="M60 6 103 31 113 78 76 111 28 99 7 53 60 6ZM60 6 76 111M60 6 28 99M103 31 28 99M103 31 7 53M103 31 76 111M113 78 7 53M113 78 60 6M113 78 28 99M7 53 76 111" />
    </svg>
  );
}
export function Ambient() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current,
      hero = element?.parentElement;
    if (
      !element ||
      !hero ||
      !matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches
    )
      return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = hero.getBoundingClientRect();
        element.style.setProperty('--mx', `${e.clientX - bounds.left}px`);
        element.style.setProperty('--my', `${e.clientY - bounds.top}px`);
      });
    };
    hero.addEventListener('pointermove', move, { passive: true });
    return () => {
      hero.removeEventListener('pointermove', move);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div ref={ref} className="ambient" aria-hidden="true">
      <div className="starfield" />
      <div className="spotlight" />
      {Array.from({ length: 18 }, (_, i) => (
        <i
          key={i}
          className="particle"
          style={{
            left: `${(i * 43 + 7) % 100}%`,
            top: `${(i * 31 + 11) % 100}%`,
            animationDelay: `${i % 7}s`,
            animationDuration: `${12 + (i % 6)}s`,
          }}
        />
      ))}
      <Wireframe className="wire-one" />
      <Wireframe className="wire-two" />
      <Wireframe className="wire-three" />
    </div>
  );
}
