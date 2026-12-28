import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { PROJECTS } from '../data/projects';
import { CERTIFICATIONS } from '../data/certifications';
import './editorial.css';

/**
 * "By the numbers": the stage pins while you scroll; each figure counts up from zero
 * while a graph line climbs behind it, then hands over to the next one.
 * Only real figures from the site's own data. Reduced motion: a plain row of numbers.
 */
const LIVE = PROJECTS.filter((p) => p.link).length;
const FIGURES = [
  { value: PROJECTS.length, label: 'projects designed and built', note: 'School software, online stores, business sites and automation.' },
  { value: LIVE, label: 'projects live on the web', note: 'Real sites, used by real businesses and people.' },
  { value: CERTIFICATIONS.length, label: 'certificates and courses', note: 'Microsoft, Deloitte, Coursera, NIELIT and more.', outline: true },
];
const N = FIGURES.length;

// A rising, slightly bumpy graph line across the stage (0..1000 × 0..400 box).
const GRAPH = (() => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 20; i++) {
    const x = i * 50;
    const rise = Math.pow(i / 20, 1.6) * 330;
    const wobble = Math.sin(i * 1.7) * 18 + Math.sin(i * 0.6) * 10;
    pts.push([x, 380 - rise - wobble * (i / 20)]);
  }
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const cx = (x0 + x1) / 2;
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
  }
  return d;
})();

function Pinned() {
  const trackRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<SVGPathElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const [step, setStep] = useState(0);
  const len = useRef(1);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });

  useEffect(() => {
    const p = pathRef.current;
    if (!p) return;
    len.current = p.getTotalLength();
    [pathRef.current, glowRef.current].forEach((el) => {
      if (el) el.style.strokeDasharray = `${len.current}`;
    });
    render(scrollYProgress.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const render = (v: number) => {
    const c = Math.max(0, Math.min(0.9999, v));
    const s = Math.floor(c * N);
    const local = c * N - s; // 0..1 within this figure
    // Count up during the first 70% of each step, then hold.
    const t = Math.min(1, local / 0.7);
    const eased = 1 - Math.pow(1 - t, 3);
    setStep((prev) => (prev === s ? prev : s));
    if (numRef.current) numRef.current.textContent = String(Math.round(FIGURES[s].value * eased));
    const off = len.current * (1 - eased);
    if (pathRef.current) pathRef.current.style.strokeDashoffset = `${off}`;
    if (glowRef.current) glowRef.current.style.strokeDashoffset = `${off}`;
  };
  useMotionValueEvent(scrollYProgress, 'change', render);

  const f = FIGURES[step];
  return (
    <div ref={trackRef} className="nums" style={{ height: `${N * 90 + 100}vh` }}>
      <div className="nums__stage">
        <svg className="nums__graph" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="nums-grad" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#3d74f0" />
              <stop offset="1" stopColor="#b9d3ff" />
            </linearGradient>
          </defs>
          <path ref={glowRef} d={GRAPH} className="nums__glow" />
          <path ref={pathRef} d={GRAPH} className="nums__line" />
        </svg>

        <div className="wrap nums__inner">
          <p className="ed-mono"><span className="ed-kicker__dot" aria-hidden="true" /> By the numbers</p>
          <div className="nums__figure" aria-live="polite">
            <span ref={numRef} className={`nums__value${f.outline ? ' is-outline' : ''}`}>0</span>
          </div>
          <motion.div key={step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <p className="nums__label">{f.label}</p>
            <p className="nums__note">{f.note}</p>
          </motion.div>
          <ol className="nums__dots" aria-hidden="true">
            {FIGURES.map((x, i) => <li key={x.label} className={i === step ? 'is-on' : ''} />)}
          </ol>
        </div>
      </div>
    </div>
  );
}

export default function Numbers() {
  const reduce = useReducedMotion();
  return (
    <section aria-label="By the numbers" className="ed-projects nums-section">
      {reduce ? (
        <div className="wrap nums-static">
          {FIGURES.map((f) => (
            <div key={f.label}>
              <p className="nums__value nums__value--sm">{f.value}</p>
              <p className="nums__label">{f.label}</p>
            </div>
          ))}
        </div>
      ) : <Pinned />}
    </section>
  );
}
