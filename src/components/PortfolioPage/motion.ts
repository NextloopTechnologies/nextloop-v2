import { RefObject, useEffect, useState, useSyncExternalStore } from 'react';

/**
 * Motion rules for the portfolio pages.
 *
 * Two tiers. "Rich" motion (3D tilt, pointer and scroll parallax) runs only on
 * a desktop-width screen with a fine pointer, no Save-Data and more than four
 * CPU cores. Everyone else gets the flat layout. Reduced motion turns off all
 * spatial movement; the page then renders exactly as the server sent it.
 *
 * Both tiers start false on the server and on first paint, so hydration
 * matches and the page is fully visible before any script runs.
 */

/** Natural deceleration for arrivals. */
export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const RICH_QUERY = '(min-width: 1024px) and (hover: hover) and (pointer: fine)';

type NavigatorHints = Navigator & {
  connection?: { saveData?: boolean };
  deviceMemory?: number;
};

const capableDevice = () => {
  const nav = navigator as NavigatorHints;
  if (nav.connection?.saveData) return false;
  if ((nav.hardwareConcurrency ?? 8) <= 4) return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false;
  return true;
};

/*
 * One shared store for both tiers. Every animated component on the page reads
 * from it, so there is one pair of media-query listeners in total instead of
 * one per component, and a component re-renders after hydration only if its
 * tier actually differs from the server's answer (false). On a phone the 3D
 * tier stays false, so the frames and cards never re-render for it at all.
 */
const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

const subscribe = (onChange: () => void) => {
  const queries = [REDUCED_QUERY, RICH_QUERY].map((q) => window.matchMedia(q));
  queries.forEach((mq) => mq.addEventListener('change', onChange));
  return () =>
    queries.forEach((mq) => mq.removeEventListener('change', onChange));
};

const motionAllowedNow = () => !window.matchMedia(REDUCED_QUERY).matches;
const richMotionNow = () =>
  motionAllowedNow() &&
  window.matchMedia(RICH_QUERY).matches &&
  capableDevice();
const serverValue = () => false;

/** True when movement is allowed at all. */
export const useMotionAllowed = (): boolean =>
  useSyncExternalStore(subscribe, motionAllowedNow, serverValue);

/** True when the 3D tier may run. Re-evaluates on resize and input change. */
export const useRichMotion = (): boolean =>
  useSyncExternalStore(subscribe, richMotionNow, serverValue);

export type RevealState = 'idle' | 'hidden' | 'shown';

/**
 * Entrance state for an element that should arrive as it scrolls into view.
 * Stays 'idle' (fully visible) unless motion is allowed AND the element starts
 * below the fold, so nothing already on screen ever blinks out.
 *
 * `amount` is how far up the screen the element's top must come, as a share
 * of the viewport height (capped at 20%). It is deliberately not a share of
 * the element: an element taller than the screen allows (large text, a short
 * landscape phone) could then never qualify and would stay invisible.
 */
export const useReveal = (
  ref: RefObject<Element | null>,
  amount = 0.2
): RevealState => {
  const allowed = useMotionAllowed();
  const [state, setState] = useState<RevealState>('idle');

  useEffect(() => {
    const el = ref.current;
    if (!allowed || !el || !('IntersectionObserver' in window)) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    setState('hidden');
    const inset = Math.round(Math.min(Math.max(amount, 0), 0.2) * 100);
    let done = false;
    const stop = () => {
      done = true;
      io.disconnect();
      window.removeEventListener('scrollend', onScrollEnd);
      window.removeEventListener('beforeprint', reveal);
    };
    const show = () => {
      if (done) return;
      stop();
      // Two frames: one to commit the hidden state, one to transition out of it.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => setState('shown'))
      );
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) show();
      },
      { threshold: 0, rootMargin: `0px 0px -${inset}% 0px` }
    );
    // A backstop for an observer that never calls back (a blocked or broken
    // script, a throttled background tab): once scrolling stops, anything that
    // has reached the trigger line is shown, so content is never left hidden.
    const onScrollEnd = () => {
      if (
        el.getBoundingClientRect().top <
        window.innerHeight * (1 - inset / 100)
      )
        show();
    };
    // Printing shows the page as it is, so reveal anything not yet reached.
    const reveal = () => {
      stop();
      setState('shown');
    };
    io.observe(el);
    window.addEventListener('scrollend', onScrollEnd, { passive: true });
    window.addEventListener('beforeprint', reveal);
    return stop;
  }, [allowed, amount, ref]);

  return state;
};
