import type { CSSProperties } from 'react';
import { Badge, IndiaFlag } from './Scaled';
import type { CardTheme, Fixture, League, Player, Row, Team } from './store';

/* ───────────────────────── Player card (600 × 840) ───────────────────────── */

export const CARD_W = 600;
export const CARD_H = 840;

const THEMES: Record<CardTheme, { label: string; a: string; b: string; ink: string; edge: string; glow: string }> = {
  gold: { label: 'Gold', a: '#FBE7A1', b: '#B98A2F', ink: '#2A1C05', edge: '#FFF4CC', glow: 'rgba(255,240,190,.55)' },
  royal: { label: 'Royal', a: '#6A3FC7', b: '#160B36', ink: '#FFFFFF', edge: '#D9C2FF', glow: 'rgba(190,150,255,.45)' },
  crimson: { label: 'Crimson', a: '#E5333B', b: '#5E0910', ink: '#FFFFFF', edge: '#FFB3B3', glow: 'rgba(255,120,120,.4)' },
  silver: { label: 'Silver', a: '#F4F5F7', b: '#A7AEB9', ink: '#23262B', edge: '#FFFFFF', glow: 'rgba(255,255,255,.7)' },
  emerald: { label: 'Emerald', a: '#28C27A', b: '#063A26', ink: '#FFFFFF', edge: '#B5F5D3', glow: 'rgba(120,255,190,.35)' },
};
export const THEME_LIST = Object.entries(THEMES).map(([id, t]) => ({ id: id as CardTheme, label: t.label, a: t.a, b: t.b }));

/* An original shield outline: notched crown, straight sides, pointed base. */
const SHIELD = 'M60 92 L218 64 L300 22 L382 64 L540 92 L556 610 C558 668 530 700 486 724 L300 818 L114 724 C70 700 42 668 44 610 Z';
const SHIELD_IN = 'M80 110 L226 84 L300 46 L374 84 L520 110 L534 604 C536 654 512 680 474 700 L300 790 L126 700 C88 680 64 654 66 604 Z';

export function PlayerCard({ p }: { p: Player }) {
  const t = THEMES[p.theme];
  const id = `g-${p.id}`;
  const stats: [string, number][] = [
    ['PAC', p.stats.pac], ['SHO', p.stats.sho], ['PAS', p.stats.pas], ['DRI', p.stats.dri], ['DEF', p.stats.def], ['PHY', p.stats.phy],
  ];
  const text: CSSProperties = { color: t.ink, fontFamily: "'Bricolage Grotesque', Inter, sans-serif" };
  return (
    <div style={{ position: 'relative', width: CARD_W, height: CARD_H }}>
      <svg width={CARD_W} height={CARD_H} viewBox={`0 0 ${CARD_W} ${CARD_H}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={t.a} />
            <stop offset="1" stopColor={t.b} />
          </linearGradient>
          <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".5" stopColor="#fff" stopOpacity=".28" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${id}-clip`}><path d={SHIELD} /></clipPath>
        </defs>
        <path d={SHIELD} fill={`url(#${id}-bg)`} />
        <g clipPath={`url(#${id}-clip)`}>
          <rect x="-200" y="180" width="1000" height="70" fill={`url(#${id}-shine)`} transform="rotate(-24 300 420)" />
          <rect x="-200" y="330" width="1000" height="26" fill={`url(#${id}-shine)`} transform="rotate(-24 300 420)" />
          <circle cx="470" cy="200" r="220" fill={t.glow} opacity=".35" />
          {Array.from({ length: 9 }, (_, i) => (
            <line key={i} x1={i * 80 - 120} y1="840" x2={i * 80 + 220} y2="0" stroke={t.edge} strokeOpacity=".08" strokeWidth="2" />
          ))}
        </g>
        <path d={SHIELD} fill="none" stroke={t.edge} strokeWidth="6" strokeOpacity=".9" />
        <path d={SHIELD_IN} fill="none" stroke={t.edge} strokeWidth="2" strokeOpacity=".55" />
      </svg>

      {/* rating + position */}
      <div style={{ ...text, position: 'absolute', left: 86, top: 132, width: 128, textAlign: 'center', lineHeight: 1 }}>
        <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: '-0.05em' }}>{p.rating}</div>
        <div style={{ fontSize: 40, fontWeight: 600, marginTop: 4 }}>{p.position}</div>
        {p.showFlag && <div style={{ marginTop: 18, display: 'flex', justifyContent: 'center' }}><IndiaFlag w={58} /></div>}
      </div>

      {/* photo */}
      <div
        style={{
          position: 'absolute', left: 226, top: 118, width: 290, height: 360, overflow: 'hidden', borderRadius: 6,
          WebkitMaskImage: 'linear-gradient(to bottom, #000 78%, transparent 100%)', maskImage: 'linear-gradient(to bottom, #000 78%, transparent 100%)',
        }}
      >
        {p.photo ? (
          <img
            src={p.photo}
            alt=""
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: `50% ${50 + p.photoY}%`, transform: `scale(${p.photoZoom})`, transformOrigin: `50% ${50 + p.photoY}%` }}
          />
        ) : (
          <svg viewBox="0 0 300 360" width="290" height="348">
            <circle cx="150" cy="130" r="70" fill={t.ink} opacity=".18" />
            <path d="M30 360 C40 250 90 220 150 220 C210 220 260 250 270 360 Z" fill={t.ink} opacity=".18" />
          </svg>
        )}
      </div>

      {/* name */}
      <div style={{ ...text, position: 'absolute', left: 70, right: 70, top: 486, textAlign: 'center', fontSize: p.name.length > 14 ? 44 : 56, fontWeight: 700, letterSpacing: '-0.02em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {p.name}
      </div>
      <div style={{ position: 'absolute', left: 120, right: 120, top: 562, height: 2, background: t.edge, opacity: 0.55 }} />

      {/* stats */}
      <div style={{ ...text, position: 'absolute', left: 74, right: 74, top: 584, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', textAlign: 'center' }}>
        {stats.map(([k, v]) => (
          <div key={k}>
            <div style={{ fontSize: 24, fontWeight: 500, opacity: 0.85 }}>{k}</div>
            <div style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.15 }}>{v}</div>
          </div>
        ))}
      </div>
      {p.team && (
        <div style={{ ...text, position: 'absolute', left: 120, right: 120, top: 700, textAlign: 'center', fontSize: 24, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.85 }}>
          {p.team}
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── Points table (1080 × 1350) ───────────────────────── */

const DISPLAY = "'Bricolage Grotesque', Inter, sans-serif";

export function TableGraphic({ league, rows, accent }: { league: League; rows: Row[]; accent: string }) {
  const many = rows.length > 10;
  const rowH = Math.min(104, Math.floor(860 / Math.max(rows.length, 1)));
  return (
    <div style={{ width: 1080, height: 1350, background: 'linear-gradient(160deg,#111827 0%,#0B0F17 60%,#0A0D14 100%)', color: '#F3F5F8', fontFamily: 'Inter, sans-serif', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', right: -180, top: -180, width: 620, height: 620, borderRadius: '50%', background: accent, opacity: 0.18, filter: 'blur(40px)' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 16, height: 1350, background: accent }} />
      <div style={{ padding: '70px 80px 0', display: 'flex', alignItems: 'center', gap: 28 }}>
        {league.logo && <img src={league.logo} alt="" style={{ width: 120, height: 120, objectFit: 'contain', flex: 'none' }} />}
        <div>
          <div style={{ fontFamily: DISPLAY, fontSize: 30, fontWeight: 600, color: accent, letterSpacing: '0.12em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{league.name} · {league.season}</div>
          <div style={{ fontFamily: DISPLAY, fontSize: 92, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1 }}>Points Table</div>
        </div>
      </div>
      <div style={{ margin: '48px 80px 0', display: 'grid', gridTemplateColumns: '70px 1fr 64px 64px 64px 64px 84px 96px', alignItems: 'center', fontSize: 24, fontWeight: 600, color: '#8B93A7', padding: '0 20px 14px', borderBottom: '2px solid #232A38' }}>
        <span>#</span><span>Team</span><span style={{ textAlign: 'center' }}>P</span><span style={{ textAlign: 'center' }}>W</span><span style={{ textAlign: 'center' }}>D</span><span style={{ textAlign: 'center' }}>L</span><span style={{ textAlign: 'center' }}>GD</span><span style={{ textAlign: 'center', color: '#F3F5F8' }}>PTS</span>
      </div>
      <div style={{ margin: '0 80px' }}>
        {rows.map((r, i) => (
          <div key={r.team.id} style={{ display: 'grid', gridTemplateColumns: '70px 1fr 64px 64px 64px 64px 84px 96px', alignItems: 'center', height: rowH, padding: '0 20px', fontSize: many ? 26 : 30, borderBottom: '1px solid #1A2030', background: i === 0 ? 'rgba(255,255,255,.04)' : 'transparent' }}>
            <span style={{ fontFamily: DISPLAY, fontWeight: 700, color: i < 1 ? accent : '#8B93A7' }}>{i + 1}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 18, minWidth: 0 }}>
              <Badge name={r.team.name} short={r.team.short} color={r.team.color} logo={r.team.logo} size={Math.min(56, rowH - 18)} />
              <span style={{ flex: 1, minWidth: 0, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.team.name}</span>
            </span>
            {[r.p, r.w, r.d, r.l].map((v, k) => <span key={k} style={{ textAlign: 'center', color: '#C9CFDB' }}>{v}</span>)}
            <span style={{ textAlign: 'center', color: '#C9CFDB' }}>{r.gd > 0 ? `+${r.gd}` : r.gd}</span>
            <span style={{ textAlign: 'center', fontFamily: DISPLAY, fontWeight: 700, fontSize: many ? 30 : 36 }}>{r.pts}</span>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 80, right: 80, bottom: 56, display: 'flex', justifyContent: 'space-between', fontSize: 22, color: '#5C6577' }}>
        <span>Win {league.win} · Draw {league.draw} · Loss {league.loss}</span>
        <span>Tie-break: goal difference, then goals scored</span>
      </div>
    </div>
  );
}

/* ───────────────────────── Match posters (1080 × 1350) ───────────────────────── */

export type PosterStyle = 'night' | 'pitch' | 'split';
export type PosterKind = 'next' | 'result';
export type PosterInfo = {
  kind: PosterKind; style: PosterStyle; home?: Team; away?: Team; hg: number; ag: number; title: string; date: string; time: string; venue: string; note: string;
  /** Poster header: logo, tournament name and organising committee (fall back to the league settings). */
  logo?: string; leagueName?: string; committee?: string;
};

const fmtDate = (d: string) => {
  if (!d) return '';
  const dt = new Date(`${d}T00:00:00`);
  return Number.isNaN(dt.getTime()) ? d : dt.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};
const fmtTime = (t: string) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  if (Number.isNaN(h)) return t;
  return `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

export function Poster({ info, league }: { info: PosterInfo; league: League }) {
  const home = info.home ?? { id: 'h', name: 'Home Team', short: 'HOM', color: '#E8622C' };
  const away = info.away ?? { id: 'a', name: 'Away Team', short: 'AWY', color: '#2F7BEA' };
  const result = info.kind === 'result';

  const bg: Record<PosterStyle, CSSProperties> = {
    night: { background: 'radial-gradient(circle at 50% 30%, #1E2638 0%, #0B0F17 65%)' },
    pitch: { background: 'linear-gradient(180deg,#0E5A32 0%,#0A3F23 100%)' },
    split: { background: `linear-gradient(115deg, ${home.color} 0%, ${home.color} 49.8%, ${away.color} 50.2%, ${away.color} 100%)` },
  };
  const accent = info.style === 'pitch' ? '#E9F5C9' : info.style === 'split' ? '#FFFFFF' : '#F0884F';

  return (
    <div style={{ width: 1080, height: 1350, position: 'relative', overflow: 'hidden', color: '#fff', fontFamily: 'Inter, sans-serif', ...bg[info.style] }}>
      {info.style === 'pitch' && (
        <svg width="1080" height="1350" style={{ position: 'absolute', inset: 0 }} viewBox="0 0 1080 1350">
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x="0" y={i * 150} width="1080" height="75" fill="#fff" opacity=".035" />)}
          <g fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="5">
            <rect x="60" y="60" width="960" height="1230" />
            <line x1="60" y1="675" x2="1020" y2="675" />
            <circle cx="540" cy="675" r="150" />
            <rect x="290" y="60" width="500" height="190" />
            <rect x="290" y="1100" width="500" height="190" />
          </g>
        </svg>
      )}
      {info.style === 'night' && (
        <>
          <div style={{ position: 'absolute', left: -200, top: 380, width: 620, height: 620, borderRadius: '50%', background: home.color, opacity: 0.32, filter: 'blur(60px)' }} />
          <div style={{ position: 'absolute', right: -200, top: 380, width: 620, height: 620, borderRadius: '50%', background: away.color, opacity: 0.32, filter: 'blur(60px)' }} />
        </>
      )}
      {info.style === 'split' && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,.35), rgba(0,0,0,.05) 40%, rgba(0,0,0,.55))' }} />}

      {/* header */}
      <div style={{ position: 'absolute', top: 96, left: 0, right: 0, textAlign: 'center' }}>
        {(info.logo ?? league.logo) && <img src={info.logo ?? league.logo} alt="" style={{ display: 'block', width: 130, height: 130, objectFit: 'contain', margin: '0 auto 18px' }} />}
        <div style={{ fontFamily: DISPLAY, fontSize: 32, fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', color: accent, padding: '0 60px' }}>{info.leagueName ?? league.name}</div>
        <div style={{ fontFamily: DISPLAY, fontSize: 110, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1, marginTop: 14, textShadow: '0 6px 30px rgba(0,0,0,.35)' }}>
          {info.title || (result ? 'Full Time' : 'Next Match')}
        </div>
      </div>

      {/* teams */}
      <div style={{ position: 'absolute', top: 520, left: 60, right: 60, display: 'grid', gridTemplateColumns: '1fr 240px 1fr', alignItems: 'center' }}>
        {[home, away].map((t, i) => (
          <div key={t.id + i} style={{ gridColumn: i === 0 ? 1 : 3, textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', filter: 'drop-shadow(0 14px 30px rgba(0,0,0,.45))' }}>
              <Badge name={t.name} short={t.short} color={t.color} logo={t.logo} size={260} />
            </div>
            <div style={{ fontFamily: DISPLAY, fontSize: t.name.length > 14 ? 40 : 50, fontWeight: 700, marginTop: 24, lineHeight: 1.05, letterSpacing: '-0.02em' }}>{t.name}</div>
          </div>
        ))}
        <div style={{ gridColumn: 2, gridRow: 1, textAlign: 'center' }}>
          {result ? (
            <div style={{ fontFamily: DISPLAY, fontSize: 130, fontWeight: 700, letterSpacing: '-0.04em', whiteSpace: 'nowrap' }}>
              {info.hg}<span style={{ color: accent, margin: '0 12px' }}>–</span>{info.ag}
            </div>
          ) : (
            <div style={{ fontFamily: DISPLAY, fontSize: 120, fontWeight: 700, fontStyle: 'italic', color: accent, letterSpacing: '-0.05em' }}>VS</div>
          )}
        </div>
      </div>

      {/* footer info */}
      <div style={{ position: 'absolute', left: 90, right: 90, bottom: 110, textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', gap: 34, padding: '24px 40px', borderRadius: 22, background: 'rgba(0,0,0,.35)', border: '2px solid rgba(255,255,255,.18)', fontSize: 36, fontWeight: 600 }}>
          {info.date && <span>{fmtDate(info.date)}</span>}
          {info.time && !result && <span style={{ color: accent }}>{fmtTime(info.time)}</span>}
        </div>
        {info.venue && (
          <div style={{ marginTop: 26, fontSize: 34, fontWeight: 500, opacity: 0.9, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="10" r="2.6" /></svg>
            {info.venue}
          </div>
        )}
        {info.note && <div style={{ marginTop: 14, fontSize: 28, opacity: 0.75 }}>{info.note}</div>}
      </div>
      {info.committee && (
        <div style={{ position: 'absolute', left: 60, right: 60, bottom: 40, textAlign: 'center', fontSize: 24, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.8 }}>
          Organised by {info.committee}
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── Matchday fixtures (1080 × 1350) ───────────────────────── */

export function FixturesGraphic({ league, teams, fixtures, round, accent }: { league: League; teams: Team[]; fixtures: Fixture[]; round: number; accent: string }) {
  const t = (id: string) => teams.find((x) => x.id === id) ?? { id, name: 'TBC', short: 'TBC', color: '#475569' };
  const first = fixtures[0];
  const rowH = Math.min(150, Math.floor(820 / Math.max(fixtures.length, 1)));
  const badge = Math.min(84, rowH - 34);
  return (
    <div style={{ width: 1080, height: 1350, position: 'relative', overflow: 'hidden', color: '#F3F5F8', fontFamily: 'Inter, sans-serif', background: 'linear-gradient(165deg,#121A2B 0%,#0B0F17 55%,#0A0D14 100%)' }}>
      <div style={{ position: 'absolute', left: -220, bottom: -220, width: 700, height: 700, borderRadius: '50%', background: accent, opacity: 0.16, filter: 'blur(50px)' }} />
      <div style={{ position: 'absolute', right: 0, top: 0, width: 16, height: 1350, background: accent }} />
      <div style={{ padding: '72px 80px 0', display: 'flex', alignItems: 'center', gap: 28 }}>
        {league.logo && <img src={league.logo} alt="" style={{ width: 120, height: 120, objectFit: 'contain', flex: 'none' }} />}
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: DISPLAY, fontSize: 30, fontWeight: 600, color: accent, letterSpacing: '0.12em', textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{league.name}</div>
          <div style={{ fontFamily: DISPLAY, fontSize: 96, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1, whiteSpace: 'nowrap' }}>Matchday {round}</div>
        </div>
      </div>
      {first && (
        <div style={{ margin: '30px 80px 0', display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 30, fontWeight: 600 }}>
          <span style={{ padding: '10px 22px', borderRadius: 14, background: 'rgba(255,255,255,.07)', border: '2px solid rgba(255,255,255,.12)' }}>{fmtDate(first.date)}</span>
          {first.venue && <span style={{ padding: '10px 22px', borderRadius: 14, background: 'rgba(255,255,255,.07)', border: '2px solid rgba(255,255,255,.12)' }}>{first.venue}</span>}
        </div>
      )}
      <div style={{ margin: '40px 80px 0' }}>
        {fixtures.map((f) => {
          const h = t(f.home);
          const a = t(f.away);
          return (
            <div key={f.id} style={{ height: rowH, display: 'grid', gridTemplateColumns: '150px 1fr 70px 1fr', alignItems: 'center', gap: 16, borderBottom: '1px solid #1C2333' }}>
              <span style={{ fontFamily: DISPLAY, fontSize: 34, fontWeight: 700, color: accent }}>{fmtTime(f.time)}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0 }}>
                <span style={{ flex: 1, minWidth: 0, fontSize: h.name.length > 16 ? 26 : 32, fontWeight: 700, lineHeight: 1.1, textAlign: 'right' }}>{h.name}</span>
                <Badge name={h.name} short={h.short} color={h.color} logo={h.logo} size={badge} />
              </span>
              <span style={{ textAlign: 'center', fontFamily: DISPLAY, fontSize: 30, fontWeight: 700, color: '#8B93A7' }}>VS</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0 }}>
                <Badge name={a.name} short={a.short} color={a.color} logo={a.logo} size={badge} />
                <span style={{ flex: 1, minWidth: 0, fontSize: a.name.length > 16 ? 26 : 32, fontWeight: 700, lineHeight: 1.1 }}>{a.name}</span>
              </span>
            </div>
          );
        })}
      </div>
      {league.committee && (
        <div style={{ position: 'absolute', left: 80, right: 80, bottom: 52, fontSize: 24, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#8B93A7' }}>
          Organised by {league.committee}
        </div>
      )}
    </div>
  );
}
