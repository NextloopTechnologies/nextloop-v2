import Link from 'next/link';
import React from 'react';

import BookCallButton from './BookCallButton';
import { ClientLine, ProjectTags, ResultValue, StackList } from './ProjectMeta';
import ProjectVisual from './ProjectVisual';
import { portfolioPath } from '../../lib/content/portfolio';
import { IPortfolio } from '../../types';

/**
 * A featured case study, shown whole on the index: industry, problem, what we
 * built, stack, results and the call to action, so a buyer can judge it
 * without clicking through.
 */
const FeaturedCaseStudy: React.FC<{ project: IPortfolio; index: number }> = ({
  project,
  index,
}) => {
  const headingId = `featured-${project.id}`;
  return (
    <article
      aria-labelledby={headingId}
      className='grid gap-10 border-t border-gray-200 py-14 first:border-t-0 first:pt-0 lg:grid-cols-12 lg:gap-14'
    >
      <div className='flex flex-col gap-6 lg:col-span-7'>
        <ProjectTags project={project} />
        <h3
          id={headingId}
          className='text-2xl font-bold leading-tight text-gray-900 md:text-4xl'
        >
          <Link
            href={portfolioPath(project)}
            className='rounded-sm hover:text-orange-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500'
          >
            {project.title}
          </Link>
        </h3>
        <ClientLine project={project} />

        {project.results?.length ? (
          <dl className='grid grid-cols-2 gap-x-6 gap-y-6 border-y border-gray-200 py-6 xl:grid-cols-4'>
            {project.results.map((r) => (
              <ResultValue key={r.label} value={r.value} label={r.label} />
            ))}
          </dl>
        ) : null}

        {project.problem && (
          <div className='flex flex-col gap-2'>
            <h4 className='text-lg font-semibold text-gray-900'>The problem</h4>
            <p className='max-w-[68ch] text-lg leading-relaxed text-gray-700'>
              {project.problem}
            </p>
          </div>
        )}

        {project.built?.length ? (
          <div className='flex flex-col gap-3'>
            <h4 className='text-lg font-semibold text-gray-900'>
              What we built
            </h4>
            <ul className='grid gap-4 sm:grid-cols-2'>
              {project.built.map((b) => (
                <li key={b.title} className='flex flex-col gap-1'>
                  <span className='font-semibold text-gray-900'>{b.title}</span>
                  <span className='leading-relaxed text-gray-700'>
                    {b.body}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {project.stack?.length ? (
          <div className='flex flex-col gap-2'>
            <h4 className='text-lg font-semibold text-gray-900'>Stack</h4>
            <StackList stack={project.stack} />
          </div>
        ) : null}

        <div className='flex flex-wrap items-center gap-x-6 gap-y-4 pt-2'>
          <BookCallButton />
          <Link
            href={portfolioPath(project)}
            className='font-semibold text-orange-700 underline decoration-2 underline-offset-4 hover:text-orange-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500'
          >
            Read the full case study
          </Link>
        </div>
      </div>

      <div className='lg:col-span-5'>
        <ProjectVisual
          project={project}
          priority={index === 0}
          className='lg:sticky lg:top-28'
        />
      </div>
    </article>
  );
};

export default FeaturedCaseStudy;
