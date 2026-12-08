import parse from 'html-react-parser';
import { GetServerSideProps } from 'next';
import Link from 'next/link';
import React from 'react';

import Layout from '../../components/Layout/Layout';
import BookCallButton from '../../components/PortfolioPage/BookCallButton';
import {
  CaseTransitionStyles,
  useCaseLinkTransition,
} from '../../components/PortfolioPage/caseTransition';
import PortfolioPageStyles from '../../components/PortfolioPage/PageStyles';
import {
  ClientLine,
  ProjectTags,
  ResultValue,
} from '../../components/PortfolioPage/ProjectMeta';
import ProjectVisual from '../../components/PortfolioPage/ProjectVisual';
import StickyBookCall from '../../components/PortfolioPage/StickyBookCall';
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

/* The ::after widens the tap target to 44px without moving the layout. */
const linkClass =
  "relative font-semibold text-orange-700 underline decoration-2 underline-offset-4 after:absolute after:-inset-x-1 after:-inset-y-2.5 after:content-[''] hover:text-orange-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-700";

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
  const onCaseClick = useCaseLinkTransition();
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
            industry: data.industry ?? undefined,
            stack: data.stack,
          }),
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Portfolio', path: '/portfolio/' },
            { name: data.title ?? 'Case study', path },
          ]),
        ]}
      />

      <main className='selection:bg-orange-500 selection:text-black'>
        <CaseTransitionStyles />
        <PortfolioPageStyles />
        {/* Hero */}
        <section
          data-sticky-cta-hide=''
          className='bg-black pb-16 pt-28 text-white md:pb-24 md:pt-40'
        >
          <div className='mx-auto grid max-w-7xl items-center gap-12 px-5 md:px-8 lg:grid-cols-12 lg:gap-14'>
            <div className='flex flex-col items-start gap-6 lg:col-span-7'>
              <nav aria-label='Breadcrumb'>
                <ol className='flex flex-wrap items-center gap-2 text-sm text-gray-300'>
                  <li>
                    <Link
                      href='/'
                      className="relative rounded-sm after:absolute after:-inset-x-1 after:-inset-y-3 after:content-[''] hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
                    >
                      Home
                    </Link>
                  </li>
                  <li aria-hidden='true' className='text-gray-500'>
                    /
                  </li>
                  <li>
                    <Link
                      href='/portfolio/'
                      className="relative rounded-sm after:absolute after:-inset-x-1 after:-inset-y-3 after:content-[''] hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
                    >
                      Portfolio
                    </Link>
                  </li>
                  <li aria-hidden='true' className='text-gray-500'>
                    /
                  </li>
                  <li aria-current='page' className='text-gray-400'>
                    {data.industry ?? 'Case study'}
                  </li>
                </ol>
              </nav>
              <ProjectTags project={data} tone='dark' />
              <h1 className='text-balance text-4xl font-bold leading-[1.06] tracking-[-0.03em] md:text-6xl'>
                {data.title}
              </h1>
              {data.summary && (
                <p className='max-w-[58ch] text-lg leading-relaxed text-gray-300 md:text-xl'>
                  {data.summary}
                </p>
              )}
              <ClientLine project={data} tone='dark' />
              <div className='pt-2'>
                <BookCallButton size='lg' location='case-hero' />
              </div>
            </div>
            <div className='lg:col-span-5'>
              <ProjectVisual
                project={data}
                priority
                sizes='(min-width: 1024px) 38vw, 100vw'
                mode='settle'
                facing='left'
                transitionName='case-visual'
              />
            </div>
          </div>
        </section>

        {/* Results */}
        {data.results?.length ? (
          <section
            aria-labelledby='results-heading'
            className='bg-white pt-16 md:pt-24'
          >
            <div className='mx-auto max-w-7xl px-5 md:px-8'>
              <h2 id='results-heading' className='sr-only'>
                Results
              </h2>
              <dl className='grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4 lg:gap-x-10'>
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

        {/* Body + at a glance. globals.css gives every section overflow:
            hidden, which makes the section the sticky card's scroll box: the
            card then sits 112px low and never sticks. Clip does not. */}
        <section className='overflow-clip bg-white py-16 md:py-24'>
          <div className='mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-12 lg:gap-16'>
            <div className='flex flex-col gap-16 lg:col-span-8'>
              {data.problem && (
                <div className='flex flex-col gap-4'>
                  <h2 className='text-3xl font-bold tracking-tight text-gray-900 md:text-4xl'>
                    The <span className='text-orange-600'>problem</span>
                  </h2>
                  <p className='max-w-[66ch] text-lg leading-relaxed text-gray-700 md:text-xl md:leading-relaxed'>
                    {data.problem}
                  </p>
                </div>
              )}

              {data.built?.length ? (
                <div className='flex flex-col gap-8'>
                  <h2 className='text-3xl font-bold tracking-tight text-gray-900 md:text-4xl'>
                    What we <span className='text-orange-600'>built</span>
                  </h2>
                  <ul className='grid gap-x-10 gap-y-8 sm:grid-cols-2'>
                    {data.built.map((b) => (
                      <li
                        key={b.title}
                        className='flex flex-col gap-2 border-t-2 border-gray-900 pt-4'
                      >
                        <h3 className='text-xl font-semibold leading-snug text-gray-900'>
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
                <div className='flex flex-col gap-4'>
                  <h2 className='text-3xl font-bold tracking-tight text-gray-900 md:text-4xl'>
                    How we{' '}
                    <span className='text-orange-600'>approached it</span>
                  </h2>
                  {/* Body headings are h2 in the CMS; inside this section they
                      sit one level down, so prose styles them as subheads. */}
                  <div className='prose prose-lg max-w-[66ch] prose-headings:mb-3 prose-headings:mt-10 prose-headings:text-xl prose-headings:font-semibold prose-headings:text-gray-900 prose-p:text-gray-700 prose-li:my-1.5 prose-li:text-gray-700 prose-li:marker:text-gray-400 prose-strong:text-gray-900'>
                    {parse(data.descp.replace(/<(\/?)h2\b/gi, '<$1h3'))}
                  </div>
                </div>
              )}
            </div>

            <aside aria-labelledby='glance-heading' className='lg:col-span-4'>
              {/* Carries its own Book a call, so the floating one stays out of its way. */}
              <div
                data-sticky-cta-hide=''
                className='rounded-2xl bg-white p-6 shadow-lg ring-1 ring-gray-200 md:p-7 lg:sticky lg:top-28'
              >
                <h2
                  id='glance-heading'
                  className='mb-5 text-[1.625rem] font-bold tracking-tight text-gray-900'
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
                <div className='mt-6 border-t border-gray-200 pt-6'>
                  <BookCallButton className='w-full' location='case-glance' />
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* Closing CTA and next case study. Mist, because the footer is black. */}
        <section
          data-sticky-cta-hide=''
          aria-labelledby='closing-heading'
          className='bg-[#f0f0f0] py-20 md:py-28'
        >
          <div className='mx-auto flex max-w-7xl flex-col gap-14 px-5 md:px-8'>
            <div className='flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16'>
              <div className='flex flex-col gap-5'>
                <h2
                  id='closing-heading'
                  className='text-balance text-3xl font-bold leading-[1.1] tracking-tight text-gray-900 md:text-5xl'
                >
                  Building something{' '}
                  <span className='text-orange-600'>similar?</span>
                </h2>
                <p className='max-w-[56ch] text-lg leading-relaxed text-gray-700'>
                  Tell us what you’re building and when it needs to ship. We’ll
                  tell you how we’d staff it and what we’d build first.
                </p>
              </div>
              <BookCallButton
                size='lg'
                className='shrink-0'
                location='case-closing'
              />
            </div>
            <div className='flex w-full flex-col gap-4 border-t border-gray-300 pt-8 sm:flex-row sm:items-center sm:justify-between'>
              <Link href='/portfolio/' className={linkClass}>
                All case studies
              </Link>
              {next && (
                <Link
                  href={portfolioPath(next)}
                  onClick={onCaseClick}
                  className='group flex max-w-xl flex-col gap-1 rounded-sm text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-700 sm:text-right'
                >
                  <span className='text-sm text-gray-600'>Next case study</span>
                  <span className='text-lg font-semibold text-gray-900 group-hover:text-orange-700'>
                    {next.title}
                  </span>
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>
      <StickyBookCall prompt='Building something similar?' />
    </Layout>
  );
};

export default PortfolioID;

export const getServerSideProps: GetServerSideProps<Props> = async ({
  params,
}) => {
  const ref = typeof params?.id === 'string' ? params.id : '';
  // Only a slug or an old numeric id can match. Anything else (a stray
  // character, a null byte) is a 404 without a database round trip, rather
  // than a query the database rejects with a 500.
  if (!/^[a-z0-9_-]{1,160}$/i.test(ref)) return { notFound: true };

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
