import { motion, useMotionValue, useSpring } from 'framer-motion';
import React, { useCallback } from 'react';

import { useRichMotion } from './motion';

const SPRING = { stiffness: 220, damping: 22, mass: 0.6 };

/**
 * A surface that tilts toward the pointer in 3D and lifts while hovered.
 *
 * The outer element takes the pointer and never moves, so the hit area stays
 * put under the cursor; the inner surface carries the motion. Without the
 * rich motion tier this is two plain divs and the card is flat, and no
 * springs are created.
 */
type TiltProps = {
  /** Maximum rotation in degrees at the surface's edge. */
  max?: number;
  /** Lift in px while hovered. */
  lift?: number;
  className?: string;
  innerClassName?: string;
  children: React.ReactNode;
};

/** The moving version, mounted only on the rich tier. */
const RichTilt: React.FC<
  Required<Omit<TiltProps, 'children'>> & {
    children: React.ReactNode;
  }
> = ({ max, lift, className, innerClassName, children }) => {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(rx, SPRING);
  const rotateY = useSpring(ry, SPRING);
  const translateY = useSpring(y, SPRING);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'mouse') return;
      const r = e.currentTarget.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      ry.set(px * 2 * max);
      rx.set(-py * 2 * max);
      y.set(-lift);
    },
    [lift, max, rx, ry, y]
  );

  const reset = useCallback(() => {
    rx.set(0);
    ry.set(0);
    y.set(0);
  }, [rx, ry, y]);

  return (
    <div
      className={`group ${className}`}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      style={{ perspective: 1200 }}
    >
      <motion.div
        className={innerClassName}
        style={{
          rotateX,
          rotateY,
          y: translateY,
          transformStyle: 'preserve-3d',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
};

const Tilt: React.FC<TiltProps> = ({
  max = 5,
  lift = 4,
  className = '',
  innerClassName = '',
  children,
}) => {
  const rich = useRichMotion();
  if (rich) {
    return (
      <RichTilt
        max={max}
        lift={lift}
        className={className}
        innerClassName={innerClassName}
      >
        {children}
      </RichTilt>
    );
  }
  return (
    <div className={`group ${className}`}>
      <div className={innerClassName}>{children}</div>
    </div>
  );
};

export default Tilt;
