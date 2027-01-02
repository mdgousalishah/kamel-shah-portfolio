/**
 * Light / dark theme for the main portfolio page.
 * The portfolio is always dark (developer design, Dec 2026).
 * The /showcase page has its own fixed styling and stays light; /profile follows the navy design.
 */
export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'ks-theme';
const THEME_COLORS: Record<Theme, string> = { light: '#F3F0E8', dark: '#070B18' };

const themedRoute = () => {
  const path = window.location.pathname.toLowerCase();
  return !path.startsWith('/showcase');
};

/** The site now always uses the dark "developer" design; the stored choice is kept for compatibility only. */
export function getStoredTheme(): Theme {
  return 'dark';
}

/** Applies the theme to <html> (or clears it on routes that stay light). */
export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  const effective: Theme = themedRoute() ? theme : 'light';
  if (effective === 'dark') root.setAttribute('data-theme', 'dark');
  else root.removeAttribute('data-theme');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[effective]);
  applyMode(getMode());
}

export function setTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* Storage unavailable (private mode): the theme still applies for this visit. */
  }
  const root = document.documentElement;
  root.classList.add('theme-switching');
  applyTheme(theme);
  window.setTimeout(() => root.classList.remove('theme-switching'), 400);
  window.dispatchEvent(new CustomEvent<Theme>('ks-theme-change', { detail: theme }));
}

/* ── Light / dark mode (Jan 2027) ───────────────────────────
   The dark design stays the base (data-theme="dark"); light mode adds data-mode="light",
   and the build generates a light twin for every colour (src/build/lightMode.ts). */
export type Mode = 'light' | 'dark';
const MODE_KEY = 'ks-mode';
const MODE_COLORS: Record<Mode, string> = { dark: '#070B18', light: '#F4F6FB' };

export function getMode(): Mode {
  try {
    const v = localStorage.getItem(MODE_KEY);
    if (v === 'light' || v === 'dark') return v;
  } catch { /* ignore */ }
  return 'dark';
}

export function applyMode(mode: Mode) {
  const root = document.documentElement;
  if (!themedRoute()) { root.removeAttribute('data-mode'); return; }
  if (mode === 'light') root.setAttribute('data-mode', 'light');
  else root.removeAttribute('data-mode');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', MODE_COLORS[mode]);
}

/** Switches mode; with `from` (the button), the new mode spreads out in a circle from it. */
export function setMode(mode: Mode, from?: HTMLElement | null) {
  try { localStorage.setItem(MODE_KEY, mode); } catch { /* ignore */ }
  const run = () => {
    applyMode(mode);
    window.dispatchEvent(new CustomEvent<Mode>('ks-mode-change', { detail: mode }));
  };
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!doc.startViewTransition || reduce || !from) { run(); return; }
  const r = from.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const t = doc.startViewTransition(run);
  t.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
    );
  }).catch(() => {});
}
