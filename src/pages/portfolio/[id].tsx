import parse from 'html-react-parser';
import { GetServerSideProps } from 'next';
import Link from 'next/link';
import React from 'react';

import Layout from '../../components/Layout/Layout';
import BookCallButton from '../../components/PortfolioPage/BookCallButton';
import {
  ClientLine,
  ProjectTags,
  ResultValue,
} from '../../components/PortfolioPage/ProjectMeta';
import ProjectVisual from '../../components/PortfolioPage/ProjectVisual';
import Todo from '../../components/PortfolioPage/Todo';
import Seo from '../../components/Seo';
import { getPortfolioByRef, listPortfolio } from '../../lib/content';
import { isTodo, portfolioPath } from '../../lib/content/portfolio';
import { IPortfolio, PORTFOLIO_SERVICES } from '../../types';
import { getBaseUrl } from '../../utils/getBaseUrl';
import { firstImageUrl } from '../../utils/media';
import {
  breadcrumbSchema,
  caseStudySchema,
  toPlainText,
} from '../../utils/structuredData';

type Props = {
  data: IPortfolio;
  next: Pick<IPortfolio, 'id' | 'slug' | 'title' | 'industry'> | null;
};

const linkClass =
  'font-semibold text-orange-700 underline decoration-2 underline-offset-4 hover:text-orange-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500';

/** One row of the "At a glance" list; a TODO value renders as a marked placeholder. */
const Fact: React.FC<{ term: string; value?: React.ReactNode }> = ({
  term,
  value,
}) =>
  value ? (
    <div className='flex flex-col gap-1 border-t border-gray-200 py-4 first:border-t-0 first:pt-0'>
      <dt className='text-sm text-gray-600'>{term}</dt>
      <dd className='font-medium text-gray-900'>
        {typeof value === 'string' && isTodo(value) ? (
          <Todo>{value}</Todo>
        ) : (
          value
        )}
      </dd>
    </div>
  ) : null;

const PortfolioID: React.FC<Props> = ({ data, next }) => {
  const path = portfolioPath(data);
  const image = firstImageUrl(data.image) ?? undefined;
  const description = data.summary ?? toPlainText(data.descp, 158);

  return (
    <Layout>
      <Seo
        title={`${
          data.title ?? 'Case study'
        } | Case study | Nextloop Technologies`}
        description={description}
        image={image}
        jsonLd={[
          caseStudySchema({
            title: data.title ?? 'Case study',
            description: data.summary ?? toPlainText(data.descp, 300),
            url: `${getBaseUrl()}${path}`,
            image,
          }),
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Portfolio', path: '/portfolio/' },
            { name: data.title ?? 'Case study', path },
          ]),
        ]}
      />

      <main>
        {/* Hero. The header is solid white on /portfolio/* detail pages, so the
            band starts below it rather than under it. */}
        <section className='bg-black pb-16 pt-32 text-white md:pb-20 md:pt-40'>
          <div className='mx-auto flex max-w-5xl flex-col items-start gap-6 px-5 md:px-8'>
            <nav aria-label='Breadcrumb'>
              <ol className='flex flex-wrap items-center gap-2 text-sm text-gray-300'>
                <li>
                  <Link href='/' className='hover:text-white hover:underline'>
                    Home
                  </Link>
                </li>
                <li aria-hidden='true'>/</li>
                <li>
                  <Link
                    href='/portfolio/'
                    className='hover:text-white hover:underline'
                  >
                    Portfolio
                  </Link>
                </li>
                <li aria-hidden='true'>/</li>
                <li aria-current='page' className='text-gray-400'>
                  Case study
                </li>
              </ol>
            </nav>
            <ProjectTags project={data} tone='dark' />
            <h1 className='text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl'>
              {data.title}
            </h1>
            {data.summary && (
              <p className='max-w-[65ch] text-lg leading-relaxed text-gray-300 md:text-xl'>
                {data.summary}
              </p>
            )}
            <ClientLine project={data} tone='dark' />
            <BookCallButton size='lg' />
          </div>
        </section>

        {/* Results */}
        {data.results?.length ? (
          <section
            aria-labelledby='results-heading'
            className='bg-white pt-16 md:pt-20'
          >
            <div className='mx-auto max-w-5xl px-5 md:px-8'>
              <h2 id='results-heading' className='sr-only'>
                Results
              </h2>
              <dl className='grid grid-cols-2 gap-x-6 gap-y-8 border-b border-gray-200 pb-12 md:grid-cols-4'>
                {data.results.map((r) => (
                  <ResultValue
                    key={r.label}
                    value={r.value}
                    label={r.label}
                    size='lg'
                  />
                ))}
              </dl>
            </div>
          </section>
        ) : null}

        {/* Body + at a glance */}
        <section className='bg-white py-16 md:py-20'>
          <div className='mx-auto grid max-w-5xl gap-14 px-5 md:px-8 lg:max-w-7xl lg:grid-cols-12'>
            <div className='flex flex-col gap-12 lg:col-span-8'>
              <ProjectVisual project={data} priority />

              {data.problem && (
                <div className='flex flex-col gap-3'>
                  <h2 className='text-2xl font-bold text-gray-900 md:text-3xl'>
                    The problem
                  </h2>
                  <p className='max-w-[68ch] text-lg leading-relaxed text-gray-700'>
                    {data.problem}
                  </p>
                </div>
              )}

              {data.built?.length ? (
                <div className='flex flex-col gap-5'>
                  <h2 className='text-2xl font-bold text-gray-900 md:text-3xl'>
                    What we built
                  </h2>
                  <ul className='grid gap-6 sm:grid-cols-2'>
                    {data.built.map((b) => (
                      <li
                        key={b.title}
                        className='flex flex-col gap-1 border-t border-gray-200 pt-4'
                      >
                        <h3 className='font-semibold text-gray-900'>
                          {b.title}
                        </h3>
                        <p className='leading-relaxed text-gray-700'>
                          {b.body}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {data.descp && (
                <div className='flex flex-col gap-3'>
                  <h2 className='text-2xl font-bold text-gray-900 md:text-3xl'>
                    How we approached it
                  </h2>
                  {/* Body headings are h2 in the CMS; inside this section they
                      sit one level down, so prose styles them as subheads. */}
                  <div className='prose prose-lg max-w-[68ch] prose-headings:text-xl prose-headings:font-semibold prose-li:my-1'>
                    {parse(data.descp.replace(/<(\/?)h2\b/gi, '<$1h3'))}
                  </div>
                </div>
              )}
            </div>

            <aside aria-labelledby='glance-heading' className='lg:col-span-4'>
              <div className='rounded-2xl border border-gray-200 p-6 lg:sticky lg:top-28'>
                <h2
                  id='glance-heading'
                  className='mb-5 text-lg font-semibold text-gray-900'
                >
                  At a glance
                </h2>
                <dl>
                  <Fact
                    term='Client'
                    value={data.clientDescriptor ?? undefined}
                  />
                  <Fact
                    term='Company size'
                    value={data.clientSize ?? undefined}
                  />
                  <Fact term='Industry' value={data.industry ?? undefined} />
                  <Fact
                    term='Services'
                    value={
                      data.services?.length
                        ? data.services
                            .map((s) => PORTFOLIO_SERVICES[s])
                            .join(', ')
                        : undefined
                    }
                  />
                  <Fact
                    term='Engagement'
                    value={data.engagement ?? undefined}
                  />
                  <Fact term='Timeline' value={data.timeline ?? undefined} />
                  <Fact term='Team' value={data.team ?? undefined} />
                  <Fact
                    term='Stack'
                    value={
                      data.stack?.length ? data.stack.join(', ') : undefined
                    }
                  />
                </dl>
                <div className='mt-6'>
                  <BookCallButton className='w-full justify-center' />
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* Closing CTA and next case study. Mist, because the footer is black. */}
        <section
          aria-labelledby='closing-heading'
          className='bg-[#f0f0f0] py-20 md:py-24'
        >
          <div className='mx-auto flex max-w-5xl flex-col items-start gap-10 px-5 md:px-8'>
            <div className='flex flex-col items-start gap-5'>
              <h2
                id='closing-heading'
                className='text-3xl font-bold leading-tight tracking-tight text-gray-900 md:text-4xl'
              >
                Building something{' '}
                <span className='text-orange-700'>similar?</span>
              </h2>
              <p className='max-w-[60ch] text-lg leading-relaxed text-gray-700'>
                Tell us what you’re building and when it needs to ship. We’ll
                tell you how we’d staff it and what we’d build first.
              </p>
              <BookCallButton size='lg' />
            </div>
            <div className='flex w-full flex-wrap items-center justify-between gap-4 border-t border-gray-300 pt-8'>
              <Link href='/portfolio/' className={linkClass}>
                All case studies
              </Link>
              {next && (
                <Link href={portfolioPath(next)} className={linkClass}>
                  Next: {next.title}
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
};

export default PortfolioID;

export const getServerSideProps: GetServerSideProps<Props> = async ({
  params,
}) => {
  const ref = typeof params?.id === 'string' ? params.id : '';
  if (!ref) return { notFound: true };

  // A failed read throws and renders the 500 page: a 404 here would tell
  // search engines a live case study is gone.
  const data = await getPortfolioByRef(ref);
  if (!data) return { notFound: true };

  // Old numeric URLs move permanently to the slug, which carries no client name.
  if (/^\d+$/.test(ref) && data.slug) {
    return { redirect: { destination: portfolioPath(data), permanent: true } };
  }

  const list = await listPortfolio().catch(() => [] as IPortfolio[]);
  const at = list.findIndex((p) => p.id === data.id);
  const nextItem =
    list.length > 1 && at >= 0 ? list[(at + 1) % list.length] : null;

  return {
    props: {
      data,
      next: nextItem
        ? {
            id: nextItem.id,
            slug: nextItem.slug ?? null,
            title: nextItem.title ?? null,
            industry: nextItem.industry ?? null,
          }
        : null,
    },
  };
};
