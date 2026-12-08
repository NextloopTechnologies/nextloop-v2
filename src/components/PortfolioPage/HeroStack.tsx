import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import React, { useEffect } from 'react';

import HeroCasePreview from './HeroCasePreview';
import { useRichMotion } from './motion';
import { IPortfolio } from '../../types';

/** Resting pose, in degrees and px, once the stack has settled into depth. */
const POSE = { rotateY: -16, rotateX: 9, depth: 70 };
/** How far the pointer can swing it, in degrees. */
const SWING = { y: 7, x: 5 };

/**
 * The hero's focal moment: the featured case studies as a stack of tiles in
 * perspective. After load the stack settles from flat into depth, swings
 * gently toward the pointer, and leans back as the page scrolls toward the
 * work. On touch, small screens, low-power devices and reduced motion the
 * tiles render flat, exactly as served, and none of the motion is set up.
 */
const HeroStack: React.FC<{ projects: IPortfolio[] }> = ({ projects }) => {
  const rich = useRichMotion();
  const tiles = projects.slice(0, 2);
  if (rich) return <RichStack projects={tiles} />;
  return (
    <div className='flex flex-col gap-5'>
      {tiles.map((p, i) => (
        <HeroCasePreview key={p.id} project={p} offset={i % 2 === 1} />
      ))}
    </div>
  );
};

/** The moving stack, mounted only on the rich tier. */
const RichStack: React.FC<{ projects: IPortfolio[] }> = ({ projects }) => {
  const settle = useMotionValue(0);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const s = useSpring(settle, { stiffness: 38, damping: 14 });
  const px = useSpring(pointerX, { stiffness: 60, damping: 18 });
  const py = useSpring(pointerY, { stiffness: 60, damping: 18 });

  const { scrollY } = useScroll();
  const scroll = useTransform(scrollY, [0, 700], [0, 1], { clamp: true });

  const rotateY = useTransform(
    [s, px],
    ([k = 0, x = 0]: number[]) => k * (POSE.rotateY + x * SWING.y)
  );
  const rotateX = useTransform(
    [s, py, scroll],
    ([k = 0, y = 0, sc = 0]: number[]) =>
      k * (POSE.rotateX - y * SWING.x + sc * 14)
  );
  const lift = useTransform(
    [s, scroll],
    ([k = 0, sc = 0]: number[]) => k * sc * 110
  );
  const frontZ = useTransform(
    [s, scroll],
    ([k = 0, sc = 0]: number[]) => k * (POSE.depth + sc * 90)
  );

  useEffect(() => {
    settle.set(1);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerX.set((e.clientX / window.innerWidth - 0.5) * 2);
      pointerY.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [settle, pointerX, pointerY]);

  return (
    <div style={{ perspective: 1400 }}>
      <motion.div
        className='flex flex-col gap-5'
        style={{ rotateX, rotateY, y: lift, transformStyle: 'preserve-3d' }}
      >
        {projects.map((p, i) => (
          <motion.div
            key={p.id}
            style={{ z: i === 0 ? frontZ : 0, transformStyle: 'preserve-3d' }}
          >
            <HeroCasePreview project={p} offset={i % 2 === 1} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default HeroStack;
