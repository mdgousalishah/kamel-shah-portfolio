import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Briefcase, Download, MonitorSmartphone } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { SITE_CONFIG } from '../data/config';
import { PROJECTS } from '../data/projects';
import { CERTIFICATIONS } from '../data/certifications';
import './editorial.css';

/**
 * Editorial intro (Dec 2026).
 * 1. Hero: a row of project screenshots rolls behind a cut-out portrait.
 * 2. Scrolling lifts a blue panel up from the bottom over the hero.
 * 3. The panel then closes into an arch; the portrait rises inside it and real numbers appear around it.
 * The whole sequence is pinned while it plays. Reduced motion: everything in normal flow.
 */

const LIVE_SITES = PROJECTS.filter((p) => p.link).length;
const ROLL = PROJECTS.filter((p) => p.imageWebp);

const STATS = [
  { value: String(PROJECTS.length), label: 'Projects designed\nand built' },
  { value: String(LIVE_SITES), label: 'Projects live\non the web' },
  { value: String(CERTIFICATIONS.length), label: 'Certificates and\ncourses completed' },
  { value: '2023', label: 'In IT & technical\nsupport since' },
];

const CUTOUT = '/Photos/optimized/hero-cutout.webp';
const CUTOUT_SMALL = '/Photos/optimized/hero-cutout-600.webp';
/** The hero uses a different photo from the arch, so the same picture doesn't show twice. */
const HERO_PHOTO = '/Photos/optimized/hero-bw-cutout.webp';
const HERO_PHOTO_SMALL = '/Photos/optimized/hero-bw-cutout-600.webp';

/** Cycles through the roles from SITE_CONFIG; static for reduced motion. */
function RoleRotator() {
  const roles = SITE_CONFIG.roles;
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce || roles.length < 2) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % roles.length), 2600);
    return () => window.clearInterval(id);
  }, [reduce, roles.length]);
  return (
    <span className="relative inline-flex h-[1.4em] overflow-hidden align-bottom">
      <span className="sr-only">{roles.join(', ')}</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={roles[i]}
          aria-hidden="true"
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="inline-block whitespace-nowrap"
        >
          {roles[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Endless row of project screenshots behind the portrait (decorative). */
function Roll() {
  const cards = [...ROLL, ...ROLL];
  return (
    <div className="ed-roll" aria-hidden="true">
      <div className="ed-roll__track">
        {cards.map((p, i) => (
          <div key={`${p.id}-${i}`} className="ed-roll__card">
            <img src={p.imageWebp?.replace(/\.webp$/, '-720.webp')} alt="" width={320} height={200} loading={i < 6 ? 'eager' : 'lazy'} decoding="async" draggable={false} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Cutout({ className = '' }: { className?: string }) {
  return (
    <img
      src={CUTOUT}
      srcSet={`${CUTOUT_SMALL} 600w, ${CUTOUT} 1000w`}
      sizes="(min-width: 1024px) 34vw, 80vw"
      alt=""
      width={1000}
      height={1107}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={className}
    />
  );
}

function Signature() {
  const [sig, setSig] = useState<typeof import('../components/signaturePaths') | null>(null);
  useEffect(() => {
    let alive = true;
    import('../components/signaturePaths').then((m) => alive && setSig(m));
    return () => { alive = false; };
  }, []);
  if (!sig) return <span className="ed-sign" />;
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${sig.SIGNATURE_WIDTH} ${sig.SIGNATURE_HEIGHT}`} className="ed-sign">
      <path d={sig.SIGNATURE_PATH} fill="currentColor" fillRule="evenodd" stroke="currentColor" strokeWidth="5" />
    </svg>
  );
}

function Paths({ className = '' }: { className?: string }) {
  return (
    <nav aria-label="Start here" className={`ed-paths ${className}`}>
      <a href="/hire" className="ed-path">
        <MonitorSmartphone size={17} aria-hidden="true" />
        <span><b>Need a website?</b> Services &amp; how we work</span>
        <ArrowUpRight size={15} aria-hidden="true" className="ed-path__arrow" />
      </a>
      <a href="/recruiters" className="ed-path">
        <Briefcase size={17} aria-hidden="true" />
        <span><b>Hiring?</b> One-minute summary</span>
        <ArrowUpRight size={15} aria-hidden="true" className="ed-path__arrow" />
      </a>
    </nav>
  );
}

function HeroContent() {
  return (
    <section id="home" aria-labelledby="hero-title" className="ed-hero">
      <Roll />
      <span aria-hidden="true" className="ed-hero__glow" />
      {/* A thick ribbon that draws itself around the portrait on load. */}
      <svg className="ed-ribbon" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="ed-ribbon-grad" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#2251c9" />
            <stop offset="0.55" stopColor="#4c86ff" />
            <stop offset="1" stopColor="#9fc2ff" />
          </linearGradient>
        </defs>
        <path
          className="ed-ribbon__path"
          pathLength={1}
          d="M -40 560 C 180 640, 360 470, 520 520 C 690 575, 640 700, 560 640 C 470 570, 560 420, 760 430 C 960 440, 1040 560, 1240 470"
        />
        <path
          className="ed-ribbon__hi"
          pathLength={1}
          d="M -40 560 C 180 640, 360 470, 520 520 C 690 575, 640 700, 560 640 C 470 570, 560 420, 760 430 C 960 440, 1040 560, 1240 470"
        />
      </svg>
      <div className="ed-hero__person">
        <div className="rise d-1">
          <img
            src={HERO_PHOTO}
            srcSet={`${HERO_PHOTO_SMALL} 600w, ${HERO_PHOTO} 1000w`}
            sizes="(min-width: 1024px) 34vw, 80vw"
            alt="Black-and-white portrait of Md. Gous Ali Shah, chin resting on his hand"
            width={1000}
            height={1164}
            fetchPriority="high"
            decoding="async"
            draggable={false}
            className="ed-hero__cutout"
          />
        </div>
      </div>
      <blockquote className="ed-quote rise d-4">
        “I like interfaces that feel simple, load fast, and work on every phone.”
        <cite>— Kamel</cite>
      </blockquote>

      <div className="wrap ed-hero__text">
        <h1 id="hero-title" className="ed-hero__h1">
          <span className="ed-kicker rise">
            <span className="ed-kicker__dot" aria-hidden="true" />
            Hi, I’m Md. Gous Ali Shah <span className="ed-kicker__alias">(Kamel)</span>
          </span>
          <span className="ed-display rise d-1">
            Frontend &amp; <em>React</em> Developer
          </span>
        </h1>
        <p className="ed-role rise d-2">
          <span className="ed-role__k">Now</span>
          <RoleRotator />
        </p>
        {/* No fade-in: this paragraph is the largest text on first load, so it should paint immediately. */}
        <p className="ed-lead">
          Clean, fast websites and React apps — from the first sketch to the last pixel.
        </p>
        <div className="ed-actions rise d-3">
          <a href="#projects" className="ed-btn ed-btn--solid">
            <span className="ed-btn__icon" aria-hidden="true"><ArrowRight size={16} /></span>
            See my work
          </a>
          <a href={SITE_CONFIG.resume} download className="ed-btn ed-btn--ghost">
            Resume <Download size={15} aria-hidden="true" />
          </a>
          <a href="#contact" className="ed-link ed-hide-sm">
            Contact me <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
        <Paths className="ed-only-lg rise d-4" />
      </div>
    </section>
  );
}

function PanelText() {
  return (
    <div className="ed-panel__text">
      <p className="ed-mono ed-panel__k"><span className="ed-kicker__dot" aria-hidden="true" /> Why me</p>
      <h2 className="ed-panel__h">Clean code,<br /><em>real</em> results.</h2>
      <p className="ed-panel__p">
        I build practical web experiences, modern React applications and accessible interfaces —
        engineering for the web, grounded in everyday IT practice.
      </p>
      <Signature />
    </div>
  );
}

function Stats({ style }: { style?: React.ComponentProps<typeof motion.dl>['style'] }) {
  return (
    <motion.dl className="ed-orbit" style={style}>
      {STATS.map((s, i) => (
        <div key={s.label} className={`ed-orbit__item ed-orbit__item--${i}`}>
          <dd className="ed-orbit__v">{s.value}</dd>
          <dt className="ed-orbit__l">{s.label}</dt>
        </div>
      ))}
    </motion.dl>
  );
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Size and place of the arch the panel closes into. */
function archBox(w: number, h: number) {
  const mobile = w < 768;
  const aw = mobile ? Math.min(w * 0.56, 300) : Math.min(w * 0.26, 360);
  const ah = aw * 1.32;
  const cy = h * 0.52;
  return { aw, ah, top: cy - ah / 2, left: (w - aw) / 2 };
}

/** Pinned version: hero → rising panel → arch with portrait and numbers. */
function Sequence() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const size = useRef({ w: 1200, h: 800 });
  const [, force] = useState(0);

  useLayoutEffect(() => {
    const measure = () => {
      const el = stageRef.current;
      if (!el) return;
      size.current = { w: el.clientWidth, h: el.clientHeight };
      force((n) => n + 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (stageRef.current) ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 240, damping: 36, mass: 0.3 });

  // Hero recedes as the panel comes up.
  const heroScale = useTransform(p, [0, 0.34], [1, 0.92]);
  const heroDim = useTransform(p, [0, 0.34, 0.5, 0.62], [1, 0.35, 0.35, 0]);
  // Panel rises from the bottom.
  const panelY = useTransform(p, [0, 0.34], ['100%', '0%']);
  // Then closes into an arch.
  const clip = useTransform(p, (v) => {
    const { w, h } = size.current;
    const t = clamp01((v - 0.5) / 0.28);
    const e = 1 - Math.pow(1 - t, 3);
    const a = archBox(w, h);
    const { aw } = a;
    const top = lerp(0, a.top, e);
    const bottom = lerp(0, h - (a.top + a.ah), e);
    const side = lerp(0, a.left, e);
    const rStart = 44 * (1 - clamp01(v / 0.34));
    const rTop = lerp(rStart, aw / 2, e);
    const rBot = lerp(0, 22, e);
    return `inset(${top}px ${side}px ${bottom}px ${side}px round ${rTop}px ${rTop}px ${rBot}px ${rBot}px)`;
  });
  const textOpacity = useTransform(p, [0.4, 0.52], [1, 0]);
  const textY = useTransform(p, [0.4, 0.52], [0, -40]);
  const personY = useTransform(p, [0.6, 0.86], ['60%', '0%']);
  const personOpacity = useTransform(p, [0.6, 0.72], [0, 1]);
  const statsOpacity = useTransform(p, [0.74, 0.9], [0, 1]);
  const statsScale = useTransform(p, [0.74, 0.9], [0.94, 1]);

  const box = archBox(size.current.w, size.current.h);
  const personW = box.aw * 1.42;
  const archPersonStyle: React.CSSProperties = {
    left: box.left + box.aw / 2 - personW / 2,
    width: personW,
    // Bottom of the portrait sits on the bottom of the arch.
    top: box.top + box.ah - personW * (1107 / 1000),
    clipPath: `inset(-50% ${(personW - box.aw) / 2}px 0 ${(personW - box.aw) / 2}px round 0 0 22px 22px)`,
  };

  return (
    <div ref={trackRef} className="ed-intro" data-pause-offscreen>
      <div ref={stageRef} className="ed-intro__stage">
        <motion.div className="ed-intro__hero" style={{ scale: heroScale, opacity: heroDim }}>
          <HeroContent />
        </motion.div>

        <motion.div className="ed-panel" style={{ y: panelY, clipPath: clip }}>
          <motion.div style={{ opacity: textOpacity, y: textY }} className="ed-panel__inner">
            <PanelText />
          </motion.div>
        </motion.div>

        {/* Portrait in the arch: clipped at the sides and bottom only, so the head rises out of the frame. */}
        <div className="ed-archperson" style={archPersonStyle}>
          <motion.div style={{ y: personY, opacity: personOpacity }}>
            <Cutout />
          </motion.div>
        </div>

        <Stats style={{ opacity: statsOpacity, scale: statsScale }} />
      </div>
    </div>
  );
}

/** Reduced motion: hero, then the panel and numbers in normal flow. */
function Flow() {
  return (
    <>
      <div className="ed-intro__static"><HeroContent /></div>
      <div className="ed-panel ed-panel--static">
        <div className="ed-panel__inner"><PanelText /></div>
      </div>
      <div className="ed-orbit-static"><Stats /></div>
    </>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();
  return (
    <>
      {reduce ? <Flow /> : <Sequence />}
      <div className="ed-after">
        <div className="wrap">
          <Paths className="ed-hide-lg" />
          <p className="ed-facts">B.Tech ECE · MBA in AI &amp; ML (in progress) · Parbhani, Maharashtra, India</p>
        </div>
      </div>
    </>
  );
}
