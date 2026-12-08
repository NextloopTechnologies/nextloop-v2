import React from 'react';

import CountUp from './CountUp';
import Todo from './Todo';
import { isTodo } from '../../lib/content/portfolio';
import { IPortfolio, PORTFOLIO_SERVICES } from '../../types';

type Tone = 'light' | 'dark';

/**
 * Industry and service tags. The industry reads as plain text; services are
 * the pills, because services are what the filter (Group 4) keys on.
 */
export const ProjectTags: React.FC<{
  project: Pick<IPortfolio, 'industry' | 'services'>;
  tone?: Tone;
}> = ({ project, tone = 'light' }) => (
  <ul
    className='flex flex-wrap items-center gap-2'
    aria-label='Industry and services'
  >
    {project.industry && (
      <li
        className={`mr-1 text-sm font-semibold ${
          tone === 'dark' ? 'text-white' : 'text-gray-900'
        }`}
      >
        {project.industry}
      </li>
    )}
    {(project.services ?? []).map((s) => (
      <li
        key={s}
        className={`rounded-full px-3 py-1 text-xs font-semibold ${
          tone === 'dark'
            ? 'bg-white/10 text-white'
            : 'bg-[#fff7ed] text-[#9a3412]'
        }`}
      >
        {PORTFOLIO_SERVICES[s]}
      </li>
    ))}
  </ul>
);

/** "An Indian legal-AI company · TODO: company size" */
export const ClientLine: React.FC<{
  project: Pick<IPortfolio, 'clientDescriptor' | 'clientSize'>;
  tone?: Tone;
}> = ({ project, tone = 'light' }) => {
  if (!project.clientDescriptor && !project.clientSize) return null;
  return (
    <p
      className={`text-base ${
        tone === 'dark' ? 'text-gray-300' : 'text-gray-600'
      }`}
    >
      <span className='sr-only'>Client: </span>
      {project.clientDescriptor}
      {project.clientSize && (
        <>
          {project.clientDescriptor ? (
            <span aria-hidden='true'> · </span>
          ) : null}
          {isTodo(project.clientSize) ? (
            <Todo tone={tone}>{project.clientSize}</Todo>
          ) : (
            project.clientSize
          )}
        </>
      )}
    </p>
  );
};

export const StackList: React.FC<{ stack: string[]; tone?: Tone }> = ({
  stack,
  tone = 'light',
}) =>
  stack.length ? (
    <ul className='flex flex-wrap gap-1.5' aria-label='Technology stack'>
      {stack.map((t) => (
        <li
          key={t}
          className={`rounded-md border px-2 py-0.5 text-[13px] font-medium ${
            tone === 'dark'
              ? 'border-white/15 text-gray-300'
              : 'border-gray-300 text-gray-700'
          }`}
        >
          {t}
        </li>
      ))}
    </ul>
  ) : null;

/**
 * One result, set like a spec sheet: a rule, the figure, then what it
 * measures. A missing number shows as a marked TODO, never an estimate.
 */
export const ResultValue: React.FC<{
  value: string;
  label: string;
  tone?: Tone;
  size?: 'md' | 'lg';
}> = ({ value, label, tone = 'light', size = 'md' }) => (
  <div
    className={`flex flex-col gap-2 border-t-2 pt-3 ${
      tone === 'dark' ? 'border-white/30' : 'border-gray-900'
    }`}
  >
    <dt className='order-2 text-sm leading-snug'>
      <span className={tone === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
        {label}
      </span>
    </dt>
    <dd className='order-1'>
      {isTodo(value) ? (
        <Todo tone={tone}>{value}</Todo>
      ) : (
        <span
          className={`block font-bold leading-none tracking-tight tabular-nums ${
            size === 'lg'
              ? // Fluid on phones so a two-column row keeps "22 weeks" on one line.
                'text-[clamp(1.75rem,8.5vw,2.25rem)] lg:text-[2.5rem]'
              : 'text-3xl md:text-[2rem]'
          } ${tone === 'dark' ? 'text-orange-400' : 'text-gray-900'}`}
        >
          <CountUp value={value} />
        </span>
      )}
    </dd>
  </div>
);
