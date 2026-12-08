import React, { useRef } from 'react';

import { RevealState, useReveal } from './motion';

/** Tailwind classes for each reveal state. 'idle' is the server-rendered, fully visible default. */
export const revealClasses = (state: RevealState, from = 'translate-y-10') =>
  state === 'hidden'
    ? `opacity-0 ${from} print:translate-y-0 print:opacity-100`
    : state === 'shown'
    ? 'translate-x-0 translate-y-0 scale-100 opacity-100 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]'
    : '';

/**
 * A list item that rises into place the first time it scrolls into view.
 * Items already on screen at load never animate; see useReveal.
 */
export const RevealItem: React.FC<{
  delay?: number;
  className?: string;
  children: React.ReactNode;
}> = ({ delay = 0, className = '', children }) => {
  const ref = useRef<HTMLLIElement>(null);
  const state = useReveal(ref, 0.15);
  return (
    <li
      ref={ref}
      className={`${revealClasses(state)} ${className}`}
      style={
        state === 'shown' && delay
          ? { transitionDelay: `${delay}ms` }
          : undefined
      }
    >
      {children}
    </li>
  );
};

/** The same entrance for a block that is not itself a list item. */
export const RevealBlock: React.FC<{
  delay?: number;
  className?: string;
  children: React.ReactNode;
}> = ({ delay = 0, className = '', children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const state = useReveal(ref, 0.15);
  return (
    <div
      ref={ref}
      className={`${revealClasses(state)} ${className}`}
      style={
        state === 'shown' && delay
          ? { transitionDelay: `${delay}ms` }
          : undefined
      }
    >
      {children}
    </div>
  );
};
