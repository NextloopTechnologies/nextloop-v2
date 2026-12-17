import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  PayloadRequest,
} from 'payload';

import { BLOG_CACHE_TAG } from '../blogCache';

/**
 * Drops every blog page from the CDN, so a correction shows at once and a post
 * pulled back to draft stops being served at once. All of them, because a post
 * also appears on the list and under the articles that name it as related.
 *
 * On Next 15 `revalidateTag` deletes rather than marks stale: the next visitor
 * waits for a fresh page instead of getting the old one a last time.
 */
const purge = async (req: PayloadRequest): Promise<void> => {
  try {
    // Imported here because this file is also loaded by the Payload CLI and by
    // the pages router, where neither of these can be a static import.
    const [{ after }, { revalidateTag }] = await Promise.all([
      import('next/server'),
      import('next/cache'),
    ]);
    // Hooks run before the save is committed. Purging now could let a visitor
    // in between put the old version straight back.
    after(() => revalidateTag(BLOG_CACHE_TAG));
  } catch (err) {
    // A script has no request to wait for. The save itself must not fail.
    req.payload.logger.warn({
      err,
      msg: 'Blog pages were not cleared from the CDN. Purge the cache tag "blog" in Vercel.',
    });
  }
};

/** A draft was never on the site, so saving one clears nothing. */
export const purgeOnPostChange: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  req,
}) => {
  if (doc.status === 'published' || previousDoc?.status === 'published') {
    await purge(req);
  }
  return doc;
};

export const purgeOnPostDelete: CollectionAfterDeleteHook = async ({
  doc,
  req,
}) => {
  if (doc.status === 'published') await purge(req);
  return doc;
};

/** For what articles print from elsewhere: the author box and the topic. */
export const purgeOnDetailChange: CollectionAfterChangeHook = async ({
  doc,
  operation,
  req,
}) => {
  if (operation === 'update') await purge(req);
  return doc;
};
