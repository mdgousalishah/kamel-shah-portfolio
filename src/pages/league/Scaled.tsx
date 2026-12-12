import { toBlob, toPng } from 'html-to-image';
import { Download, Loader2, MessageCircle } from 'lucide-react';
import { shareImage } from './whatsapp';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Shows a fixed-size design (e.g. 1080×1350) scaled down to fit its column,
 * and downloads it as a full-size PNG.
 */
export function Scaled({ width, height, children, fileName, maxWidth = 560, caption }: { width: number; height: number; children: ReactNode; fileName: string; maxWidth?: number; caption?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sharing, setSharing] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1, e.contentRect.width / width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  const cleanName = `${fileName.replace(/[^\w-]+/g, '-').replace(/-+/g, '-').toLowerCase() || 'design'}.png`;

  const share = async () => {
    if (!inner.current) return;
    setSharing(true);
    setError('');
    setNote('');
    try {
      await document.fonts?.ready;
      const blob = await toBlob(inner.current, { width, height, pixelRatio: 1, cacheBust: true, style: { transform: 'none', transformOrigin: '0 0' } });
      if (!blob) throw new Error('empty');
      const how = await shareImage(blob, cleanName, caption ?? '');
      if (how === 'fallback') setNote('Image downloaded — attach it in the WhatsApp chat that just opened.');
    } catch {
      setError('Could not create the image. Try again, or use a smaller photo.');
    } finally {
      setSharing(false);
    }
  };

  const download = async () => {
    if (!inner.current) return;
    setBusy(true);
    setError('');
    try {
      await document.fonts?.ready;
      const url = await toPng(inner.current, {
        width,
        height,
        pixelRatio: 1,
        cacheBust: true,
        style: { transform: 'none', transformOrigin: '0 0' },
      });
      const a = document.createElement('a');
      a.href = url;
      a.download = cleanName;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      setError('Could not create the image. Try again, or use a smaller photo.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="lg-preview" style={{ maxWidth }}>
      <div ref={outer} className="lg-preview__frame" style={{ height: height * scale }}>
        <div ref={inner} className="lg-preview__inner" style={{ width, height, transform: `scale(${scale})` }}>
          {children}
        </div>
      </div>
      <div className="lg-export">
        <button type="button" className="hire-btn hire-btn--primary lg-download" onClick={download} disabled={busy || sharing}>
          {busy ? <Loader2 size={17} className="lg-spin" aria-hidden="true" /> : <Download size={17} aria-hidden="true" />}
          {busy ? 'Preparing…' : `Download PNG`}
        </button>
        <button type="button" className="hire-btn lg-wa" onClick={share} disabled={busy || sharing}>
          {sharing ? <Loader2 size={17} className="lg-spin" aria-hidden="true" /> : <MessageCircle size={17} aria-hidden="true" />}
          {sharing ? 'Preparing…' : 'Send to WhatsApp'}
        </button>
      </div>
      <p className="lg-size">{width}×{height} px</p>
      {note && <p className="lg-note" role="status">{note}</p>}
      {error && <p className="lg-error" role="alert">{error}</p>}
    </div>
  );
}

/** The Indian flag, drawn (emoji flags don't show on Windows). */
export function IndiaFlag({ w = 78 }: { w?: number }) {
  return (
    <svg width={w} height={(w * 2) / 3} viewBox="0 0 30 20" aria-label="India">
      <rect width="30" height="20" fill="#fff" />
      <rect width="30" height="6.67" fill="#FF9933" />
      <rect y="13.33" width="30" height="6.67" fill="#138808" />
      <circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" strokeWidth=".45" />
      <circle cx="15" cy="10" r=".5" fill="#000080" />
      {Array.from({ length: 24 }, (_, i) => (
        <line key={i} x1="15" y1="10" x2={15 + 2.6 * Math.cos((i * Math.PI) / 12)} y2={10 + 2.6 * Math.sin((i * Math.PI) / 12)} stroke="#000080" strokeWidth=".12" />
      ))}
    </svg>
  );
}

/** A team badge: the uploaded logo, or a coloured shield with the short name. */
export function Badge({ name, short, color, logo, size = 200 }: { name: string; short: string; color: string; logo?: string; size?: number }) {
  if (logo) return <img src={logo} alt={name} style={{ width: size, height: size, objectFit: 'contain', flex: 'none' }} />;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-label={name} style={{ flex: 'none' }}>
      <path d="M50 4 L90 16 V48 C90 72 72 88 50 96 C28 88 10 72 10 48 V16 Z" fill={color} stroke="rgba(255,255,255,.85)" strokeWidth="3" />
      <path d="M50 4 L90 16 V48 C90 72 72 88 50 96 Z" fill="rgba(0,0,0,.14)" />
      <text x="50" y="58" textAnchor="middle" fontFamily="Bricolage Grotesque, Inter, sans-serif" fontWeight="700" fontSize={short.length > 3 ? 19 : 24} fill="#fff">
        {short.toUpperCase().slice(0, 4)}
      </text>
    </svg>
  );
}
