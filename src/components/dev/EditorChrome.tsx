import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';

/** Sticky file-tab bar (one tab per section) with a "build" progress line. */
export function TabBar({
  tabs,
  active,
  right,
}: {
  tabs: { id: string; file: string }[];
  active: string;
  right?: ReactNode;
}) {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 64;
    window.scrollTo({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  return (
    <header className="dev-tabs">
      <div className="dev-tabs__inner">
        <a href="/" className="dev-tabs__back" aria-label="Back to portfolio">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>kamel-shah</span>
        </a>
        <nav className="dev-tabs__list" aria-label="Page sections">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => go(t.id)}
              className={`dev-tab${t.id === active ? ' is-active' : ''}`}
              aria-current={t.id === active ? 'true' : undefined}
            >
              <span className={`dev-tab__dot dev-tab__dot--${t.file.split('.').pop()}`} />
              {t.file}
              {t.id === active && <motion.span layoutId="dev-tab-line" className="dev-tab__line" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
            </button>
          ))}
        </nav>
        {right && <div className="dev-tabs__right">{right}</div>}
      </div>
      <motion.div className="dev-tabs__progress" style={{ scaleX: progress }} />
    </header>
  );
}

/** Fixed status bar at the bottom: branch, "line" that follows the scroll, language, and a CTA. */
export function StatusBar({ file, cta }: { file: string; cta: ReactNode }) {
  const { scrollYProgress } = useScroll();
  const line = useTransform(scrollYProgress, (v) => `Ln ${Math.round(1 + v * 412)}, Col 1`);
  return (
    <div className="dev-status" role="contentinfo">
      <span className="dev-status__branch">⎇ main</span>
      <span className="dev-status__ok">● ready</span>
      <motion.span className="dev-status__hide-sm">{line}</motion.span>
      <span className="dev-status__hide-sm">{file}</span>
      <span className="dev-status__hide-sm">UTF-8 · TypeScript React</span>
      <span className="dev-status__cta">{cta}</span>
    </div>
  );
}
