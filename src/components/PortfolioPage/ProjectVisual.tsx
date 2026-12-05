import Image from 'next/image';
import React from 'react';

import Todo from './Todo';
import { IPortfolio } from '../../types';
import { firstImageUrl } from '../../utils/media';

type VisualProject = Pick<IPortfolio, 'title' | 'image' | 'industry' | 'built'>;

/** Projects whose build includes native apps get a phone beside the browser. */
const hasMobileApp = (p: VisualProject) =>
  (p.built ?? []).some((b) =>
    /\b(ios|android|mobile apps?|react native)\b/i.test(`${b.title} ${b.body}`)
  );

/**
 * The screen content: the uploaded screenshot, or a marked placeholder. Every
 * old thumbnail showed a client's name, so the content load cleared them.
 */
const Screen: React.FC<{
  project: VisualProject;
  priority: boolean;
  sizes: string;
  compact?: boolean;
}> = ({ project, priority, sizes, compact = false }) => {
  const src = firstImageUrl(project.image);
  if (src) {
    return (
      <Image
        src={src}
        alt=''
        fill
        sizes={sizes}
        className='object-cover object-top'
        priority={priority}
      />
    );
  }
  return (
    <div
      className='flex h-full flex-col justify-end gap-3 bg-[#111] p-5'
      style={{
        backgroundImage:
          'linear-gradient(rgb(255 255 255 / 0.05) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.05) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }}
    >
      {!compact && (
        <>
          <span className='text-balance text-lg font-semibold leading-snug text-white md:text-xl'>
            {project.industry}
          </span>
          <span>
            <Todo tone='dark'>TODO: anonymized screenshot</Todo>
          </span>
        </>
      )}
    </div>
  );
};

/**
 * The project in a device frame: a browser window, plus a phone when the build
 * shipped native apps. Flat for now; Group 3 sets the frames in perspective.
 * Both frames reserve their aspect ratio, so nothing shifts on load.
 */
const ProjectVisual: React.FC<{
  project: VisualProject;
  priority?: boolean;
  className?: string;
  sizes?: string;
}> = ({
  project,
  priority = false,
  className = '',
  sizes = '(min-width: 1024px) 45vw, 100vw',
}) => {
  const phone = hasMobileApp(project);
  const hasImage = !!firstImageUrl(project.image);
  return (
    <div
      className={`relative ${phone ? 'pb-[9%] pr-[11%]' : ''} ${className}`}
      role='img'
      aria-label={
        hasImage
          ? `Screens from the ${project.title ?? 'project'}`
          : `Screenshot to come for the ${project.title ?? 'project'}`
      }
    >
      <div className='overflow-hidden rounded-xl bg-[#1d1d1d] shadow-lg ring-1 ring-white/10'>
        <div className='flex items-center gap-3 px-4 py-2.5'>
          <span className='flex gap-1.5'>
            <span className='h-2.5 w-2.5 rounded-full bg-white/25' />
            <span className='h-2.5 w-2.5 rounded-full bg-white/25' />
            <span className='h-2.5 w-2.5 rounded-full bg-white/25' />
          </span>
          <span className='h-5 max-w-[60%] flex-1 rounded-full bg-white/10' />
        </div>
        <div className='relative aspect-[16/10] w-full'>
          <Screen project={project} priority={priority} sizes={sizes} />
        </div>
      </div>

      {phone && (
        <div className='absolute bottom-0 right-0 w-[27%] overflow-hidden rounded-[1.4rem] border-[5px] border-[#1d1d1d] bg-[#111] shadow-lg ring-1 ring-white/10'>
          <div className='relative aspect-[9/19]'>
            <span className='absolute left-1/2 top-1.5 z-10 h-1.5 w-1/3 -translate-x-1/2 rounded-full bg-[#1d1d1d]' />
            <Screen project={project} priority={false} sizes='15vw' compact />
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectVisual;
