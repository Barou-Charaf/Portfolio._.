'use client';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
export function Reveal({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -35px 0px' }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}
export function Ambient() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        ref.current?.style.setProperty('--mx', `${e.clientX}px`);
        ref.current?.style.setProperty('--my', `${e.clientY}px`);
      });
    };
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div ref={ref} className="ambient" aria-hidden="true">
      <div className="spotlight" />
      {Array.from({ length: 22 }, (_, i) => (
        <i
          key={i}
          className="particle"
          style={{
            left: `${(i * 43 + 7) % 100}%`,
            top: `${(i * 31 + 11) % 100}%`,
            animationDelay: `${i % 7}s`,
            animationDuration: `${8 + (i % 6)}s`,
          }}
        />
      ))}
      <div className="wireframe wireframe-one">
        <span />
        <span />
        <span />
      </div>
      <div className="wireframe wireframe-two">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
