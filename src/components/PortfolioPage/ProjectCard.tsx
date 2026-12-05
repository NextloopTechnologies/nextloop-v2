import Link from 'next/link';
import React from 'react';

import BookCallButton from './BookCallButton';
import { ClientLine, ProjectTags, ResultValue, StackList } from './ProjectMeta';
import ProjectVisual from './ProjectVisual';
import { portfolioPath } from '../../lib/content/portfolio';
import { IPortfolio } from '../../types';

/**
 * A grid project: a lifted white card with the device on a dark stage, then
 * industry and services, what we built, stack, the headline result and both
 * next steps. The title link is the card's one navigation target; the booking
 * button is a separate control, so the card is not one big link.
 */
const ProjectCard: React.FC<{ project: IPortfolio }> = ({ project }) => {
  const headingId = `project-${project.id}`;
  const headline = project.results?.[0];
  return (
    <article
      aria-labelledby={headingId}
      className='flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-lg'
    >
      <div className='bg-black p-6 sm:p-8'>
        <ProjectVisual
          project={project}
          sizes='(min-width: 768px) 40vw, 90vw'
        />
      </div>

      <div className='flex flex-1 flex-col gap-5 p-6 md:p-8'>
        <ProjectTags project={project} />
        <div className='flex flex-col gap-2'>
          <h3
            id={headingId}
            className='text-balance text-2xl font-bold leading-snug tracking-tight text-gray-900'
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

        <div className='mt-auto flex flex-col gap-6 pt-2'>
          {headline && (
            <dl>
              <ResultValue value={headline.value} label={headline.label} />
            </dl>
          )}
          <div className='flex flex-wrap items-center gap-x-6 gap-y-3'>
            <BookCallButton />
            <Link
              href={portfolioPath(project)}
              className='font-semibold text-orange-700 underline decoration-2 underline-offset-4 hover:text-orange-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500'
              aria-label={`Read the case study: ${project.title}`}
            >
              Read the case study
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};

export default ProjectCard;
