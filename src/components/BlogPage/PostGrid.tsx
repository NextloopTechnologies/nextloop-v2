import Image from 'next/image';
import Link from 'next/link';
import React, { useMemo } from 'react';

import type { ListPost } from './listPost';
import { useListPlace } from './useListPlace';
import { portfolioImageLoader } from '../PortfolioPage/imageLoader';

const PAGE = 6;
const ALL = 'All topics';

/**
 * This card was an `<article onClick={router.push(...)}>`. That is not a link:
 * a crawler saw no href, so nothing on the site pointed at an article except
 * the sitemap; keyboard users could not reach one; and open-in-new-tab did
 * nothing. It is an anchor now.
 *
 * A post with no slug renders as a plain card instead of linking to the literal
 * URL `/blog/null` — the sitemap already filters those rows out, the page that
 * links to them did not.
 */
const CARD_CLASS =
  'group flex h-full w-full flex-col overflow-hidden rounded-lg border border-[#C8C8C8] bg-white p-3 transition-all duration-300 ease-out hover:border-[#1D1D1D] hover:bg-[#1D1D1D] hover:shadow-lg focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-orange-500';

const PostCard: React.FC<{ post: ListPost }> = ({ post }) => {
  const body = (
    <>
      <div className='relative aspect-video w-full shrink-0 overflow-hidden'>
        {post.image ? (
          <Image
            loader={portfolioImageLoader}
            src={post.image}
            alt=''
            fill
            className='object-cover transition-transform duration-500 group-hover:scale-105'
            sizes='(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 400px'
          />
        ) : (
          <div className='h-full w-full bg-gradient-to-br from-[#1e3a5f] to-[#0d1b2e]' />
        )}
        <div className='pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0d1b2e]/75' />
      </div>

      <div className='flex flex-1 flex-col gap-2.5 px-1 py-4'>
        <h3 className='text-[18px] font-semibold leading-snug text-black transition-colors duration-200 group-hover:text-white'>
          {post.title}
        </h3>
        {(post.date || post.topic) && (
          <div className='flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[12px] font-semibold'>
            {post.date && (
              <span className='text-black transition-colors duration-200 group-hover:text-white'>
                {post.date}
              </span>
            )}
            {post.topic && (
              <span className='rounded-full bg-orange-100 px-2.5 py-1 leading-none text-orange-800 transition-colors duration-200 group-hover:bg-orange-500 group-hover:text-black'>
                {post.topic}
              </span>
            )}
          </div>
        )}
        <div className='h-px w-full bg-[#C8C8C8]' />
        <p className='line-clamp-3 text-[15px] font-light leading-relaxed text-[#222222] transition-colors duration-200 group-hover:text-white'>
          {post.excerpt}
        </p>
      </div>
    </>
  );

  return post.href ? (
    <Link href={post.href} className={CARD_CLASS}>
      {body}
    </Link>
  ) : (
    <article className={CARD_CLASS}>{body}</article>
  );
};

/**
 * Every post the hero does not already show. Picking a topic searches all of
 * them, hero included, so a topic never looks emptier than it is.
 */
const PostGrid: React.FC<{ posts: ListPost[]; heroIds: number[] }> = ({
  posts,
  heroIds,
}) => {
  const { topic, setTopic, visible, setVisible } = useListPlace(ALL, PAGE);

  const topics = useMemo(
    () =>
      Array.from(
        new Set(posts.map((p) => p.topic).filter((t): t is string => !!t))
      ).sort((a, b) => a.localeCompare(b)),
    [posts]
  );
  const found =
    topic === ALL
      ? posts.filter((p) => !heroIds.includes(p.id))
      : posts.filter((p) => p.topic === topic);

  return (
    // Not a <section>: globals.css makes every one a centred flex row, which
    // stretched this list to its full 1260px on phones.
    <div className='bg-white px-4 py-12 md:px-8 xl:px-24'>
      <div className='mx-auto max-w-[1260px]'>
        <h2 className='text-3xl font-bold tracking-tight text-black md:text-4xl'>
          All <span className='text-orange-500'>Blogs</span>
        </h2>

        {topics.length > 1 && (
          <div
            role='group'
            aria-label='Filter posts by topic'
            className='-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden'
          >
            {[ALL, ...topics].map((name) => (
              <button
                key={name}
                type='button'
                aria-pressed={topic === name}
                onClick={() => {
                  setTopic(name);
                  setVisible(PAGE);
                }}
                className={`h-10 shrink-0 whitespace-nowrap rounded-full border px-4 text-[14px] font-medium transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${
                  topic === name
                    ? 'border-black bg-black text-white'
                    : 'border-gray-300 text-gray-800 hover:border-black'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        )}
        <p role='status' className='sr-only'>
          {topic === ALL ? '' : `${found.length} posts on ${topic}`}
        </p>

        {found.length > 0 ? (
          <div className='mt-8 grid w-full grid-cols-1 items-stretch gap-6 md:grid-cols-2 xl:grid-cols-3'>
            {/* Every post is in the page, so search engines find a link to each
                one. Load More only uncovers them; their images wait until then. */}
            {found.map((post, i) => (
              <div key={post.id} className={i < visible ? '' : 'hidden'}>
                <PostCard post={post} />
              </div>
            ))}
          </div>
        ) : (
          <p className='py-20 text-center text-lg text-gray-600'>
            {posts.length === 0 ? 'No blogs found.' : 'No other blogs yet.'}
          </p>
        )}

        {visible < found.length && (
          <div className='flex justify-center'>
            <button
              type='button'
              onClick={() => setVisible((n) => n + PAGE)}
              className='mt-10 rounded-3xl border-2 border-[#8F8F8F] px-10 py-3 text-[13px] font-bold uppercase tracking-widest text-orange-700 transition-colors duration-300 hover:bg-black hover:text-white focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-orange-500'
            >
              Load More
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PostGrid;
