import React, { useEffect, useRef, useState } from 'react';

import BookCallButton from './BookCallButton';

/**
 * A floating Book a call that is there whenever no other one is.
 *
 * Blocks that already carry a section-level call to action mark themselves
 * with `data-sticky-cta-hide` (the hero, the founders intro, the closing
 * band; on a case study also its "At a glance" card). The buttons inside
 * individual cards do not count: hiding for each would make the bar flicker
 * all the way down the grid.
 *
 * The bar shows once the first marked block has scrolled away, and hides
 * while any of them is on screen or once the reader is past the last one, so
 * it never doubles up with a section's own button and never covers the
 * footer's contact form.
 *
 * Hidden means `invisible`, which also takes it out of the tab order and the
 * accessibility tree. On phones it stops short of the right edge, where the
 * site's chat bubble sits.
 */
const StickyBookCall: React.FC<{ prompt?: string }> = ({
  prompt = 'Have a product to build?',
}) => {
  const [visible, setVisible] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const markers = Array.from(
        document.querySelectorAll('[data-sticky-cta-hide]')
      );
      const first = markers[0];
      const last = markers[markers.length - 1];
      if (!first || !last) return setVisible(false);
      const vh = window.innerHeight;
      const onScreen = (el: Element) => {
        const r = el.getBoundingClientRect();
        return r.bottom > 0 && r.top < vh;
      };
      setVisible(
        first.getBoundingClientRect().bottom <= 0 &&
          last.getBoundingClientRect().top >= vh &&
          !markers.some(onScreen)
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // While the bar is up, a control that takes keyboard focus underneath it is
  // scrolled clear (WCAG 2.4.11). This is done per focus rather than with
  // scroll-padding: the site snaps the page to its sections, and changing
  // scroll-padding re-snaps it, which would move the page and toggle the bar
  // again in a loop.
  useEffect(() => {
    if (!visible) return;
    const onFocus = (e: FocusEvent) => {
      const bar = barRef.current;
      const target = e.target;
      if (!bar || !(target instanceof Element) || bar.contains(target)) return;
      const overlap =
        target.getBoundingClientRect().bottom - bar.getBoundingClientRect().top;
      if (overlap > -8) window.scrollBy(0, overlap + 24);
    };
    document.addEventListener('focusin', onFocus);
    return () => document.removeEventListener('focusin', onFocus);
  }, [visible]);

  return (
    <div
      ref={barRef}
      className={`fixed bottom-3 left-3 right-[88px] z-20 transition-[opacity,transform,visibility] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-[opacity,visibility] sm:bottom-6 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 ${
        visible
          ? 'visible translate-y-0 opacity-100'
          : 'invisible translate-y-4 opacity-0 motion-reduce:translate-y-0'
      }`}
      aria-hidden={!visible}
    >
      <div className='flex items-center justify-between gap-6 rounded-full bg-[#1d1d1d] p-1.5 shadow-lg ring-1 ring-white/10 sm:py-2 sm:pl-5 sm:pr-2'>
        {/* On phones there is no room for the prompt beside the button
            without truncating it, so the bar is the button alone. */}
        <p className='hidden whitespace-nowrap text-base font-semibold text-white sm:block'>
          {prompt}
        </p>
        <BookCallButton
          location='sticky'
          className='w-full justify-center sm:w-auto sm:shrink-0'
          tabIndex={visible ? 0 : -1}
        />
      </div>
    </div>
  );
};

export default StickyBookCall;
