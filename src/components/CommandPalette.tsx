import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Command, CornerDownLeft, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SITE_CONFIG, whatsappHref } from '../data/config';

/**
 * Developer-style command palette: Ctrl/⌘ + K (or "/") opens a search box to jump to any
 * section, open the other pages, download the resume or copy the email address.
 */

type Item = { id: string; group: 'Jump to' | 'Pages' | 'Actions'; label: string; hint: string; run: () => void };

const go = (href: string, newTab = false) => {
  if (newTab) {
    window.open(href, '_blank', 'noopener,noreferrer');
    return;
  }
  if (href.startsWith('#')) {
    // A real anchor click, so the smooth-scroll handler (and native anchors on phones) take over.
    const a = document.createElement('a');
    a.href = href;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return;
  }
  window.location.href = href;
};

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const items: Item[] = useMemo(
    () => [
      ...SITE_CONFIG.navLinks.map((l) => ({
        id: `s-${l.href}`,
        group: 'Jump to' as const,
        label: l.label,
        hint: l.href,
        run: () => go(l.href),
      })),
      { id: 'p-hire', group: 'Pages', label: 'Hire me for a website', hint: '/hire', run: () => go('/hire') },
      { id: 'p-rec', group: 'Pages', label: 'For recruiters', hint: '/recruiters', run: () => go('/recruiters') },
      { id: 'p-league', group: 'Pages', label: 'Football league tools', hint: '/league', run: () => go('/league') },
      { id: 'p-case', group: 'Pages', label: 'CampusOne case study', hint: '/work/campusone', run: () => go('/work/campusone') },
      { id: 'p-bot', group: 'Pages', label: 'WhatsApp booking bot demo', hint: '/work/whatsapp-bot', run: () => go('/work/whatsapp-bot') },
      { id: 'p-prof', group: 'Pages', label: 'Full profile', hint: '/kamel-shah', run: () => go('/kamel-shah') },
      {
        id: 'a-resume',
        group: 'Actions',
        label: 'Download resume',
        hint: 'PDF',
        run: () => {
          const a = document.createElement('a');
          a.href = SITE_CONFIG.resume;
          a.download = '';
          document.body.appendChild(a);
          a.click();
          a.remove();
        },
      },
      {
        id: 'a-email',
        group: 'Actions',
        label: 'Copy email address',
        hint: SITE_CONFIG.email,
        run: () => {
          navigator.clipboard?.writeText(SITE_CONFIG.email).then(
            () => setCopied(true),
            () => go(`mailto:${SITE_CONFIG.email}`),
          );
        },
      },
      { id: 'a-ai', group: 'Actions', label: 'Ask Kamel AI', hint: 'assistant', run: () => window.dispatchEvent(new Event('ks-open-chat')) },
      { id: 'a-wa', group: 'Actions', label: 'Message on WhatsApp', hint: SITE_CONFIG.phone, run: () => go(whatsappHref(), true) },
      { id: 'a-gh', group: 'Actions', label: 'Open GitHub', hint: 'github.com', run: () => go(SITE_CONFIG.socials.github, true) },
      { id: 'a-li', group: 'Actions', label: 'Open LinkedIn', hint: 'linkedin.com', run: () => go(SITE_CONFIG.socials.linkedin, true) },
      { id: 'a-ig', group: 'Actions', label: 'Open Instagram', hint: 'instagram.com', run: () => go(SITE_CONFIG.socials.instagram, true) },
    ],
    [],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => `${i.label} ${i.hint} ${i.group}`.toLowerCase().includes(q));
  }, [items, query]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
    setIndex(0);
    setCopied(false);
    window.setTimeout(() => returnFocus.current?.focus?.(), 0);
  }, []);

  const openPalette = useCallback(() => {
    returnFocus.current = document.activeElement as HTMLElement;
    setOpen(true);
  }, []);

  const choose = useCallback(
    (item: Item | undefined) => {
      if (!item) return;
      if (item.id === 'a-email') {
        item.run();
        return; // stay open to show "Copied"
      }
      close();
      // Let the page unlock its scroll before navigating.
      window.setTimeout(item.run, 60);
    },
    [close],
  );

  // Global shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.closest('input, textarea, select, [contenteditable="true"]');
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (open) close();
        else openPalette();
      } else if (e.key === '/' && !typing && !open) {
        e.preventDefault();
        openPalette();
      }
    };
    const onOpen = () => openPalette();
    window.addEventListener('keydown', onKey);
    window.addEventListener('ks-open-palette', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('ks-open-palette', onOpen);
    };
  }, [open, close, openPalette]);

  // Lock page scroll and focus the search box while open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => setIndex(0), [query]);

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(results[index]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'Tab') {
      e.preventDefault(); // keep focus inside the dialog
    }
  };

  let lastGroup = '';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmdk"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command menu"
            className="cmdk__panel"
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onKeyDown={onListKey}
          >
            <div className="cmdk__search">
              <Search size={17} aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sections, pages, actions…"
                aria-label="Search sections, pages and actions"
                role="combobox"
                aria-expanded="true"
                aria-controls="cmdk-list"
                aria-activedescendant={results[index] ? `cmdk-${results[index].id}` : undefined}
                autoComplete="off"
                spellCheck={false}
              />
              <kbd>esc</kbd>
            </div>
            <ul id="cmdk-list" role="listbox" className="cmdk__list" data-lenis-prevent>
              {results.length === 0 && <li className="cmdk__empty">No matches for “{query}”</li>}
              {results.map((item, i) => {
                const header = item.group !== lastGroup ? item.group : null;
                lastGroup = item.group;
                return (
                  <li key={item.id} role="presentation">
                    {header && <p className="cmdk__group" aria-hidden="true">{header}</p>}
                    <div
                      id={`cmdk-${item.id}`}
                      role="option"
                      aria-selected={i === index}
                      className={`cmdk__item${i === index ? ' is-active' : ''}`}
                      onMouseMove={() => setIndex(i)}
                      onClick={() => choose(item)}
                    >
                      <ArrowRight size={15} aria-hidden="true" className="cmdk__arrow" />
                      <span className="cmdk__label">
                        {item.id === 'a-email' && copied ? 'Copied to clipboard ✓' : item.label}
                      </span>
                      <span className="cmdk__hint">{item.hint}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="cmdk__foot" aria-hidden="true">
              <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
              <span><kbd><CornerDownLeft size={11} /></kbd> open</span>
              <span className="cmdk__foot-r"><Command size={11} /> K anytime</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Small "⌘K" button for the header. */
export function CommandButton({ className = '' }: { className?: string }) {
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
