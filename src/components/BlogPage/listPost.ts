import type { BlogType } from '../../types';
import { formatBlogDate } from '../../utils/blogDate';
import { firstImageUrl } from '../../utils/media';
import { toPlainText } from '../../utils/structuredData';

/**
 * What the blog list shows of a post.
 *
 * The page used to receive every post whole, body included, and print three
 * lines of each. Reducing them on the server leaves the bodies there.
 */
export interface ListPost {
  id: number;
  title: string;
  /** Null for a post with no slug: it is listed but has nowhere to link to. */
  href: string | null;
  excerpt: string;
  image: string | null;
  date: string | null;
  topic: string | null;
  minutes: number | null;
}

export type LinkedPost = ListPost & { href: string };

export const isLinked = (post: ListPost): post is LinkedPost =>
  post.href !== null;

/**
 * Returns null for a post with no title or no body. It has nothing to render,
 * and used to appear as a blank card linking to `/blog/null`.
 */
export const toListPost = (blog: BlogType): ListPost | null => {
  const title = blog.title?.replace(/\s+/g, ' ').trim();
  if (!title || !blog.descp) return null;
  return {
    id: blog.id,
    title,
    href: blog.slug ? `/blog/${blog.slug}/` : null,
    excerpt: toPlainText(blog.descp, 240),
    image: firstImageUrl(blog.image),
    date:
      formatBlogDate(blog, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }) ?? null,
    topic: blog.categories?.name?.trim() || null,
    minutes: blog.read_time || null,
  };
};
