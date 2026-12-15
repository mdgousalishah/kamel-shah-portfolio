import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { PROJECTS, type Project } from '../data/projects';
import { SITE_CONFIG } from '../data/config';
import Reveal from '../components/Reveal';
import { Headline } from '../components/Motion';
import LaptopScroll from '../components/LaptopScroll';

/** A GitHub link that is just the profile root is labelled honestly, not as a repository. */
const sourceLabel = (url: string) =>
  url.replace(/\/+$/, '') === SITE_CONFIG.socials.github.replace(/\/+$/, '') ? 'GitHub profile' : 'Source code';

const MAX_TAGS = 7;
const TOTAL = PROJECTS.length;
const pad = (n: number) => String(n).padStart(2, '0');
/** Scroll distance (in viewport heights) spent on each project in the pinned 3D gallery. */
const STEP_VH = 62;

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return matches;
}

function Shot({ project, eager }: { project: Project; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
        <span className="eyebrow">Screenshot unavailable</span>
        <span className="font-serif text-xl text-ink">{project.title}</span>
      </div>
    );
  }
  return (
    <picture>
      {project.imageWebp && <source srcSet={project.imageWebp} type="image/webp" />}
      <img
        src={project.image}
        alt=""
        width={1586}
        height={992}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        onError={() => setFailed(true)}
      />
    </picture>
  );
}

/** Details of the project in focus; swaps with a short slide when the focus changes. */
function Details({ project, index }: { project: Project; index: number }) {
  const lines = Array.isArray(project.description) ? project.description : [project.description];
  const reduce = useReducedMotion();
  const tags = project.tech.slice(0, MAX_TAGS);
  const more = project.tech.length - tags.length;
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={project.id}
        className="pg-details"
        initial={reduce ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduce ? undefined : { opacity: 0, y: -12 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="pg-details__head">
          <p className="pg-count" aria-hidden="true">
            <span>{pad(index + 1)}</span> / {pad(TOTAL)}
          </p>
          <p className="eyebrow">{project.category}</p>
          <h3 id={`project-${project.id}`} className="pg-title">{project.title}</h3>
          {project.tagline && <p className="pg-tagline">{project.tagline}</p>}
        </div>
        <div className="pg-details__body">
          <p className="pg-lead">{lines[0]}</p>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technologies">
            {tags.map((t) => <li key={t} className="tag">{t}</li>)}
            {more > 0 && (
              <li className="tag text-muted" title={project.tech.slice(MAX_TAGS).join(', ')}>
                +{more}<span className="sr-only"> more: {project.tech.slice(MAX_TAGS).join(', ')}</span>
              </li>
            )}
          </ul>
          {(project.caseStudy || project.link || project.github) && (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {project.caseStudy && (
                <a href={project.caseStudy} className="btn btn-primary !min-h-[44px] !px-5" aria-label={`Read case study: ${project.title}`}>
                  Read case study <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              )}
              {project.link && (
                <a href={project.link} target="_blank" rel="noopener noreferrer" className={`btn ${project.caseStudy ? 'btn-quiet' : 'btn-primary'} !min-h-[44px] !px-5`} aria-label={`Live site: ${project.title} (opens in a new tab)`}>
                  Live site <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              )}
              {project.github && (
                <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn btn-quiet !min-h-[44px] !px-5" aria-label={`${sourceLabel(project.github)} for ${project.title} (opens in a new tab)`}>
                  {sourceLabel(project.github)} <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function Controls({ active, go }: { active: number; go: (i: number) => void }) {
  return (
    <div className="pg-controls">
      <button type="button" className="pg-arrow" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous project">
        <ArrowLeft size={18} aria-hidden="true" />
      </button>
      <div className="pg-dots" aria-hidden="true">
        {PROJECTS.map((p, i) => <span key={p.id} className={i === active ? 'is-on' : ''} />)}
      </div>
      <button type="button" className="pg-arrow" onClick={() => go(active + 1)} disabled={active === TOTAL - 1} aria-label="Next project">
        <ArrowRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

/** Cards placed on a 3D ring from a continuous position `f` (0 … TOTAL-1). */
function place(el: HTMLElement, d: number, spread: number, flat: boolean) {
  const a = Math.abs(d);
  const rot = flat ? 0 : Math.max(-62, Math.min(62, -d * 38));
  const z = flat ? 0 : -Math.min(a, 4) * 230;
  const scale = 1 - Math.min(a, 3) * (flat ? 0.08 : 0.04);
  el.style.transform = `translateX(-50%) translateX(${d * spread}px) translateZ(${z}px) rotateY(${rot}deg) scale(${scale})`;
  el.style.opacity = String(a > 3.4 ? 0 : 1 - Math.max(0, a - 2.2) * 0.8);
  el.style.zIndex = String(100 - Math.round(a * 10));
  el.style.filter = `brightness(${1 - Math.min(a, 2) * 0.28})`;
  el.style.pointerEvents = a > 3 ? 'none' : 'auto';
}

/** Desktop: the gallery pins while you scroll, and scrolling turns the ring. */
function PinnedGallery({ onActive, goRef }: { onActive: (i: number) => void; goRef: React.MutableRefObject<(i: number) => void> }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });

  const render = useCallback((p: number) => {
    const ring = ringRef.current;
    if (!ring) return;
    const f = Math.max(0, Math.min(1, p)) * (TOTAL - 1);
    const cw = cards.current[0]?.offsetWidth ?? ring.clientWidth * 0.45;
    const spread = Math.min(cw * 0.74, ring.clientWidth * 0.36);
    cards.current.forEach((el, i) => el && place(el, i - f, spread, false));
    const a = Math.round(f);
    setActive((prev) => (prev === a ? prev : a));
  }, []);

  useMotionValueEvent(scrollYProgress, 'change', render);
  useEffect(() => {
    render(scrollYProgress.get());
    const ro = new ResizeObserver(() => render(scrollYProgress.get()));
    if (ringRef.current) ro.observe(ringRef.current);
    return () => ro.disconnect();
  }, [render, scrollYProgress]);
  useEffect(() => onActive(active), [active, onActive]);

  const go = useCallback((i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const idx = Math.max(0, Math.min(TOTAL - 1, i));
    const top = track.getBoundingClientRect().top + window.scrollY;
    const run = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (run * idx) / (TOTAL - 1) + 2, behavior: 'smooth' });
  }, []);
  useEffect(() => { goRef.current = go; }, [go, goRef]);

  return (
    <div ref={trackRef} className="pg-track" style={{ height: `calc(${(TOTAL - 1) * STEP_VH}vh + 100vh)` }}>
      <div className="pg-stage">
        <div ref={ringRef} className="pg-ring" role="group" aria-roledescription="carousel" aria-label="Projects">
          {PROJECTS.map((p, i) => (
            <button
              key={p.id}
              ref={(el) => { cards.current[i] = el; }}
              type="button"
              className={`pg-card${i === active ? ' is-active' : ''}`}
              onClick={() => go(i)}
              aria-label={`${p.title}${i === active ? ' (showing)' : ''}`}
              aria-current={i === active ? 'true' : undefined}
            >
              <Shot project={p} eager={i < 3} />
            </button>
          ))}
        </div>
        <div className="wrap pg-bottom">
          <div aria-live="polite"><Details project={PROJECTS[active]} index={active} /></div>
          <Controls active={active} go={go} />
        </div>
      </div>
    </div>
  );
}

/** Phones, tablets and reduced motion: a swipeable rail; cards turn as they leave the centre. */
function RailGallery({ onActive, goRef, flat }: { onActive: (i: number) => void; goRef: React.MutableRefObject<(i: number) => void>; flat: boolean }) {
  const railRef = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);

  const render = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const mid = rail.scrollLeft + rail.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    cards.current.forEach((el, i) => {
      if (!el) return;
      const c = el.offsetLeft + el.offsetWidth / 2;
      const d = (c - mid) / el.offsetWidth;
      if (Math.abs(d) < bestDist) { bestDist = Math.abs(d); best = i; }
      const a = Math.abs(d);
      const inner = el.firstElementChild as HTMLElement | null;
      if (inner) {
        inner.style.transform = flat ? '' : `perspective(900px) rotateY(${Math.max(-40, Math.min(40, -d * 32))}deg) scale(${1 - Math.min(a, 1.5) * 0.1})`;
        inner.style.filter = `brightness(${1 - Math.min(a, 1.5) * 0.3})`;
      }
    });
    setActive((prev) => (prev === best ? prev : best));
  }, [flat]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    render();
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); };
    rail.addEventListener('scroll', on, { passive: true });
    const ro = new ResizeObserver(on);
    ro.observe(rail);
    return () => { rail.removeEventListener('scroll', on); ro.disconnect(); cancelAnimationFrame(raf); };
  }, [render]);
  useEffect(() => onActive(active), [active, onActive]);

  const go = useCallback((i: number) => {
    const rail = railRef.current;
    const el = cards.current[Math.max(0, Math.min(TOTAL - 1, i))];
    if (!rail || !el) return;
    rail.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - rail.clientWidth / 2, behavior: flat ? 'auto' : 'smooth' });
  }, [flat]);
  useEffect(() => { goRef.current = go; }, [go, goRef]);

  return (
    <div className="pg-railwrap">
      <div ref={railRef} className="pg-rail" role="group" aria-roledescription="carousel" aria-label="Projects">
        {PROJECTS.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => { cards.current[i] = el; }}
            type="button"
            className={`pg-rcard${i === active ? ' is-active' : ''}`}
            onClick={() => go(i)}
            aria-label={`${p.title}${i === active ? ' (showing)' : ''}`}
            aria-current={i === active ? 'true' : undefined}
          >
            <span className="pg-rcard__inner"><Shot project={p} eager={i < 2} /></span>
          </button>
        ))}
      </div>
      <div className="wrap">
        <Controls active={active} go={go} />
        <div aria-live="polite" className="mt-6"><Details project={PROJECTS[active]} index={active} /></div>
      </div>
    </div>
  );
}

export default function Projects() {
  const reduce = useReducedMotion();
  const wide = useMediaQuery('(min-width: 1024px)');
  const pinned = wide && !reduce;
  const goRef = useRef<(i: number) => void>(() => {});
  const sectionRef = useRef<HTMLElement>(null);
  const onActive = useCallback(() => {}, []);

  // Links like #project-decent-apparels (from the Skills chips) turn the gallery to that project.
  useEffect(() => {
    const jump = (hash: string) => {
      const id = hash.replace(/^#project-/, '');
      const i = PROJECTS.findIndex((p) => p.id === id);
      if (i < 0) return false;
      if (!pinned) sectionRef.current?.querySelector('.pg-railwrap')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      goRef.current(i);
      return true;
    };
    const onClick = (e: MouseEvent) => {
      const href = (e.target as HTMLElement).closest('a')?.getAttribute('href');
      if (!href || !href.startsWith('#project-')) return;
      if (jump(href)) { e.preventDefault(); history.replaceState(null, '', href); }
    };
    document.addEventListener('click', onClick, true);
    if (window.location.hash.startsWith('#project-')) {
      const h = window.location.hash;
      window.setTimeout(() => jump(h), 400);
    }
    return () => document.removeEventListener('click', onClick, true);
  }, [pinned, reduce]);

  return (
    <section ref={sectionRef} id="projects" aria-labelledby="projects-title" className="section">
      <div className="wrap">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <Headline id="projects-title" kicker="Selected" className="h-section" wrapperClassName="lg:col-span-7">
            Selected work across <em className="italic">eCommerce</em>, institutions, and utilities.
          </Headline>
          <Reveal from="right" className="lg:col-span-5" delay={0.06}>
            <p className="body-muted max-w-[30rem] lg:ml-auto">
              {TOTAL} real projects. Scroll or swipe through them; each one shows the stack it was built with and a
              link wherever one is public.
            </p>
          </Reveal>
        </div>

        <LaptopScroll />
      </div>

      <div className="mt-12 lg:mt-16">
        {pinned
          ? <PinnedGallery onActive={onActive} goRef={goRef} />
          : <RailGallery onActive={onActive} goRef={goRef} flat={!!reduce} />}
      </div>
    </section>
  );
}
