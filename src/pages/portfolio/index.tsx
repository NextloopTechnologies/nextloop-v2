import { GetServerSideProps } from 'next';
import Link from 'next/link';
import React from 'react';

import Layout from '../../components/Layout/Layout';
import BookCallButton from '../../components/PortfolioPage/BookCallButton';
import FeaturedCaseStudy from '../../components/PortfolioPage/FeaturedCaseStudy';
import ProjectCard from '../../components/PortfolioPage/ProjectCard';
import Seo from '../../components/Seo';
import { listPortfolio } from '../../lib/content';
import { portfolioPath } from '../../lib/content/portfolio';
import { IPortfolio } from '../../types';
import { getBaseUrl } from '../../utils/getBaseUrl';
import {
  breadcrumbSchema,
  collectionPageSchema,
} from '../../utils/structuredData';

const TITLE = 'AI and Custom Software Case Studies | Nextloop Technologies';
const DESCRIPTION =
  'Case studies in AI enablement, custom software and engineering staffing: the problem, what we built, the stack and the measured result. Book a call.';

/**
 * Every claim on this page comes from a case study or the project data.
 * The two "how we work" and "tech founders" sections cite the school and
 * legal-AI engagements by name of industry only; client names stay out.
 */
const STEPS = [
  {
    title: 'Discovery and solution design',
    body: 'We map the constraints before we write code: the data, the users, cost per query, the load on your busiest day. On the school platform, discovery took 3 weeks against 4 committed.',
  },
  {
    title: 'A dedicated pod with a named delivery manager',
    body: 'One team owns your product and ships milestones against committed dates. The school platform’s first release went live in week 10 of a 12-week commitment.',
  },
  {
    title: 'Release early, then keep improving',
    body: 'The core ships first and the rest builds on it in production. That engagement is now in its third year, with its language model under continuous development.',
  },
];

const FOUNDER_POINTS = [
  {
    title: 'AI application engineering',
    body: 'Retrieval pipelines, drafting workflows and a model layer that routes each task across OpenAI and Anthropic models, so you are not tied to one provider.',
  },
  {
    title: 'Code your team can review',
    body: 'On the legal-AI build, the client’s founding team reviewed our code and the retrieval quality directly.',
  },
  {
    title: 'Fixed schedules, held',
    body: 'That build ran on a fixed four-month schedule and shipped on the committed date, with no extension and no cut in scope.',
  },
  {
    title: 'Engineers or a whole team',
    body: 'Add engineers to your sprints, or hand a product to a dedicated pod with its own delivery manager.',
  },
];

const BandHeading: React.FC<{
  id: string;
  lead: string;
  accent: string;
  tone?: 'light' | 'dark';
}> = ({ id, lead, accent, tone = 'light' }) => (
  <h2
    id={id}
    className={`text-3xl font-bold leading-tight tracking-tight md:text-4xl ${
      tone === 'dark' ? 'text-white' : 'text-gray-900'
    }`}
  >
    {lead}{' '}
    <span className={tone === 'dark' ? 'text-orange-500' : 'text-orange-700'}>
      {accent}
    </span>
  </h2>
);

const Portfolio: React.FC<{ data?: IPortfolio[]; error?: string }> = ({
  data,
  error,
}) => {
  const projects = data ?? [];
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);
  const base = getBaseUrl();

  return (
    <Layout>
      <Seo
        title={TITLE}
        description={DESCRIPTION}
        jsonLd={[
          {
            ...collectionPageSchema({
              name: 'Nextloop Technologies case studies',
              description: DESCRIPTION,
              url: `${base}/portfolio/`,
            }),
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: projects.map((p, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: p.title,
                url: `${base}${portfolioPath(p)}`,
              })),
            },
          },
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Portfolio', path: '/portfolio/' },
          ]),
        ]}
      />

      <main>
        {/* Hero */}
        <section className='bg-black pb-20 pt-28 text-white md:pb-28 md:pt-44'>
          <div className='mx-auto flex max-w-5xl flex-col items-start gap-8 px-5 md:px-8'>
            <h1 className='text-4xl font-bold leading-[1.08] tracking-tight md:text-6xl'>
              AI products and custom software,{' '}
              <span className='text-orange-500'>
                shipped on committed dates
              </span>
            </h1>
            <p className='max-w-[60ch] text-lg leading-relaxed text-gray-300 md:text-xl'>
              We design, build and staff software for founders and technology
              leaders. Each project below shows the problem, what we built, the
              stack and the result the client measured.
            </p>
            <BookCallButton size='lg' />
          </div>
        </section>

        {error || !projects.length ? (
          <section className='bg-white py-24'>
            <div className='mx-auto flex max-w-3xl flex-col items-start gap-6 px-5 md:px-8'>
              <h2 className='text-2xl font-bold text-gray-900 md:text-3xl'>
                {error
                  ? 'We couldn’t load the case studies just now'
                  : 'Case studies are on their way'}
              </h2>
              <p className='text-lg leading-relaxed text-gray-700'>
                Book a call and one of our engineers will walk you through
                recent projects like yours.
              </p>
              <BookCallButton />
            </div>
          </section>
        ) : (
          <>
            {/* Featured case studies */}
            {featured.length > 0 && (
              <section
                aria-labelledby='featured-heading'
                className='bg-white py-20 md:py-24'
              >
                <div className='mx-auto max-w-7xl px-5 md:px-8'>
                  <div className='mb-14 flex max-w-3xl flex-col gap-4'>
                    <BandHeading
                      id='featured-heading'
                      lead='Recent'
                      accent='case studies'
                    />
                    <p className='text-lg leading-relaxed text-gray-700'>
                      We keep client names confidential, so each client is
                      described by industry and size.
                    </p>
                  </div>
                  {featured.map((p, i) => (
                    <FeaturedCaseStudy key={p.id} project={p} index={i} />
                  ))}
                </div>
              </section>
            )}

            {/* Full grid */}
            {rest.length > 0 && (
              <section
                aria-labelledby='more-heading'
                className='bg-[#f0f0f0] py-20 md:py-24'
              >
                <div className='mx-auto max-w-7xl px-5 md:px-8'>
                  <div className='mb-12 flex max-w-3xl flex-col gap-4'>
                    <BandHeading
                      id='more-heading'
                      lead='More'
                      accent='projects'
                    />
                    <p className='text-lg leading-relaxed text-gray-700'>
                      Earlier builds in financial education, connected devices,
                      consumer apps and event operations.
                    </p>
                  </div>
                  <ul className='grid gap-6 md:grid-cols-2 lg:gap-8'>
                    {rest.map((p) => (
                      <li key={p.id}>
                        <ProjectCard project={p} />
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            )}
          </>
        )}

        {/* How we work */}
        <section
          aria-labelledby='how-heading'
          className='bg-black py-20 text-white md:py-24'
        >
          <div className='mx-auto max-w-7xl px-5 md:px-8'>
            <div className='mb-12 max-w-3xl'>
              <BandHeading
                id='how-heading'
                lead='How we'
                accent='work'
                tone='dark'
              />
            </div>
            <ol className='grid gap-10 md:grid-cols-3 md:gap-8'>
              {STEPS.map((s, i) => (
                <li
                  key={s.title}
                  className='flex flex-col gap-3 border-t border-white/20 pt-6'
                >
                  <h3 className='text-xl font-semibold leading-snug'>
                    <span className='mr-2 tabular-nums text-gray-400'>
                      {i + 1}.
                    </span>
                    {s.title}
                  </h3>
                  <p className='leading-relaxed text-gray-300'>{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Tech founders */}
        <section
          aria-labelledby='founders-heading'
          className='bg-white py-20 md:py-24'
        >
          <div className='mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-12'>
            <div className='flex flex-col items-start gap-5 lg:col-span-5'>
              <BandHeading
                id='founders-heading'
                lead='Technical founder? Add'
                accent='our engineers'
              />
              <p className='text-lg leading-relaxed text-gray-700'>
                For founders and CTOs who already have a product direction and
                need senior engineering capacity on a fixed schedule.
              </p>
              <div className='flex flex-wrap items-center gap-x-6 gap-y-3'>
                <BookCallButton />
                <Link
                  href='/services/it-staff-augmentation/'
                  className='font-semibold text-orange-700 underline decoration-2 underline-offset-4 hover:text-orange-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500'
                >
                  How staff augmentation works
                </Link>
              </div>
            </div>
            <ul className='grid gap-8 sm:grid-cols-2 lg:col-span-7'>
              {FOUNDER_POINTS.map((p) => (
                <li
                  key={p.title}
                  className='flex flex-col gap-2 border-t border-gray-200 pt-5'
                >
                  <h3 className='text-lg font-semibold text-gray-900'>
                    {p.title}
                  </h3>
                  <p className='leading-relaxed text-gray-700'>{p.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Closing CTA. The site footer below is black, so this band is Mist. */}
        <section
          aria-labelledby='closing-heading'
          className='bg-[#f0f0f0] py-20 md:py-24'
        >
          <div className='mx-auto flex max-w-3xl flex-col items-center gap-6 px-5 text-center md:px-8'>
            <BandHeading
              id='closing-heading'
              lead='Have a product to'
              accent='build?'
            />
            <p className='text-lg leading-relaxed text-gray-700'>
              Tell us what you’re building and when it needs to ship. We’ll tell
              you how we’d staff it and what we’d build first.
            </p>
            <BookCallButton size='lg' />
          </div>
        </section>
      </main>
    </Layout>
  );
};

export default Portfolio;

export const getServerSideProps: GetServerSideProps = async () => {
  try {
    return { props: { data: await listPortfolio() } };
  } catch {
    // The raw error used to be printed on the page.
    return { props: { error: 'unavailable' } };
  }
};
