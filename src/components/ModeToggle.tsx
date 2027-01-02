import { useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { getMode, setMode, type Mode } from '../lib/theme';

/**
 * Glass light/dark switch: a frosted pill with a sliding knob (sun ↔ moon).
 * The new mode spreads out from the button in a circle where the browser supports it.
 */
export default function ModeToggle({ className = '' }: { className?: string }) {
  const [mode, setLocal] = useState<Mode>(() => (typeof window === 'undefined' ? 'dark' : getMode()));
  const ref = useRef<HTMLButtonElement>(null);

  // Keep every switch on the page (desktop bar, mobile menu) in sync.
  useEffect(() => {
    const on = (e: Event) => setLocal((e as CustomEvent<Mode>).detail);
    window.addEventListener('ks-mode-change', on);
    return () => window.removeEventListener('ks-mode-change', on);
  }, []);

  const light = mode === 'light';
  return (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={light}
      aria-label="Light mode"
      title={light ? 'Switch to dark mode' : 'Switch to light mode'}
      onClick={() => setMode(light ? 'dark' : 'light', ref.current)}
      className={`glass-toggle${light ? ' is-light' : ''} ${className}`}
    >
      <span className="glass-toggle__track" aria-hidden="true">
        <Moon size={13} className="glass-toggle__icon glass-toggle__icon--moon" />
        <Sun size={13} className="glass-toggle__icon glass-toggle__icon--sun" />
      </span>
      <span className="glass-toggle__knob" aria-hidden="true">
        <Moon size={14} className="glass-toggle__k glass-toggle__k--moon" />
        <Sun size={14} className="glass-toggle__k glass-toggle__k--sun" />
      </span>
    </button>
  );
}
