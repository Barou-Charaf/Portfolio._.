'use client';

import { useEffect, useRef } from 'react';

export function TypingHeading({ text }: { text: string }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const visualRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const heading = headingRef.current;
    const visual = visualRef.current;
    if (!heading || !visual) return;
    visual.textContent = text;
    delete heading.dataset.typing;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || !('IntersectionObserver' in window)) return;

    const letters = Array.from(text);
    const delay = Math.min(55, 1500 / Math.max(letters.length, 1));
    let timer: number | undefined;
    let started = false;
    let index = 0;

    const finish = () => {
      window.clearTimeout(timer);
      visual.textContent = text;
      heading.dataset.typing = 'done';
      observer.disconnect();
    };
    const typeNext = () => {
      index += 1;
      visual.textContent = letters.slice(0, index).join('');
      if (index >= letters.length) finish();
      else timer = window.setTimeout(typeNext, delay);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (started || !entries.some((entry) => entry.isIntersecting)) return;
        started = true;
        observer.disconnect();
        heading.dataset.typing = 'typing';
        visual.textContent = '';
        timer = window.setTimeout(typeNext, delay);
      },
      { threshold: 0.35, rootMargin: '0px 0px -24px 0px' },
    );

    // The complete title is rendered on the server. Animate only after hydration.
    heading.dataset.typing = 'waiting';
    observer.observe(heading);
    const onMotionChange = () => {
      if (motion.matches) finish();
    };
    motion.addEventListener('change', onMotionChange);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      motion.removeEventListener('change', onMotionChange);
    };
  }, [text]);

  return (
    <h2 ref={headingRef} className="typing-heading" aria-label={text}>
      {/* Reserve the final line wrapping so typing never moves the content below. */}
      <span className="typing-heading-layout" aria-hidden="true">
        {text}
      </span>
      <span ref={visualRef} className="typing-heading-visual" aria-hidden="true">
        {text}
      </span>
    </h2>
  );
}
