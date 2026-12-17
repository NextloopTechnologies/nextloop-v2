/* eslint-disable @next/next/no-img-element */

import { Facebook, Instagram, Linkedin } from 'lucide-react';
import { GetServerSideProps } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FaXTwitter } from 'react-icons/fa6';

import FAQ from '../../components/Domains/FAQ';
import Layout from '../../components/Layout/Layout';
import { shareImageUrl } from '../../components/PortfolioPage/imageLoader';
import Seo from '../../components/Seo';
import {
  cachePublicBlogPage,
  markBlogPageUnavailable,
} from '../../lib/blogCache';
import { getBlogWithFeatured } from '../../lib/content';
import {
  PREVIEW_COOKIE,
  readCookie,
  verifyPreviewToken,
} from '../../lib/preview';
import { BlogIDProps, BlogType, TocItem } from '../../types';
import { blogDate, formatBlogDate } from '../../utils/blogDate';
import { getBaseUrl } from '../../utils/getBaseUrl';
import {
  articleSchema,
  breadcrumbSchema,
  faqSchema,
  normalizeBodyHeadingTags,
  toPlainText,
} from '../../utils/structuredData';

/**
 * `readTime` is nullable because the Payload adapter returns null for an unset
 * column and getServerSideProps refuses to serialise undefined. A default
 * parameter only fires for undefined, so null is coalesced explicitly.
 */
const MetaRow: React.FC<{ publishedAt?: string; readTime?: number | null }> = ({
  publishedAt,
  readTime,
}) => (
  <div className='flex flex-wrap items-center justify-center gap-4 mt-3 mb-5'>
    {publishedAt && (
      <span className='flex items-center gap-1.5 text-[#1B1B1B] text-xs font-medium'>
        <svg
          width={12}
          height={12}
          viewBox='0 0 24 24'
          fill='none'
          color='#FA8145'
          stroke='currentColor'
          strokeWidth={2}
        >
          <rect x='3' y='4' width='18' height='18' rx='2' />
          <line x1='16' y1='2' x2='16' y2='6' />
          <line x1='8' y1='2' x2='8' y2='6' />
          <line x1='3' y1='10' x2='21' y2='10' />
        </svg>
        Published on {publishedAt}
      </span>
    )}

    <>
      <span className='text-gray-300'>|</span>
      <span className='flex items-center gap-1.5 text-[#1B1B1B] text-xs font-medium'>
        <svg
          width={12}
          height={12}
          viewBox='0 0 24 24'
          fill='none'
          color='#FA8145'
          stroke='currentColor'
          strokeWidth={2}
        >
          <circle cx='12' cy='12' r='10' />
          <polyline points='12 6 12 12 16 14' />
        </svg>
        {readTime ?? 2} min read
      </span>
    </>
  </div>
);

const TocLinks: React.FC<{ items: TocItem[]; activeId: string }> = ({
  items,
  activeId,
}) => (
  <ul className='list-none m-0 px-2 py-2 flex flex-col gap-0.5  custom-scrollbar'>
    {items.map((item) => (
      <li key={item.id}>
        <a
          href={`#${item.id}`}
          style={{ paddingLeft: `${6 + (item.level - 2) * 10}px` }}
          className={`flex items-start gap-1.5 py-2.5 pr-2 text-sm md:py-1.5 md:text-[0.73rem] leading-snug rounded no-underline transition-all duration-150
                ${
                  activeId === item.id
                    ? 'font-semibold text-orange-500 bg-orange-100 border-l-2 border-orange-500'
                    : 'font-normal text-gray-600 border-l-2 border-transparent hover:text-orange-500 hover:bg-orange-100'
                }`}
        >
          <svg
            className='mt-0.5 shrink-0'
            width={9}
            height={9}
            viewBox='0 0 24 24'
            fill='none'
            stroke={activeId === item.id ? '#2563eb' : '#9ca3af'}
            strokeWidth={2.5}
          >
            <polyline points='9 18 15 12 9 6' />
          </svg>
          {item.text}
        </a>
      </li>
    ))}
  </ul>
);

/** Phones have no room for the side column, so the contents fold away instead. */
const MobileContents: React.FC<{ items: TocItem[]; activeId: string }> = (
  props
) => (
  <details className='group mb-6 overflow-hidden rounded-lg border-2 border-orange-500 bg-white md:hidden'>
    <summary className='flex min-h-[44px] cursor-pointer list-none items-center justify-between px-4 text-sm font-bold text-gray-900 [&::-webkit-details-marker]:hidden'>
      Table of contents
      <svg
        aria-hidden='true'
        width={16}
        height={16}
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth={2.5}
        className='transition-transform group-open:rotate-180'
      >
        <polyline points='6 9 12 15 18 9' />
      </svg>
    </summary>
    <TocLinks {...props} />
  </details>
);

const TableOfContents: React.FC<{ items: TocItem[]; activeId: string }> = ({
  items,
  activeId,
}) => {
  if (items.length === 0) return null;

  return (
    <aside className='bg-white border-2 border-orange-500 rounded-lg overflow-hidden  w-56 shrink-0'>
      {/* Orange header */}
      <div className='bg-orange-500 text-white text-[0.7rem] font-bold tracking-widest uppercase px-3 py-2'>
        TABLE OF CONTENTS
      </div>

      <TocLinks items={items} activeId={activeId} />
    </aside>
  );
};

const AuthorSection: React.FC<{ blog: BlogType; className?: string }> = ({
  blog,
  className = '',
}) => {
  if (!blog?.author || !blog.author.name) return null;
  const handleShare = (platform: string) => {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(blog.title || 'Check out this blog!');

    let shareUrl = '';

    if (platform === 'facebook') {
      shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
    } else if (platform === 'twitter') {
      shareUrl = `https://twitter.com/intent/tweet?url=${url}&text=${title}`;
    } else if (platform === 'linkedin') {
      shareUrl = `https://www.linkedin.com/shareArticle?mini=true&url=${url}&title=${title}`;
    }

    if (shareUrl) {
      // window.open(shareUrl, '_blank', 'width=600,height=400');
      window.open(shareUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className={`flex flex-col gap-4 mt-6 ${className}`}>
      {/* The Author Card */}
      <div className='bg-[#f9f9f9] p-5 rounded-lg w-full md:w-56 shrink-0'>
        <p className='text-orange-500 font-bold text-lg mb-4'>The Author</p>

        <div className='flex justify-between items-start mb-4'>
          <div>
            <p className='font-bold text-black text-sm'>{blog.author.name}</p>
            <p className='text-gray-500 italic text-xs'>
              {blog.author.designation}
            </p>
          </div>

          {blog.author.profile && (
            <a
              href={blog.author.profile}
              target='_blank'
              rel='noreferrer'
              className='bg-[#0a66c2] p-1 rounded inline-block'
            >
              <Linkedin size={16} color='white' />
            </a>
          )}
        </div>

        {blog.author.description && (
          <p className='text-gray-700 text-xs leading-relaxed'>
            {blog.author.description}
          </p>
        )}
      </div>

      {/* Share Article Card */}
      <div className='bg-[#f9f9f9] p-5 rounded-lg w-full md:w-56 shrink-0'>
        <p className='text-orange-500 font-bold text-[1rem] mb-4'>
          Share this article:
        </p>
        <div className='flex gap-3'>
          <button
            onClick={() => handleShare('facebook')}
            className='bg-[#333333] p-2 rounded-full hover:bg-orange-500 transition-colors'
          >
            <Facebook size={18} color='white' />
          </button>

          <button
            onClick={() => handleShare('linkedin')}
            className='bg-[#333333] p-2 rounded-full hover:bg-orange-500 transition-colors'
          >
            <Linkedin size={18} color='white' />
          </button>

          <button
            onClick={() => handleShare('twitter')}
            className='bg-[#333333] p-2 rounded-full hover:bg-orange-500 transition-colors'
          >
            <FaXTwitter size={18} color='white' />
          </button>

          <a
            href='#'
            className='bg-[#333333] p-2 rounded-full hover:bg-orange-500 transition-colors'
          >
            <Instagram size={18} color='white' />
          </a>
        </div>
      </div>
    </div>
  );
};
// ---- Featured Blog ----

/**
 * Shown only on a previewed draft. Deliberately loud and fixed to the viewport:
 * the failure mode worth designing against is an editor screenshotting a draft
 * and circulating it as if it were live.
 */
const PreviewBanner: React.FC = () => (
  <div className='sticky top-0 z-50 bg-amber-400 text-amber-950 text-sm font-semibold text-center px-4 py-2'>
    Draft preview — this post is not published and is not visible to the public.
  </div>
);

function stripHtml(html: string) {
  return html?.replace(/<[^>]*>/g, '') ?? '';
}

const FeaturedBlogs: React.FC<{ blogs: BlogType[] }> = ({ blogs }) => {
  if (!blogs || blogs.length === 0) return null;

  return (
    <div className='max-w-7xl mx-auto px-4 mt-16 mb-8'>
      <h2 className='text-2xl md:text-3xl font-bold text-center text-gray-900 mb-8'>
        Featured <span className='text-orange-500'>Blogs</span>
      </h2>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
        {blogs.map((blog) => (
          // Link, not <a>: an in-site navigation is what shows the header's loader.
          <Link
            key={blog.id}
            // trailingSlash: true, so the un-slashed form costs every featured
            // link a 308 before it reaches the page.
            href={`/blog/${blog.slug}/`}
            className='group flex flex-col overflow-hidden rounded-lg border border-[#C8C8C8] bg-white hover:shadow-lg transition-all duration-300 no-underline'
          >
            {/* Image */}
            <div className='relative w-full h-[200px] overflow-hidden'>
              {blog.image?.[0]?.url ? (
                <Image
                  src={blog.image[0].url}
                  alt={blog.title}
                  fill
                  className='object-cover'
                  sizes='(max-width: 768px) 100vw, 400px'
                />
              ) : (
                <div className='w-full h-full bg-gradient-to-br from-[#1e3a5f] to-[#0d1b2e]' />
              )}
            </div>

            {/* Content */}
            <div className='flex flex-col gap-2 p-4 flex-1'>
              <h3 className='text-[15px] font-semibold text-gray-900 line-clamp-2 group-hover:text-orange-500 transition-colors duration-200'>
                {blog.title}
              </h3>

              <p className='text-[13px] text-gray-500 line-clamp-2'>
                {stripHtml(blog.descp)}
              </p>

              <span className='mt-auto text-[12px] font-bold text-orange-500 uppercase tracking-wide'>
                Read: {(blog.title ?? 'article').slice(0, 36)} →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

const BlogID: React.FC<BlogIDProps> = ({
  data,
  error,
  preview = false,
  featuredBlogs,
}) => {
  const [tocItems, setTocItems] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState('');
  const [processedHtml, setProcessedHtml] = useState('');

  useEffect(() => {
    if (!data?.descp) return;

    const div = document.createElement('div');
    div.innerHTML = normalizeBodyHeadingTags(data.descp);
    const items: TocItem[] = [];

    div.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach((el, i) => {
      const text = el.textContent?.trim() ?? '';
      if (!text) return;

      const id = `toc-heading-${i}`;
      el.id = id;
      items.push({
        id,
        text,
        level: parseInt(el.tagName.substring(1)),
      });
    });

    setTocItems(items);
    setProcessedHtml(div.innerHTML);
  }, [data?.descp]);

  useEffect(() => {
    if (tocItems.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          const topMost = visible.reduce((prev, curr) =>
            prev.boundingClientRect.top < curr.boundingClientRect.top
              ? prev
              : curr
          );
          setActiveId(topMost.target.id);
        } else {
          setActiveId('');
        }
      },
      { rootMargin: '-80px 0px -60% 0px', threshold: 0 }
    );

    tocItems.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [tocItems]);

  if (error) {
    return (
      <Layout headerColor='text-black'>
        <Seo noindex title='Article unavailable | Nextloop' />
        <div className='min-h-[60vh] flex items-center justify-center text-xl text-gray-500'>
          {error}
        </div>
      </Layout>
    );
  }

  if (!data) return null;

  /**
   * The date the post says it was published, which is now the editor's own
   * `publishedAt` and only falls back to `created_at` where there is none —
   * a Supabase read, or a draft being previewed before it has ever gone live.
   * `publishedIso` is the machine-readable form behind the article metadata,
   * so the date Google is told matches the one on the page.
   */
  const publishedIso = blogDate(data) ?? undefined;
  const publishedAt = formatBlogDate(data, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // meta_title / meta_description / canonical_url already exist on the blogs
  // table. Until now the page rendered none of them and shipped an empty
  // <title>, so every post was invisible in search results.
  const blogUrl = `${getBaseUrl()}/blog/${data.slug ?? ''}/`;
  const rawTitle =
    data.meta_title?.trim() || `${data.title} | Nextloop Technologies`;
  const metaTitle =
    rawTitle.length < 50
      ? `${rawTitle.replace(/\s*\|\s*Nextloop.*$/i, '')} | Nextloop`.slice(
          0,
          60
        )
      : rawTitle.length > 60
      ? `${rawTitle.slice(0, 57).replace(/\s+\S*$/, '')}…`
      : rawTitle;
  let metaDescription =
    data.meta_description?.trim() || toPlainText(data.descp, 155);
  if (metaDescription.length < 140) {
    metaDescription = `${metaDescription.replace(
      /\.*$/,
      ''
    )}. Read more on the Nextloop blog.`.slice(0, 160);
  } else if (metaDescription.length > 160) {
    metaDescription = toPlainText(metaDescription, 158);
  }
  const coverImage = shareImageUrl(data.image?.[0]?.url);

  /**
   * The post's FAQs, or null when it has none — which is most posts. The page
   * renders no heading and emits no schema in that case, rather than an empty
   * section and an FAQPage with an empty `mainEntity`.
   */
  const faqs = data.faqs?.length ? data.faqs : null;

  return (
    <Layout headerColor='text-black'>
      {preview && <PreviewBanner />}
      <Seo
        noindex={preview}
        title={metaTitle}
        description={metaDescription}
        image={coverImage}
        canonical={data.canonical_url?.trim() || undefined}
        type='article'
        publishedTime={publishedIso}
        modifiedTime={data.updated_at ?? publishedIso}
        author={data.author?.name ?? undefined}
        jsonLd={[
          articleSchema({
            title: data.title,
            description: metaDescription,
            url: blogUrl,
            image: coverImage,
            datePublished: publishedIso,
            dateModified: data.updated_at ?? publishedIso,
            authorName: data.author?.name ?? undefined,
          }),
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Blogs', path: '/blog/' },
            { name: data.title, path: `/blog/${data.slug ?? ''}/` },
          ]),
          /*
            Only when the post has questions, and only alongside the accordion
            below. FAQPage markup describing content a visitor cannot see on
            the page breaches Google's structured-data guidelines and is the
            kind of thing that earns a manual action, so the schema and the
            rendered section are driven by the same array and cannot drift.
          */
          ...(faqs ? [faqSchema(faqs)] : []),
        ]}
      />
      <div className='bg-white min-h-screen pb-16  lg:mt-11'>
        <div className='max-w-4xl mx-auto px-4 pt-8 text-center'>
          {/* Category Badge */}
          {data.categories?.name && (
            <span className='inline-block bg-orange-500 text-white text-xs font-semibold px-4 py-1.5 rounded-full mb-4'>
              {data.categories.name}
            </span>
          )}
          <h1 className='text-2xl md:text-3xl lg:text-[2rem] font-extrabold leading-tight text-gray-900'>
            {data.title}
          </h1>
          <MetaRow publishedAt={publishedAt} readTime={data.read_time} />
        </div>

        {data.image?.[0]?.url && (
          <div className='max-w-7xl mx-auto px-4 mb-6'>
            <div className=' overflow-hidden shadow-md'>
              {/* <div className='w-full h-[400px] relative'> */}
              <div className='w-full aspect-video relative'>
                <Image
                  src={data.image[0].url}
                  alt={data.title}
                  fill
                  className='object-cover'
                  sizes='(max-width: 768px) 100vw, 1200px'
                  priority
                />
              </div>
            </div>
          </div>
        )}

        <div className='max-w-7xl mx-auto px-4 flex gap-5 items-start'>
          <div className='hidden md:flex flex-col gap-6  w-56 shrink-0'>
            {tocItems.length > 0 && (
              <TableOfContents items={tocItems} activeId={activeId} />
            )}
            {data && <AuthorSection blog={data} />}
          </div>

          <div className='flex-1 min-w-0'>
            {/* From the body, not `tocItems`: those come after the first paint,
                and a bar arriving then would push the article down. */}
            {/<h[1-6][\s>]/i.test(data.descp ?? '') && (
              <MobileContents items={tocItems} activeId={activeId} />
            )}
            {/*
              Tables come out of the editor at their natural width, which on a
              phone is wider than the article column and would otherwise push
              the whole page sideways. Scoping the scroll to the table itself
              (rather than the body) keeps paragraphs wrapping normally.
            */}
            <div className='ql-snow [&_table]:block [&_table]:overflow-x-auto [&_table]:max-w-full'>
              <div
                className='ql-editor !p-0 prose prose-sm md:prose-base max-w-none
                [&_p]:!my-4
                prose-headings:mt-0
                prose-headings:mb-1
                [&_p:has(> br:only-child)]:hidden
                 prose-headings:text-gray-900
                 prose-a:text-blue-600
                 prose-a:no-underline
                 prose-blockquote:border-blue-500 prose-blockquote:bg-blue-50
                 prose-code:bg-gray-100 prose-code:px-1 prose-code:rounded
                 prose-pre:bg-slate-800 prose-pre:text-gray-100
                 prose-img:rounded-lg prose-img:shadow-md
                 prose-table:w-full prose-th:bg-gray-50 prose-th:text-left
                 prose-th:px-3 prose-th:py-2 prose-td:px-3 prose-td:py-2
                 prose-th:border prose-td:border prose-th:border-gray-200
                 prose-td:border-gray-200'
                dangerouslySetInnerHTML={{
                  __html: processedHtml || data.descp,
                }}
              />
            </div>
            <AuthorSection blog={data} className='md:hidden' />
          </div>
        </div>
        {faqs && (
          <div className='max-w-4xl mx-auto px-4 mt-12'>
            {/* The same component the domain pages use, so a reader meets one
                FAQ treatment across the site. Payload rows have string ids
                that mean nothing here, so the index supplies the key the
                accordion opens on. */}
            <FAQ
              withTopDivider
              faqsContent={faqs.map((faq, index) => ({
                id: index,
                question: faq.question,
                answer: faq.answer,
              }))}
            />
          </div>
        )}
        {featuredBlogs && featuredBlogs.length > 0 && (
          <FeaturedBlogs blogs={featuredBlogs} />
        )}
      </div>
    </Layout>
  );
};

/**
 * Keyed by post, because going from one article to a related one reuses this
 * component: without it the previous article's body and contents list stay on
 * screen until the effects catch up, and for good if the new post has no body.
 */
const BlogPage: React.FC<BlogIDProps> = (props) => (
  <BlogID key={props.data?.id} {...props} />
);

export default BlogPage;

export const getServerSideProps: GetServerSideProps = async ({
  params,
  query,
  req,
  res,
}) => {
  const slug = typeof params?.slug === 'string' ? params.slug : '';
  if (!slug) return { notFound: true };

  // The token is scoped to one slug and signed, so this is the only thing that
  // can lift the published filter — and only for the post it was minted for.
  const preview = verifyPreviewToken(
    readCookie(req.headers.cookie, PREVIEW_COOKIE),
    slug
  );

  if (preview) {
    // Belt and braces alongside the noindex meta tag: a header cannot be
    // stripped by a proxy that rewrites HTML, and it also stops the response
    // being cached by anything in front of the app.
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  }

  try {
    // A missing slug used to return HTTP 200 with the raw PostgREST message
    // ("JSON object requested, multiple (or no) rows returned") rendered on the
    // page — a soft 404 that let Google index unlimited junk URLs. Missing is
    // now `null` and 404s; only a genuine failure reaches the catch, because a
    // database outage must not deindex every article on the site.
    const found = await getBlogWithFeatured(slug, preview);
    if (!found) return { notFound: true };
    const { blog: data, featured: featuredBlogs } = found;

    // `?preview` is where the admin's Preview button lands. It stays uncached
    // even without a valid cookie: the CDN keys on the URL, so caching it once
    // would hand every later preview that saved copy instead of the latest edit.
    if (!preview && query.preview === undefined) cachePublicBlogPage(res);

    // A published post reached through a preview cookie is just a normal page
    // view — the banner and noindex belong to drafts, not to the cookie.
    return {
      props: {
        data,
        featuredBlogs,
        preview: preview && data.status !== 'published',
      },
    };
  } catch (e) {
    console.error(`[blog] could not load ${slug}`, e);
    markBlogPageUnavailable(res);
    return { props: { error: 'Unable to load this article.' } };
  }
};
