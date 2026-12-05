import React from 'react';

import Todo from './Todo';
import { isTodo } from '../../lib/content/portfolio';
import { IPortfolio, PORTFOLIO_SERVICES } from '../../types';

/** Industry and service tags. Services are what the filter (Group 4) keys on. */
export const ProjectTags: React.FC<{
  project: Pick<IPortfolio, 'industry' | 'services'>;
  tone?: 'light' | 'dark';
}> = ({ project, tone = 'light' }) => {
  const chip =
    tone === 'dark'
      ? 'border-white/25 text-white'
      : 'border-gray-300 text-gray-800';
  return (
    <ul className='flex flex-wrap gap-2' aria-label='Industry and services'>
      {project.industry && (
        <li
          className={`rounded-full border px-3 py-1 text-sm font-semibold ${chip}`}
        >
          {project.industry}
        </li>
      )}
      {(project.services ?? []).map((s) => (
        <li
          key={s}
          className={`rounded-full px-3 py-1 text-sm font-semibold ${
            tone === 'dark'
              ? 'bg-orange-500 text-black'
              : 'bg-orange-50 text-orange-800'
          }`}
        >
          {PORTFOLIO_SERVICES[s]}
        </li>
      ))}
    </ul>
  );
};

/** "An Indian legal-AI company · TODO: company size" */
export const ClientLine: React.FC<{
  project: Pick<IPortfolio, 'clientDescriptor' | 'clientSize'>;
  tone?: 'light' | 'dark';
}> = ({ project, tone = 'light' }) => {
  if (!project.clientDescriptor && !project.clientSize) return null;
  return (
    <p className={tone === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
      <span className='sr-only'>Client: </span>
      {project.clientDescriptor}
      {project.clientSize && (
        <>
          {project.clientDescriptor ? ' · ' : ''}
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

export const StackList: React.FC<{
  stack: string[];
  tone?: 'light' | 'dark';
}> = ({ stack, tone = 'light' }) =>
  stack.length ? (
    <ul
      className='flex flex-wrap gap-x-4 gap-y-1'
      aria-label='Technology stack'
    >
      {stack.map((t) => (
        <li
          key={t}
          className={`text-sm font-medium ${
            tone === 'dark' ? 'text-gray-300' : 'text-gray-700'
          }`}
        >
          {t}
        </li>
      ))}
    </ul>
  ) : null;

/** One result: value over label, or a marked TODO when the number is missing. */
export const ResultValue: React.FC<{
  value: string;
  label: string;
  tone?: 'light' | 'dark';
  size?: 'md' | 'lg';
}> = ({ value, label, tone = 'light', size = 'md' }) => (
  <div className='flex flex-col gap-1'>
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
          className={`font-bold tabular-nums tracking-tight ${
            size === 'lg' ? 'text-4xl md:text-5xl' : 'text-3xl'
          } ${tone === 'dark' ? 'text-orange-400' : 'text-gray-900'}`}
        >
          {value}
        </span>
      )}
    </dd>
  </div>
);
