import { ArrowUpRight } from 'lucide-react';
import React from 'react';

import { BOOKING_URL } from '../../utils/booking';

/**
 * The page's one conversion. Black text on Signal Orange: white on #f97316 is
 * 2.8:1 and fails WCAG AA at this size (DESIGN.md, "Don't"); black is 7.5:1.
 */
const BookCallButton: React.FC<{
  label?: string;
  size?: 'md' | 'lg';
  className?: string;
}> = ({ label = 'Book a call', size = 'md', className = '' }) => (
  <a
    href={BOOKING_URL}
    target='_blank'
    rel='noopener noreferrer'
    className={`group/cta inline-flex items-center justify-center gap-2 rounded-full bg-orange-500 font-semibold text-black transition-[background-color,transform] duration-200 hover:bg-orange-600 active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 ${
      size === 'lg' ? 'px-7 py-4 text-lg' : 'px-5 py-3 text-base'
    } ${className}`}
  >
    {label}
    <ArrowUpRight
      aria-hidden='true'
      className='h-5 w-5 transition-transform duration-200 ease-out group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover/cta:translate-x-0 motion-reduce:group-hover/cta:translate-y-0'
    />
    <span className='sr-only'>(opens Calendly in a new tab)</span>
  </a>
);

export default BookCallButton;
