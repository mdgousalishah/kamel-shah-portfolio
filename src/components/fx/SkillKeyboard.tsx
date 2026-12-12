import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

/**
 * A small mechanical keyboard of Kamel's everyday stack (inspired by "every key thocks and wobbles").
 * Hover lifts a key, press sinks it with a wobble; typing a key's letter on a real keyboard
 * presses it too. A soft "thock" plays only after the visitor turns sound on.
 */
const ROWS: { label: string; hint: string; key: string; wide?: boolean; accent?: boolean }[][] = [
  [
    { label: 'React', hint: 'UI library', key: 'r', accent: true },
    { label: 'TS', hint: 'TypeScript', key: 't' },
    { label: 'JS', hint: 'JavaScript', key: 'j' },
    { label: 'HTML', hint: 'Markup', key: 'h' },
    { label: 'CSS', hint: 'Styles', key: 'c' },
  ],
  [
    { label: 'Tailwind', hint: 'CSS framework', key: 'w', wide: true },
    { label: 'Vite', hint: 'Build tool', key: 'v' },
    { label: 'Node', hint: 'Runtime', key: 'n' },
    { label: 'Git', hint: 'Version control', key: 'g' },
  ],
  [
    { label: 'Supabase', hint: 'Postgres backend', key: 's', wide: true },
    { label: 'MySQL', hint: 'Database', key: 'm' },
    { label: 'Laravel', hint: 'PHP framework', key: 'l', wide: true },
  ],
];

let audio: AudioContext | null = null;
function thock() {
  try {
    audio ??= new AudioContext();
    const t = audio.currentTime;
    // Short filtered noise click + a low body tone = a soft mechanical "thock".
    const len = Math.floor(audio.sampleRate * 0.03);
    const buf = audio.createBuffer(1, len, audio.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
    const noise = audio.createBufferSource();
    noise.buffer = buf;
    const lp = audio.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2400;
    const g1 = audio.createGain();
    g1.gain.value = 0.35;
    noise.connect(lp).connect(g1).connect(audio.destination);
    const osc = audio.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(170, t);
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.08);
    const g2 = audio.createGain();
    g2.gain.setValueAtTime(0.22, t);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(g2).connect(audio.destination);
    noise.start(t);
    osc.start(t);
    osc.stop(t + 0.1);
  } catch {
    /* audio not available */
  }
}

export default function SkillKeyboard() {
  const [down, setDown] = useState<string | null>(null);
  const [last, setLast] = useState<{ label: string; hint: string } | null>(null);
  const [sound, setSound] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useRef(false);

  const press = useCallback(
    (k: { label: string; hint: string; key: string }) => {
      setDown(k.key);
      setLast({ label: k.label, hint: k.hint });
      if (sound) thock();
      window.setTimeout(() => setDown((d) => (d === k.key ? null : d)), 140);
    },
    [sound],
  );

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (inView.current = e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    const all = ROWS.flat();
    const onKey = (e: KeyboardEvent) => {
      if (!inView.current || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement).closest('input, textarea, select, [contenteditable="true"]')) return;
      const k = all.find((x) => x.key === e.key.toLowerCase());
      if (k) press(k);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      io.disconnect();
      window.removeEventListener('keydown', onKey);
    };
  }, [press]);

  return (
    <div ref={wrap} className="kb">
      <div className="kb__board" role="group" aria-label="Everyday stack keyboard">
        {ROWS.map((row, r) => (
          <div key={r} className="kb__row">
            {row.map((k) => (
              <button
                key={k.key}
                type="button"
                className={`kb__key${k.wide ? ' kb__key--wide' : ''}${k.accent ? ' kb__key--accent' : ''}${down === k.key ? ' is-down' : ''}`}
                onPointerDown={() => press(k)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    press(k);
                  }
                }}
                aria-label={`${k.hint}: ${k.label}`}
              >
                <span className="kb__cap">
                  <span className="kb__label">{k.label}</span>
                  <span className="kb__letter" aria-hidden="true">{k.key.toUpperCase()}</span>
                </span>
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="kb__side">
        <p className="kb__screen" aria-live="polite">
          {last ? (
            <>
              <span className="kb__prompt">$</span> {last.label} <span className="kb__hint">— {last.hint}</span>
            </>
          ) : (
            <>
              <span className="kb__prompt">$</span> press a key<span className="kb__blink">_</span>
            </>
          )}
        </p>
        <button type="button" className="kb__sound" onClick={() => setSound((s) => !s)} aria-pressed={sound}>
          {sound ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
          {sound ? 'Sound on' : 'Sound off'}
        </button>
      </div>
    </div>
  );
}
