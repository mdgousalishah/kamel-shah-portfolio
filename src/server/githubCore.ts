/**
 * GitHub activity for the portfolio: the public contribution calendar and the latest
 * public repositories of one user. Used by the Vercel function (api/github.ts) and by
 * the Vite dev/preview server, so both behave the same.
 *
 * - Contributions come from GitHub's public calendar page (no token needed).
 * - Repositories come from the REST API. Set GITHUB_TOKEN in Vercel to raise the rate
 *   limit; without it the unauthenticated limit applies, and caching keeps calls rare.
 */

export const GITHUB_USER = 'mdgousalishah';

// Public repos that should not be shown on the portfolio.
const HIDDEN_REPOS = new Set(['marathi-document-app']);

export type ContributionDay = { date: string; count: number; level: number };
export type RepoSummary = {
  name: string;
  description: string;
  language: string | null;
  url: string;
  homepage: string | null;
  stars: number;
  pushedAt: string;
};
export type GithubActivity = {
  user: string;
  profileUrl: string;
  total: number;
  /** Columns of 7 days (Sunday first), oldest week first. */
  weeks: ContributionDay[][];
  repos: RepoSummary[];
  generatedAt: string;
};

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];

/** Parse GitHub's contribution calendar HTML (attribute order does not matter). */
export function parseContributions(html: string): { total: number; weeks: ContributionDay[][] } {
  const counts = new Map<string, number>();
  for (const m of html.matchAll(/<tool-tip\b([^>]*)>([^<]*)<\/tool-tip>/g)) {
    const forId = attr(m[1], 'for');
    if (!forId) continue;
    const n = m[2].trim().match(/^(\d[\d,]*)\s+contribution/);
    counts.set(forId, n ? Number(n[1].replace(/,/g, '')) : 0);
  }
  const days: ContributionDay[] = [];
  for (const m of html.matchAll(/<td\b[^>]*\bdata-date="[^"]*"[^>]*>/g)) {
    const tag = m[0];
    const date = attr(tag, 'data-date')!;
    const id = attr(tag, 'id') ?? '';
    const level = Number(attr(tag, 'data-level') ?? 0);
    days.push({ date, level, count: counts.get(id) ?? (level > 0 ? 1 : 0) });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  const weeks: ContributionDay[][] = [];
  for (const d of days) {
    const dow = new Date(`${d.date}T00:00:00Z`).getUTCDay();
    if (!weeks.length || dow === 0) weeks.push([]);
    weeks[weeks.length - 1].push(d);
  }
  return { total: days.reduce((s, d) => s + d.count, 0), weeks };
}

export async function getGithubActivity(user = GITHUB_USER): Promise<GithubActivity> {
  const headers: Record<string, string> = { 'User-Agent': 'kamel-shah-portfolio', Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const [calendarRes, reposRes] = await Promise.all([
    fetch(`https://github.com/users/${user}/contributions`, { headers: { 'User-Agent': headers['User-Agent'] } }),
    fetch(`https://api.github.com/users/${user}/repos?sort=pushed&per_page=20&type=owner`, { headers }),
  ]);
  if (!calendarRes.ok) throw new Error(`Contribution calendar request failed (${calendarRes.status})`);
  const { total, weeks } = parseContributions(await calendarRes.text());

  let repos: RepoSummary[] = [];
  if (reposRes.ok) {
    const list = (await reposRes.json()) as Array<Record<string, unknown>>;
    repos = list
      .filter((r) => !r.fork && !r.archived && !HIDDEN_REPOS.has(String(r.name)))
      .slice(0, 6)
      .map((r) => ({
        name: String(r.name),
        description: String(r.description ?? ''),
        language: (r.language as string | null) ?? null,
        url: String(r.html_url),
        homepage: (r.homepage as string | null) || null,
        stars: Number(r.stargazers_count ?? 0),
        pushedAt: String(r.pushed_at),
      }));
  }

  return { user, profileUrl: `https://github.com/${user}`, total, weeks, repos, generatedAt: new Date().toISOString() };
}
