import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../../data/projects';

export type DoorService = {
  title: string;
  desc: string;
  details: string[];
  /** Door colour (any CSS colour). */
  color: string;
  /** Project ids shown behind the door. */
  projects: string[];
  /** Short note shown when there are no project cards. */
  note?: string;
};

type Phase = 'doors' | 'entering' | 'inside';

const ZOOM = 3.6;

export default function ServiceDoors({ services }: { services: DoorService[] }) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>('doors');
  const [returning, setReturning] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const stageRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const doorRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const backRef = useRef<HTMLButtonElement>(null);
  const lastDoor = useRef(0);

  const enter = (i: number) => {
    if (phase !== 'doors') return;
    lastDoor.current = i;
    const stage = stageRef.current;
    const door = doorRefs.current[i];
    if (stage && door) {
      const s = stage.getBoundingClientRect();
      const d = door.getBoundingClientRect();
      setOrigin(`${d.left - s.left + d.width / 2}px ${d.top - s.top + d.height * 0.45}px`);
    }
    setReturning(false);
    setOpen(i);
    if (reduce) {
      setPhase('inside');
      return;
    }
    setPhase('entering');
  };

  const back = () => {
    setPhase('doors');
    if (reduce) {
      setOpen(null);
      window.setTimeout(() => doorRefs.current[lastDoor.current]?.focus({ preventScroll: true }), 500);
      return;
    }
    setReturning(true);
    window.setTimeout(() => setOpen(null), 380);
  };

  // Keep the room in view and move focus into it, once it has mounted.
  const onRoomShown = () => {
    const root = rootRef.current;
    if (root) {
      const top = root.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.5) {
        window.scrollTo({ top: window.scrollY + top - 96, behavior: reduce ? 'auto' : 'smooth' });
      }
    }
    backRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (phase !== 'inside') return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && back();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const active = hover ?? 0;
  const svc = open !== null ? services[open] : null;

  return (
    <div ref={rootRef} className="doors-root">
      <AnimatePresence mode="wait" initial={false}>
        {phase !== 'inside' ? (
          <motion.div
            key="hall"
            ref={stageRef}
            className="doors-hall"
            style={{ transformOrigin: origin }}
            initial={returning && !reduce ? { scale: ZOOM, opacity: 0, filter: 'blur(6px)' } : false}
            animate={
              phase === 'entering'
                ? { scale: ZOOM, opacity: 0, filter: 'blur(6px)' }
                : { scale: 1, opacity: 1, filter: 'blur(0px)' }
            }
            exit={{ opacity: 0 }}
            transition={
              reduce
                ? { duration: 0.2 }
                : phase === 'entering'
                ? { duration: 0.95, delay: 0.5, ease: [0.7, 0, 0.84, 0] }
                : { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
            }
            onAnimationComplete={() => {
              if (phase === 'entering') setPhase('inside');
              else if (returning) {
                setReturning(false);
                doorRefs.current[lastDoor.current]?.focus({ preventScroll: true });
              }
            }}
          >
            <div className="doors-row" onMouseLeave={() => setHover(null)}>
              {services.map((s, i) => {
                const isOpen = open === i;
                const ajar = !isOpen && hover === i && phase === 'doors';
                return (
                  <motion.div
                    key={s.title}
                    className="door-cell"
                    style={{ '--door': s.color } as CSSProperties}
                    initial={reduce ? false : { opacity: 0, y: 60, rotateX: 18 }}
                    whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{ duration: 0.9, delay: i * 0.09, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <button
                      ref={(el) => {
                        doorRefs.current[i] = el;
                      }}
                      type="button"
                      className="door"
                      aria-label={`Open the ${s.title} door`}
                      onMouseEnter={() => setHover(i)}
                      onFocus={() => setHover(i)}
                      onClick={() => enter(i)}
                      disabled={phase !== 'doors'}
                    >
                      <span className="door-num">{String(i + 1).padStart(2, '0')}</span>
                      <span className="door-arch">
                        <span className="door-light" aria-hidden="true" />
                        <motion.span
                          className="door-leaf"
                          aria-hidden="true"
                          initial={false}
                          animate={{ rotateY: reduce ? 0 : isOpen ? -100 : ajar ? -26 : 0 }}
                          transition={{ duration: isOpen ? 0.75 : 0.55, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <span className="door-panel door-panel--top" />
                          <span className="door-panel door-panel--bottom" />
                          <span className="door-knob" />
                        </motion.span>
                      </span>
                      <span className="door-plate">{s.title}</span>
                    </button>
                  </motion.div>
                );
              })}
            </div>

            <div className="doors-peek" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={hover === null ? 'hint' : active}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  {hover === null ? (
                    <p className="doors-hint">
                      <span className="hidden md:inline">Hover a door to peek inside, click to walk in.</span>
                      <span className="md:hidden">Tap a door to walk in.</span>
                    </p>
                  ) : (
                    <p className="doors-hint" style={{ '--door': services[active].color } as CSSProperties}>
                      <span className="doors-hint__label">Behind this door</span>
                      {services[active].details.join('  ·  ')}
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        ) : (
          svc && (
            <motion.div
              key="room"
              className="door-room"
              style={{ '--door': svc.color } as CSSProperties}
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92, filter: 'blur(8px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, filter: 'blur(6px)' }}
              transition={{ duration: reduce ? 0.2 : 0.6, ease: [0.16, 1, 0.3, 1] }}
              onAnimationStart={onRoomShown}
              role="region"
              aria-label={`${svc.title}: what's behind the door`}
            >
              <button ref={backRef} type="button" className="door-back" onClick={back}>
                <ArrowLeft size={16} aria-hidden="true" />
                Back to the doors
              </button>

              <p className="door-room__eyebrow">Door {String((open ?? 0) + 1).padStart(2, '0')}</p>
              <h3 className="door-room__title">{svc.title}</h3>
              <p className="door-room__desc">{svc.desc}</p>
              <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${svc.title} includes`}>
                {svc.details.map((d) => (
                  <li key={d} className="tag">
                    {d}
                  </li>
                ))}
              </ul>

              {svc.projects.length > 0 ? (
                <>
                  <p className="door-room__label">Work behind this door</p>
                  <ul className="door-work">
                    {svc.projects.map((id, k) => {
                      const p = PROJECTS.find((x) => x.id === id);
                      if (!p) return null;
                      return (
                        <motion.li
                          key={id}
                          initial={reduce ? false : { opacity: 0, y: 24, rotateX: -12 }}
                          animate={{ opacity: 1, y: 0, rotateX: 0 }}
                          transition={{ duration: 0.6, delay: 0.15 + k * 0.07, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <a href={`#project-${p.id}`} className="door-work__card">
                            <span className="door-work__img">
                              <picture>
                                {p.imageWebp && <source srcSet={p.imageWebp} type="image/webp" />}
                                <img src={p.image} alt="" loading="lazy" decoding="async" />
                              </picture>
                            </span>
                            <span className="door-work__title">{p.title}</span>
                            <span className="door-work__cat">{p.category.split('·')[0].trim()}</span>
                          </a>
                        </motion.li>
                      );
                    })}
                  </ul>
                </>
              ) : (
                svc.note && <p className="door-room__note">{svc.note}</p>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                <a href="/hire" className="btn-primary">
                  Start a project
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <a href="#contact" className="btn-outline">
                  Ask a question
                </a>
              </div>
            </motion.div>
          )
        )}
      </AnimatePresence>
    </div>
  );
}
