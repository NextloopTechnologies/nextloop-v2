import {
  BrainCircuit,
  CalendarCheck,
  GitPullRequest,
  UsersRound,
} from 'lucide-react';
import { GetServerSideProps } from 'next';
import Link from 'next/link';
import React from 'react';

import Layout from '../../components/Layout/Layout';
import BookCallButton from '../../components/PortfolioPage/BookCallButton';
import { CaseTransitionStyles } from '../../components/PortfolioPage/caseTransition';
import FeaturedCaseStudy from '../../components/PortfolioPage/FeaturedCaseStudy';
import HeroStack from '../../components/PortfolioPage/HeroStack';
import PortfolioPageStyles from '../../components/PortfolioPage/PageStyles';
import ProcessSteps from '../../components/PortfolioPage/ProcessSteps';
import ProjectGrid from '../../components/PortfolioPage/ProjectGrid';
import ResultsStrip from '../../components/PortfolioPage/ResultsStrip';
import StickyBookCall from '../../components/PortfolioPage/StickyBookCall';
import { useScrollMemory } from '../../components/PortfolioPage/useScrollMemory';
import Seo from '../../components/Seo';
import { listPortfolio } from '../../lib/content';
import { isPortfolioService, portfolioPath } from '../../lib/content/portfolio';
import { IPortfolio, PortfolioService } from '../../types';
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
    icon: BrainCircuit,
    title: 'AI application engineering',
    body: 'Retrieval pipelines, drafting workflows and a model layer that routes each task across OpenAI and Anthropic models, so you are not tied to one provider.',
  },
  {
    icon: GitPullRequest,
    title: 'Code your team can review',
    body: 'On the legal-AI build, the client’s founding team reviewed our code and the retrieval quality directly.',
  },
  {
    icon: CalendarCheck,
    title: 'Fixed schedules, held',
    body: 'That build ran on a fixed four-month schedule and shipped on the committed date, with no extension and no cut in scope.',
  },
  {
    icon: UsersRound,
    title: 'Engineers or a whole team',
    body: 'Add engineers to your sprints, or hand a product to a dedicated pod with its own delivery manager.',
  },
];

const BandHeading: React.FC<{
  id: string;
  lead: string;
  accent: string;
  tone?: 'light' | 'dark';
  className?: string;
}> = ({ id, lead, accent, tone = 'light', className = '' }) => (
  <h2
    id={id}
    className={`text-balance text-[2rem] font-bold leading-[1.1] tracking-tight md:text-5xl ${
      tone === 'dark' ? 'text-white' : 'text-gray-900'
    } ${className}`}
  >
    {lead}{' '}
    <span className={tone === 'dark' ? 'text-orange-500' : 'text-orange-600'}>
      {accent}
    </span>
  </h2>
);

const Portfolio: React.FC<{
  data?: IPortfolio[];
  error?: string;
  initialService?: PortfolioService | null;
}> = ({ data, error, initialService = null }) => {
  useScrollMemory();
  const projects = data ?? [];
  const featured = projects.filter((p) => p.featured);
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

      <main className='selection:bg-orange-500 selection:text-black'>
        <CaseTransitionStyles />
        <PortfolioPageStyles />
        {/* Hero */}
        <section
          data-sticky-cta-hide=''
          className='flex items-center bg-black pb-20 pt-28 text-white md:pb-28 md:pt-40 lg:min-h-[92vh]'
        >
          <div className='mx-auto grid w-full max-w-7xl items-center gap-14 px-5 md:px-8 lg:grid-cols-12 lg:gap-12'>
            <div className='flex flex-col items-start gap-8 lg:col-span-7'>
              <h1 className='text-balance text-[2.5rem] font-bold leading-[1.04] tracking-[-0.03em] sm:text-6xl xl:text-7xl'>
                AI products, custom software and engineering teams,{' '}
                <span className='text-orange-500'>
                  shipped on committed dates
                </span>
              </h1>
              <p className='max-w-[54ch] text-lg leading-relaxed text-gray-300 md:text-xl'>
                We design, build and staff software for founders and technology
                leaders. Each project below shows the problem, what we built,
                the stack and the result.
              </p>
              <div className='flex flex-wrap items-center gap-x-8 gap-y-4'>
                <BookCallButton size='lg' location='hero' />
                <a
                  href='#featured-heading'
                  className="relative font-semibold text-white underline decoration-white/40 decoration-2 underline-offset-[6px] after:absolute after:-inset-x-1 after:-inset-y-2.5 after:content-[''] hover:decoration-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500"
                >
                  See the work
                </a>
              </div>
            </div>
            {featured.length > 0 && (
              <div className='lg:col-span-5'>
                <HeroStack projects={featured} />
              </div>
            )}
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
              <BookCallButton location='error' />
            </div>
          </section>
        ) : (
          <>
            {/* Featured case studies */}
            {featured.length > 0 && (
              <section
                aria-labelledby='featured-heading'
                className='scroll-mt-20 bg-white py-20 md:py-28'
              >
                <div className='mx-auto max-w-7xl px-5 md:px-8'>
                  <div className='mb-16 flex flex-col gap-5 md:mb-20 lg:flex-row lg:items-end lg:justify-between lg:gap-16'>
                    <BandHeading
                      id='featured-heading'
                      lead='Recent'
                      accent='case studies'
                      className='scroll-mt-28'
                    />
                    <p className='max-w-[44ch] text-lg leading-relaxed text-gray-700'>
                      Client names stay confidential, so each client is
                      described by industry and size.
                    </p>
                  </div>
                  {featured.map((p, i) => (
                    <FeaturedCaseStudy key={p.id} project={p} index={i} />
                  ))}
                </div>
              </section>
            )}

            {/* Filter + full grid: every project, featured ones included,
                so each service filter has something to show. */}
            <section
              id='all-projects'
              aria-labelledby='all-heading'
              className='scroll-mt-24 bg-[#f0f0f0] py-20 md:py-28'
            >
              <div className='mx-auto max-w-7xl px-5 md:px-8'>
                <div className='mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-16'>
                  <BandHeading id='all-heading' lead='All' accent='projects' />
                  <p className='max-w-[44ch] text-lg leading-relaxed text-gray-700'>
                    Filter by the service we delivered: custom software, AI
                    enablement or engineering staffing.
                  </p>
                </div>
                <ProjectGrid
                  projects={projects}
                  initialService={initialService}
                />
              </div>
            </section>

            <ResultsStrip projects={projects} />
          </>
        )}

        {/* How we work: the brand's process line, orange to yellow. */}
        <section
          aria-labelledby='how-heading'
          className='bg-black py-20 text-white md:py-28'
        >
          <div className='mx-auto max-w-7xl px-5 md:px-8'>
            <BandHeading
              id='how-heading'
              lead='How we'
              accent='work'
              tone='dark'
              className='mb-14 md:mb-20'
            />
            <ProcessSteps steps={STEPS} />
          </div>
        </section>

        {/* Tech founders */}
        <section
          aria-labelledby='founders-heading'
          className='bg-white py-20 md:py-28'
        >
          <div className='mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-12 lg:gap-16'>
            {/* Carries its own Book a call, so the sticky bar steps aside. */}
            <div
              data-sticky-cta-hide=''
              className='flex flex-col items-start gap-6 lg:col-span-5'
            >
              <BandHeading
                id='founders-heading'
                lead='Technical founder? Add'
                accent='our engineers'
              />
              <p className='text-lg leading-relaxed text-gray-700'>
                For founders and CTOs who already have a product direction and
                need senior engineering capacity on a fixed schedule.
              </p>
              <div className='flex flex-wrap items-center gap-x-6 gap-y-3 pt-2'>
                <BookCallButton location='founders' />
                <Link
                  href='/services/it-staff-augmentation/'
                  className="relative font-semibold text-orange-700 underline decoration-2 underline-offset-4 after:absolute after:-inset-x-1 after:-inset-y-2.5 after:content-[''] hover:text-orange-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-700"
                >
                  How staff augmentation works
                </Link>
              </div>
            </div>
            <ul className='grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-7'>
              {FOUNDER_POINTS.map(({ icon: Icon, ...p }) => {
                return (
                  <li key={p.title} className='flex flex-col gap-3'>
                    <span className='flex h-11 w-11 items-center justify-center rounded-xl bg-[#fff7ed]'>
                      <Icon
                        className='h-5 w-5 text-orange-700'
                        strokeWidth={2}
                        aria-hidden='true'
                      />
                    </span>
                    <h3 className='text-2xl font-semibold text-gray-900'>
                      {p.title}
                    </h3>
                    <p className='leading-relaxed text-gray-700'>{p.body}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Closing CTA. The site footer below is black, so this band is Mist. */}
        <section
          data-sticky-cta-hide=''
          aria-labelledby='closing-heading'
          className='bg-[#f0f0f0] py-24 md:py-32'
        >
          <div className='mx-auto flex max-w-3xl flex-col items-center gap-7 px-5 text-center md:px-8'>
            <BandHeading
              id='closing-heading'
              lead='Have a product to'
              accent='build?'
            />
            <p className='max-w-[52ch] text-lg leading-relaxed text-gray-700'>
              Tell us what you’re building and when it needs to ship. We’ll tell
              you how we’d staff it and what we’d build first.
            </p>
            <BookCallButton size='lg' location='closing' />
          </div>
        </section>
      </main>
      <StickyBookCall />
    </Layout>
  );
};

export default Portfolio;

export const getServerSideProps: GetServerSideProps = async ({ query }) => {
  // ?service= preselects the filter, so a filtered view can be shared or
  // linked from a campaign. Anything unrecognised falls back to all projects.
  const initialService = isPortfolioService(query.service)
    ? query.service
    : null;
  try {
    // The full case-study body is only read on the detail page; leaving it
    // out keeps it from being serialized into every visit to this page.
    const data = (await listPortfolio()).map(({ descp: _descp, ...p }) => p);
    return { props: { data, initialService } };
  } catch {
    // The raw error used to be printed on the page.
    return { props: { error: 'unavailable' } };
  }
};
