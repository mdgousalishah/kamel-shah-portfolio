import { useEffect, useRef, useState, type RefObject } from 'react';
import { useReducedMotion, useScroll, useMotionValueEvent } from 'motion/react';

/**
 * A glowing line that runs down the page margins from section to section and draws
 * itself as you scroll, with a bright spark at its tip. It sits behind the
 * content and never takes clicks.
 */
export default function ScrollPath({ host }: { host: RefObject<HTMLElement | null> }) {
  const reduce = useReducedMotion();
  const [geo, setGeo] = useState<{ w: number; h: number; d: string } | null>(null);
  const lineRef = useRef<SVGSVGElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const points = useRef<DOMPoint[]>([]);
  const tipRef = useRef<HTMLSpanElement>(null);

  // Build the path from where the sections actually are.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let frame = 0;
    const build = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = el.getBoundingClientRect();
        const w = el.clientWidth;
        const h = el.scrollHeight;
        if (w < 10 || h < 10) return;
        // Run down the page margins, and change sides only in the empty gap between sections,
        // so the line never passes behind text.
        const wrap = el.querySelector('.wrap');
        const inset = wrap ? wrap.getBoundingClientRect().left - box.left + parseFloat(getComputedStyle(wrap).paddingLeft) : w * 0.1;
        const left = inset / 2;
        const right = w - left;
        const gap = w < 768 ? 28 : 48;
        const tops = [...el.children]
          .filter((c) => !(c instanceof SVGElement))
          .map((s) => s.getBoundingClientRect().top - box.top)
          .slice(1);
        let x = right;
        let d = `M ${x} 0`;
        for (const y of tops) {
          const next = x === right ? left : right;
          d += ` L ${x} ${y - gap} C ${x} ${y}, ${x} ${y}, ${(x + next) / 2} ${y} S ${next} ${y}, ${next} ${y + gap}`;
          x = next;
        }
        d += ` L ${x} ${h}`;
        setGeo({ w, h, d });
      });
    };
    build();
    const ro = new ResizeObserver(build);
    ro.observe(el);
    window.addEventListener('ks-sections-ready', build);
    window.addEventListener('load', build);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener('ks-sections-ready', build);
      window.removeEventListener('load', build);
    };
  }, [host]);

  const { scrollYProgress } = useScroll({ target: host, offset: ['start 70%', 'end 70%'] });

  // The line itself is drawn once. Scrolling only slides a clipping window over it, which the browser
  // does without repainting; growing the stroke redrew a page-tall drawing on every frame.
  const paint = (p: number) => {
    const clip = clipRef.current;
    const svg = lineRef.current;
    const pts = points.current;
    if (!clip || !svg || !geo || !pts.length) return;
    const y = (reduce ? 1 : Math.max(0, Math.min(1, p))) * geo.h;
    const up = geo.h - y;
    clip.style.transform = `translate3d(0, ${-up}px, 0)`;
    svg.style.transform = `translate3d(0, ${up}px, 0)`;
    const tip = tipRef.current;
    if (tip) {
      let lo = 0;
      let hi = pts.length - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (pts[mid].y <= y) lo = mid;
        else hi = mid;
      }
      const a = pts[lo];
      const b = pts[hi];
      const t = b.y > a.y ? Math.max(0, Math.min(1, (y - a.y) / (b.y - a.y))) : 0;
      tip.style.transform = `translate3d(${a.x + (b.x - a.x) * t}px, ${y}px, 0)`;
      tip.style.opacity = !reduce && y > 2 && y < geo.h - 2 ? '1' : '0';
    }
  };

  useEffect(() => {
    const path = lineRef.current?.querySelector('path');
    if (!path || !geo) return;
    const len = path.getTotalLength();
    const n = Math.ceil(len / 40);
    points.current = Array.from({ length: n + 1 }, (_, i) => path.getPointAtLength((len * i) / n));
    paint(scrollYProgress.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo, reduce]);

  useMotionValueEvent(scrollYProgress, 'change', paint);

  if (!geo) return null;
  const box = { width: geo.w, height: geo.h, viewBox: `0 0 ${geo.w} ${geo.h}` };
  return (
    <div className="scroll-path" style={{ width: geo.w, height: geo.h }} aria-hidden="true">
      <svg {...box}><path d={geo.d} className="scroll-path__track" /></svg>
      <div ref={clipRef} className="scroll-path__clip">
        <svg {...box} ref={lineRef}>
          <path d={geo.d} className="scroll-path__glow" />
          <path d={geo.d} className="scroll-path__line" />
          <path d={geo.d} className="scroll-path__hi" />
        </svg>
      </div>
      <span ref={tipRef} className="scroll-path__tip" />
    </div>
  );
}
