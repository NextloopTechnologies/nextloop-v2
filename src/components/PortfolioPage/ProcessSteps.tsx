import React, { useRef } from 'react';

import { useReveal } from './motion';
import { revealClasses } from './Reveal';

type Step = { title: string; body: string };

const EASE = 'ease-[cubic-bezier(0.16,1,0.3,1)]';

/**
 * "How we work": three steps on the brand's orange-to-yellow process line.
 * When the row first scrolls into view the line draws left to right and each
 * step arrives as the line reaches it, so the sequence reads as a sequence.
 * Already on screen, or with reduced motion, it is simply there.
 */
const ProcessSteps: React.FC<{ steps: Step[] }> = ({ steps }) => {
  const ref = useRef<HTMLOListElement>(null);
  const state = useReveal(ref, 0.35);

  const line =
    state === 'hidden'
      ? 'scale-x-0 print:scale-x-100'
      : state === 'shown'
      ? `scale-x-100 transition-transform duration-[1200ms] ${EASE}`
      : '';

  return (
    <ol ref={ref} className='relative grid gap-12 md:grid-cols-3 md:gap-10'>
      <span
        aria-hidden='true'
        className={`absolute left-0 right-0 top-[7px] hidden h-[3px] origin-left rounded-full bg-gradient-to-r from-[#f97316] via-[#facc15] to-[#fde047] md:block ${line}`}
      />
      {steps.map((s, i) => {
        // Each step lands as the drawing line reaches its node.
        const delay =
          state === 'shown'
            ? { transitionDelay: `${150 + i * 330}ms` }
            : undefined;
        return (
          <li
            key={s.title}
            className={`relative flex flex-col gap-4 md:pt-12 ${revealClasses(
              state,
              'translate-y-6'
            )}`}
            style={delay}
          >
            <span
              aria-hidden='true'
              className='absolute left-0 top-0 hidden h-[17px] w-[17px] rounded-full bg-black ring-[3px] ring-orange-500 md:block'
            />
            <span
              aria-hidden='true'
              className='text-5xl font-bold leading-none tracking-tight text-white/25 tabular-nums'
            >
              {i + 1}
            </span>
            <h3 className='text-balance text-2xl font-semibold leading-snug'>
              {s.title}
            </h3>
            <p className='max-w-[42ch] leading-relaxed text-gray-300'>
              {s.body}
            </p>
          </li>
        );
      })}
    </ol>
  );
};

export default ProcessSteps;
