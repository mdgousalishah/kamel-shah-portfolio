import { useEffect, useRef } from 'react';

/**
 * Glowing "code fish" that swim after the cursor while the hero is on screen
 * (inspired by cursor-following koi). Click to drop a ripple — they scatter, then come back.
 * Desktop with a mouse only; nothing is drawn with reduced motion or while the hero is off screen.
 */
type Fish = { x: number; y: number; vx: number; vy: number; hue: string; tail: { x: number; y: number }[]; angle: number; speed: number };
type Ripple = { x: number; y: number; r: number; a: number };

const COLORS = ['#C6F432', '#F2CC60', '#7AB8FF', '#C59BFF', '#9FD48A', '#C6F432'];

export default function CursorSwarm() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = document.getElementById('home');
    if (!canvas || !hero) return;
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const mouse = { x: w * 0.7, y: h * 0.45, active: false, t: 0 };
    const fish: Fish[] = COLORS.map((hue, i) => ({
      x: w * (0.3 + 0.1 * i),
      y: h * (0.3 + 0.07 * i),
      vx: 0,
      vy: 0,
      hue,
      tail: Array.from({ length: 9 }, () => ({ x: w * 0.5, y: h * 0.5 })),
      angle: (i / COLORS.length) * Math.PI * 2,
      speed: 0.05 + i * 0.006,
    }));
    const ripples: Ripple[] = [];
    let scatter = 0;
    let visible = true;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
      mouse.t = performance.now();
    };
    const onDown = (e: PointerEvent) => {
      if (!visible || (e.target as HTMLElement).closest('a, button, input, textarea, select, [role="button"]')) return;
      ripples.push({ x: e.clientX, y: e.clientY, r: 4, a: 0.7 });
      scatter = 1;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      const idle = !mouse.active || now - mouse.t > 2500;
      scatter = Math.max(0, scatter - 0.012);

      fish.forEach((f, i) => {
        f.angle += 0.012 + i * 0.002;
        const radius = idle ? 160 + i * 18 : 46 + i * 14;
        const cx = idle ? w * 0.72 + Math.sin(now / 4000 + i) * 120 : mouse.x;
        const cy = idle ? h * 0.42 + Math.cos(now / 5000 + i) * 80 : mouse.y;
        const tx = cx + Math.cos(f.angle) * radius;
        const ty = cy + Math.sin(f.angle) * radius * 0.7;
        let ax = (tx - f.x) * f.speed * 0.12;
        let ay = (ty - f.y) * f.speed * 0.12;
        if (scatter > 0) {
          const dx = f.x - mouse.x;
          const dy = f.y - mouse.y;
          const d = Math.max(30, Math.hypot(dx, dy));
          ax += (dx / d) * 2.4 * scatter;
          ay += (dy / d) * 2.4 * scatter;
        }
        f.vx = (f.vx + ax) * 0.9;
        f.vy = (f.vy + ay) * 0.9;
        f.x += f.vx;
        f.y += f.vy;

        // Body: each segment follows the one in front of it.
        f.tail[0].x += (f.x - f.tail[0].x) * 0.55;
        f.tail[0].y += (f.y - f.tail[0].y) * 0.55;
        for (let k = 1; k < f.tail.length; k++) {
          f.tail[k].x += (f.tail[k - 1].x - f.tail[k].x) * 0.45;
          f.tail[k].y += (f.tail[k - 1].y - f.tail[k].y) * 0.45;
        }
        f.tail.forEach((s, k) => {
          const size = Math.max(0.6, 4.2 - k * 0.42);
          ctx.globalAlpha = (1 - k / f.tail.length) * 0.85;
          ctx.fillStyle = f.hue;
          ctx.shadowColor = f.hue;
          ctx.shadowBlur = k === 0 ? 14 : 6;
          ctx.beginPath();
          ctx.arc(s.x, s.y, size, 0, Math.PI * 2);
          ctx.fill();
        });
      });

      ctx.shadowBlur = 0;
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.r += 3.2;
        r.a -= 0.012;
        if (r.a <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = r.a;
        ctx.strokeStyle = '#C6F432';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = r.a * 0.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r * 0.6, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!visible) ctx.clearRect(0, 0, w, h);
    });
    io.observe(hero);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('resize', resize);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="fx-swarm" />;
}
