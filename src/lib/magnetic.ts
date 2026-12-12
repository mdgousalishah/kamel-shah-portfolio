/**
 * Magnetic buttons: main buttons lean a few pixels toward the cursor and spring back.
 * One delegated listener for the whole page; mouse only, off with reduced motion.
 */
const SELECTOR = '.btn-primary, .btn-outline, .hero-path, .cmdk-btn';

export function startMagnetic() {
  if (typeof window === 'undefined') return () => {};
  if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  let current: HTMLElement | null = null;

  const release = (el: HTMLElement) => {
    el.style.transition = 'transform .45s cubic-bezier(.22,1.6,.36,1)';
    el.style.transform = '';
  };
  const onMove = (e: PointerEvent) => {
    const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(SELECTOR) ?? null;
    if (current && current !== el) release(current);
    const entered = el !== current;
    current = el;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (entered) {
      // Where the cursor came in: the liquid fill starts from this point.
      el.style.setProperty('--lx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      el.style.setProperty('--ly', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    }
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    el.style.transition = 'transform .12s ease-out';
    el.style.transform = `translate(${(dx * 6).toFixed(1)}px, ${(dy * 4).toFixed(1)}px)`;
  };
  const onLeave = () => {
    if (current) release(current);
    current = null;
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);
  return () => {
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerleave', onLeave);
  };
}
