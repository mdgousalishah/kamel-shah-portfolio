import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowRight, ArrowUpRight, Briefcase, Download, MonitorSmartphone } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { SITE_CONFIG } from '../data/config';
import { PROJECTS } from '../data/projects';
import { CERTIFICATIONS } from '../data/certifications';
import './editorial.css';

/**
 * Editorial hero (Dec 2026 redesign): deep navy stage, serif display type,
 * an arch-framed portrait with two floating project previews, and a row of real numbers.
 */

const LIVE_SITES = PROJECTS.filter((p) => p.link).length;
const building = PROJECTS.find((p) => /in development/i.test(p.category));
const previewA = PROJECTS.find((p) => p.id === 'campusone') ?? PROJECTS[0];
const previewB = PROJECTS.find((p) => p.id === 'decent-apparels') ?? PROJECTS[1];

const STATS = [
  { value: String(PROJECTS.length), label: 'Projects designed\nand built' },
  { value: String(LIVE_SITES), label: 'Projects live\non the web' },
  { value: String(CERTIFICATIONS.length), label: 'Certificates and\ncourses completed' },
  { value: '2023', label: 'In IT & technical\nsupport since' },
];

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

function Preview({ project, className }: { project: (typeof PROJECTS)[number]; className: string }) {
  return (
    <a href={`#project-${project.id}`} className={`ed-float ${className}`} aria-label={`See project: ${project.title}`}>
      <span className="ed-float__bar" aria-hidden="true"><i /><i /><i /></span>
      <picture>
        {project.imageWebp && <source srcSet={project.imageWebp} type="image/webp" />}
        <img src={project.image} alt="" width={1586} height={992} loading="lazy" decoding="async" draggable={false} />
      </picture>
      <span className="ed-float__cap">{project.title}</span>
    </a>
  );
}

function Visual() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 70]);

  // Gentle mouse parallax for the floating cards (CSS variables, no re-render).
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    ref.current.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const onLeave = () => {
    ref.current?.style.setProperty('--px', '0');
    ref.current?.style.setProperty('--py', '0');
  };

  return (
    <div ref={ref} className="ed-visual" onPointerMove={onMove} onPointerLeave={onLeave}>
      <span aria-hidden="true" className="ed-visual__halo" />
      <span aria-hidden="true" className="ed-visual__ring" />
      <motion.figure className="ed-arch rise d-2" style={{ y }}>
        <picture>
          <source
            srcSet={`${SITE_CONFIG.images.heroWebpSmall} 600w, ${SITE_CONFIG.images.heroWebp} 1000w`}
            sizes="(min-width: 1024px) 26rem, (min-width: 640px) 22rem, 78vw"
            type="image/webp"
          />
          <img
            src={SITE_CONFIG.images.hero}
            alt="Portrait of Mohammed Gous Ali Shah in a navy blazer and white shirt, photographed outdoors"
            width={1000}
            height={1250}
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <figcaption className="ed-arch__cap">
          <span>Md. Gous Ali Shah</span>
          <span>Parbhani, IN</span>
        </figcaption>
      </motion.figure>

      <Preview project={previewA} className="ed-float--a rise d-3" />
      <Preview project={previewB} className="ed-float--b rise d-4" />

      <blockquote className="ed-quote rise d-5">
        “I like interfaces that feel simple, load fast, and work on every phone.”
        <cite>— Kamel</cite>
      </blockquote>

      {building && (
        <a href={`#project-${building.id}`} className="ed-chip rise d-5">
          <span className="ed-chip__dot" aria-hidden="true" />
          <span className="ed-chip__k">Building</span>
          <span>{building.title}</span>
        </a>
      )}
    </div>
  );
}

export default function Hero() {
  return (
    <section id="home" aria-labelledby="hero-title" className="ed-hero">
      <span aria-hidden="true" className="ed-hero__grid" />
      <div className="wrap ed-hero__inner">
        <div className="ed-hero__text">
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
            I turn ideas into clean, fast websites and React apps — from the first sketch to the last pixel,
            for businesses, schools and people in Parbhani and beyond.
          </p>

          <div className="ed-actions rise d-3">
            <a href="#projects" className="ed-btn ed-btn--solid">
              <span className="ed-btn__icon" aria-hidden="true"><ArrowRight size={16} /></span>
              See my work
            </a>
            <a href={SITE_CONFIG.resume} download className="ed-btn ed-btn--ghost">
              Download resume
              <Download size={15} aria-hidden="true" />
            </a>
            <a href="#contact" className="ed-link">
              Contact me <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>

          <nav aria-label="Start here" className="ed-paths rise d-4">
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
        </div>

        <Visual />
      </div>

      <div className="wrap">
        <dl className="ed-stats rise d-5">
          {STATS.map((s) => (
            <div key={s.label} className="ed-stat">
              <dt className="ed-stat__label">{s.label}</dt>
              <dd className="ed-stat__value">{s.value}</dd>
            </div>
          ))}
        </dl>
        <p className="ed-facts">B.Tech ECE · MBA in AI &amp; ML (in progress) · Parbhani, Maharashtra, India</p>
      </div>
    </section>
  );
}
