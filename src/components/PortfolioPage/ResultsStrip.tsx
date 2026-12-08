import Link from 'next/link';
import React from 'react';

import { ResultValue } from './ProjectMeta';
import { isTodo, portfolioPath } from '../../lib/content/portfolio';
import { IPortfolio, IPortfolioResult } from '../../types';

type Picked = IPortfolioResult & { project: IPortfolio };

/**
 * Up to `max` figures, at most `perProject` from any one case study, in the
 * portfolio's own order. Only real numbers qualify: a TODO never reaches the
 * strip, so the strip fills in by itself as the team supplies results.
 */
export const pickResults = (
  projects: IPortfolio[],
  max = 4,
  perProject = 2
): Picked[] =>
  projects
    .flatMap((project) =>
      (project.results ?? [])
        .filter((r) => !isTodo(r.value))
        .slice(0, perProject)
        .map((r) => ({ ...r, project }))
    )
    .slice(0, max);

/**
 * The results strip: the strongest measured outcomes across the portfolio,
 * each credited to the industry it came from and linked to that case study.
 * Renders nothing when no project has a real figure yet.
 */
const ResultsStrip: React.FC<{ projects: IPortfolio[] }> = ({ projects }) => {
  const picked = pickResults(projects);
  if (!picked.length) return null;

  return (
    <section
      aria-labelledby='results-strip-heading'
      className='bg-white py-20 md:py-24'
    >
      <div className='mx-auto max-w-7xl px-5 md:px-8'>
        <div className='mb-12 flex flex-col gap-5 md:mb-14 lg:flex-row lg:items-end lg:justify-between lg:gap-16'>
          <h2
            id='results-strip-heading'
            className='text-balance text-[2rem] font-bold leading-[1.1] tracking-tight text-gray-900 md:text-5xl'
          >
            The work, in <span className='text-orange-600'>numbers</span>
          </h2>
          <p className='max-w-[44ch] text-lg leading-relaxed text-gray-700'>
            Each figure comes from a case study on this page. Follow the link
            under it for the detail behind the number.
          </p>
        </div>
        <ul className='grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4'>
          {picked.map((r) => (
            <li
              key={`${r.project.id}-${r.label}`}
              className='flex flex-col gap-4'
            >
              <dl>
                <ResultValue value={r.value} label={r.label} size='lg' />
              </dl>
              <Link
                href={portfolioPath(r.project)}
                className="relative self-start rounded-sm text-sm font-semibold after:absolute after:-inset-x-1 after:-inset-y-3 after:content-[''] text-orange-700 underline decoration-2 underline-offset-4 hover:text-orange-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-700"
              >
                {r.project.industry ?? 'Case study'}
                <span className='sr-only'>: {r.project.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default ResultsStrip;
