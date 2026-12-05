import { ArrowDown } from 'lucide-react';
import React from 'react';

import Todo from './Todo';
import { isTodo } from '../../lib/content/portfolio';
import { IPortfolio } from '../../types';

/**
 * A featured case study previewed in the hero: industry, title and its lead
 * result, linking down to the full study on this page. Group 3 gives these
 * depth; for now they sit flat, the second offset under the first.
 */
const HeroCasePreview: React.FC<{ project: IPortfolio; offset?: boolean }> = ({
  project,
  offset = false,
}) => {
  const lead = project.results?.[0];
  return (
    <a
      href={`#case-${project.slug ?? project.id}`}
      className={`group flex flex-col gap-5 rounded-2xl bg-[#1d1d1d] p-6 shadow-lg ring-1 ring-white/10 transition-colors duration-200 hover:bg-[#262626] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 md:p-7 ${
        offset ? 'lg:ml-12' : 'lg:mr-12'
      }`}
    >
      <span className='flex items-start justify-between gap-4'>
        <span className='flex flex-col gap-1.5'>
          <span className='text-sm font-semibold text-gray-300'>
            {project.industry}
          </span>
          <span className='text-balance text-lg font-semibold leading-snug text-white'>
            {project.title}
          </span>
        </span>
        <ArrowDown
          className='mt-1 h-5 w-5 shrink-0 text-gray-400 transition-colors group-hover:text-white'
          aria-hidden='true'
        />
      </span>
      {lead && (
        <span className='flex flex-col gap-1 border-t border-white/15 pt-4'>
          {isTodo(lead.value) ? (
            <Todo tone='dark'>{lead.value}</Todo>
          ) : (
            <span className='text-3xl font-bold leading-none tracking-tight text-white tabular-nums'>
              {lead.value}
            </span>
          )}
          <span className='text-sm text-gray-300'>{lead.label}</span>
        </span>
      )}
      <span className='sr-only'>Jump to this case study</span>
    </a>
  );
};

export default HeroCasePreview;
