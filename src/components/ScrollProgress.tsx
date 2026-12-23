import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

/**
 * Reading progress along the top edge, with a small football that rolls along it as you scroll
 * (the ball turns by the distance it travels, so it really "rolls").
 */
export default function ScrollProgress() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });
  const left = useTransform(progress, (v) => `calc(${(v * 100).toFixed(3)}% - ${(v * 18).toFixed(2)}px)`);
  // Circumference of an 18px ball ≈ 56.5px; roll one turn per 56.5px travelled (on a ~1400px bar ≈ 25 turns).
  const rotate = useTransform(progress, (v) => v * 25 * 360);
  const opacity = useTransform(progress, [0, 0.01, 0.995, 1], [0, 1, 1, 0]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[2px]">
      <motion.div style={{ scaleX: progress }} className="h-full origin-left bg-accent" />
      {!reduce && (
        <motion.span className="fx-ball" style={{ left, rotate, opacity }}>
          <svg viewBox="0 0 24 24" width="18" height="18">
            <circle cx="12" cy="12" r="11" fill="#F3F5F8" stroke="#04070F" strokeWidth="1.2" />
            <path d="M12 6.6 L16.3 9.7 L14.6 14.6 L9.4 14.6 L7.7 9.7 Z" fill="#04070F" />
            <path d="M12 6.6 V2 M16.3 9.7 L20.6 8 M14.6 14.6 L17.4 19 M9.4 14.6 L6.6 19 M7.7 9.7 L3.4 8" stroke="#04070F" strokeWidth="1.2" />
          </svg>
        </motion.span>
      )}
    </div>
  );
}
