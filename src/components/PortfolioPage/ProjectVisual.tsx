import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import Image from 'next/image';
import React, { useEffect, useRef } from 'react';

import { useRichMotion } from './motion';
import Todo from './Todo';
import { IPortfolio } from '../../types';
import { firstImageUrl } from '../../utils/media';

type VisualProject = Pick<
  IPortfolio,
  'title' | 'image' | 'industry' | 'built' | 'summary'
>;

/** Projects that shipped native apps get a phone beside the browser. */
const hasMobileApp = (p: VisualProject) =>
  /\b(ios|android|mobile apps?|react native)\b/i.test(
    [
      p.summary ?? '',
      ...(p.built ?? []).map((b) => `${b.title} ${b.body}`),
    ].join(' ')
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

/** Resting angle, in degrees, of a device turned toward the copy beside it. */
const TURN = 14;
const TILT_BACK = 5;

/**
 * The project in a device frame: a browser window, plus a phone when the build
 * shipped native apps. Both frames reserve their aspect ratio, so nothing
 * shifts on load.
 *
 * Motion (rich tier only; otherwise the frames are flat):
 *  - 'scroll': turns toward the copy on its `facing` side as it scrolls into
 *    view, ending at a resting angle, with the phone floating forward.
 *  - 'settle': eases from flat into the resting angle once, after load.
 *  - 'flat': no motion of its own (a parent such as a tilt card may move it).
 *
 * `data-case-visual` marks the frame the card-to-case-study transition
 * morphs; `transitionName` names it on the receiving page.
 */
const ProjectVisual: React.FC<{
  project: VisualProject;
  priority?: boolean;
  className?: string;
  sizes?: string;
  mode?: 'flat' | 'scroll' | 'settle';
  facing?: 'left' | 'right';
  transitionName?: string;
}> = ({
  project,
  priority = false,
  className = '',
  sizes = '(min-width: 1024px) 45vw, 100vw',
  mode = 'flat',
  facing = 'left',
  transitionName,
}) => {
  const phone = hasMobileApp(project);
  const hasImage = !!firstImageUrl(project.image);
  const rich = useRichMotion();
  const ref = useRef<HTMLDivElement>(null);

  const posed = useMotionValue(0);
  const k = useSpring(posed, { stiffness: 38, damping: 14 });
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });
  // Negative rotateY pulls the right edge forward, so the face turns left.
  const dir = facing === 'left' ? -1 : 1;

  const rotateY = useTransform(
    [k, scrollYProgress],
    ([a = 0, p = 0]: number[]) =>
      mode === 'scroll' ? a * dir * (TURN + (1 - p) * 18) : a * dir * TURN
  );
  const rotateX = useTransform(k, (a) => a * TILT_BACK);
  const phoneZ = useTransform(
    [k, scrollYProgress],
    ([a = 0, p = 0]: number[]) =>
      mode === 'scroll' ? a * (20 + p * 50) : a * 60
  );

  useEffect(() => {
    posed.set(rich && mode !== 'flat' ? 1 : 0);
  }, [rich, mode, posed]);

  return (
    <div
      ref={ref}
      data-case-visual=''
      className={`relative ${className}`}
      style={{
        perspective: 1600,
        ...(transitionName
          ? ({ viewTransitionName: transitionName } as React.CSSProperties)
          : {}),
      }}
      role='img'
      aria-label={
        hasImage
          ? `Screens from the ${project.title ?? 'project'}`
          : `Screenshot to come for the ${project.title ?? 'project'}`
      }
    >
      <motion.div
        className={`relative ${phone ? 'pb-[9%] pr-[11%]' : ''}`}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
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
          <motion.div
            className='absolute bottom-0 right-0 w-[27%] overflow-hidden rounded-[1.4rem] border-[5px] border-[#1d1d1d] bg-[#111] shadow-lg ring-1 ring-white/10'
            style={{ z: phoneZ }}
          >
            <div className='relative aspect-[9/19]'>
              <span className='absolute left-1/2 top-1.5 z-10 h-1.5 w-1/3 -translate-x-1/2 rounded-full bg-[#1d1d1d]' />
              <Screen project={project} priority={false} sizes='15vw' compact />
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default ProjectVisual;
