import { useEffect, useState } from 'react';

/** Data model for the /league tools. Everything is saved in this browser (localStorage). */

export type Stats = { pac: number; sho: number; pas: number; dri: number; def: number; phy: number };
export type CardTheme = 'gold' | 'royal' | 'crimson' | 'silver' | 'emerald';

export type Player = {
  id: string;
  name: string;
  rating: number;
  position: string;
  stats: Stats;
  photo?: string; // downscaled data URL
  photoZoom: number; // 1 = fit
  photoY: number; // -50..50 (% shift)
  theme: CardTheme;
  team: string;
  showFlag: boolean;
};

export type Team = { id: string; name: string; short: string; color: string; logo?: string };
export type Match = { id: string; home: string; away: string; hg: number; ag: number; date: string; fixtureId?: string };
export type Fixture = { id: string; round: number; home: string; away: string; date: string; time: string; venue: string };

export type League = { name: string; season: string; logo?: string; committee?: string; win: number; draw: number; loss: number };

export type LeagueData = { league: League; teams: Team[]; matches: Match[]; players: Player[]; fixtures: Fixture[] };

export const uid = () => Math.random().toString(36).slice(2, 10);

export const POSITIONS = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'CF', 'ST'];

export const newPlayer = (): Player => ({
  id: uid(),
  name: 'Player Name',
  rating: 80,
  position: 'ST',
  stats: { pac: 80, sho: 78, pas: 72, dri: 79, def: 45, phy: 74 },
  photoZoom: 1,
  photoY: 0,
  theme: 'gold',
  team: '',
  showFlag: true,
});

const DEFAULT: LeagueData = {
  league: { name: 'Your League', season: '2026', win: 3, draw: 1, loss: 0 },
  teams: [
    { id: 't1', name: 'Team A', short: 'TMA', color: '#E8622C' },
    { id: 't2', name: 'Team B', short: 'TMB', color: '#2F7BEA' },
    { id: 't3', name: 'Team C', short: 'TMC', color: '#1FA45B' },
    { id: 't4', name: 'Team D', short: 'TMD', color: '#9B4DE0' },
  ],
  matches: [],
  players: [],
  fixtures: [],
};

const KEY = 'ks-league-v1';

function load(): LeagueData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT;
    const d = JSON.parse(raw) as LeagueData;
    return { ...DEFAULT, ...d, league: { ...DEFAULT.league, ...d.league }, fixtures: Array.isArray(d.fixtures) ? d.fixtures : [] };
  } catch {
    return DEFAULT;
  }
}

/** League data with automatic saving. `saveError` is set if the browser refuses to store it (e.g. full). */
export function useLeague() {
  const [data, setData] = useState<LeagueData>(load);
  const [saveError, setSaveError] = useState('');
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      setSaveError('');
    } catch {
      setSaveError('Could not save in this browser (storage full or blocked). Download a backup to keep your work.');
    }
  }, [data]);
  return { data, setData, saveError };
}

export type Row = { team: Team; p: number; w: number; d: number; l: number; gf: number; ga: number; gd: number; pts: number; form: ('W' | 'D' | 'L')[] };

/** Points table from match results: points, then goal difference, then goals scored, then name. */
export function computeTable(d: LeagueData): Row[] {
  const rows = new Map<string, Row>();
  d.teams.forEach((t) => rows.set(t.id, { team: t, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0, form: [] }));
  const sorted = [...d.matches].sort((a, b) => a.date.localeCompare(b.date));
  for (const m of sorted) {
    const h = rows.get(m.home);
    const a = rows.get(m.away);
    if (!h || !a) continue;
    h.p++; a.p++;
    h.gf += m.hg; h.ga += m.ag; a.gf += m.ag; a.ga += m.hg;
    if (m.hg > m.ag) { h.w++; a.l++; h.form.push('W'); a.form.push('L'); }
    else if (m.hg < m.ag) { a.w++; h.l++; a.form.push('W'); h.form.push('L'); }
    else { h.d++; a.d++; h.form.push('D'); a.form.push('D'); }
  }
  const { win, draw, loss } = d.league;
  return [...rows.values()]
    .map((r) => ({ ...r, gd: r.gf - r.ga, pts: r.w * win + r.d * draw + r.l * loss, form: r.form.slice(-5) }))
    .sort((x, y) => y.pts - x.pts || y.gd - x.gd || y.gf - x.gf || x.team.name.localeCompare(y.team.name));
}

/** Read an uploaded image and shrink it so it fits comfortably in browser storage. */
export function readImage(file: File, max = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('That file is not an image'));
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * s);
        c.height = Math.round(img.height * s);
        const ctx = c.getContext('2d')!;
        ctx.drawImage(img, 0, 0, c.width, c.height);
        // Keep transparency for PNG logos/cut-outs, JPEG for photos.
        resolve(file.type === 'image/png' || file.type === 'image/webp' ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.86));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export type ScheduleOptions = {
  start: string; // YYYY-MM-DD
  daysBetween: number; // days from one round to the next
  firstKickoff: string; // HH:MM
  gapMinutes: number; // between matches on the same day
  venue: string;
  doubleRound: boolean; // every pair plays home and away
};

const addDays = (date: string, n: number) => {
  const d = new Date(`${date}T00:00:00`);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const addMinutes = (time: string, n: number) => {
  const [h, m] = time.split(':').map(Number);
  const t = ((h || 0) * 60 + (m || 0) + n) % (24 * 60);
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};

/**
 * Round-robin schedule (circle method): every team plays every other team once
 * (or twice with doubleRound), one round per match day, no team plays twice in a round.
 * With an odd number of teams one team rests each round.
 */
export function generateFixtures(teamIds: string[], o: ScheduleOptions): Fixture[] {
  if (teamIds.length < 2) return [];
  const ids: (string | null)[] = [...teamIds];
  if (ids.length % 2) ids.push(null); // bye
  const n = ids.length;
  const rounds: [string, string][][] = [];
  let rot = ids.slice(1);
  for (let r = 0; r < n - 1; r++) {
    const line = [ids[0], ...rot];
    const pairs: [string, string][] = [];
    for (let i = 0; i < n / 2; i++) {
      const a = line[i];
      const b = line[n - 1 - i];
      if (!a || !b) continue;
      // Alternate home/away so teams don't always play at "home".
      pairs.push((r + i) % 2 === 0 ? [a, b] : [b, a]);
    }
    rounds.push(pairs);
    rot = [rot[rot.length - 1], ...rot.slice(0, -1)];
  }
  const all = o.doubleRound ? [...rounds, ...rounds.map((pairs) => pairs.map(([a, b]) => [b, a] as [string, string]))] : rounds;
  return all.flatMap((pairs, r) =>
    pairs.map(([home, away], i) => ({
      id: uid(),
      round: r + 1,
      home,
      away,
      date: addDays(o.start, r * Math.max(1, o.daysBetween)),
      time: addMinutes(o.firstKickoff, i * Math.max(0, o.gapMinutes)),
      venue: o.venue,
    })),
  );
}
