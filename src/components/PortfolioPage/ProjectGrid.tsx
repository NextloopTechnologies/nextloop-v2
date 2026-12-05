import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { useRouter } from 'next/router';
import React, { useMemo, useState } from 'react';

import BookCallButton from './BookCallButton';
import { EASE_OUT } from './motion';
import ProjectCard from './ProjectCard';
import { RevealBlock } from './Reveal';
import { IPortfolio, PORTFOLIO_SERVICES, PortfolioService } from '../../types';

const SERVICE_ORDER = Object.keys(PORTFOLIO_SERVICES) as PortfolioService[];

/**
 * The full project grid with a service filter.
 *
 * The filter is a row of toggle buttons (aria-pressed), so it works with a
 * keyboard and announces its state. The choice is mirrored into `?service=`
 * with a shallow replace: a filtered view can be shared or linked from a
 * campaign, the server renders it filtered, and the canonical URL (which
 * drops the query) stays /portfolio/. Only services that have at least one
 * project are offered, so no choice leads to an empty grid.
 */
const ProjectGrid: React.FC<{
  projects: IPortfolio[];
  initialService: PortfolioService | null;
}> = ({ projects, initialService }) => {
  const router = useRouter();
  const [service, setService] = useState<PortfolioService | null>(
    initialService
  );

  const counts = useMemo(() => {
    const c = new Map<PortfolioService, number>();
    projects.forEach((p) =>
      (p.services ?? []).forEach((s) => c.set(s, (c.get(s) ?? 0) + 1))
    );
    return c;
  }, [projects]);

  const options = SERVICE_ORDER.filter((s) => (counts.get(s) ?? 0) > 0);
  const shown = service
    ? projects.filter((p) => p.services?.includes(service))
    : projects;

  const choose = (next: PortfolioService | null) => {
    setService(next);
    void router.replace(
      { pathname: router.pathname, query: next ? { service: next } : {} },
      undefined,
      { shallow: true, scroll: false }
    );
  };

  const pill = (active: boolean) =>
    `inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${
      active
        ? 'bg-gray-900 text-white'
        : 'bg-white text-gray-800 ring-1 ring-gray-300 hover:bg-gray-100 hover:ring-gray-400'
    }`;
  const count = (active: boolean) =>
    `tabular-nums ${active ? 'text-gray-300' : 'text-gray-500'}`;

  return (
    <MotionConfig reducedMotion='user'>
      <div
        role='group'
        aria-label='Filter projects by service'
        className='mb-10 flex flex-wrap gap-2 md:mb-12'
      >
        <button
          type='button'
          aria-pressed={service === null}
          onClick={() => choose(null)}
          className={pill(service === null)}
        >
          All <span className={count(service === null)}>{projects.length}</span>
        </button>
        {options.map((s) => (
          <button
            key={s}
            type='button'
            aria-pressed={service === s}
            onClick={() => choose(service === s ? null : s)}
            className={pill(service === s)}
          >
            {PORTFOLIO_SERVICES[s]}{' '}
            <span className={count(service === s)}>{counts.get(s)}</span>
          </button>
        ))}
      </div>

      <p className='sr-only' aria-live='polite'>
        {service
          ? `Showing ${shown.length} ${PORTFOLIO_SERVICES[service]} ${
              shown.length === 1 ? 'project' : 'projects'
            }`
          : `Showing all ${shown.length} projects`}
      </p>

      {shown.length ? (
        <motion.ul layout className='grid gap-6 md:grid-cols-2 lg:gap-8'>
          <AnimatePresence mode='popLayout' initial={false}>
            {shown.map((p, i) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{
                  opacity: 0,
                  scale: 0.97,
                  transition: { duration: 0.15 },
                }}
                transition={{ duration: 0.4, ease: EASE_OUT }}
              >
                <RevealBlock delay={(i % 2) * 110} className='h-full'>
                  <ProjectCard project={p} />
                </RevealBlock>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      ) : (
        <div className='flex flex-col items-start gap-5 rounded-2xl bg-white p-8 shadow-lg'>
          <p className='text-lg text-gray-700'>
            No published case study matches that service yet. We can walk you
            through similar work on a call.
          </p>
          <BookCallButton location='filter-empty' />
        </div>
      )}
    </MotionConfig>
  );
};

export default ProjectGrid;
