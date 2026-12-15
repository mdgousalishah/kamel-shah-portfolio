import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import Experience from './Experience';
import Education from './Education';

/**
 * Experience and education share one dark band: the page's single change of rhythm.
 * As it scrolls in, it opens up from a rounded card to full width, like a panel
 * sliding over the section above. Clip-path (not transform) keeps the sticky
 * timeline nav inside it working.
 */
export default function ExperienceBand() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 25%'] });
  const clipPath = useTransform(scrollYProgress, (p) => {
    const t = 1 - Math.min(1, Math.max(0, p));
    return `inset(0px ${(t * 4).toFixed(2)}% 0px ${(t * 4).toFixed(2)}% round ${Math.round(t * 56)}px ${Math.round(t * 56)}px 0px 0px)`;
  });

  if (reduce) {
    return (
      <div ref={ref} className="band-dark">
        <Experience />
        <Education />
      </div>
    );
  }
  return (
    <motion.div ref={ref} className="band-dark band-dark--slide" style={{ clipPath }}>
      <Experience />
      <Education />
    </motion.div>
  );
}
