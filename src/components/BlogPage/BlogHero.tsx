import Image from 'next/image';
import Link from 'next/link';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import styles from './BlogHero.module.css';

import { DeckMotion, mountDeck } from './deckMotion';
import type { LinkedPost } from './listPost';
import { portfolioImageLoader } from '../PortfolioPage/imageLoader';

/** Posts in the stack. The strip under it has the same number of columns. */
export const DECK_SIZE = 4;

const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-orange-500';
const COVER_FALLBACK = 'bg-gradient-to-br from-[#1e3a5f] to-[#0d1b2e]';

/** "Staffing companies: how to choose" reads better as a heading and a subhead. */
const splitTitle = (title: string): [string, string] => {
  const colon = title.indexOf(':');
  return colon > 0
    ? [title.slice(0, colon), title.slice(colon + 1).trim()]
    : [title, ''];
};

const PostCopy: React.FC<{
  post: LinkedPost;
  shown: boolean;
  onLean: (on: boolean) => void;
}> = ({ post, shown, onLean }) => {
  const [head, tail] = splitTitle(post.title);
  const facts = [
    post.date,
    post.minutes && `${post.minutes}\u00a0min\u00a0read`,
  ].filter(Boolean);
  return (
    <div
      data-copy
      aria-hidden={!shown}
      className={`col-start-1 row-start-1 ${
        shown ? '' : 'pointer-events-none invisible'
      }`}
    >
      <p data-line className='text-[13px] text-gray-300'>
        {post.topic && (
          <span className='font-semibold text-orange-400'>{post.topic}</span>
        )}
        {post.topic && facts.length > 0 && ' · '}
        {facts.join(' · ')}
      </p>
      <h2 className='mt-3 text-[1.75rem] font-bold leading-[1.08] tracking-[-0.025em] sm:text-[2.25rem] md:text-[1.75rem] lg:text-[2.625rem]'>
        <Link
          href={post.href}
          className={`group block rounded-sm ${styles.title} ${FOCUS_RING}`}
          onPointerEnter={(e) => onLean(e.pointerType === 'mouse')}
          onPointerLeave={() => onLean(false)}
        >
          <span data-line className='block'>
            <span className={styles.line}>{head}</span>
          </span>
          {tail && (
            <>
              <span className='sr-only'>: </span>
              <span
                data-line
                className='mt-1 block text-gray-400 transition-colors duration-300 group-hover:text-gray-200'
              >
                <span className={styles.line}>{tail}</span>
              </span>
            </>
          )}
        </Link>
      </h2>
      <p
        data-line
        // Left out on phones, where it would push the next posts off the screen.
        className='mt-4 hidden text-[16px] leading-[1.6] text-gray-200 sm:line-clamp-2'
      >
        {post.excerpt}
      </p>
    </div>
  );
};

/** Cross-fades the text. Leaving lines are kept visible by the animation itself. */
const swapCopy = (from: Element | undefined, to: Element | undefined) => {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lines = (el: Element | undefined) =>
    Array.from(el?.querySelectorAll('[data-line]') ?? []);

  [...lines(from), ...lines(to)].forEach((line) =>
    // Not `subtree`: the title's own hover transitions are left to finish.
    line.getAnimations().forEach((a) => a.id === 'swap' && a.cancel())
  );
  lines(from).forEach((line) =>
    line.animate(
      [
        { opacity: 1, transform: 'none', visibility: 'visible' },
        {
          opacity: 0,
          transform: calm ? 'none' : 'translateY(-10px)',
          visibility: 'visible',
        },
      ],
      { id: 'swap', duration: 150, easing: 'ease-in' }
    )
  );
  lines(to).forEach((line, n) =>
    line.animate(
      [
        {
          opacity: 0,
          transform: calm ? 'none' : 'translateY(24px)',
          filter: calm ? 'none' : 'blur(6px)',
        },
        { opacity: 1, transform: 'none', filter: calm ? 'none' : 'blur(0)' },
      ],
      {
        id: 'swap',
        duration: calm ? 180 : 560,
        delay: 130 + (calm ? 0 : n * 50),
        easing: 'cubic-bezier(.16,1,.3,1)',
        fill: 'backwards',
      }
    )
  );
};

/**
 * The top of the blog page: the newest posts as a stack of covers, with a strip
 * under it that brings each one forward.
 */
const BlogHero: React.FC<{ posts: LinkedPost[]; intro: string }> = ({
  posts,
  intro,
}) => {
  const [active, setActive] = useState(0);
  const heroRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const motion = useRef<DeckMotion | null>(null);
  const shown = useRef(0);
  const hoverTimer = useRef(0);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const count = posts.length;
  const current = posts[active];

  useEffect(() => {
    const hero = heroRef.current;
    const stage = stageRef.current;
    const field = fieldRef.current;
    if (!hero || !stage || !field) return undefined;
    const deck = mountDeck({
      hero,
      stage,
      field,
      covers: Array.from(stage.children) as HTMLElement[],
    });
    deck.select(shown.current);
    motion.current = deck;
    return () => {
      window.clearTimeout(hoverTimer.current);
      motion.current = null;
      deck.free();
    };
  }, [count]);

  useEffect(() => {
    if (shown.current === active) return;
    const copies = heroRef.current?.querySelectorAll('[data-copy]');
    swapCopy(copies?.[shown.current], copies?.[active]);
    motion.current?.select(active);
    shown.current = active;
  }, [active]);

  const lean = useCallback((on: boolean) => motion.current?.lean(on), []);

  /** The strip only drives the stack where they sit side by side with a mouse. */
  const stripDrives = () =>
    window.matchMedia('(min-width: 1024px) and (hover: hover)').matches;

  const endSwipe = (e: React.TouchEvent) => {
    const from = touch.current;
    const to = e.changedTouches[0];
    touch.current = null;
    if (!from || !to) return;
    const dx = to.clientX - from.x;
    const dy = to.clientY - from.y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    e.preventDefault(); // a swipe is not a tap on the link
    setActive((i) => (i + (dx < 0 ? 1 : count - 1)) % count);
  };

  return (
    <>
      <div
        ref={heroRef}
        className='relative overflow-hidden bg-[#0b0b0b] text-white'
      >
        <canvas
          ref={fieldRef}
          aria-hidden='true'
          className={`absolute inset-x-0 top-0 h-[440px] w-full lg:h-full ${styles.field}`}
        />
        {/* A lifted cover passes behind the fixed desktop nav, not through it. */}
        <i
          aria-hidden='true'
          className='pointer-events-none absolute inset-x-0 top-0 z-20 hidden h-[84px] bg-gradient-to-b from-[#0b0b0b] from-60% to-transparent lg:block'
        />
        <div
          className={`relative px-4 pt-5 md:px-8 lg:pt-[92px] xl:px-24 ${
            count > 1 ? 'pb-24 lg:pb-28' : 'pb-12'
          }`}
        >
          <div className='mx-auto max-w-[1260px]'>
            <div className='flex flex-wrap items-baseline gap-x-5 gap-y-1'>
              <h1 className='text-[2rem] font-bold leading-none tracking-[-0.03em] text-orange-500 md:text-[2.5rem]'>
                Blogs
              </h1>
              <p className='text-[15px] text-gray-200'>{intro}</p>
            </div>

            {current && (
              <div className='mt-4 grid items-center gap-5 md:mt-6 md:grid-cols-[1fr_1.1fr] md:gap-9 lg:mt-7 lg:grid-cols-[1fr_1.16fr] lg:gap-14'>
                <div className='relative z-10 min-w-0'>
                  <div className='grid'>
                    {posts.map((post, i) => (
                      <PostCopy
                        key={post.id}
                        post={post}
                        shown={i === active}
                        onLean={lean}
                      />
                    ))}
                  </div>
                  <Link
                    href={current.href}
                    className={`group mt-5 inline-flex h-12 sm:mt-6 items-center gap-2 rounded-full bg-orange-500 px-7 text-[15px] font-semibold text-black transition-colors hover:bg-orange-400 ${FOCUS_RING}`}
                  >
                    Read the article
                    <span className='sr-only'>: {current.title}</span>
                    <span
                      aria-hidden='true'
                      className='transition-transform duration-300 group-hover:translate-x-1'
                    >
                      →
                    </span>
                  </Link>
                </div>

                {/* For mouse and touch. The title beside it is the same link,
                    so keyboards and screen readers get that one only. */}
                <Link
                  href={current.href}
                  tabIndex={-1}
                  aria-hidden='true'
                  className={`order-first block min-w-0 md:order-last ${styles.deck}`}
                  onPointerEnter={(e) => lean(e.pointerType === 'mouse')}
                  onPointerLeave={() => lean(false)}
                  onTouchStart={(e) => {
                    const t = e.touches[0];
                    touch.current = t ? { x: t.clientX, y: t.clientY } : null;
                  }}
                  onTouchEnd={endSwipe}
                >
                  <div
                    ref={stageRef}
                    className={`relative aspect-video ${styles.stage}`}
                  >
                    {posts.map((post, i) => (
                      <div
                        key={post.id}
                        className={`absolute inset-0 ${styles.cover}`}
                        // Keeps the newest on top until the script takes over.
                        style={{ transform: `translateZ(${-13 * i}px)` }}
                      >
                        {[12, 9, 6, 3].map((z) => (
                          <i
                            key={z}
                            className={styles.slab}
                            style={{ transform: `translateZ(-${z}px)` }}
                          />
                        ))}
                        {post.image ? (
                          <Image
                            loader={portfolioImageLoader}
                            src={post.image}
                            alt=''
                            fill
                            draggable={false}
                            sizes='(max-width: 767px) 95vw, (max-width: 1279px) 48vw, 620px'
                            className='rounded-[14px] object-cover'
                            {...(i === 0
                              ? { priority: true }
                              : { loading: 'eager', fetchPriority: 'low' })}
                          />
                        ) : (
                          <div
                            className={`absolute inset-0 rounded-[14px] ${COVER_FALLBACK}`}
                          />
                        )}
                        {/* Shade on the covers behind. Must stay the last child. */}
                        <i className='absolute inset-0 rounded-[14px] bg-[#17164a] opacity-0' />
                      </div>
                    ))}
                  </div>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {count > 1 && (
        <div className='relative z-10 -mt-16 px-4 md:-mt-14 md:px-8 xl:px-24'>
          <nav
            aria-label='Newest posts'
            className='relative mx-auto grid max-w-[1260px] gap-5 rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,.04),0_24px_48px_-24px_rgba(0,0,0,.28),0_60px_120px_-60px_rgba(0,0,0,.35)] md:grid-cols-3 md:gap-0 md:p-2 lg:grid-cols-4'
          >
            <i
              aria-hidden='true'
              className={`pointer-events-none absolute bottom-2 left-2 top-2 hidden w-[calc((100%-16px)/4)] rounded-xl bg-orange-100 lg:block ${styles.marker}`}
              style={{ transform: `translateX(${active * 100}%)` }}
            />
            {posts.map((post, i) => (
              <Link
                key={post.id}
                href={post.href}
                // The stack above already shows the newest post on small screens.
                className={`relative rounded-xl text-black md:p-4 lg:px-5 ${FOCUS_RING} ${
                  i === 0
                    ? 'hidden lg:block'
                    : 'grid grid-cols-[112px_1fr] items-center gap-4 md:block'
                }`}
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'mouse' || !stripDrives()) return;
                  window.clearTimeout(hoverTimer.current);
                  // Waits for the pointer to settle, not just pass over.
                  hoverTimer.current = window.setTimeout(
                    () => setActive(i),
                    90
                  );
                }}
                onPointerLeave={() => window.clearTimeout(hoverTimer.current)}
                onFocus={(e) => {
                  if (
                    stripDrives() &&
                    e.currentTarget.matches(':focus-visible')
                  ) {
                    setActive(i);
                  }
                }}
              >
                {i > 0 && (
                  <span
                    className={`relative block aspect-video overflow-hidden rounded-lg md:mb-3 lg:hidden ${COVER_FALLBACK}`}
                  >
                    {post.image && (
                      <Image
                        loader={portfolioImageLoader}
                        src={post.image}
                        alt=''
                        fill
                        sizes='(max-width: 767px) 112px, 30vw'
                        className='object-cover'
                      />
                    )}
                  </span>
                )}
                <span className='block min-w-0'>
                  <span className='line-clamp-2 text-[15px] font-semibold leading-snug'>
                    {post.title}
                  </span>
                  <span className='mt-1.5 block text-[13px] text-gray-700'>
                    {[i === 0 && 'Latest', post.date]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </span>
              </Link>
            ))}
          </nav>
        </div>
      )}
    </>
  );
};

export default BlogHero;
