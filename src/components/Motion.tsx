import { Fragment, useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

const EASE = [0.16, 1, 0.3, 1] as const;

/** Splits a plain heading into words that tip up into place in turn. Text stays selectable and readable. */
const WORD = {
  hidden: { opacity: 0, y: '0.55em', rotateX: -70 },
  show: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.85, ease: EASE } },
};
function Words({ text }: { text: string }) {
  return text.trim().split(/\s+/).map((word, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className="h-word"><motion.span variants={WORD}>{word}</motion.span></span>
    </Fragment>
  ));
}

/* ─────────────────────────────────────────────────────────────
   Headline — entrance colour + grow, scroll-linked grow/shrink,
   and a soft fade on exit (as it scrolls off the top).
   ───────────────────────────────────────────────────────────── */
export function Headline({
  id,
  children,
  className,
  wrapperClassName,
  kicker,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  wrapperClassName?: string;
  /** Small handwritten word above the heading; it writes itself in from the left. */
  kicker?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const kick = kicker ? (
    reduce ? (
      <span className="h-kicker" aria-hidden="true">{kicker}</span>
    ) : (
      <motion.span
        className="h-kicker"
        aria-hidden="true"
        initial={{ clipPath: 'inset(-20% 100% -40% -6%)', opacity: 0.4 }}
        whileInView={{ clipPath: 'inset(-20% -6% -40% -6%)', opacity: 1 }}
        viewport={{ once: true, margin: '0px 0px -10% 0px' }}
        transition={{ duration: 1.1, ease: [0.45, 0, 0.2, 1] }}
      >
        {kicker}
      </motion.span>
    )
  ) : null;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  // Grow toward the middle of the screen, shrink a touch on the way out.
  const scale = useTransform(scrollYProgress, [0, 0.45, 1], [0.95, 1, 0.97]);
  // Exit: fade as the heading nears the top edge.
  const opacity = useTransform(scrollYProgress, [0.7, 0.96], [1, 0.12]);

  if (reduce) {
    return (
      <div ref={ref} className={wrapperClassName}>
        {kick}
        <h2 id={id} className={className}>{children}</h2>
      </div>
    );
  }

  return (
    <motion.div ref={ref} className={wrapperClassName} style={{ scale, opacity, originX: 0, originY: 1 }}>
      {kick}
      <motion.h2
        id={id}
        className={className}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '0px 0px -10% 0px' }}
        variants={typeof children === 'string' ? { show: { transition: { staggerChildren: 0.07 } } } : WORD}
      >
        {typeof children === 'string' ? <Words text={children} /> : children}
      </motion.h2>
    </motion.div>
  );
}
