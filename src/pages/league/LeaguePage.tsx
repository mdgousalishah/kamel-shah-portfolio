import { ArrowLeft, CalendarDays, Check, Copy, ImagePlus, MessageCircle, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { SITE_CONFIG, whatsappHref } from '../../data/config';
import { CARD_H, CARD_W, FixturesGraphic, Poster, PlayerCard, TableGraphic, THEME_LIST, type PosterInfo } from './designs';
import { Badge, Scaled } from './Scaled';
import { computeTable, generateFixtures, newPlayer, POSITIONS, readImage, uid, useLeague, type Fixture, type LeagueData, type Player, type Stats } from './store';
import { niceDate, niceTime, reminderMessage, resultMessage, roundMessage, tableMessage, waLink } from './whatsapp';
import '../../components/dev/dev.css';
import '../hire/hire.css';
import './league.css';

/**
 * /league — free tools for football organisers and committees:
 * player cards, a points table that calculates itself, and match posters.
 * All data stays in the organiser's browser; a backup file moves it between devices.
 */

type Tab = 'cards' | 'table' | 'posters' | 'setup' | 'fixtures';
type SetData = (fn: (d: LeagueData) => LeagueData) => void;
/** Opens the poster editor already filled in for a fixture or result. */
type PosterPreset = { homeId: string; awayId: string; date: string; time: string; venue: string; kind: 'next' | 'result'; hg: number; ag: number };
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const TABS: { id: Tab; label: string; file: string }[] = [
  { id: 'cards', label: 'Player cards', file: 'cards.tsx' },
  { id: 'setup', label: 'League & teams', file: 'league.json' },
  { id: 'fixtures', label: 'Fixtures', file: 'fixtures.ts' },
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
        {rows.length > 0 && <WaMessage title="Points table message" text={tableMessage(data)} />}
      </div>
      <div className="lg-stage">
        <Scaled width={1080} height={1350} fileName={`${data.league.name}-points-table`} caption={tableMessage(data)}>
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

function PostersTool({ data, setData, preset }: { data: LeagueData; setData: SetData; preset?: PosterPreset | null }) {
  const pick = (i: number, id?: string): PosterTeam => {
    const t = (id && data.teams.find((x) => x.id === id)) || data.teams[i];
    return t ? { name: t.name, color: t.color, logo: t.logo } : { name: i ? 'Away Team' : 'Home Team', color: i ? '#2F7BEA' : '#E8622C' };
  };
  const [home, setHome] = useState<PosterTeam>(() => pick(0, preset?.homeId));
  const [away, setAway] = useState<PosterTeam>(() => pick(1, preset?.awayId));
  const [info, setInfo] = useState({
    kind: (preset?.kind ?? 'next') as PosterInfo['kind'], style: 'night' as PosterInfo['style'], hg: preset?.hg ?? 0, ag: preset?.ag ?? 0, title: '',
    date: preset?.date ?? today(), time: preset?.time ?? '19:00', venue: preset?.venue ?? '', note: '',
  });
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
        <Scaled
          width={1080}
          height={1350}
          fileName={`${shortOf(home.name)}-vs-${shortOf(away.name)}-${info.kind}`}
          caption={info.kind === 'result'
            ? `*${data.league.name}* — Full time\n*${home.name} ${info.hg} – ${info.ag} ${away.name}*`
            : `*${data.league.name}* — ${info.title || 'Next match'}\n*${home.name}* vs *${away.name}*\n📅 ${niceDate(info.date)} · ${niceTime(info.time)}${info.venue ? `\n📍 ${info.venue}` : ''}`}
        >
          <Poster
            info={{ ...info, home: toTeam(home, 'h'), away: toTeam(away, 'a'), logo: data.league.logo, leagueName: data.league.name, committee: data.league.committee }}
            league={data.league}
          />
        </Scaled>
      </div>
    </div>
  );
}

/* ───────────── WhatsApp message box ───────────── */
function WaMessage({ title, text }: { title: string; text: string }) {
  const [value, setValue] = useState(text);
  const [copied, setCopied] = useState(false);
  useEffect(() => setValue(text), [text]);
  return (
    <div className="lg-wa-box">
      <div className="lg-wa-box__head">
        <MessageCircle size={16} aria-hidden="true" />
        <b>{title}</b>
      </div>
      <textarea aria-label={title} value={value} onChange={(e) => setValue(e.target.value)} rows={Math.min(12, value.split('\n').length + 1)} />
      <div className="lg-actions">
        <a className="hire-btn lg-wa" href={waLink(value)} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" /> Open in WhatsApp</a>
        <button
          type="button"
          className="hire-btn"
          onClick={() => navigator.clipboard?.writeText(value).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1500); }, () => undefined)}
        >
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />} {copied ? 'Copied' : 'Copy text'}
        </button>
      </div>
      <p className="lg-note">Pick your group or contact in WhatsApp and press send. You can edit the text above first.</p>
    </div>
  );
}

/* ───────────── Fixtures ───────────── */
function FixtureRow({ f, data, setData, onPoster }: { f: Fixture; data: LeagueData; setData: SetData; onPoster: (p: PosterPreset) => void }) {
  const result = data.matches.find((m) => m.fixtureId === f.id);
  const [hg, setHg] = useState(0);
  const [ag, setAg] = useState(0);
  const [edit, setEdit] = useState(false);
  const name = (id: string) => data.teams.find((t) => t.id === id)?.name ?? 'TBC';
  const update = (patch: Partial<Fixture>) => setData((d) => ({ ...d, fixtures: d.fixtures.map((x) => (x.id === f.id ? { ...x, ...patch } : x)) }));
  const save = () => setData((d) => ({ ...d, matches: [...d.matches, { id: uid(), home: f.home, away: f.away, hg, ag, date: f.date, fixtureId: f.id }] }));
  const undo = () => setData((d) => ({ ...d, matches: d.matches.filter((m) => m.fixtureId !== f.id) }));

  return (
    <li className={`lg-fx${result ? ' is-played' : ''}`}>
      <div className="lg-fx__when">
        {edit ? (
          <>
            <input type="date" aria-label="Match date" value={f.date} onChange={(e) => update({ date: e.target.value })} />
            <input type="time" aria-label="Kick-off" value={f.time} onChange={(e) => update({ time: e.target.value })} />
          </>
        ) : (
          <>
            <span>{niceDate(f.date)}</span>
            <b>{niceTime(f.time)}</b>
          </>
        )}
      </div>
      <div className="lg-fx__teams">
        <span>{name(f.home)}</span>
        {result ? <b className="lg-fx__score">{result.hg} – {result.ag}</b> : <em>vs</em>}
        <span>{name(f.away)}</span>
      </div>
      <div className="lg-fx__actions">
        {result ? (
          <>
            <button type="button" className="lg-chipbtn" onClick={() => onPoster({ homeId: f.home, awayId: f.away, date: f.date, time: f.time, venue: f.venue, kind: 'result', hg: result.hg, ag: result.ag })}>Result poster</button>
            <a className="lg-chipbtn lg-chipbtn--wa" href={waLink(resultMessage(data, result))} target="_blank" rel="noopener noreferrer"><MessageCircle size={13} aria-hidden="true" /> Share result</a>
            <button type="button" className="lg-chipbtn" onClick={undo} aria-label="Remove this result">Undo result</button>
          </>
        ) : (
          <>
            <span className="lg-fx__score-in">
              <input type="number" min={0} aria-label={`${name(f.home)} goals`} value={hg} onChange={(e) => setHg(Math.max(0, Number(e.target.value) || 0))} />
              <span>–</span>
              <input type="number" min={0} aria-label={`${name(f.away)} goals`} value={ag} onChange={(e) => setAg(Math.max(0, Number(e.target.value) || 0))} />
              <button type="button" className="lg-chipbtn lg-chipbtn--on" onClick={save}>Save score</button>
            </span>
            <button type="button" className="lg-chipbtn" onClick={() => onPoster({ homeId: f.home, awayId: f.away, date: f.date, time: f.time, venue: f.venue, kind: 'next', hg: 0, ag: 0 })}>Poster</button>
            <a className="lg-chipbtn lg-chipbtn--wa" href={waLink(reminderMessage(data, f))} target="_blank" rel="noopener noreferrer"><MessageCircle size={13} aria-hidden="true" /> Reminder</a>
            <button type="button" className="lg-icon lg-icon--sm" onClick={() => setEdit((v) => !v)} aria-label={edit ? 'Done editing date and time' : 'Change date or time'} title="Change date or time">
              {edit ? <Check size={14} /> : <Pencil size={14} />}
            </button>
          </>
        )}
      </div>
    </li>
  );
}

function FixturesTool({ data, setData, onPoster }: { data: LeagueData; setData: SetData; onPoster: (p: PosterPreset) => void }) {
  const [o, setO] = useState({ start: today(), daysBetween: 7, firstKickoff: '17:00', gapMinutes: 60, venue: '', doubleRound: false });
  const rounds = useMemo(() => [...new Set(data.fixtures.map((f) => f.round))].sort((a, b) => a - b), [data.fixtures]);
  const nextRound = rounds.find((r) => data.fixtures.some((f) => f.round === r && !data.matches.some((m) => m.fixtureId === f.id))) ?? rounds[0] ?? 1;
  const [round, setRound] = useState(nextRound);
  const [accent, setAccent] = useState('#F0884F');
  const shown = rounds.includes(round) ? round : nextRound;
  const roundFixtures = data.fixtures.filter((f) => f.round === shown);
  const enough = data.teams.length >= 2;
  const perRound = Math.floor(data.teams.length / 2);
  const totalRounds = (data.teams.length % 2 ? data.teams.length : data.teams.length - 1) * (o.doubleRound ? 2 : 1);

  const create = () => {
    if (data.fixtures.length && !window.confirm('Replace the current fixtures? Results already saved stay in the points table.')) return;
    const list = generateFixtures(data.teams.map((t) => t.id), o);
    setData((d) => ({ ...d, fixtures: list }));
    setRound(1);
  };

  const generator = (
    <div className="lg-controls">
      <h3 className="lg-h3"><CalendarDays size={18} aria-hidden="true" /> Create the match schedule</h3>
      <p className="lg-note">
        Every team plays every other team{o.doubleRound ? ' twice (home and away)' : ' once'}. With your {data.teams.length} teams that's{' '}
        <b>{totalRounds} matchdays</b> with up to {perRound} matches each{data.teams.length % 2 ? ' — one team rests each matchday' : ''}.
      </p>
      <div className="lg-row2">
        <Field label="First matchday"><input type="date" value={o.start} onChange={(e) => setO({ ...o, start: e.target.value })} /></Field>
        <Field label="Then every">
          <select value={o.daysBetween} onChange={(e) => setO({ ...o, daysBetween: Number(e.target.value) })}>
            {[1, 2, 3, 7, 14].map((n) => <option key={n} value={n}>{n === 1 ? 'day' : n === 7 ? 'week' : n === 14 ? '2 weeks' : `${n} days`}</option>)}
          </select>
        </Field>
      </div>
      <div className="lg-row2">
        <Field label="First kick-off"><input type="time" value={o.firstKickoff} onChange={(e) => setO({ ...o, firstKickoff: e.target.value })} /></Field>
        <Field label="Next match starts after">
          <select value={o.gapMinutes} onChange={(e) => setO({ ...o, gapMinutes: Number(e.target.value) })}>
            {[30, 45, 60, 75, 90, 120].map((n) => <option key={n} value={n}>{n} minutes</option>)}
          </select>
        </Field>
      </div>
      <Field label="Ground / venue"><input value={o.venue} maxLength={48} placeholder="e.g. Town Turf Ground" onChange={(e) => setO({ ...o, venue: e.target.value })} /></Field>
      <label className="lg-check">
        <input type="checkbox" checked={o.doubleRound} onChange={(e) => setO({ ...o, doubleRound: e.target.checked })} />
        Play each team twice (home and away)
      </label>
      <div className="lg-actions">
        <button type="button" className="hire-btn hire-btn--primary" disabled={!enough} onClick={create}>
          {data.fixtures.length ? 'Create new schedule' : 'Create fixtures'}
        </button>
      </div>
      {!enough && <p className="lg-note">Add at least 2 teams in <b>League &amp; teams</b> first.</p>}
    </div>
  );

  if (!data.fixtures.length) return <div className="lg-tool">{generator}<div className="lg-stage lg-empty">Your matchday poster appears here after you create the fixtures.</div></div>;

  return (
    <div className="lg-tool">
      <div className="lg-controls">
        <h3 className="lg-h3">Matchdays</h3>
        <div className="lg-rounds" role="tablist" aria-label="Matchday">
          {rounds.map((r) => {
            const done = data.fixtures.filter((f) => f.round === r).every((f) => data.matches.some((m) => m.fixtureId === f.id));
            return (
              <button key={r} type="button" role="tab" aria-selected={r === shown} className={`${r === shown ? 'is-on' : ''}${done ? ' is-done' : ''}`} onClick={() => setRound(r)}>
                {r}{done ? ' ✓' : ''}
              </button>
            );
          })}
        </div>
        <ul className="lg-fxlist">
          {roundFixtures.map((f) => <FixtureRow key={f.id} f={f} data={data} setData={setData} onPoster={onPoster} />)}
        </ul>
        <p className="lg-note">Saved scores go straight into the <b>Points table</b>.</p>
        <WaMessage title={`Matchday ${shown} message`} text={roundMessage(data, shown)} />
        <details className="lg-details">
          <summary>Change the schedule</summary>
          {generator}
        </details>
      </div>
      <div className="lg-stage lg-stage--col">
        <Scaled width={1080} height={1350} fileName={`${data.league.name}-matchday-${shown}`} caption={roundMessage(data, shown)}>
          <FixturesGraphic league={data.league} teams={data.teams} fixtures={roundFixtures} round={shown} accent={accent} />
        </Scaled>
        <label className="lg-inline lg-colour"><span>Graphic colour</span><input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} /></label>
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
  const [preset, setPreset] = useState<{ key: number; value: PosterPreset } | null>(null);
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
            Player cards, fixtures, an automatic points table and match posters for your tournament — free, in one place, ready to send on WhatsApp.
            <span className="lg-hide-sm"> Set up your league and teams once in <button type="button" className="lg-link" onClick={() => go('setup')}>League &amp; teams</button>, then download or send everything straight to WhatsApp.</span>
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
          {tab === 'posters' && <PostersTool key={preset?.key ?? 0} data={data} setData={setData} preset={preset?.value} />}
          {tab === 'fixtures' && (
            <FixturesTool
              data={data}
              setData={setData}
              onPoster={(value) => {
                setPreset({ key: Date.now(), value });
                go('posters');
                window.scrollTo({ top: 0 });
              }}
            />
          )}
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
