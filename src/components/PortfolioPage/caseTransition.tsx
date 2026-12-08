import { useRouter } from 'next/router';
import React, { useCallback } from 'react';

/**
 * Card-to-case-study continuity, using the browser's View Transitions API.
 *
 * Clicking through to a case study names the clicked project's device frame
 * `case-visual`; the case study page names its hero frame the same, so the
 * browser morphs one into the other while the rest of the page crossfades.
 * Detail-to-detail ("Next case study") morphs hero to hero the same way.
 *
 * Progressive enhancement only: browsers without the API, reduced motion, and
 * modified clicks (new tab, etc.) get ordinary navigation.
 */

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => Promise<void>) => {
    finished: Promise<void>;
  };
};

/**
 * The browser holds the old frame while the next page loads, so the morph
 * only starts once the route's code is in hand: production prefetches it as
 * links scroll into view, and the click waits briefly for any prefetch still
 * in flight. If the page is still not ready after MAX_WAIT_MS, the frame is
 * released and navigation finishes without the morph.
 */
const PREFETCH_WAIT_MS = 500;
const MAX_WAIT_MS = 1500;

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

export const useCaseLinkTransition = () => {
  const router = useRouter();

  return useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      const doc = document as ViewTransitionDocument;
      const startViewTransition = doc.startViewTransition?.bind(doc);
      if (!startViewTransition) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const href = e.currentTarget.getAttribute('href');
      if (!href) return;

      // Next's Link skips its own navigation when the click is prevented.
      e.preventDefault();

      const source = e.currentTarget
        .closest('[data-case]')
        ?.querySelector<HTMLElement>('[data-case-visual]');

      const start = () => {
        const named =
          !!source && !source.style.getPropertyValue('view-transition-name');
        if (named)
          source.style.setProperty('view-transition-name', 'case-visual');

        const transition = startViewTransition(
          () =>
            new Promise<void>((resolve) => {
              let settled = false;
              const finish = () => {
                if (settled) return;
                settled = true;
                router.events.off('routeChangeComplete', finish);
                router.events.off('routeChangeError', finish);
                // Next fires routeChangeComplete after the new page commits.
                // A short task lets follow-up state (the header's loader)
                // settle. Not requestAnimationFrame: rendering is paused while
                // a view transition's update runs, so frames may never come.
                window.setTimeout(resolve, 30);
              };
              router.events.on('routeChangeComplete', finish);
              router.events.on('routeChangeError', finish);
              window.setTimeout(finish, MAX_WAIT_MS);
              router.push(href).catch(finish);
            })
        );
        transition.finished
          .catch(() => undefined)
          .finally(() => {
            if (named) source?.style.removeProperty('view-transition-name');
          });
      };

      void Promise.race([
        router.prefetch(href).catch(() => undefined),
        wait(PREFETCH_WAIT_MS),
      ]).then(start);
    },
    [router]
  );
};

const CSS = `
::view-transition-group(case-visual) {
  animation-duration: 520ms;
  animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
}
::view-transition-old(root),
::view-transition-new(root) {
  animation-duration: 240ms;
}
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none !important;
  }
}
`;

/** Timing for the morph. Rendered by both portfolio pages, so it exists on either end. */
export const CaseTransitionStyles: React.FC = () => (
  <style dangerouslySetInnerHTML={{ __html: CSS }} />
);
