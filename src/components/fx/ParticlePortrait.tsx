import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { P3D, P3D_H, P3D_W } from './portrait3d';

/**
 * A 3D point-cloud portrait made from Kamel's photo. Brighter parts of the
 * photo sit closer to the viewer, so the face reads as a relief that turns
 * with the cursor (or slowly sways on touch screens). The dots gather from a
 * scattered sphere when the portrait first scrolls into view.
 */

type Pt = { x: number; y: number; z: number; b: number; sx: number; sy: number; sz: number; at: number };

const GATHER = 1800; // ms for the dots to gather

function buildPoints(): Pt[] {
  const pts: Pt[] = [];
  const cx = P3D_W / 2;
  const cy = P3D_H / 2;
  const scale = 1 / Math.max(P3D_W, P3D_H);
  for (let y = 0; y < P3D_H; y++) {
    for (let x = 0; x < P3D_W; x++) {
      const v = +P3D[y * P3D_W + x];
      if (v < 1) continue;
      const b = v / 9;
      // Random point on a sphere as the starting place.
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const r = 0.9 + Math.random() * 0.5;
      pts.push({
        x: (x - cx) * scale * 2,
        y: (y - cy) * scale * 2,
        z: b * 0.22 - 0.08,
        b,
        sx: r * Math.sin(ph) * Math.cos(th),
        sy: r * Math.sin(ph) * Math.sin(th),
        sz: r * Math.cos(ph),
        at: Math.random() * 500 + (y / P3D_H) * 400,
      });
    }
  }
  return pts;
}

export default function ParticlePortrait({ label }: { label: string }) {
  const reduce = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pts = buildPoints();
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#8FBAFF';
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let w = 0;
    let h = 0;
    let raf = 0;
    let drawnAt = 0;
    let visible = false;
    let started = reduce ? -Infinity : 0;
    // Current and target rotation (radians).
    let ry = 0;
    let rx = 0;
    let tRy = 0;
    let tRx = 0;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, fine ? 2 : 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const ease = (t: number) => 1 - Math.pow(1 - t, 3);

    const frame = (now: number) => {
      raf = 0;
      if (!visible && started !== -Infinity) return;
      // Phones redraw at about 25 frames a second: the slow turn looks the same and scrolling stays free.
      if (!fine && !reduce) {
        if (now - drawnAt < 38) {
          raf = requestAnimationFrame(frame);
          return;
        }
        drawnAt = now;
      }
      const t = started === -Infinity ? Infinity : started === 0 ? 0 : now - started;
      if (!fine && !reduce) tRy = Math.sin(now / 2600) * 0.38;
      ry += (tRy - ry) * 0.08;
      rx += (tRx - rx) * 0.08;
      const cosY = Math.cos(ry), sinY = Math.sin(ry), cosX = Math.cos(rx), sinX = Math.sin(rx);
      const s = Math.min(w, h) * 0.48;
      const ox = w / 2;
      const oy = h / 2;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = accent;
      let settling = false;
      for (const p of pts) {
        let k = t === Infinity ? 1 : Math.min(1, Math.max(0, (t - p.at) / GATHER));
        if (k < 1) settling = true;
        k = ease(k);
        const x0 = p.sx + (p.x - p.sx) * k;
        const y0 = p.sy + (p.y - p.sy) * k;
        const z0 = p.sz + (p.z - p.sz) * k;
        // Rotate around Y, then X.
        const x1 = x0 * cosY + z0 * sinY;
        const z1 = -x0 * sinY + z0 * cosY;
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;
        const persp = 1.9 / (1.9 - z2);
        const px = ox + x1 * s * persp;
        const py = oy + y2 * s * persp;
        const r = (0.9 + p.b * 1.6) * persp * (s / 250);
        ctx.globalAlpha = Math.min(1, 0.42 + p.b * 0.75) * (0.4 + 0.6 * k);
        ctx.fillRect(px - r / 2, py - r / 2, r, r);
      }
      ctx.globalAlpha = 1;
      const moving = Math.abs(tRy - ry) > 0.001 || Math.abs(tRx - rx) > 0.001;
      if (settling || moving || (!fine && !reduce)) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (reduce) return;
      const r = wrap.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      tRy = Math.max(-0.7, Math.min(0.7, nx * 1.2));
      tRx = Math.max(-0.4, Math.min(0.4, -ny * 0.7));
      kick();
    };
    const onLeave = () => {
      tRy = 0;
      tRx = 0;
      kick();
    };

    size();
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible && started === 0) started = performance.now();
      if (visible) kick();
    }, { threshold: 0.15 });
    io.observe(wrap);
    const ro = new ResizeObserver(() => {
      size();
      kick();
    });
    ro.observe(canvas);
    if (fine) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    if (reduce) frame(performance.now());

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [reduce]);

  return (
    <div ref={wrapRef} className="p3d">
      <canvas ref={canvasRef} className="p3d__canvas" role="img" aria-label={label} />
    </div>
  );
}
