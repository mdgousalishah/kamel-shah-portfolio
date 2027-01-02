import { Search } from 'lucide-react';

/** Small "⌘K" button for the header. */
export default function CommandButton({ className = '' }: { className?: string }) {
  const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event('ks-open-palette'))}
      className={`cmdk-btn ${className}`}
      aria-label="Open command menu"
      title="Search the site (Ctrl/⌘ + K)"
    >
      <Search size={15} aria-hidden="true" />
      <span className="cmdk-btn__keys" aria-hidden="true">{mac ? '⌘' : 'Ctrl'} K</span>
    </button>
  );
}
