import type { GetServerSidePropsContext } from 'next';

import BlogHero, { DECK_SIZE } from '../../components/BlogPage/BlogHero';
import {
  isLinked,
  ListPost,
  toListPost,
} from '../../components/BlogPage/listPost';
import PostGrid from '../../components/BlogPage/PostGrid';
import Layout from '../../components/Layout/Layout';
import Seo from '../../components/Seo';
import {
  cachePublicBlogPage,
  markBlogPageUnavailable,
} from '../../lib/blogCache';
import { listBlogs } from '../../lib/content';
import {
  breadcrumbSchema,
  collectionPageSchema,
} from '../../utils/structuredData';

const INTRO =
  'Practical guides for tech leaders on software, AI, MVP and staffing.';

interface BlogPageProps {
  posts?: ListPost[];
  error?: string;
}

const BlogPage: React.FC<BlogPageProps> = ({ posts = [], error }) => {
  /**
   * The hero takes the newest posts and the grid shows the rest. The split is
   * by id, after both have read the same list: an earlier version dropped the
   * newest post from the list itself, and it appeared nowhere on this page.
   */
  const newest = posts.filter(isLinked).slice(0, DECK_SIZE);

  return (
    <Layout>
      <Seo
        noindex={Boolean(error)}
        title='Software Development Blogs | Nextloop'
        description='Read Nextloop blogs on software, AI, MVP and staffing. Practical guides for tech leaders — explore the latest posts and talk to our team.'
        jsonLd={[
          collectionPageSchema({
            name: 'Software Development Blogs | Nextloop',
            description:
              'Expert software, AI and IT consulting articles from Nextloop Technologies.',
            url: 'https://www.nextlooptechnologies.com/blog/',
          }),
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Blogs', path: '/blog/' },
          ]),
        ]}
      />

      <BlogHero posts={newest} intro={INTRO} />

      {error ? (
        <p className='bg-white px-4 py-24 text-center text-xl text-gray-700'>
          {error}
        </p>
      ) : (
        <PostGrid posts={posts} heroIds={newest.map((p) => p.id)} />
      )}
    </Layout>
  );
};

export default BlogPage;

export async function getServerSideProps({ res }: GetServerSidePropsContext) {
  try {
    const posts = (await listBlogs())
      .map(toListPost)
      .filter((p): p is ListPost => p !== null);
    cachePublicBlogPage(res);
    return { props: { posts } };
  } catch (e) {
    // The message can hold the failed SQL, so it goes to the log, not the page.
    console.error('[blog] could not load the list', e);
    markBlogPageUnavailable(res);
    return {
      props: {
        error: 'We could not load the articles. Please try again in a minute.',
      },
    };
  }
}
