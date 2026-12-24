import { useEffect, useId, useRef } from 'react';
import { isTouch } from '../../lib/device';

/**
 * Glossy liquid spheres that drift, merge and split like drops of water ("gooey" metaballs).
 * One drop follows the cursor while it is over the area and melts into the others.
 * When the form is sent, every drop flows together into one big drop.
 * Static with reduced motion; paused while off screen.
 */
type Drop = { bx: number; by: number; r: number; ax: number; ay: number; sp: number; ph: number; fill: string };

const DROPS: Drop[] = [
  // Right-hand cluster: three drops that keep touching, merging and pulling apart.
  { bx: 0.95, by: 0.2, r: 62, ax: 0.035, ay: 0.06, sp: 0.5, ph: 0, fill: 'a' },
  { bx: 0.99, by: 0.36, r: 44, ax: 0.03, ay: 0.07, sp: 0.62, ph: 1.7, fill: 'b' },
  { bx: 0.93, by: 0.5, r: 36, ax: 0.04, ay: 0.06, sp: 0.44, ph: 3.1, fill: 'a' },
  // Lower-left pair.
  { bx: 0.04, by: 0.84, r: 56, ax: 0.03, ay: 0.04, sp: 0.46, ph: 4.4, fill: 'c' },
  { bx: 0.13, by: 0.95, r: 38, ax: 0.05, ay: 0.03, sp: 0.58, ph: 2.2, fill: 'b' },
];
/** Where all drops flow together when the message is sent — beside the form, where it can be seen. */
const MERGE = { x: 0.92, y: 0.28 };

export default function LiquidSpheres({ merge = false }: { merge?: boolean }) {
  const id = useId().replace(/:/g, '');
  const svg = useRef<SVGSVGElement>(null);
  const mergeRef = useRef(merge);
  mergeRef.current = merge;

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const circles = Array.from(el.querySelectorAll<SVGCircleElement>('[data-drop]'));
    const cursor = el.querySelector<SVGCircleElement>('[data-cursor]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = el.clientWidth;
    let h = el.clientHeight;
    const pos = DROPS.map((d) => ({ x: d.bx * w, y: d.by * h }));
    const mouse = { x: w / 2, y: h / 2, inside: false };
    const cur = { x: w / 2, y: h / 2, r: 0 };
    let visible = false;
    let raf = 0;

    const place = () => {
      circles.forEach((c, i) => {
        c.setAttribute('cx', pos[i].x.toFixed(1));
        c.setAttribute('cy', pos[i].y.toFixed(1));
      });
    };
    // The merging filter is redrawn on every move, so the drops hold still on phones.
    if (reduce || isTouch) {
      place();
      return;
    }

    const host = el.parentElement!;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.inside = mouse.x > -40 && mouse.y > -40 && mouse.x < r.width + 40 && mouse.y < r.height + 40;
    };
    const onLeave = () => (mouse.inside = false);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      w = el.clientWidth;
      h = el.clientHeight;
      const t = now / 1000;
      const together = mergeRef.current;
      DROPS.forEach((d, i) => {
        const tx = together ? w * MERGE.x + Math.cos(t * 1.4 + i) * 22 : (d.bx + Math.sin(t * d.sp + d.ph) * d.ax) * w;
        const ty = together ? h * MERGE.y + Math.sin(t * 1.4 + i) * 22 : (d.by + Math.cos(t * d.sp * 0.9 + d.ph) * d.ay) * h;
        pos[i].x += (tx - pos[i].x) * (together ? 0.05 : 0.04);
        pos[i].y += (ty - pos[i].y) * (together ? 0.05 : 0.04);
      });
      place();
      if (cursor) {
        cur.x += (mouse.x - cur.x) * 0.14;
        cur.y += (mouse.y - cur.y) * 0.14;
        cur.r += ((mouse.inside && !together ? 30 : 0) - cur.r) * 0.12;
        cursor.setAttribute('cx', cur.x.toFixed(1));
        cursor.setAttribute('cy', cur.y.toFixed(1));
        cursor.setAttribute('r', Math.max(0, cur.r).toFixed(1));
      }
    };

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: '80px' });
    io.observe(el);
    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <svg ref={svg} className="fx-liquid" aria-hidden="true" width="100%" height="100%">
      <defs>
        <filter id={`goo-${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="16" result="blur" />
          <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11" result="goo" />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
        <radialGradient id={`a-${id}`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#BFE0FF" />
          <stop offset=".35" stopColor="#4C8DFF" />
          <stop offset="1" stopColor="#1A3FA8" />
        </radialGradient>
        <radialGradient id={`b-${id}`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#F2FFCC" />
          <stop offset=".35" stopColor="#8FBAFF" />
          <stop offset="1" stopColor="#5E8A0A" />
        </radialGradient>
        <radialGradient id={`c-${id}`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#E7D6FF" />
          <stop offset=".4" stopColor="#8F6BFF" />
          <stop offset="1" stopColor="#3E2496" />
        </radialGradient>
      </defs>
      <g filter={`url(#goo-${id})`}>
        {DROPS.map((d, i) => (
          <circle key={i} data-drop r={d.r} cx="0" cy="0" fill={`url(#${d.fill}-${id})`} />
        ))}
        <circle data-cursor r="0" cx="0" cy="0" fill={`url(#a-${id})`} />
      </g>
    </svg>
  );
}
