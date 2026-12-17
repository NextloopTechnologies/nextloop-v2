import Router from 'next/router';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/** Where a visitor was in the list when they opened a post. */
interface Place {
  topic: string;
  visible: number;
  y: number;
}

// Effects do not run on the server, where React warns about the layout kind.
const useBrowserLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Next gives each entry in the browser's history a key of its own. */
const entryKey = (): string | null => {
  const key = (window.history.state as { key?: unknown } | null)?.key;
  return typeof key === 'string' ? `blog-list:${key}` : null;
};

const read = (key: string): Place | null => {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? 'null') as Place | null;
  } catch {
    return null;
  }
};

/**
 * The chosen topic, how many cards are open and the scroll position, put back
 * when the visitor returns with Back. Kept per history entry, so following a
 * link to the blog still starts from the top.
 */
export const useListPlace = (firstTopic: string, pageSize: number) => {
  const [topic, setTopic] = useState(firstTopic);
  const [visible, setVisible] = useState(pageSize);
  const [scrollTo, setScrollTo] = useState<number | null>(null);
  const latest = useRef({ topic, visible });
  latest.current = { topic, visible };

  useBrowserLayoutEffect(() => {
    // Read once: by the time Back leaves this page, the entry has changed.
    const key = entryKey();
    if (!key) return undefined;

    const place = read(key);
    if (place) {
      setTopic(place.topic);
      setVisible(place.visible);
      setScrollTo(place.y);
    }

    const remember = () => {
      try {
        sessionStorage.setItem(
          key,
          JSON.stringify({ ...latest.current, y: window.scrollY })
        );
      } catch {
        // Storage is full or blocked: Back starts from the top, as before.
      }
    };
    Router.events.on('routeChangeStart', remember);
    return () => Router.events.off('routeChangeStart', remember);
  }, []);

  // A second pass, once the cards are back and Next has scrolled to the top.
  useBrowserLayoutEffect(() => {
    if (scrollTo !== null) {
      window.scrollTo({ top: scrollTo, behavior: 'instant' });
    }
  }, [scrollTo]);

  return { topic, setTopic, visible, setVisible };
};
