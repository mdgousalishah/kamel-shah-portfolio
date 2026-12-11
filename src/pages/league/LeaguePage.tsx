import { ArrowLeft, Copy, ImagePlus, Plus, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { SITE_CONFIG, whatsappHref } from '../../data/config';
import { CARD_H, CARD_W, Poster, PlayerCard, TableGraphic, THEME_LIST, type PosterInfo } from './designs';
import { Badge, Scaled } from './Scaled';
import { computeTable, newPlayer, POSITIONS, readImage, uid, useLeague, type LeagueData, type Player, type Stats } from './store';
import '../../components/dev/dev.css';
import '../hire/hire.css';
import './league.css';

/**
 * /league — free tools for football organisers and committees:
 * player cards, a points table that calculates itself, and match posters.
 * All data stays in the organiser's browser; a backup file moves it between devices.
 */

type Tab = 'cards' | 'table' | 'posters' | 'setup';
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const TABS: { id: Tab; label: string; file: string }[] = [
  { id: 'cards', label: 'Player cards', file: 'cards.tsx' },
  { id: 'setup', label: 'League & teams', file: 'league.json' },
  { id: 'table', label: 'Points table', file: 'table.ts' },
  { id: 'posters', label: 'Match posters', file: 'posters.tsx' },
];

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="lg-field">
      <span>{label}{hint && <em> {hint}</em>}</span>
      {children}
    </label>
  );
}

function Upload1({ label, onFile, onClear, has }: { label: string; onFile: (f: File) => void; onClear?: () => void; has?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="lg-upload">
      <button type="button" className="hire-btn" onClick={() => ref.current?.click()}>
        <ImagePlus size={16} aria-hidden="true" /> {has ? `Change ${label}` : `Upload ${label}`}
      </button>
      {has && onClear && (
        <button type="button" className="lg-icon" onClick={onClear} aria-label={`Remove ${label}`}><X size={16} /></button>
      )}
      <input
        ref={ref}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = '';
        }}
      />
    </div>
  );
}

/* ───────────── Player cards ───────────── */
function CardsTool({ data, setData }: { data: LeagueData; setData: (fn: (d: LeagueData) => LeagueData) => void }) {
  const [draft, setDraft] = useState<Player>(() => data.players[0] ?? newPlayer());
  const [err, setErr] = useState('');
  const saved = data.players.some((p) => p.id === draft.id);
  const set = <K extends keyof Player>(k: K, v: Player[K]) => setDraft((p) => ({ ...p, [k]: v }));
  const setStat = (k: keyof Stats, v: number) => setDraft((p) => ({ ...p, stats: { ...p.stats, [k]: v } }));
  const clamp = (v: string) => Math.max(1, Math.min(99, Number(v) || 1));

  const save = () =>
    setData((d) => ({ ...d, players: saved ? d.players.map((p) => (p.id === draft.id ? draft : p)) : [...d.players, draft] }));

  return (
    <div className="lg-tool">
      <div className="lg-controls">
        <div className="lg-row2">
          <Field label="Player name"><input value={draft.name} maxLength={24} onChange={(e) => set('name', e.target.value)} /></Field>
          <Field label="Team (optional)">
            <input list="lg-team-names" value={draft.team} maxLength={24} onChange={(e) => set('team', e.target.value)} />
            <datalist id="lg-team-names">{data.teams.map((t) => <option key={t.id} value={t.name} />)}</datalist>
          </Field>
        </div>
        <div className="lg-row3">
          <Field label="Rating"><input type="number" min={1} max={99} value={draft.rating} onChange={(e) => set('rating', clamp(e.target.value))} /></Field>
          <Field label="Position">
            <select value={draft.position} onChange={(e) => set('position', e.target.value)}>
              {POSITIONS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </Field>
          <Field label="Flag">
            <select value={draft.showFlag ? 'in' : 'none'} onChange={(e) => set('showFlag', e.target.value === 'in')}>
              <option value="in">India</option>
              <option value="none">No flag</option>
            </select>
          </Field>
        </div>
        <fieldset className="lg-stats">
          <legend>Stats (1–99)</legend>
          {(Object.keys(draft.stats) as (keyof Stats)[]).map((k) => (
            <label key={k}>
              <span>{k.toUpperCase()}</span>
              <input type="number" min={1} max={99} value={draft.stats[k]} onChange={(e) => setStat(k, clamp(e.target.value))} />
            </label>
          ))}
        </fieldset>
        <div className="lg-field">
          <span>Card style</span>
          <div className="lg-swatches" role="radiogroup" aria-label="Card style">
            {THEME_LIST.map((t) => (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={draft.theme === t.id}
                className={`lg-swatch${draft.theme === t.id ? ' is-on' : ''}`}
                style={{ background: `linear-gradient(135deg, ${t.a}, ${t.b})` }}
                onClick={() => set('theme', t.id)}
              >
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="lg-field">
          <span>Photo <em>tip: a photo with a plain background looks best</em></span>
          <Upload1
            label="photo"
            has={!!draft.photo}
            onClear={() => set('photo', undefined)}
            onFile={(f) => readImage(f, 700).then((src) => { setErr(''); set('photo', src); }, (e: Error) => setErr(e.message))}
          />
          {draft.photo && (
            <div className="lg-row2 lg-sliders">
              <label><span>Zoom</span><input type="range" min={1} max={2.2} step={0.05} value={draft.photoZoom} onChange={(e) => set('photoZoom', Number(e.target.value))} /></label>
              <label><span>Move up / down</span><input type="range" min={-50} max={50} step={1} value={draft.photoY} onChange={(e) => set('photoY', Number(e.target.value))} /></label>
            </div>
          )}
          {err && <p className="lg-error" role="alert">{err}</p>}
        </div>
        <div className="lg-actions">
          <button type="button" className="hire-btn hire-btn--primary" onClick={save}>{saved ? 'Save changes' : 'Save player'}</button>
          <button type="button" className="hire-btn" onClick={() => setDraft(newPlayer())}><Plus size={16} aria-hidden="true" /> New card</button>
        </div>

        {data.players.length > 0 && (
          <div className="lg-saved">
            <p className="lg-saved__title">Saved players ({data.players.length})</p>
            <ul>
              {data.players.map((p) => (
                <li key={p.id} className={p.id === draft.id ? 'is-on' : ''}>
                  <button type="button" onClick={() => setDraft(p)}>
                    <b>{p.rating}</b> {p.name} <small>{p.position}</small>
                  </button>
                  <button type="button" className="lg-icon" title="Duplicate" aria-label={`Duplicate ${p.name}`} onClick={() => setDraft({ ...p, id: uid(), name: `${p.name} (copy)` })}><Copy size={15} /></button>
                  <button
                    type="button"
                    className="lg-icon"
                    aria-label={`Delete ${p.name}`}
                    onClick={() => {
                      if (!window.confirm(`Delete ${p.name}'s card?`)) return;
                      setData((d) => ({ ...d, players: d.players.filter((x) => x.id !== p.id) }));
                      if (draft.id === p.id) setDraft(newPlayer());
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="lg-stage">
        <Scaled width={CARD_W} height={CARD_H} fileName={`${draft.name}-card`} maxWidth={420}>
          <PlayerCard p={draft} />
        </Scaled>
      </div>
    </div>
  );
}

/* ───────────── Points table ───────────── */
function TableTool({ data, setData }: { data: LeagueData; setData: (fn: (d: LeagueData) => LeagueData) => void }) {
  const rows = useMemo(() => computeTable(data), [data]);
  const [m, setM] = useState({ home: data.teams[0]?.id ?? '', away: data.teams[1]?.id ?? '', hg: 0, ag: 0, date: today() });
  const [accent, setAccent] = useState('#F0884F');
  const name = (id: string) => data.teams.find((t) => t.id === id)?.name ?? '—';
  const canAdd = m.home && m.away && m.home !== m.away;

  return (
    <div className="lg-tool">
      <div className="lg-controls">
        <h3 className="lg-h3">Add a result</h3>
        <div className="lg-result">
          <select aria-label="Home team" value={m.home} onChange={(e) => setM({ ...m, home: e.target.value })}>
            {data.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <input aria-label="Home goals" type="number" min={0} max={99} value={m.hg} onChange={(e) => setM({ ...m, hg: Math.max(0, Number(e.target.value) || 0) })} />
          <span>–</span>
          <input aria-label="Away goals" type="number" min={0} max={99} value={m.ag} onChange={(e) => setM({ ...m, ag: Math.max(0, Number(e.target.value) || 0) })} />
          <select aria-label="Away team" value={m.away} onChange={(e) => setM({ ...m, away: e.target.value })}>
            {data.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div className="lg-row2">
          <Field label="Match date"><input type="date" value={m.date} onChange={(e) => setM({ ...m, date: e.target.value })} /></Field>
          <div className="lg-field lg-field--end">
            <button
              type="button"
              className="hire-btn hire-btn--primary"
              disabled={!canAdd}
              onClick={() => setData((d) => ({ ...d, matches: [...d.matches, { id: uid(), home: m.home, away: m.away, hg: m.hg, ag: m.ag, date: m.date }] }))}
            >
              <Plus size={16} aria-hidden="true" /> Add result
            </button>
          </div>
        </div>
        {!canAdd && <p className="lg-note">Pick two different teams.</p>}

        <h3 className="lg-h3">Results ({data.matches.length})</h3>
        {data.matches.length === 0 ? (
          <p className="lg-note">No results yet. Add the first match above — the table updates by itself.</p>
        ) : (
          <ul className="lg-matches">
            {[...data.matches].reverse().map((x) => (
              <li key={x.id}>
                <span className="lg-matches__date">{x.date}</span>
                <span>{name(x.home)} <b>{x.hg} – {x.ag}</b> {name(x.away)}</span>
                <button type="button" className="lg-icon" aria-label="Delete result" onClick={() => setData((d) => ({ ...d, matches: d.matches.filter((y) => y.id !== x.id) }))}><Trash2 size={15} /></button>
              </li>
            ))}
          </ul>
        )}

        <h3 className="lg-h3">Table</h3>
        <div className="lg-tablewrap">
          <table className="lg-table">
            <thead><tr><th>#</th><th>Team</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GF</th><th>GA</th><th>GD</th><th>Pts</th></tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.team.id}>
                  <td>{i + 1}</td><td>{r.team.name}</td><td>{r.p}</td><td>{r.w}</td><td>{r.d}</td><td>{r.l}</td><td>{r.gf}</td><td>{r.ga}</td><td>{r.gd}</td><td><b>{r.pts}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Field label="Graphic colour"><input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} /></Field>
      </div>
      <div className="lg-stage">
        <Scaled width={1080} height={1350} fileName={`${data.league.name}-points-table`}>
          <TableGraphic league={data.league} rows={rows} accent={accent} />
        </Scaled>
      </div>
    </div>
  );
}

/* ───────────── Posters (Canva-style: everything editable right here) ───────────── */
const shortOf = (name: string) => {
  const w = name.trim().split(/\s+/).filter(Boolean);
  return (w.length > 1 ? w.map((x) => x[0]).join('') : (w[0] ?? '')).slice(0, 3).toUpperCase() || 'TM';
};
type PosterTeam = { name: string; color: string; logo?: string };

function TeamEditor({ label, team, onChange, saved }: { label: string; team: PosterTeam; onChange: (t: PosterTeam) => void; saved: LeagueData['teams'] }) {
  const [err, setErr] = useState('');
  return (
    <div className="lg-team">
      <div className="lg-team__head">
        <b>{label}</b>
        {saved.length > 0 && (
          <select
            aria-label={`Pick a saved team for ${label}`}
            value=""
            onChange={(e) => {
              const t = saved.find((x) => x.id === e.target.value);
              if (t) onChange({ name: t.name, color: t.color, logo: t.logo });
            }}
          >
            <option value="">Pick saved team…</option>
            {saved.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        )}
      </div>
      <div className="lg-team__row">
        <input aria-label={`${label} name`} value={team.name} maxLength={28} placeholder="Team name" onChange={(e) => onChange({ ...team, name: e.target.value })} />
        <input aria-label={`${label} colour`} type="color" value={team.color} onChange={(e) => onChange({ ...team, color: e.target.value })} />
      </div>
      <Upload1 label="logo" has={!!team.logo} onClear={() => onChange({ ...team, logo: undefined })} onFile={(f) => readImage(f, 500).then((src) => { setErr(''); onChange({ ...team, logo: src }); }, (e: Error) => setErr(e.message))} />
      {err && <p className="lg-error" role="alert">{err}</p>}
    </div>
  );
}

function PostersTool({ data, setData }: { data: LeagueData; setData: (fn: (d: LeagueData) => LeagueData) => void }) {
  const pick = (i: number): PosterTeam => {
    const t = data.teams[i];
    return t ? { name: t.name, color: t.color, logo: t.logo } : { name: i ? 'Away Team' : 'Home Team', color: i ? '#2F7BEA' : '#E8622C' };
  };
  const [home, setHome] = useState<PosterTeam>(() => pick(0));
  const [away, setAway] = useState<PosterTeam>(() => pick(1));
  const [info, setInfo] = useState({ kind: 'next' as PosterInfo['kind'], style: 'night' as PosterInfo['style'], hg: 0, ag: 0, title: '', date: today(), time: '19:00', venue: '', note: '' });
  const [logoErr, setLogoErr] = useState('');
  const set = (patch: Partial<typeof info>) => setInfo((i) => ({ ...i, ...patch }));
  const setLeague = (patch: Partial<LeagueData['league']>) => setData((d) => ({ ...d, league: { ...d.league, ...patch } }));
  const toTeam = (t: PosterTeam, id: string) => ({ id, name: t.name || 'Team', short: shortOf(t.name), color: t.color, logo: t.logo });

  return (
    <div className="lg-tool">
      <div className="lg-controls">
        <h3 className="lg-h3">1. Poster top</h3>
        <div className="lg-field">
          <span>Logo</span>
          <div className="lg-inline">
            {data.league.logo && <img src={data.league.logo} alt="" className="lg-thumb" />}
            <Upload1 label="logo" has={!!data.league.logo} onClear={() => setLeague({ logo: undefined })} onFile={(f) => readImage(f, 500).then((src) => { setLogoErr(''); setLeague({ logo: src }); }, (e: Error) => setLogoErr(e.message))} />
          </div>
          {logoErr && <p className="lg-error" role="alert">{logoErr}</p>}
        </div>
        <Field label="Tournament / league name"><input value={data.league.name} maxLength={40} onChange={(e) => setLeague({ name: e.target.value })} /></Field>
        <Field label="Organised by" hint="(committee name, optional)"><input value={data.league.committee ?? ''} maxLength={48} placeholder="e.g. Youth Sports Committee" onChange={(e) => setLeague({ committee: e.target.value })} /></Field>

        <h3 className="lg-h3">2. Teams</h3>
        <div className="lg-row2 lg-teams2">
          <TeamEditor label="Home team" team={home} onChange={setHome} saved={data.teams} />
          <TeamEditor label="Away team" team={away} onChange={setAway} saved={data.teams} />
        </div>

        <h3 className="lg-h3">3. Match</h3>
        <div className="lg-seg" role="radiogroup" aria-label="Poster type">
          {([['next', 'Next match'], ['result', 'Match result']] as const).map(([k, l]) => (
            <button key={k} type="button" role="radio" aria-checked={info.kind === k} className={info.kind === k ? 'is-on' : ''} onClick={() => set({ kind: k })}>{l}</button>
          ))}
        </div>
        {info.kind === 'result' && (
          <div className="lg-row2">
            <Field label={`${home.name || 'Home'} goals`}><input type="number" min={0} value={info.hg} onChange={(e) => set({ hg: Math.max(0, Number(e.target.value) || 0) })} /></Field>
            <Field label={`${away.name || 'Away'} goals`}><input type="number" min={0} value={info.ag} onChange={(e) => set({ ag: Math.max(0, Number(e.target.value) || 0) })} /></Field>
          </div>
        )}
        <Field label="Big heading"><input value={info.title} maxLength={22} placeholder={info.kind === 'result' ? 'Full Time' : 'Next Match'} onChange={(e) => set({ title: e.target.value })} /></Field>
        <div className="lg-row2">
          <Field label="Date"><input type="date" value={info.date} onChange={(e) => set({ date: e.target.value })} /></Field>
          {info.kind === 'next' && <Field label="Kick-off"><input type="time" value={info.time} onChange={(e) => set({ time: e.target.value })} /></Field>}
        </div>
        <Field label="Venue"><input value={info.venue} maxLength={48} placeholder="e.g. Town Turf Ground" onChange={(e) => set({ venue: e.target.value })} /></Field>
        <Field label="Extra line" hint="(optional)"><input value={info.note} maxLength={60} placeholder="e.g. Matchday 5 · Entry free" onChange={(e) => set({ note: e.target.value })} /></Field>

        <h3 className="lg-h3">4. Style</h3>
        <div className="lg-seg" role="radiogroup" aria-label="Poster style">
          {([['night', 'Night'], ['pitch', 'Pitch'], ['split', 'Team colours']] as const).map(([k, l]) => (
            <button key={k} type="button" role="radio" aria-checked={info.style === k} className={info.style === k ? 'is-on' : ''} onClick={() => set({ style: k })}>{l}</button>
          ))}
        </div>
      </div>
      <div className="lg-stage">
        <Scaled width={1080} height={1350} fileName={`${shortOf(home.name)}-vs-${shortOf(away.name)}-${info.kind}`}>
          <Poster
            info={{ ...info, home: toTeam(home, 'h'), away: toTeam(away, 'a'), logo: data.league.logo, leagueName: data.league.name, committee: data.league.committee }}
            league={data.league}
          />
        </Scaled>
      </div>
    </div>
  );
}

/* ───────────── League & teams ───────────── */
function SetupTool({ data, setData }: { data: LeagueData; setData: (fn: (d: LeagueData) => LeagueData) => void }) {
  const [err, setErr] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const setLeague = (patch: Partial<LeagueData['league']>) => setData((d) => ({ ...d, league: { ...d.league, ...patch } }));
  const setTeam = (id: string, patch: Partial<LeagueData['teams'][number]>) => setData((d) => ({ ...d, teams: d.teams.map((t) => (t.id === id ? { ...t, ...patch } : t)) }));

  const backup = () => {
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${data.league.name.replace(/\W+/g, '-').toLowerCase()}-backup.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const restore = (f: File) => {
    f.text().then((txt) => {
      try {
        const d = JSON.parse(txt) as LeagueData;
        if (!d.league || !Array.isArray(d.teams) || !Array.isArray(d.matches) || !Array.isArray(d.players)) throw new Error();
        if (!window.confirm('Replace everything here with this backup?')) return;
        setData(() => d);
        setErr('');
      } catch {
        setErr('That file is not a league backup.');
      }
    });
  };

  return (
    <div className="lg-setup">
      <section className="lg-card">
        <h3 className="lg-h3">League</h3>
        <div className="lg-row2">
          <Field label="League name"><input value={data.league.name} maxLength={40} onChange={(e) => setLeague({ name: e.target.value })} /></Field>
          <Field label="Season"><input value={data.league.season} maxLength={16} onChange={(e) => setLeague({ season: e.target.value })} /></Field>
        </div>
        <Field label="Organised by" hint="(committee name, optional)"><input value={data.league.committee ?? ''} maxLength={48} placeholder="e.g. Youth Sports Committee" onChange={(e) => setLeague({ committee: e.target.value })} /></Field>
        <div className="lg-row3">
          <Field label="Points for a win"><input type="number" min={0} value={data.league.win} onChange={(e) => setLeague({ win: Number(e.target.value) || 0 })} /></Field>
          <Field label="Draw"><input type="number" min={0} value={data.league.draw} onChange={(e) => setLeague({ draw: Number(e.target.value) || 0 })} /></Field>
          <Field label="Loss"><input type="number" min={0} value={data.league.loss} onChange={(e) => setLeague({ loss: Number(e.target.value) || 0 })} /></Field>
        </div>
        <div className="lg-field">
          <span>League logo</span>
          <div className="lg-inline">
            {data.league.logo && <img src={data.league.logo} alt="" className="lg-thumb" />}
            <Upload1 label="logo" has={!!data.league.logo} onClear={() => setLeague({ logo: undefined })} onFile={(f) => readImage(f, 400).then((src) => setLeague({ logo: src }), (e: Error) => setErr(e.message))} />
          </div>
        </div>
      </section>

      <section className="lg-card">
        <h3 className="lg-h3">Teams ({data.teams.length})</h3>
        <ul className="lg-teams">
          {data.teams.map((t) => (
            <li key={t.id}>
              <Badge name={t.name} short={t.short} color={t.color} logo={t.logo} size={44} />
              <input aria-label="Team name" value={t.name} maxLength={28} onChange={(e) => setTeam(t.id, { name: e.target.value })} />
              <input aria-label="Short name" className="lg-short" value={t.short} maxLength={4} onChange={(e) => setTeam(t.id, { short: e.target.value.toUpperCase() })} />
              <input aria-label="Team colour" type="color" value={t.color} onChange={(e) => setTeam(t.id, { color: e.target.value })} />
              <Upload1 label="logo" has={!!t.logo} onClear={() => setTeam(t.id, { logo: undefined })} onFile={(f) => readImage(f, 400).then((src) => setTeam(t.id, { logo: src }), (e: Error) => setErr(e.message))} />
              <button
                type="button"
                className="lg-icon"
                aria-label={`Remove ${t.name}`}
                onClick={() => {
                  const used = data.matches.some((m) => m.home === t.id || m.away === t.id);
                  if (!window.confirm(used ? `${t.name} has results. Remove the team and its results?` : `Remove ${t.name}?`)) return;
                  setData((d) => ({ ...d, teams: d.teams.filter((x) => x.id !== t.id), matches: d.matches.filter((m) => m.home !== t.id && m.away !== t.id) }));
                }}
              >
                <Trash2 size={15} />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="hire-btn"
          onClick={() => setData((d) => ({ ...d, teams: [...d.teams, { id: uid(), name: `Team ${d.teams.length + 1}`, short: `T${d.teams.length + 1}`, color: '#64748B' }] }))}
        >
          <Plus size={16} aria-hidden="true" /> Add team
        </button>
      </section>

      <section className="lg-card">
        <h3 className="lg-h3">Backup</h3>
        <p className="lg-note">
          Everything is saved in this browser only. Download a backup to keep it safe or to continue on another phone or computer.
        </p>
        <div className="lg-actions">
          <button type="button" className="hire-btn" onClick={backup}>Download backup</button>
          <button type="button" className="hire-btn" onClick={() => fileRef.current?.click()}><Upload size={16} aria-hidden="true" /> Restore backup</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) restore(f); e.target.value = ''; }} />
        </div>
        {err && <p className="lg-error" role="alert">{err}</p>}
      </section>
    </div>
  );
}

export default function LeaguePage() {
  const { data, setData, saveError } = useLeague();
  const initial = (typeof window !== 'undefined' && (window.location.hash.slice(1) as Tab)) || 'cards';
  const [tab, setTab] = useState<Tab>(TABS.some((t) => t.id === initial) ? initial : 'cards');
  const go = (t: Tab) => {
    setTab(t);
    history.replaceState(null, '', `#${t}`);
  };
  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.slice(1) as Tab;
      if (TABS.some((t) => t.id === h)) setTab(h);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <div className="dev-page lg-page">
      <header className="dev-tabs">
        <div className="dev-tabs__inner">
          <a href="/" className="dev-tabs__back" aria-label="Back to portfolio"><ArrowLeft size={15} aria-hidden="true" /><span>kamel-shah</span></a>
          <nav className="dev-tabs__list" aria-label="League tools" role="tablist">
            {TABS.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={`dev-tab${tab === t.id ? ' is-active' : ''}`} onClick={() => go(t.id)}>
                <span className={`dev-tab__dot dev-tab__dot--${t.file.split('.').pop()}`} />
                {t.label}
                {tab === t.id && <span className="dev-tab__line" />}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="dev-main lg-main">
        <div className="lg-head">
          <h1 className="hire-h2 lg-title">League tools for organisers</h1>
          <p className="hire-sub">
            Make player cards, keep the points table and create match posters for your tournament — free, in one place.
            <span className="lg-hide-sm"> Set up your league and teams once in <button type="button" className="lg-link" onClick={() => go('setup')}>League &amp; teams</button>, then download everything as images for WhatsApp and Instagram.</span>
          </p>
          {saveError && <p className="lg-error" role="alert">{saveError}</p>}
        </div>

        {/* Phones: big, always-visible tool switcher */}
        <div className="lg-mtabs" role="tablist" aria-label="League tools">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'is-on' : ''} onClick={() => go(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        <div role="tabpanel">
          {tab === 'cards' && <CardsTool data={data} setData={setData} />}
          {tab === 'table' && <TableTool data={data} setData={setData} />}
          {tab === 'posters' && <PostersTool data={data} setData={setData} />}
          {tab === 'setup' && <SetupTool data={data} setData={setData} />}
        </div>

        <footer className="lg-foot">
          <p>
            Need a custom website or app for your league? <a href={whatsappHref('Hi Kamel, I organise a football league and would like to talk about a website.')} target="_blank" rel="noopener noreferrer">Message Kamel on WhatsApp</a> or see <a href="/hire">what I build</a>.
          </p>
          <p className="lg-foot__small">Made by {SITE_CONFIG.name} · Your data never leaves this browser.</p>
        </footer>
      </main>
    </div>
  );
}
