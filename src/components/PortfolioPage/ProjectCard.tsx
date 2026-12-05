import Link from 'next/link';
import React from 'react';

import BookCallButton from './BookCallButton';
import { ClientLine, ProjectTags, ResultValue, StackList } from './ProjectMeta';
import ProjectVisual from './ProjectVisual';
import { portfolioPath } from '../../lib/content/portfolio';
import { IPortfolio } from '../../types';

/**
 * A grid project: industry and services, what we built, stack, the headline
 * result, and both next steps. The full problem lives on the case study page.
 * The title link is the card's one navigation target; the booking button is a
 * separate control, so the card is not one big link.
 */
const ProjectCard: React.FC<{ project: IPortfolio }> = ({ project }) => {
  const headingId = `project-${project.id}`;
  const headline = project.results?.[0];
  return (
    <article
      aria-labelledby={headingId}
      className='flex h-full flex-col gap-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6'
    >
      <ProjectVisual project={project} />
      <ProjectTags project={project} />
      <div className='flex flex-col gap-2'>
        <h3
          id={headingId}
          className='text-xl font-semibold leading-snug text-gray-900 md:text-2xl'
        >
          <Link
            href={portfolioPath(project)}
            className='rounded-sm hover:text-orange-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500'
          >
            {project.title}
          </Link>
        </h3>
        <ClientLine project={project} />
      </div>
      {project.summary && (
        <p className='leading-relaxed text-gray-700'>{project.summary}</p>
      )}
      {project.stack?.length ? <StackList stack={project.stack} /> : null}
      {headline && (
        <dl className='border-t border-gray-200 pt-4'>
          <ResultValue value={headline.value} label={headline.label} />
        </dl>
      )}
      <div className='mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-2'>
        <BookCallButton />
        <Link
          href={portfolioPath(project)}
          className='font-semibold text-orange-700 underline decoration-2 underline-offset-4 hover:text-orange-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500'
          aria-label={`Read the case study: ${project.title}`}
        >
          Read the case study
        </Link>
      </div>
    </article>
  );
};

export default ProjectCard;
