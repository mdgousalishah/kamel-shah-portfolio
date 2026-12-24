/** Phones and tablets: decorative effects that need a mouse, or cost every frame, are skipped here. */
export const isTouch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
