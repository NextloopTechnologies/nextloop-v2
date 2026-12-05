import Image from 'next/image';
import React from 'react';

import Todo from './Todo';
import { IPortfolio } from '../../types';
import { firstImageUrl } from '../../utils/media';

/**
 * The project's screenshot, or a neutral placeholder until an anonymized one
 * is uploaded. Every old thumbnail showed a client's name, so the content load
 * cleared them; the placeholder names the industry and is marked TODO.
 * Group 3 replaces this frame with device mockups in perspective.
 */
const ProjectVisual: React.FC<{
  project: Pick<IPortfolio, 'title' | 'image' | 'industry'>;
  priority?: boolean;
  className?: string;
}> = ({ project, priority = false, className = '' }) => {
  const src = firstImageUrl(project.image);
  return (
    <div
      className={`relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#1d1d1d] ${className}`}
    >
      {src ? (
        <Image
          src={src}
          alt={`Screens from the ${project.title ?? 'project'}`}
          fill
          sizes='(min-width: 1024px) 50vw, 100vw'
          className='object-cover'
          priority={priority}
        />
      ) : (
        <div className='flex h-full flex-col items-start justify-end gap-3 p-6'>
          <span className='text-lg font-semibold text-white'>
            {project.industry}
          </span>
          <Todo tone='dark'>TODO: anonymized screenshot</Todo>
        </div>
      )}
    </div>
  );
};

export default ProjectVisual;
