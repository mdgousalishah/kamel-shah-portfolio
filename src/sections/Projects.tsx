import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { PROJECTS, type Project } from '../data/projects';
import { SITE_CONFIG } from '../data/config';
import Reveal from '../components/Reveal';
import ProjectModal, { type ModalOrigin } from '../components/ProjectModal';
import './editorial.css';

/** Opens the details panel for a project, growing out of `from` (a card or screenshot). */
function openProject(id: string, from?: Element | null) {
  const el = from ?? document.querySelector(`[data-shot="${id}"]`);
  const r = el?.getBoundingClientRect();
  const origin = r && r.width > 0 ? { x: r.left, y: r.top, w: r.width, h: r.height } : null;
  window.dispatchEvent(new CustomEvent('ks-open-project', { detail: { id, origin } }));
}

/** A GitHub link that is just the profile root is labelled honestly, not as a repository. */
const sourceLabel = (url: string) =>
  url.replace(/\/+$/, '') === SITE_CONFIG.socials.github.replace(/\/+$/, '') ? 'GitHub profile' : 'Source code';

const MAX_TECH = 6;
/** The four biggest builds get the full pinned "core projects" stage; every project is in the reel. */
const CORE = PROJECTS.slice(0, 4);
const TOTAL = CORE.length;
const pad = (n: number) => String(n).padStart(2, '0');
/** Scroll distance (in viewport heights) spent on each project in the pinned stage. */
const STEP_VH = 55;

/** "Multi-Tenant School ERP SaaS · In development" → kind + status. */
const splitCategory = (c: string) => {
  const parts = c.split(' · ');
  const status = parts.find((x) => /development|demo|live|prototype/i.test(x));
  return { kind: parts.filter((x) => x !== status).join(' · '), status };
};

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

/** 720px copy for phones: about a quarter of the pixels to decode while scrolling. */
const smallWebp = (src: string) => src.replace(/\.webp$/, '-720.webp');

const Shot = memo(function Shot({ project, eager }: { project: Project; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="ed-shot__fallback">
        <span className="ed-mono">Screenshot unavailable</span>
        <span className="ed-serif">{project.title}</span>
      </div>
    );
  }
  return (
    <picture>
      {project.imageWebp && <source media="(max-width: 767px)" srcSet={smallWebp(project.imageWebp)} type="image/webp" />}
      {project.imageWebp && <source srcSet={project.imageWebp} type="image/webp" />}
      <img
        src={project.image}
        alt={`Screenshot of ${project.title}`}
        width={1586}
        height={992}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        onError={() => setFailed(true)}
      />
    </picture>
  );
});

function Frame({ project, eager }: { project: Project; eager?: boolean }) {
  const host = project.link ? project.link.replace(/^https?:\/\//, '').replace(/\/$/, '') : `${project.id}.local`;
  return (
    <div className="ed-shot" data-shot={project.id}>
      <div className="ed-shot__bar" aria-hidden="true">
        <span className="ed-shot__dots"><i /><i /><i /></span>
        <span className="ed-shot__url">{host}</span>
      </div>
      <div className="ed-shot__img"><Shot project={project} eager={eager} /></div>
    </div>
  );
}

function Links({ project }: { project: Project }) {
  if (!project.caseStudy && !project.link && !project.github) return null;
  const primary = project.caseStudy ? 'case' : project.link ? 'live' : 'src';
  return (
    <div className="ed-plinks">
      {project.caseStudy && (
        <a href={project.caseStudy} className="ed-btn ed-btn--solid ed-btn--sm" aria-label={`Read case study: ${project.title}`}>
          <span className="ed-btn__icon" aria-hidden="true"><ArrowRight size={14} /></span>
          Read case study
        </a>
      )}
      {project.link && (
        <a
          href={project.link}
          target="_blank"
          rel="noopener noreferrer"
          className={`ed-btn ${primary === 'live' ? 'ed-btn--solid' : 'ed-btn--ghost'} ed-btn--sm`}
          aria-label={`Live site: ${project.title} (opens in a new tab)`}
        >
          {primary === 'live' && <span className="ed-btn__icon" aria-hidden="true"><ArrowRight size={14} /></span>}
          View live site {primary !== 'live' && <ArrowUpRight size={14} aria-hidden="true" />}
        </a>
      )}
      {project.github && (
        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          className={`ed-btn ${primary === 'src' ? 'ed-btn--solid' : 'ed-btn--ghost'} ed-btn--sm`}
          aria-label={`${sourceLabel(project.github)} for ${project.title} (opens in a new tab)`}
        >
          {primary === 'src' && <span className="ed-btn__icon" aria-hidden="true"><ArrowRight size={14} /></span>}
          {sourceLabel(project.github)} {primary !== 'src' && <ArrowUpRight size={14} aria-hidden="true" />}
        </a>
      )}
    </div>
  );
}

/** Text side of a project: kind, big serif title, italic tagline, result, stack and links. */
function Info({ project, index, headingId }: { project: Project; index: number; headingId?: string }) {
  const lines = Array.isArray(project.description) ? project.description : [project.description];
  const { kind, status } = splitCategory(project.category);
  const tech = project.tech.slice(0, MAX_TECH);
  const more = project.tech.length - tech.length;
  return (
    <div className="ed-info">
      <p className="ed-mono ed-info__kind">
        <span className="ed-info__num">{pad(index + 1)}</span>
        {kind}
        {status && <span className="ed-info__status">{status}</span>}
      </p>
      <h3 id={headingId} className="ed-info__title">{project.title}</h3>
      {project.tagline && <p className="ed-info__tagline">{project.tagline}</p>}
      <p className="ed-mono ed-info__label">The result</p>
      <p className="ed-info__lead">{lines[0]}</p>
      <p className="ed-mono ed-info__stack" aria-label="Technologies">
        {tech.join(' · ')}
        {more > 0 && <span title={project.tech.slice(MAX_TECH).join(', ')}> · +{more}</span>}
      </p>
      <Links project={project} />
      <button type="button" className="ed-link ed-details" onClick={(e) => openProject(project.id, (e.currentTarget.closest('article, .ed-stage__grid') ?? document).querySelector(`[data-shot="${project.id}"]`))}>
        Open project details <ArrowUpRight size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

/** Numbered index of every project; the active one is highlighted and kept in view. */
function Index({ active, go }: { active: number; go: (i: number) => void }) {
  const listRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = listRef.current;
    const el = list?.children[active] as HTMLElement | undefined;
    if (!list || !el) return;
    list.scrollTo({ left: el.offsetLeft - list.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' });
  }, [active]);
  return (
    <ol ref={listRef} className="ed-index" aria-label="All projects">
      {CORE.map((p, i) => (
        <li key={p.id}>
          <button
            type="button"
            className={`ed-index__item${i === active ? ' is-on' : ''}`}
            onClick={() => go(i)}
            aria-current={i === active ? 'true' : undefined}
          >
            <span className="ed-index__n">{pad(i + 1)}</span> {p.title}
          </button>
        </li>
      ))}
    </ol>
  );
}

/** Desktop: the stage pins while you scroll, and each step brings in the next project. */
function PinnedProjects({ goRef }: { goRef: React.MutableRefObject<(i: number) => void> }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });

  const render = useCallback((p: number) => {
    const c = Math.max(0, Math.min(1, p));
    const a = Math.min(TOTAL - 1, Math.floor(c * TOTAL));
    setActive((prev) => (prev === a ? prev : a));
    if (barRef.current) barRef.current.style.transform = `scaleX(${c})`;
  }, []);
  useMotionValueEvent(scrollYProgress, 'change', render);
  useEffect(() => render(scrollYProgress.get()), [render, scrollYProgress]);

  const go = useCallback((i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const idx = Math.max(0, Math.min(TOTAL - 1, i));
    const top = track.getBoundingClientRect().top + window.scrollY;
    const run = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (run * (idx + 0.5)) / TOTAL, behavior: 'smooth' });
  }, []);
  useEffect(() => { goRef.current = go; }, [go, goRef]);

  const project = CORE[active];
  return (
    <div ref={trackRef} className="ed-track" style={{ height: `calc(${TOTAL * STEP_VH}vh + 100vh)` }}>
      <div className="ed-stage">
        <span aria-hidden="true" className="ed-stage__glow" />
        <div className="wrap ed-stage__inner">
          <div className="ed-stage__top">
            <p className="ed-mono"><span className="ed-kicker__dot" aria-hidden="true" /> Core projects</p>
            <p className="ed-mono ed-stage__count" aria-hidden="true">
              <b>{pad(active + 1)}</b> / {pad(TOTAL)}
            </p>
          </div>

          <div className="ed-stage__grid" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={project.id}
                className="ed-stage__info"
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <Info project={project} index={active} headingId={`project-${project.id}`} />
              </motion.div>
            </AnimatePresence>

            <div className="ed-stage__shot">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={project.id}
                  className="ed-stage__frame"
                  initial={{ opacity: 0, y: 60, rotateX: 10, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -40, rotateX: -6, scale: 0.96 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Frame project={project} eager />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="ed-stage__bottom">
            <span className="ed-progress" aria-hidden="true"><span ref={barRef} /></span>
            <Index active={active} go={go} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Phones, tablets and reduced motion: one card per project, in normal flow. */
function ProjectList({ goRef }: { goRef: React.MutableRefObject<(i: number) => void> }) {
  const reduce = useReducedMotion();
  const go = useCallback((i: number) => {
    const el = document.getElementById(`project-card-${CORE[i]?.id}`);
    el?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }, [reduce]);
  useEffect(() => { goRef.current = go; }, [go, goRef]);

  return (
    <div className="wrap ed-list">
      {CORE.map((p, i) => (
        <Reveal key={p.id} className="ed-card">
          <article id={`project-card-${p.id}`} aria-labelledby={`project-${p.id}`}>
            <Frame project={p} eager={i < 1} />
            <Info project={p} index={i} headingId={`project-${p.id}`} />
          </article>
        </Reveal>
      ))}
    </div>
  );
}


/** Cards on the inside of a cylinder: the one in focus sits back in the middle, the others curve towards you. */
function placeCard(el: HTMLElement, d: number, step: number, radius: number, reach: number, depth: number) {
  const a = Math.abs(d);
  const theta = d * step;
  // Cards outside the screen are not drawn at all.
  const vis = a > reach ? 'hidden' : 'visible';
  if (el.style.visibility !== vis) el.style.visibility = vis;
  if (vis === 'hidden') return;
  // Each card carries its own perspective, so the browser moves it as one flat layer. A shared 3D scene,
  // `filter: brightness` and `box-reflect` cost about 50ms a frame on a laptop with integrated graphics.
  el.style.transform = `translate(-50%, -50%) perspective(${depth}px) translateZ(${radius}px) rotateY(${-theta}deg) translateZ(${-radius}px)`;
  const z = String(100 - Math.round(a) * 10);
  if (el.style.zIndex !== z) el.style.zIndex = z;
  const shade = el.querySelector<HTMLElement>('.ed-reel__shade');
  if (shade) shade.style.opacity = String(Math.min(1, a * 0.22 + Math.max(0, a - 2.2) * 0.6));
}

/** "Selected work": every project rolls past on a curved, reflective stage as you scroll. */
function Reel({ goRef }: { goRef: React.MutableRefObject<(i: number) => void> }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const width = useRef(0);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const N = PROJECTS.length;
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });

  const render = useCallback((p: number) => {
    if (!width.current) return;
    const f = Math.max(0, Math.min(1, p)) * (N - 1);
    const w = width.current;
    const mobile = w < 768;
    const radius = mobile ? w * 1.25 : Math.max(900, w * 0.95);
    const step = mobile ? 34 : 24;
    cards.current.forEach((el, i) => el && placeCard(el, i - f, step, radius, mobile ? 1.6 : 3, mobile ? 700 : 1100));
    const a = Math.round(f);
    setActive((prev) => (prev === a ? prev : a));
  }, [N]);

  useMotionValueEvent(scrollYProgress, 'change', render);
  useEffect(() => {
    // Measured here only: reading the width while scrolling forces a layout on every frame.
    const measure = () => {
      width.current = ringRef.current?.clientWidth ?? 0;
      render(scrollYProgress.get());
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (ringRef.current) ro.observe(ringRef.current);
    return () => ro.disconnect();
  }, [render, scrollYProgress]);

  const go = useCallback((i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const idx = Math.max(0, Math.min(N - 1, i));
    const top = track.getBoundingClientRect().top + window.scrollY;
    const run = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (run * idx) / (N - 1) + 2, behavior: 'smooth' });
  }, [N]);
  useEffect(() => { goRef.current = go; }, [go, goRef]);

  const p = PROJECTS[active];
  const { kind } = splitCategory(p.category);
  const href = p.caseStudy ?? p.link ?? p.github;
  const external = !p.caseStudy && !!href;

  return (
    <div ref={trackRef} className="ed-reel" style={{ height: `calc(${(N - 1) * 34}vh + 100vh)` }}>
      <div className="ed-reel__stage">
        <div className="wrap ed-reel__top">
          <p className="ed-mono"><span className="ed-kicker__dot" aria-hidden="true" /> Selected work</p>
          <p className="ed-mono ed-hide-sm" aria-hidden="true"><span className="ed-reel__live" /> Now showing</p>
          <p className="ed-reel__count" aria-hidden="true">{pad(active + 1)}<span>/{pad(N)}</span></p>
        </div>

        <div ref={ringRef} className="ed-reel__ring" role="group" aria-roledescription="carousel" aria-label="All projects">
          <span aria-hidden="true" className="ed-reel__floor" />
          {PROJECTS.map((proj, i) => (
            <button
              key={proj.id}
              ref={(el) => { cards.current[i] = el; }}
              type="button"
              className={`ed-reel__card${i === active ? ' is-on' : ''}`}
              onClick={(e) => (i === active ? openProject(proj.id, e.currentTarget) : go(i))}
              aria-label={i === active ? `${proj.title}: open details` : `Show ${proj.title}`}
              aria-current={i === active ? 'true' : undefined}
            >
              <Shot project={proj} eager={i < 3} />
              <span className="ed-reel__mirror" aria-hidden="true"><Shot project={proj} /></span>
              <span className="ed-reel__shade" aria-hidden="true" />
            </button>
          ))}
        </div>

        <div className="wrap ed-reel__caption" aria-live="polite">
          {/* Plain CSS fade on purpose: a motion element here made the library re-measure the whole page on every card. */}
          <div key={p.id} className="ed-reel__text">
            <p className="ed-mono">{kind}</p>
            <h3 className="ed-reel__title">{p.title}</h3>
            {p.tagline && <p className="ed-reel__tag">{p.tagline}</p>}
          </div>
          <div className="ed-reel__actions">
          <button
            type="button"
            className="ed-btn ed-btn--solid ed-btn--sm"
            onClick={() => openProject(p.id, cards.current[active])}
          >
            <span className="ed-btn__icon" aria-hidden="true"><ArrowRight size={14} /></span>
            Details
          </button>
          {href && (
            <a
              href={href}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="ed-btn ed-btn--ghost ed-btn--sm ed-reel__open"
            >
              {p.caseStudy ? 'Case study' : p.link ? 'Visit site' : 'Source'} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Reduced motion: the same projects as a plain grid. */
function ReelGrid() {
  return (
    <div className="wrap ed-reelgrid">
      {PROJECTS.map((p) => (
        <a key={p.id} href={p.caseStudy ?? p.link ?? `#project-${p.id}`} className="ed-reelgrid__item">
          <Frame project={p} />
          <span className="ed-mono">{splitCategory(p.category).kind}</span>
          <span className="ed-reelgrid__t">{p.title}</span>
        </a>
      ))}
    </div>
  );
}

export default function Projects() {
  const reduce = useReducedMotion();
  const wide = useMediaQuery('(min-width: 1024px) and (min-height: 640px)');
  const pinned = wide && !reduce;
  const coreGo = useRef<(i: number) => void>(() => {});
  const reelGo = useRef<(i: number) => void>(() => {});
  const [modal, setModal] = useState<{ project: Project; origin: ModalOrigin | null } | null>(null);
  useEffect(() => {
    const onOpen = (e: Event) => {
      const { id, origin } = (e as CustomEvent<{ id: string; origin: ModalOrigin | null }>).detail;
      const project = PROJECTS.find((x) => x.id === id);
      if (project) setModal({ project, origin });
    };
    window.addEventListener('ks-open-project', onOpen);
    return () => window.removeEventListener('ks-open-project', onOpen);
  }, []);
  const closeModal = useCallback(() => setModal(null), []);

  // Links like #project-decent-apparels (hero cards, Skills chips) bring that project into view.
  useEffect(() => {
    const jump = (hash: string) => {
      const id = hash.replace(/^#project-/, '');
      const core = CORE.findIndex((p) => p.id === id);
      if (core >= 0) { coreGo.current(core); return true; }
      const i = PROJECTS.findIndex((p) => p.id === id);
      if (i < 0) return false;
      reelGo.current(i);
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
  }, [pinned]);

  return (
    <section id="projects" aria-labelledby="projects-title" className="ed-projects">
      <AnimatePresence>
        {modal && <ProjectModal key={modal.project.id} project={modal.project} origin={modal.origin} onClose={closeModal} />}
      </AnimatePresence>
      <div className="wrap ed-projects__head">
        <Reveal>
          <p className="ed-mono"><span className="ed-kicker__dot" aria-hidden="true" /> Work</p>
          <h2 id="projects-title" className="ed-h2">
            Things I’ve <em>built</em>.
          </h2>
        </Reveal>
        <Reveal from="right" delay={0.06}>
          <p className="ed-projects__intro">
            {PROJECTS.length} real projects — school software, online stores, business sites and automation.
            Scroll to roll through them all, then see the four biggest builds up close.
          </p>
        </Reveal>
      </div>

      <div className="mt-6 lg:mt-10">
        {reduce ? <ReelGrid /> : <Reel goRef={reelGo} />}
      </div>

      <div className="mt-16 lg:mt-24">
        {pinned ? <PinnedProjects goRef={coreGo} /> : (
          <>
            <div className="wrap"><p className="ed-mono mb-8"><span className="ed-kicker__dot" aria-hidden="true" /> Core projects</p></div>
            <ProjectList goRef={coreGo} />
          </>
        )}
      </div>
    </section>
  );
}
