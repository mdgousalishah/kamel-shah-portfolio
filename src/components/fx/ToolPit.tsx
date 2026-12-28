import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import type { Constraint as MConstraint } from 'matter-js';

/**
 * "Tools" pit: skill tags drop in with real physics when the box scrolls into view,
 * pile up, and can be grabbed, thrown and stacked with a mouse or a finger.
 * A swipe that starts on empty space still scrolls the page on phones.
 * Physics (matter-js) is loaded only when the pit comes near the screen and pauses off-screen.
 * Decorative: every tool is also listed in the skills grid, so screen readers skip it.
 */
export default function ToolPit({ tools }: { tools: string[] }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const tagRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const reduce = useReducedMotion();
  const [near, setNear] = useState(false);
  const [hint, setHint] = useState(true);
  // Small screens get fewer tags so they fit the box.
  const [list] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 640 ? tools.slice(0, 16) : tools));

  // Start only when the pit is about to be seen.
  useEffect(() => {
    const el = boxRef.current;
    if (!el || reduce) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '0px 0px -20% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);

  useEffect(() => {
    if (!near || reduce) return;
    const box = boxRef.current;
    if (!box) return;
    let stop = () => {};
    let cancelled = false;

    import('matter-js').then((M) => {
      if (cancelled) return;
      const { Engine, Bodies, Body, Composite, Constraint, Query, Vector } = M;
      const engine = Engine.create({ gravity: { x: 0, y: 1.1 } });
      const world = engine.world;
      let W = box.clientWidth;
      let H = box.clientHeight;

      // Invisible floor and walls.
      const T = 200;
      const walls = [
        Bodies.rectangle(W / 2, H + T / 2, W * 3, T, { isStatic: true }),
        Bodies.rectangle(-T / 2, H / 2, T, H * 4, { isStatic: true }),
        Bodies.rectangle(W + T / 2, H / 2, T, H * 4, { isStatic: true }),
      ];
      Composite.add(world, walls);

      // One body per tag, sized from the real element; dropped in a few at a time from above.
      const tags = tagRefs.current.filter(Boolean) as HTMLSpanElement[];
      const bodies = tags.map((el, i) => {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const x = 40 + ((i * 97) % Math.max(60, W - 80));
        const y = -60 - i * 38;
        const b = Bodies.rectangle(x, y, w, h, {
          chamfer: { radius: h / 2 },
          restitution: 0.35,
          friction: 0.25,
          frictionAir: 0.012,
          angle: ((i % 7) - 3) * 0.12,
          density: 0.0018,
        });
        el.style.visibility = 'visible';
        return b;
      });
      Composite.add(world, bodies);

      // Dragging: grab a tag under the pointer; empty space keeps normal page scrolling.
      let grab: MConstraint | null = null;
      let pointerId = -1;
      const toLocal = (e: PointerEvent) => {
        const r = box.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      };
      const onDown = (e: PointerEvent) => {
        const p = toLocal(e);
        const hit = Query.point(bodies, p)[0];
        if (!hit) return;
        e.preventDefault();
        setHint(false);
        pointerId = e.pointerId;
        box.setPointerCapture(e.pointerId);
        grab = Constraint.create({
          pointA: p,
          bodyB: hit,
          pointB: Vector.sub(p, hit.position),
          stiffness: 0.18,
          damping: 0.08,
          length: 0,
        });
        Composite.add(world, grab);
        box.classList.add('is-grabbing');
      };
      const onMove = (e: PointerEvent) => {
        if (!grab || e.pointerId !== pointerId) return;
        e.preventDefault();
        grab.pointA = toLocal(e);
      };
      const onUp = (e: PointerEvent) => {
        if (!grab || e.pointerId !== pointerId) return;
        Composite.remove(world, grab);
        grab = null;
        pointerId = -1;
        box.classList.remove('is-grabbing');
      };
      box.addEventListener('pointerdown', onDown);
      box.addEventListener('pointermove', onMove);
      box.addEventListener('pointerup', onUp);
      box.addEventListener('pointercancel', onUp);

      // Keep the walls in place when the box changes size.
      const ro = new ResizeObserver(() => {
        const nw = box.clientWidth;
        const nh = box.clientHeight;
        if (nw === W && nh === H) return;
        W = nw;
        H = nh;
        Body.setPosition(walls[0], { x: W / 2, y: H + T / 2 });
        Body.setPosition(walls[2], { x: W + T / 2, y: H / 2 });
        bodies.forEach((b) => {
          if (b.position.x > W - 20) Body.setPosition(b, { x: W - 40, y: b.position.y });
        });
      });
      ro.observe(box);

      // Run only while visible.
      let raf = 0;
      let last = 0;
      let visible = true;
      const tick = (t: number) => {
        const dt = Math.min(32, last ? t - last : 16);
        last = t;
        Engine.update(engine, dt);
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          const el = tags[i];
          el.style.transform = `translate3d(${b.position.x - el.offsetWidth / 2}px, ${b.position.y - el.offsetHeight / 2}px, 0) rotate(${b.angle}rad)`;
        }
        raf = requestAnimationFrame(tick);
      };
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        cancelAnimationFrame(raf);
        last = 0;
        if (visible) raf = requestAnimationFrame(tick);
      });
      io.observe(box);

      stop = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        box.removeEventListener('pointerdown', onDown);
        box.removeEventListener('pointermove', onMove);
        box.removeEventListener('pointerup', onUp);
        box.removeEventListener('pointercancel', onUp);
        Composite.clear(world, false);
        Engine.clear(engine);
      };
    });

    return () => { cancelled = true; stop(); };
  }, [near, reduce]);

  return (
    <div className={`tool-pit${reduce ? ' tool-pit--static' : ''}`} aria-hidden="true">
      <div className="tool-pit__head">
        <p className="tool-pit__title">Tools</p>
        {!reduce && <p className={`tool-pit__hint${hint ? '' : ' is-gone'}`}>Grab one and throw it</p>}
      </div>
      <div ref={boxRef} className="tool-pit__box">
        <span className="tool-pit__line" />
        {list.map((t, i) => (
          <span
            key={t}
            ref={(el) => { tagRefs.current[i] = el; }}
            className={`tool-pit__tag${i % 5 === 0 ? ' tool-pit__tag--accent' : ''}`}
          >
            <i />
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
