import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { isTouch } from '../../lib/device';
import './dev.css';
import { useEffect, useState } from 'react';

/**
 * Developer-style backdrop for /hire and /recruiters.
 * A fixed "editor" layer behind the page: line numbers, syntax-coloured code for the
 * section in view (typed in when the section changes), a scanning highlight line,
 * and a minimap whose thumb follows the scroll position.
 */

export type Tok = [string, 'k' | 's' | 'f' | 't' | 'n' | 'c' | 'p'];
export type Snippet = { id: string; file: string; lines: Tok[][] };

/** Which `[data-file]` section currently sits across the upper third of the viewport. */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  const [mounted, setMounted] = useState(0);
  // Homepage sections mount progressively; observe them again once they are all in.
  useEffect(() => {
    const on = () => setMounted((n) => n + 1);
    window.addEventListener('ks-sections-ready', on);
    return () => window.removeEventListener('ks-sections-ready', on);
  }, []);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids.join('|'), mounted]); // eslint-disable-line react-hooks/exhaustive-deps
  return active;
}

export default function CodeBackdrop({ snippets, active, className = '' }: { snippets: Snippet[]; active: string; className?: string }) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const drift = useTransform(smooth, [0, 1], [0, reduce ? 0 : -160]);
  const scanY = useTransform(smooth, (v) => `${12 + ((v * 900) % 76)}vh`);
  const thumbY = useTransform(smooth, [0, 1], ['0%', '78%']);
  const glowX = useTransform(smooth, (v) => `calc(-50% + ${(v < 0.5 ? 20 - 80 * v : -20 + 70 * (v - 0.5)).toFixed(2)}vw)`);

  const index = Math.max(0, snippets.findIndex((s) => s.id === active));
  const snippet = snippets[index];
  const firstLine = 1 + snippets.slice(0, index).reduce((n, s) => n + s.lines.length + 3, 0);

  return (
    <div className={`dev-bg ${className}`} aria-hidden="true">
      <div className="dev-bg__grid" />
      <motion.div className="dev-bg__glow" style={isTouch ? undefined : { x: glowX }} />

      <motion.div className={`dev-bg__code${index === 0 ? ' is-dim' : ''}`} style={{ y: drift }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={snippet.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
            transition={{ duration: 0.35 }}
          >
            <div className="dev-bg__file">{snippet.file}</div>
            {snippet.lines.map((line, i) => (
              <div className="dev-bg__line" key={i}>
                <span className="dev-bg__ln">{firstLine + i}</span>
                <motion.span
                  className="dev-bg__src"
                  initial={reduce ? false : { clipPath: 'inset(0 100% 0 0)' }}
                  animate={{ clipPath: 'inset(0 0% 0 0)' }}
                  transition={{ duration: 0.5, delay: 0.08 * i, ease: [0.22, 1, 0.36, 1] }}
                >
                  {line.length ? line.map(([t, k], j) => <span key={j} className={`tk-${k}`}>{t}</span>) : ' '}
                  {i === snippet.lines.length - 1 && <span className="dev-caret" />}
                </motion.span>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {!reduce && !isTouch && <motion.div className="dev-bg__scan" style={{ y: scanY }} />}

      <div className="dev-bg__minimap">
        {snippets.map((s) => (
          <div key={s.id} className={`dev-bg__mm-block${s.id === active ? ' is-active' : ''}`}>
            {s.lines.map((l, i) => (
              <span key={i} style={{ width: `${Math.min(100, 12 + l.reduce((n, [t]) => n + t.length, 0) * 1.6)}%` }} />
            ))}
          </div>
        ))}
        <motion.div className="dev-bg__mm-thumb" style={{ top: thumbY }} />
      </div>
    </div>
  );
}
