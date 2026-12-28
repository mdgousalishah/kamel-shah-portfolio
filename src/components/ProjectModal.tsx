import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import type { Project } from '../data/projects';
import '../sections/editorial.css';

export interface ModalOrigin { x: number; y: number; w: number; h: number }

/**
 * Project details that open out of the card you clicked: the panel starts at the card's
 * size and place and grows to fill the screen. Esc, the close button or the backdrop close it,
 * and focus goes back to where it was.
 */
export default function ProjectModal({ project, origin, onClose }: { project: Project; origin: ModalOrigin | null; onClose: () => void }) {
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lines = Array.isArray(project.description) ? project.description : [project.description];

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>('a[href], button');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  // Start the panel exactly over the clicked card (as a scaled copy of its final box).
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const fw = Math.min(vw - 24, 1100);
  const fh = Math.min(vh - 24, 820);
  const from = origin && !reduce
    ? {
        x: origin.x + origin.w / 2 - vw / 2,
        y: origin.y + origin.h / 2 - vh / 2,
        scaleX: origin.w / fw,
        scaleY: origin.h / fh,
        opacity: 0.6,
        borderRadius: 14,
      }
    : { opacity: 0, scale: 0.96 };

  return createPortal(
    <div className="pmodal" role="dialog" aria-modal="true" aria-labelledby="pmodal-title">
      <motion.div
        className="pmodal__backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        ref={panelRef}
        className="pmodal__panel"
        style={{ width: fw, height: fh }}
        initial={from}
        animate={{ x: 0, y: 0, scaleX: 1, scaleY: 1, scale: 1, opacity: 1, borderRadius: 22 }}
        exit={from}
        transition={{ duration: reduce ? 0.15 : 0.55, ease: [0.16, 1, 0.3, 1] }}
        data-lenis-prevent
      >
        <button ref={closeRef} type="button" className="pmodal__close" onClick={onClose} aria-label="Close project details">
          <X size={18} aria-hidden="true" />
        </button>
        <motion.div
          className="pmodal__body"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { delay: reduce ? 0 : 0.25, duration: 0.3 } }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
        >
          <div className="pmodal__shot">
            <picture>
              {project.imageWebp && <source srcSet={project.imageWebp} type="image/webp" />}
              <img src={project.image} alt={`Screenshot of ${project.title}`} width={1586} height={992} />
            </picture>
          </div>
          <div className="pmodal__info">
            <p className="ed-mono">{project.category}</p>
            <h2 id="pmodal-title" className="pmodal__title">{project.title}</h2>
            {project.tagline && <p className="pmodal__tag">{project.tagline}</p>}
            <div className="pmodal__text">
              {lines.map((l) => <p key={l}>{l}</p>)}
            </div>
            {project.modules && project.modules.length > 0 && (
              <ul className="pmodal__mods">
                {project.modules.map((m) => (
                  <li key={m.title}><b>{m.title}</b><span>{m.text}</span></li>
                ))}
              </ul>
            )}
            <p className="ed-mono pmodal__label">Built with</p>
            <ul className="pmodal__tech">
              {project.tech.map((t) => <li key={t}>{t}</li>)}
            </ul>
            <div className="ed-plinks">
              {project.caseStudy && (
                <a href={project.caseStudy} className="ed-btn ed-btn--solid ed-btn--sm">
                  <span className="ed-btn__icon" aria-hidden="true"><ArrowUpRight size={14} /></span>
                  Read case study
                </a>
              )}
              {project.link && (
                <a href={project.link} target="_blank" rel="noopener noreferrer" className={`ed-btn ${project.caseStudy ? 'ed-btn--ghost' : 'ed-btn--solid'} ed-btn--sm`}>
                  {!project.caseStudy && <span className="ed-btn__icon" aria-hidden="true"><ArrowUpRight size={14} /></span>}
                  Visit live site {project.caseStudy && <ArrowUpRight size={14} aria-hidden="true" />}
                </a>
              )}
              {project.github && (
                <a href={project.github} target="_blank" rel="noopener noreferrer" className="ed-btn ed-btn--ghost ed-btn--sm">
                  Source <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>,
    document.body,
  );
}
