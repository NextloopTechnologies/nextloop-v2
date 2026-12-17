import { createDotField } from './dotField';

/**
 * Drives the stack of covers in the blog hero.
 *
 * Written against the DOM rather than through React state because it moves on
 * every frame; the component only tells it which cover is in front.
 */

interface DeckElements {
  hero: HTMLElement;
  stage: HTMLElement;
  covers: HTMLElement[];
  field: HTMLCanvasElement;
}

export interface DeckMotion {
  /** Brings a cover to the front. */
  select(index: number): void;
  /** Leans the front cover towards the viewer while its link is hovered. */
  lean(on: boolean): void;
  free(): void;
}

/** A cover's place in the stack: depth 0 is the front, lift is how far up. */
interface CoverState {
  depth: number;
  lift: number;
  move: Move | null;
}

interface Move {
  depth: number;
  lift: number;
  to: number;
  rise: number;
  progress: number;
  ms: number;
}

const SMALL = 1024;
const easeOut = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

export const mountDeck = ({
  hero,
  stage,
  covers,
  field: canvas,
}: DeckElements): DeckMotion => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const { signal } = listeners;
  const field = createDotField(canvas);

  let active = 0;
  let frameId = 0;
  let rippleTimer = 0;
  let lastFrame = 0;
  let onScreen = true;
  let freed = false;

  // Starts as one flat pile in the right order, then turns and fans out.
  let pose = reduced.matches ? 1 : 0;
  let poseProgress = 0;
  const state: CoverState[] = covers.map((_, i) => ({
    depth: reduced.matches ? i : i * 0.05,
    lift: 0,
    move: null,
  }));
  const tilt = { x: 0, y: 0, toX: 0, toY: 0 };
  const near = { value: 0, to: 0 };

  const stackOrder = () => [
    active,
    ...covers.map((_, i) => i).filter((i) => i !== active),
  ];

  /**
   * Sends every cover to its new depth. Each move starts from wherever the
   * cover is now, so a fast pointer never makes one jump.
   */
  const restack = (rising = -1) => {
    stackOrder().forEach((index, depth) => {
      const cover = state[index];
      if (!cover) return;
      if (reduced.matches) {
        Object.assign(cover, { depth, lift: 0, move: null });
        return;
      }
      const isRising = index === rising;
      const rise = window.innerWidth < SMALL ? 0.4 : 0.5;
      cover.move = {
        depth: cover.depth,
        lift: cover.lift,
        to: depth,
        rise: isRising ? rise : 0,
        progress: 0,
        ms: isRising ? 720 : 560,
      };
    });
  };

  const draw = () => {
    const small = window.innerWidth < SMALL;
    const height = stage.offsetHeight;
    const scrolled = reduced.matches ? 0 : Math.min(window.scrollY / 600, 1);
    const turnY = (small ? -7 : -15) * pose + tilt.x * 7;
    const turnX = (small ? 3 : 5) * pose - tilt.y * 5 + scrolled * 14;
    stage.style.transform = `rotateX(${turnX.toFixed(
      3
    )}deg) rotateY(${turnY.toFixed(3)}deg)`;

    const stepX = small ? 5 : 15;
    const stepY = small ? 13 : 30;
    const stepZ = small ? 46 : 78;
    covers.forEach((cover, i) => {
      const { depth, lift } = state[i] ?? { depth: i, lift: 0 };
      const x = depth * pose * stepX;
      const y = -depth * pose * stepY - lift * height;
      // The constant 13px keeps the covers in order even when they lie flat.
      const z =
        -depth * (stepZ * pose + 13) + near.value * 34 * Math.max(1 - depth, 0);
      cover.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(
        2
      )}px, ${z.toFixed(2)}px) rotateX(${(-lift * 5).toFixed(2)}deg)`;
      const shade = cover.lastElementChild as HTMLElement | null;
      if (shade) shade.style.opacity = Math.min(depth * 0.2, 0.62).toFixed(3);
    });
  };

  const step = (cover: CoverState, dt: number) => {
    const { move } = cover;
    if (!move) return;
    move.progress = Math.min(move.progress + dt / move.ms, 1);
    const e = easeInOut(move.progress);
    cover.depth = move.depth + (move.to - move.depth) * e;
    cover.lift =
      move.lift * (1 - e) + move.rise * Math.sin(Math.PI * move.progress);
    if (move.progress === 1) {
      Object.assign(cover, { depth: move.to, lift: 0, move: null });
    }
  };

  const requestFrame = () => {
    if (freed || frameId || !onScreen || document.hidden || reduced.matches) {
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-use-before-define
    frameId = requestAnimationFrame(frame);
  };

  function frame(now: number) {
    frameId = 0;
    if (freed) return;
    const dt = Math.min(now - (lastFrame || now), 40);
    lastFrame = now;
    if (pose < 1) {
      poseProgress = Math.min(poseProgress + dt / 1100, 1);
      pose = easeOut(poseProgress);
    }
    const follow = 1 - Math.exp(-dt / 110);
    tilt.x += (tilt.toX - tilt.x) * follow;
    tilt.y += (tilt.toY - tilt.y) * follow;
    near.value += (near.to - near.value) * follow;
    state.forEach((cover) => step(cover, dt));
    draw();
    field?.draw(now / 1000, tilt);
    requestFrame();
  }

  const wake = () => {
    lastFrame = 0;
    requestFrame();
  };

  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = Boolean(entry?.isIntersecting);
    wake();
  });
  visibility.observe(hero);
  document.addEventListener('visibilitychange', wake, { signal });

  hero.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse' || reduced.matches) return;
      const box = hero.getBoundingClientRect();
      tilt.toX = ((e.clientX - box.left) / box.width) * 2 - 1;
      tilt.toY = ((e.clientY - box.top) / box.height) * 2 - 1;
    },
    { signal }
  );
  hero.addEventListener(
    'pointerleave',
    () => {
      tilt.toX = 0;
      tilt.toY = 0;
    },
    { signal }
  );

  // Sized from the canvas, not the window: the phone nav sits above the hero
  // and the text can reflow without the window changing.
  const sizes = new ResizeObserver(() => {
    field?.resize();
    draw();
    field?.draw(lastFrame ? lastFrame / 1000 : 4, tilt);
  });
  sizes.observe(canvas);

  reduced.addEventListener(
    'change',
    () => {
      pose = 1;
      stackOrder().forEach((index, depth) => {
        const cover = state[index];
        if (cover) Object.assign(cover, { depth, lift: 0, move: null });
      });
      draw();
      wake();
    },
    { signal }
  );

  restack();
  draw();
  field?.draw(4, tilt);
  requestFrame();

  return {
    select(index) {
      if (index === active) return;
      active = index;
      restack(index);
      if (reduced.matches) {
        draw();
        return;
      }
      // The dots ripple as the cover lands.
      window.clearTimeout(rippleTimer);
      rippleTimer = window.setTimeout(() => field?.ripple(), 590);
    },
    lean(on) {
      near.to = on ? 1 : 0;
    },
    free() {
      freed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(rippleTimer);
      visibility.disconnect();
      sizes.disconnect();
      listeners.abort();
      field?.free();
    },
  };
};
