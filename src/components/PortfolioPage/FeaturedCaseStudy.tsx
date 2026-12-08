import Link from 'next/link';
import React from 'react';

import BookCallButton from './BookCallButton';
import { useCaseLinkTransition } from './caseTransition';
import { ClientLine, ProjectTags, ResultValue, StackList } from './ProjectMeta';
import ProjectVisual from './ProjectVisual';
import { portfolioPath } from '../../lib/content/portfolio';
import { IPortfolio } from '../../types';

/* The ::after widens the tap target to 44px without moving the layout. */
const textLink =
  "relative font-semibold text-orange-700 underline decoration-2 underline-offset-4 after:absolute after:-inset-x-1 after:-inset-y-2.5 after:content-[''] hover:text-orange-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-700";

/**
 * A featured case study, shown whole on the index: industry, problem, what we
 * built, stack, results and the call to action, so a buyer can judge it
 * without clicking through. Consecutive studies mirror, visual left then right.
 */
const FeaturedCaseStudy: React.FC<{ project: IPortfolio; index: number }> = ({
  project,
  index,
}) => {
  const headingId = `featured-${project.id}`;
  const mirrored = index % 2 === 1;
  const onCaseClick = useCaseLinkTransition();
  return (
    <article
      data-case=''
      id={`case-${project.slug ?? project.id}`}
      aria-labelledby={headingId}
      className='scroll-mt-28 border-t border-gray-200 py-16 first:border-t-0 first:pt-0 last:pb-0 md:py-24'
    >
      <div className='grid items-start gap-12 lg:grid-cols-12 lg:gap-16'>
        <div
          className={`flex flex-col gap-5 lg:col-span-6 ${
            mirrored ? 'lg:order-2' : ''
          }`}
        >
          <ProjectTags project={project} />
          <h3
            id={headingId}
            className='text-balance text-2xl font-bold leading-[1.15] tracking-tight text-gray-900 md:text-[1.875rem]'
          >
            <Link
              href={portfolioPath(project)}
              onClick={onCaseClick}
              className='rounded-sm hover:text-orange-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-700'
            >
              {project.title}
            </Link>
          </h3>
          <ClientLine project={project} />
          {project.problem && (
            <div className='mt-4 flex flex-col gap-2'>
              <h4 className='text-sm font-semibold text-gray-900'>
                The problem
              </h4>
              <p className='max-w-[62ch] text-lg leading-relaxed text-gray-700'>
                {project.problem}
              </p>
            </div>
          )}
        </div>

        <div className={`lg:col-span-6 ${mirrored ? 'lg:order-1' : ''}`}>
          <ProjectVisual
            project={project}
            priority={index === 0}
            sizes='(min-width: 1024px) 40vw, 100vw'
            mode='scroll'
            facing={mirrored ? 'right' : 'left'}
          />
        </div>
      </div>

      {project.results?.length ? (
        <dl className='mt-14 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4 lg:gap-x-10'>
          {project.results.map((r) => (
            <ResultValue
              key={r.label}
              value={r.value}
              label={r.label}
              size='lg'
            />
          ))}
        </dl>
      ) : null}

      <div className='mt-14 grid gap-12 lg:grid-cols-12 lg:gap-16'>
        {project.built?.length ? (
          <div className='flex flex-col gap-5 lg:col-span-8'>
            <h4 className='text-sm font-semibold text-gray-900'>
              What we built
            </h4>
            <ul className='grid gap-x-10 gap-y-6 sm:grid-cols-2'>
              {project.built.map((b) => (
                <li key={b.title} className='flex flex-col gap-1.5'>
                  <span className='text-lg font-semibold leading-snug text-gray-900'>
                    {b.title}
                  </span>
                  <span className='leading-relaxed text-gray-700'>
                    {b.body}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className='flex flex-col gap-8 lg:col-span-4'>
          {project.stack?.length ? (
            <div className='flex flex-col gap-3'>
              <h4 className='text-sm font-semibold text-gray-900'>Stack</h4>
              <StackList stack={project.stack} />
            </div>
          ) : null}
          <div className='flex flex-col items-start gap-4 rounded-2xl bg-[#f0f0f0] p-6'>
            <p className='text-lg font-semibold leading-snug text-gray-900'>
              Facing a similar build?
            </p>
            <BookCallButton location='featured' />
            <Link
              href={portfolioPath(project)}
              onClick={onCaseClick}
              className={textLink}
            >
              Read the full case study
              <span className='sr-only'>: {project.title}</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};

export default FeaturedCaseStudy;
