import { useRouter } from 'next/router';
import { useEffect, useLayoutEffect } from 'react';

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

const storageKey = () => {
  const state = window.history.state as { key?: string } | null;
  return `nl-scroll:${window.location.pathname}:${state?.key ?? ''}`;
};

/**
 * Puts the reader back where they were when they return with Back.
 *
 * The browser's own restoration fires on popstate, while the case study is
 * still on screen, so it lands on whatever offset that page allowed and the
 * portfolio then renders around it. Instead, the offset is saved per history
 * entry (Next gives each entry a key) when the reader leaves, and restored in
 * a layout effect when the page mounts again. That runs before any child's
 * passive effect, so the scroll reveals measure from the restored position
 * and nothing the reader returns to is hidden for an entrance.
 *
 * A fresh visit has a new history key, so it never inherits an old offset.
 */
export const useScrollMemory = () => {
  const router = useRouter();

  useIsomorphicLayoutEffect(() => {
    const key = storageKey();
    try {
      const saved = window.sessionStorage.getItem(key);
      if (saved !== null) {
        // The site layout swaps its header bar just after mount, which
        // removes a bar from the flow. Scroll anchoring would then shift the
        // offset to compensate and land the reader off by that bar, so it is
        // paused until the swap is done.
        const root = document.documentElement;
        const previous = root.style.overflowAnchor;
        root.style.overflowAnchor = 'none';
        window.scrollTo(0, Number(saved));
        window.setTimeout(() => {
          root.style.overflowAnchor = previous;
        }, 1000);
      }
    } catch {
      // Storage can be unavailable (private mode, blocked); Back still works.
    }

    const save = () => {
      try {
        window.sessionStorage.setItem(key, String(Math.round(window.scrollY)));
      } catch {
        // See above.
      }
    };
    router.events.on('routeChangeStart', save);
    window.addEventListener('pagehide', save);
    return () => {
      router.events.off('routeChangeStart', save);
      window.removeEventListener('pagehide', save);
    };
    // Runs once per mount: a new history entry remounts the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};
