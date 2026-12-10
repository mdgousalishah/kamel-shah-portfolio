import { useEffect, useRef, useState } from 'react';
import { PROJECTS } from '../data/projects';

/**
 * Scroll-driven 3D laptop (image-sequence technique).
 *
 * A laptop was rendered in 3D (three.js) into 100 transparent frames, converted to WebP with
 * Python, and stored in /public/laptop-seq/{lg,sm}. While this block is pinned, scroll position
 * picks the frame drawn on the canvas: the laptop opens, turns, and its screen moves through
 * real screenshots of the live projects.
 *
 * - Frames download only when the block comes near the viewport, coarse frames first.
 * - Phones get the half-size set.
 * - Reduced motion: one still frame, no pinning.
 * - Decorative: the project cards below carry the same information, so it is hidden from screen readers.
 */

const FRAME_COUNT = 100;

// Which project is on screen for each part of the animation (matches the render's timeline).
// Category and stack come from the project data, so captions stay in sync with the cards.
const SCREENS = (
  [
    [0.0, 'Decent Apparels'],
    [0.42, 'The Soap & Soul'],
    [0.6, 'Shah Construction'],
    [0.78, 'Who Will Pay?'],
  ] as const
).map(([from, title]) => {
  const p = PROJECTS.find((x) => x.title === title);
  return { from, title, kind: p ? `${p.category} · ${p.tech.slice(0, 3).join(', ')}` : '' };
});

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export default function LaptopScroll() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [reduced, setReduced] = useState(false);
  const [screen, setScreen] = useState(0);
  const [visible, setVisible] = useState(false); // laptop has started opening

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const small = window.matchMedia('(max-width: 767px)').matches;
    const set = small ? 'sm' : 'lg';
    // Phone frames are cropped tighter (see to_webp.py), so the laptop fills the screen.
    canvas.width = small ? 760 : 1600;
    canvas.height = small ? 598 : 1000;

    const frames: (HTMLImageElement | null)[] = new Array(FRAME_COUNT).fill(null);
    const loaded = new Array<boolean>(FRAME_COUNT).fill(false);
    let current = -1;
    let wanted = reduced ? 62 : 0;
    let started = false;
    let raf = 0;
    let cancelled = false;

    const src = (i: number) => `/laptop-seq/${set}/${String(i).padStart(3, '0')}.webp`;

    const draw = () => {
      // Nearest frame that has arrived, so scrolling never shows a blank canvas.
      let i = wanted;
      if (!loaded[i]) {
        let best = -1;
        for (let d = 1; d < FRAME_COUNT && best < 0; d++) {
          if (i - d >= 0 && loaded[i - d]) best = i - d;
          else if (i + d < FRAME_COUNT && loaded[i + d]) best = i + d;
        }
        if (best < 0) return;
        i = best;
      }
      if (i === current) return;
      current = i;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(frames[i] as HTMLImageElement, 0, 0, canvas.width, canvas.height);
    };

    const load = (i: number) =>
      new Promise<void>((resolve) => {
        if (frames[i]) return resolve();
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (cancelled) return resolve();
          loaded[i] = true;
          if (Math.abs(i - wanted) <= Math.abs(current - wanted) || current < 0) draw();
          resolve();
        };
        img.onerror = () => resolve();
        img.src = src(i);
        frames[i] = img;
      });

    const loadAll = async () => {
      if (started) return;
      started = true;
      if (reduced) return void load(wanted);
      // Coarse pass first (every 8th frame), then fill in the rest a few at a time.
      const order: number[] = [];
      for (let i = 0; i < FRAME_COUNT; i += 8) order.push(i);
      for (let i = 0; i < FRAME_COUNT; i++) if (i % 8) order.push(i);
      for (let k = 0; k < order.length && !cancelled; k += 6) {
        await Promise.all(order.slice(k, k + 6).map(load));
      }
    };

    const progress = () => {
      const rect = wrap.getBoundingClientRect();
      const run = rect.height - window.innerHeight;
      return run > 0 ? clamp(-rect.top / run) : 0;
    };

    const onFrame = () => {
      raf = 0;
      const p = progress();
      wanted = Math.round(p * (FRAME_COUNT - 1));
      draw();
      let s = 0;
      SCREENS.forEach((sc, i) => {
        if (p >= sc.from) s = i;
      });
      setScreen(s);
      setVisible(p > 0.16);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(onFrame);
    };

    // Start downloading when the block is within ~1.5 screens of the viewport.
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          void loadAll();
          io.disconnect();
        }
      },
      { rootMargin: '150% 0px' },
    );
    io.observe(wrap);

    if (!reduced) {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      onScroll();
    }

    return () => {
      cancelled = true;
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced]);

  const active = reduced ? null : SCREENS[screen];

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={reduced ? 'laptop-scroll mt-12' : 'laptop-scroll laptop-scroll--pinned mt-6'}
    >
      <div className="laptop-scroll__stage">
        <canvas ref={canvasRef} className="laptop-scroll__canvas" />
        {active && (
          <div className={`laptop-scroll__caption ${visible ? 'is-visible' : ''}`}>
            <span className="laptop-scroll__count">
              {String(screen + 1).padStart(2, '0')} / {String(SCREENS.length).padStart(2, '0')}
            </span>
            <span key={active.title} className="laptop-scroll__title">
              {active.title}
            </span>
            <span key={`${active.title}-k`} className="laptop-scroll__kind">
              {active.kind}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
