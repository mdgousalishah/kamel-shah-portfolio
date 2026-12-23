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
  const lineRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<SVGPathElement>(null);
  const tipRef = useRef<SVGGElement>(null);
  const lenRef = useRef(0);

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

  const paint = (p: number) => {
    const line = lineRef.current;
    if (!line || !lenRef.current) return;
    const len = lenRef.current;
    const drawn = reduce ? len : Math.max(0, Math.min(1, p)) * len;
    const off = String(len - drawn);
    line.style.strokeDashoffset = off;
    if (glowRef.current) glowRef.current.style.strokeDashoffset = off;
    const tip = tipRef.current;
    if (tip) {
      const pt = line.getPointAtLength(drawn);
      tip.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
      tip.style.opacity = !reduce && drawn > 2 && drawn < len - 2 ? '1' : '0';
    }
  };

  useEffect(() => {
    const line = lineRef.current;
    if (!line || !geo) return;
    lenRef.current = line.getTotalLength();
    const dash = `${lenRef.current} ${lenRef.current}`;
    line.style.strokeDasharray = dash;
    if (glowRef.current) glowRef.current.style.strokeDasharray = dash;
    paint(scrollYProgress.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo, reduce]);

  useMotionValueEvent(scrollYProgress, 'change', paint);

  if (!geo) return null;
  return (
    <svg
      className="scroll-path"
      width={geo.w}
      height={geo.h}
      viewBox={`0 0 ${geo.w} ${geo.h}`}
      aria-hidden="true"
      focusable="false"
    >
      <path d={geo.d} className="scroll-path__track" />
      <path ref={glowRef} d={geo.d} className="scroll-path__glow" />
      <path ref={lineRef} d={geo.d} className="scroll-path__line" />
      <g ref={tipRef} className="scroll-path__tip">
        <circle r="14" className="scroll-path__halo" />
        <circle r="4" className="scroll-path__dot" />
      </g>
    </svg>
  );
}
