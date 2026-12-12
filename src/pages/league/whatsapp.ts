import { computeTable, type Fixture, type LeagueData, type Match } from './store';

/**
 * WhatsApp helpers for the league tools.
 * Messages use WhatsApp's own formatting (*bold*, _italic_) and are written from the league data,
 * so organisers only tap "Send" — nothing is sent automatically.
 */

export const waLink = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;

const teamName = (d: LeagueData, id: string) => d.teams.find((t) => t.id === id)?.name ?? 'TBC';

export const niceDate = (date: string) => {
  const dt = new Date(`${date}T00:00:00`);
  return Number.isNaN(dt.getTime()) ? date : dt.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
};
export const niceTime = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  if (Number.isNaN(h)) return t;
  return `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

const header = (d: LeagueData) => `*${d.league.name}${d.league.season ? ` · ${d.league.season}` : ''}*`;
const footer = (d: LeagueData) => (d.league.committee ? `\n\n_Organised by ${d.league.committee}_` : '');

export function tableMessage(d: LeagueData): string {
  const rows = computeTable(d);
  const lines = rows.map((r, i) => `${i + 1}. ${r.team.name} — *${r.pts} pts*  (P${r.p} W${r.w} D${r.d} L${r.l}, GD ${r.gd > 0 ? '+' : ''}${r.gd})`);
  return `${header(d)}\n🏆 *Points Table*\n\n${lines.join('\n')}${footer(d)}`;
}

export function roundMessage(d: LeagueData, round: number): string {
  const list = d.fixtures.filter((f) => f.round === round);
  if (!list.length) return '';
  const lines = list.map((f) => `⚽ ${niceTime(f.time)} — *${teamName(d, f.home)}* vs *${teamName(d, f.away)}*`);
  const where = list[0].venue ? `\n📍 ${list[0].venue}` : '';
  return `${header(d)}\n📅 *Matchday ${round}* — ${niceDate(list[0].date)}${where}\n\n${lines.join('\n')}${footer(d)}`;
}

export function reminderMessage(d: LeagueData, f: Fixture): string {
  return `${header(d)}\n⏰ *Match reminder*\n\n*${teamName(d, f.home)}* vs *${teamName(d, f.away)}*\n📅 ${niceDate(f.date)} · ${niceTime(f.time)}${f.venue ? `\n📍 ${f.venue}` : ''}\n\nPlease reach 20 minutes before kick-off.${footer(d)}`;
}

export function resultMessage(d: LeagueData, m: Match): string {
  const rows = computeTable(d);
  const top = rows.slice(0, 3).map((r, i) => `${i + 1}. ${r.team.name} — ${r.pts} pts`).join('\n');
  return `${header(d)}\n🔔 *Full time*\n\n*${teamName(d, m.home)} ${m.hg} – ${m.ag} ${teamName(d, m.away)}*\n\nTop of the table:\n${top}${footer(d)}`;
}

/**
 * Share a PNG to WhatsApp. Phones (Android/iPhone) open the share sheet with the image attached;
 * desktops download the image and open WhatsApp with the caption, to attach it there.
 */
export async function shareImage(blob: Blob, fileName: string, caption: string): Promise<'shared' | 'fallback' | 'cancelled'> {
  const file = new File([blob], fileName, { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], text: caption });
      return 'shared';
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  window.open(waLink(caption), '_blank', 'noopener,noreferrer');
  return 'fallback';
}
