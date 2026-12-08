import { animate } from 'framer-motion';
import React, { useEffect, useRef, useState } from 'react';

import { EASE_OUT, useMotionAllowed } from './motion';

/** "10,000 pages" → { prefix: '', number: 10000, decimals: 0, commas: true, suffix: ' pages' } */
const parse = (value: string) => {
  const m = value.match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  const [, prefix = '', raw = '', suffix = ''] = m;
  const number = Number(raw.replace(/,/g, ''));
  if (!Number.isFinite(number) || number === 0) return null;
  // A range such as "30–40%" would count only its first number, so it is
  // shown as is.
  if (/\d/.test(suffix)) return null;
  return {
    prefix,
    suffix,
    number,
    decimals: raw.includes('.') ? raw.split('.')[1]?.length ?? 0 : 0,
    commas: raw.includes(','),
  };
};

/**
 * A result figure that counts up the first time it scrolls into view.
 * The server renders the real value; the count only runs for figures that
 * start below the fold, and never with reduced motion. A hidden copy of the
 * final value holds the width, so the line never reflows while counting.
 */
const CountUp: React.FC<{ value: string }> = ({ value }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const allowed = useMotionAllowed();
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    const parts = parse(value);
    if (!allowed || !el || !parts || !('IntersectionObserver' in window))
      return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    const format = (n: number) => {
      const fixed = n.toFixed(parts.decimals);
      const body = parts.commas
        ? Number(fixed).toLocaleString('en-US', {
            minimumFractionDigits: parts.decimals,
            maximumFractionDigits: parts.decimals,
          })
        : fixed;
      return `${parts.prefix}${body}${parts.suffix}`;
    };

    setShown(format(0));
    let stop: (() => void) | undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        // The count is running, so the backstop below must not cut it short.
        window.removeEventListener('scrollend', onScrollEnd);
        const controls = animate(0, parts.number, {
          duration: 1.4,
          ease: EASE_OUT,
          onUpdate: (n) => setShown(format(n)),
          onComplete: () => setShown(value),
        });
        stop = () => controls.stop();
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    // A printout shows the real figure, never a count caught mid-way or at 0.
    const settle = () => {
      io.disconnect();
      stop?.();
      setShown(value);
    };
    // If the observer never calls back (a blocked or broken script), the
    // figure would sit at 0. Once scrolling stops with it on screen, it shows
    // the real value instead.
    const onScrollEnd = () => {
      if (el.getBoundingClientRect().top < window.innerHeight) settle();
    };
    window.addEventListener('beforeprint', settle);
    window.addEventListener('scrollend', onScrollEnd, { passive: true });
    return () => {
      io.disconnect();
      stop?.();
      window.removeEventListener('beforeprint', settle);
      window.removeEventListener('scrollend', onScrollEnd);
    };
  }, [allowed, value]);

  return (
    <span ref={ref} className='inline-grid'>
      {/* The real value holds the width, and is what prints. */}
      <span
        className='invisible col-start-1 row-start-1 print:visible'
        aria-hidden='true'
      >
        {value}
      </span>
      <span
        className='col-start-1 row-start-1 print:invisible'
        aria-hidden='true'
      >
        {shown}
      </span>
      <span className='sr-only'>{value}</span>
    </span>
  );
};

export default CountUp;
