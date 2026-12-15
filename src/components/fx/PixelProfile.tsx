import { useEffect, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { PROJECTS } from '../../data/projects';
import { CERTIFICATIONS } from '../../data/certifications';
import { PORTRAIT, PORTRAIT_H, PORTRAIT_W } from './pixelPortrait';

/**
 * A profile card that builds itself out of squares: a halftone portrait,
 * the name in pixel letters and stat bars, on a tilted screen that
 * straightens as it scrolls into view.
 */

const STATS = [
  { label: 'projects', value: PROJECTS.length },
  { label: 'live sites', value: PROJECTS.filter((p) => p.link).length },
  { label: 'certificates', value: CERTIFICATIONS.length },
  { label: 'yrs IT support', value: Math.max(1, new Date().getFullYear() - 2023) },
];

// 5×7 pixel font, only the letters we need.
const FONT: Record<string, string[]> = {
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
};
const NAME = 'KAMEL';

type Sq = { x: number; y: number; s: number; l: number; at: number; dx: number; dy: number };
type Label = { text: string; x: number; y: number; at: number; size: number; strong?: boolean };

const DUR = 650; // ms for one square to land

function layout(cols: number) {
  const sq: Sq[] = [];
  const labels: Label[] = [];
  const rnd = () => Math.random() * 2 - 1;
  const narrow = cols < 100;

  // Portrait
  const px = narrow ? Math.round((cols - PORTRAIT_W) / 2) : 2;
  const py = 2;
  for (let y = 0; y < PORTRAIT_H; y++) {
    for (let x = 0; x < PORTRAIT_W; x++) {
      const v = +PORTRAIT[y * PORTRAIT_W + x];
      if (v < 1) continue;
      sq.push({
        x: px + x, y: py + y, s: 0.25 + (v / 9) * 0.68, l: v / 9,
        at: y * 14 + Math.random() * 260, dx: rnd() * 26, dy: -10 - Math.random() * 30,
      });
    }
  }

  // Name in pixel letters
  const scale = 2;
  const nx = narrow ? Math.round((cols - NAME.length * 6 * scale + scale) / 2) : px + PORTRAIT_W + 8;
  const ny = narrow ? py + PORTRAIT_H + 5 : 6;
  const nameStart = narrow ? PORTRAIT_H * 14 + 200 : 700;
  [...NAME].forEach((ch, i) => {
    FONT[ch].forEach((row, ry) => {
      [...row].forEach((bit, rx) => {
        if (bit !== '1') return;
        for (let sy = 0; sy < scale; sy++) for (let sx = 0; sx < scale; sx++) {
          sq.push({
            x: nx + (i * 6 + rx) * scale + sx, y: ny + ry * scale + sy, s: 0.86, l: 1,
            at: nameStart + i * 110 + Math.random() * 180, dx: 18 + Math.random() * 24, dy: rnd() * 8,
          });
        }
      });
    });
  });

  // Subtitle (typed text)
  const tx = nx;
  const ty = ny + 7 * scale + 5;
  const typeAt = nameStart + NAME.length * 110 + 300;
  labels.push({ text: 'frontend developer · react', x: tx, y: ty, at: typeAt, size: 2.1, strong: true });
  labels.push({ text: 'it & technical support', x: tx, y: ty + 3.4, at: typeAt + 500, size: 2.1 });

  // Stat bars, each built from stacked squares
  const barW = narrow ? 6 : 8;
  const gap = narrow ? 8 : 9;
  const maxH = narrow ? 20 : 24;
  const baseY = narrow ? ty + 3.4 + 6 + maxH : py + PORTRAIT_H - 3;
  const max = Math.max(...STATS.map((s) => s.value));
  const barsStart = typeAt + 700;
  const totalW = STATS.length * barW + (STATS.length - 1) * gap;
  const bx0 = narrow ? Math.round((cols - totalW) / 2) : nx;
  STATS.forEach((stat, i) => {
    const h = Math.max(3, Math.round((stat.value / max) * maxH));
    const bx = bx0 + i * (barW + gap);
    for (let r = 0; r < h; r++) {
      for (let c = 0; c < barW; c++) {
        sq.push({
          x: bx + c, y: baseY - r, s: 0.82, l: 0.55 + 0.45 * (r / h),
          at: barsStart + i * 160 + r * 38 + Math.random() * 60, dx: 0, dy: 10,
        });
      }
    }
    labels.push({ text: String(stat.value), x: bx, y: baseY - h - 2.2, at: barsStart + i * 160 + h * 38 + 120, size: 2.6, strong: true });
    labels.push({ text: stat.label, x: bx, y: baseY + 3, at: barsStart + i * 160, size: 1.7 });
  });

  const rows = Math.ceil(baseY + 5);
  return { sq, labels, rows };
}

export default function PixelProfile() {
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // The screen starts tilted back and straightens as it scrolls into view.
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ['start end', 'center center'] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [34, 0]);
  const rotateZ = useTransform(scrollYProgress, [0, 1], [-7, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [40, 0]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let data = layout(1);
    let cell = 1;
    let started = reduce ? -Infinity : 0; // 0 = not started yet
    let raf = 0;
    let done = false;

    const css = getComputedStyle(document.documentElement);
    const accent = css.getPropertyValue('--accent').trim() || '#C6F432';
    const ink = css.getPropertyValue('--ink').trim() || '#F5F3EF';
    const muted = css.getPropertyValue('--muted').trim() || '#8E8B85';
    const mono = css.getPropertyValue('--font-mono').trim() || 'monospace';

    const size = () => {
      const w = canvas.clientWidth;
      const cols = w < 560 ? 64 : 140;
      data = layout(cols);
      cell = w / cols;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.style.height = `${data.rows * cell}px`;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(data.rows * cell * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const ease = (t: number) => 1 - Math.pow(1 - t, 3);

    const draw = (now: number) => {
      const t = started === -Infinity ? Infinity : started === 0 ? -1 : now - started;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let pending = false;
      ctx.fillStyle = accent;
      for (const q of data.sq) {
        const p = t === Infinity ? 1 : Math.min(1, Math.max(0, (t - q.at) / DUR));
        if (p < 1) pending = true;
        if (p <= 0) continue;
        const e = ease(p);
        const s = q.s * cell * (0.3 + 0.7 * e);
        const cx = (q.x + 0.5 + q.dx * (1 - e)) * cell;
        const cy = (q.y + 0.5 + q.dy * (1 - e)) * cell;
        ctx.globalAlpha = (0.18 + 0.82 * q.l) * Math.min(1, p * 1.6);
        ctx.fillRect(cx - s / 2, cy - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      ctx.textBaseline = 'top';
      for (const lb of data.labels) {
        const elapsed = t === Infinity ? Infinity : t - lb.at;
        if (elapsed <= 0) { pending = true; continue; }
        const chars = Math.min(lb.text.length, Math.floor(elapsed / 28));
        if (chars < lb.text.length) pending = true;
        ctx.font = `${lb.strong ? 600 : 500} ${lb.size * cell}px ${mono}`;
        ctx.fillStyle = lb.strong ? ink : muted;
        ctx.fillText(lb.text.slice(0, chars), lb.x * cell, lb.y * cell);
      }
      if (pending && t !== -1) raf = requestAnimationFrame(draw);
      else if (!pending) done = true;
    };

    size();
    draw(performance.now());

    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting) && started === 0) {
        started = performance.now();
        raf = requestAnimationFrame(draw);
        io.disconnect();
      }
    }, { threshold: 0.25 });
    if (!reduce) io.observe(stage);

    const ro = new ResizeObserver(() => {
      size();
      if (done || reduce) { started = -Infinity; draw(performance.now()); }
    });
    ro.observe(canvas);

    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, [reduce]);

  const summary = `Kamel Shah — frontend developer (React) and IT & technical support. ${STATS.map((s) => `${s.value} ${s.label}`).join(', ')}.`;

  return (
    <div ref={stageRef} className="px-stage">
      <motion.div
        className="px-screen"
        style={reduce ? undefined : { rotateX, rotateZ, scale, y }}
      >
        <div className="px-screen__bar" aria-hidden="true">
          <i /><i /><i />
          <span>kamel@portfolio ~ README.md</span>
        </div>
        <canvas ref={canvasRef} className="px-canvas" role="img" aria-label={summary} />
      </motion.div>
    </div>
  );
}
