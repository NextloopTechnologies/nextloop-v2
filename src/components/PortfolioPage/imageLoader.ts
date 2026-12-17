import type { ImageLoader } from 'next/image';

import { getBaseUrl } from '../../utils/getBaseUrl';

/*
 * Portfolio screenshots are resized by ImageKit, not by Vercel's image
 * optimizer (/_next/image). The optimizer is metered per new image size, and
 * once the account's quota is used up it answers 402 and every screenshot on
 * the page breaks. ImageKit already holds the files and resizes on its own
 * CDN, so these images skip the optimizer altogether.
 *
 * Payload stores media URLs as its own proxy path,
 * /payload-api/media/file/<name>, which reads the file from ImageKit's
 * AdminNextloop folder (payload.config.ts). The loader points straight at that
 * file with a width and quality transform. Without a public ImageKit endpoint
 * it falls back to the proxy path, full size: slower, but still visible.
 */

const ENDPOINT = (process.env.NEXT_PUBLIC_IK_URL_ENDPOINT ?? '').replace(
  /\/+$/,
  ''
);
const MEDIA_FOLDER = 'AdminNextloop';
const PROXY_PREFIX = '/payload-api/media/file/';

/** ImageKit stores names with every character outside a-z 0-9 . - _ as _. */
const toImageKitName = (filename: string) =>
  filename.replace(/[^A-Za-z0-9._-]/g, '_');

const withTransform = (url: string, width: number, quality?: number) =>
  `${url}${url.includes('?') ? '&' : '?'}tr=w-${width},q-${quality ?? 75}`;

export const portfolioImageLoader: ImageLoader = ({ src, width, quality }) => {
  if (src.startsWith(PROXY_PREFIX)) {
    if (!ENDPOINT) return src;
    const [path = ''] = src.slice(PROXY_PREFIX.length).split('?');
    const name = decodeURIComponent(path);
    return withTransform(
      `${ENDPOINT}/${MEDIA_FOLDER}/${toImageKitName(name)}`,
      width,
      quality
    );
  }
  if (/^https:\/\/ik\.imagekit\.io\//.test(src)) {
    return withTransform(src, width, quality);
  }
  return src;
};

/**
 * The address of an image for link previews and search engines. They need a full
 * URL, and robots.txt keeps them out of Payload's own /payload-api/ path.
 */
export const shareImageUrl = (src: string | undefined): string | undefined =>
  src
    ? new URL(
        portfolioImageLoader({ src, width: 1200, quality: 80 }),
        getBaseUrl()
      ).toString()
    : undefined;
