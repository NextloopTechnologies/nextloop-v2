import { useReducedMotion } from 'framer-motion';
import { RefObject, useEffect, useState } from 'react';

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

/** True when movement is allowed at all. */
export const useMotionAllowed = (): boolean => {
  const reduced = useReducedMotion();
  const [allowed, setAllowed] = useState(false);
  useEffect(() => setAllowed(!reduced), [reduced]);
  return allowed;
};

/** True when the 3D tier may run. Re-evaluates on resize and input change. */
export const useRichMotion = (): boolean => {
  const allowed = useMotionAllowed();
  const [rich, setRich] = useState(false);
  useEffect(() => {
    if (!allowed) {
      setRich(false);
      return;
    }
    const mq = window.matchMedia(RICH_QUERY);
    const update = () => setRich(mq.matches && capableDevice());
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [allowed]);
  return rich;
};

export type RevealState = 'idle' | 'hidden' | 'shown';

/**
 * Entrance state for an element that should arrive as it scrolls into view.
 * Stays 'idle' (fully visible) unless motion is allowed AND the element starts
 * below the fold, so nothing already on screen ever blinks out.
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
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          // Two frames: one to commit the hidden state, one to transition out of it.
          requestAnimationFrame(() =>
            requestAnimationFrame(() => setState('shown'))
          );
          io.disconnect();
        }
      },
      { threshold: amount }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [allowed, amount, ref]);

  return state;
};
