import type { ServerResponse } from 'http';

/** Every cached blog page carries this; `purgeBlogCache.ts` clears by it. */
export const BLOG_CACHE_TAG = 'blog';

/**
 * Let the CDN keep a blog page instead of rebuilding it for every visitor.
 *
 * Both blog routes use getServerSideProps, and Next marks those `no-store` by
 * default. Measured on production on 2026-12-16, every article view waited
 * 3.4-5.1s for its first byte, repeat views included, while the statically
 * cached pages answered in about 0.1s.
 *
 *  - `s-maxage=300`: served straight from the CDN for five minutes.
 *  - `stale-while-revalidate=86400`: after that the next visitor still gets the
 *    saved copy at once while a fresh one is built behind them. Without it, the
 *    first visitor after every quiet spell would wait the full time again.
 *  - `stale-if-error=86400`: if the database is down, keep the saved copy.
 *
 * On their own these could serve a post for a day after it was pulled, so the
 * admin panel clears the tag whenever a published post changes. An edit made
 * straight in the database does not: purge the tag in Vercel after one.
 *
 * Browsers are told nothing new: Vercel consumes `s-maxage` itself, so a
 * reload always asks the CDN.
 *
 * Call this only once the page is known to be good and public. A cached error
 * would turn a database blip into a five-minute outage, a cached 404 would hide
 * a post that has just been published, and a cached draft would be a leak.
 */
export const cachePublicBlogPage = (res: ServerResponse): void => {
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=300, stale-while-revalidate=86400, stale-if-error=86400'
  );
  res.setHeader('Vercel-Cache-Tag', BLOG_CACHE_TAG);
};

/**
 * Marks a page that failed to load. Sent as a 200, search engines would index
 * the error message in place of the article; a 503 tells them to come back.
 */
export const markBlogPageUnavailable = (res: ServerResponse): void => {
  res.statusCode = 503;
  res.setHeader('Retry-After', '120');
};
