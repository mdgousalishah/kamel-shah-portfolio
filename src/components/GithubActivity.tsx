import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Github } from 'lucide-react';
import type { GithubActivity as Activity } from '../server/githubCore';

/**
 * Live GitHub activity: the public contribution calendar and the latest repositories,
 * served by /api/github (Vercel function, cached for 6 hours).
 * Loads only when the block comes near the viewport. If GitHub can't be reached, it
 * falls back to a plain link to the profile instead of showing an error.
 */

const PROFILE = 'https://github.com/mdgousalishah';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  HTML: '#e34c26',
  CSS: '#663399',
  PHP: '#4F5D95',
  Python: '#3572A5',
};

function timeAgo(iso: string) {
  const days = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 86_400_000));
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 30) return `${days} days ago`;
  const months = Math.round(days / 30);
  if (months < 12) return `${months} month${months > 1 ? 's' : ''} ago`;
  const years = Math.round(days / 365);
  return `${years} year${years > 1 ? 's' : ''} ago`;
}

const fmtDate = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default function GithubActivity() {
  const ref = useRef<HTMLDivElement>(null);
  const calRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<Activity | null>(null);
  const [failed, setFailed] = useState(false);

  // Fetch soon after the page settles (not when scrolled into view), so the card already
  // has its final height before anyone scrolls past it — otherwise anchor jumps land short.
  useEffect(() => {
    let cancelled = false;
    const load = () =>
      fetch('/api/github')
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((d: Activity) => {
          if (!cancelled) d.weeks?.length ? setData(d) : setFailed(true);
        })
        .catch(() => !cancelled && setFailed(true));
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    const id = w.requestIdleCallback ? w.requestIdleCallback(load, { timeout: 1500 }) : window.setTimeout(load, 300);
    return () => {
      cancelled = true;
      if (w.requestIdleCallback) w.cancelIdleCallback?.(id);
      else window.clearTimeout(id);
    };
  }, []);

  // On narrow screens the calendar scrolls sideways; start at the most recent weeks.
  useEffect(() => {
    if (data && calRef.current) calRef.current.scrollLeft = calRef.current.scrollWidth;
  }, [data]);

  const monthLabels =
    data?.weeks.map((w, i) => {
      const first = w[0];
      const m = new Date(`${first.date}T00:00:00Z`).getUTCMonth();
      const prev = i > 0 ? new Date(`${data.weeks[i - 1][0].date}T00:00:00Z`).getUTCMonth() : -1;
      return m !== prev && i < data.weeks.length - 1 ? MONTHS[m] : '';
    }) ?? [];

  return (
    <div ref={ref} className="gh-activity">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h3 className="bento-title">
          {data ? (
            <>
              <span className="gh-accent">{data.total}</span> GitHub contributions in the last year
            </>
          ) : (
            'Code on GitHub'
          )}
        </h3>
        <a href={PROFILE} target="_blank" rel="noopener noreferrer" className="link-quiet inline-flex shrink-0 items-center gap-2 text-sm font-medium">
          <Github size={16} aria-hidden="true" />
          github.com/mdgousalishah
          <ArrowUpRight size={14} aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>

      {failed && (
        <p className="mt-6 text-sm text-muted">
          Live activity couldn't load right now. My code and recent commits are on{' '}
          <a href={PROFILE} target="_blank" rel="noopener noreferrer" className="link-quiet">
            GitHub
          </a>
          .
        </p>
      )}

      {!data && !failed && <div className="gh-skeleton mt-8" aria-hidden="true" />}

      {data && (
        <>
          <figure className="mt-8">
            <div ref={calRef} className="gh-cal-scroll" tabIndex={0} aria-label="Contribution calendar, scrollable">
              <div className="gh-cal" role="img" aria-label={`${data.total} GitHub contributions between ${fmtDate(data.weeks[0][0].date)} and ${fmtDate(data.weeks.at(-1)!.at(-1)!.date)}`}>
                <div className="gh-cal__months" aria-hidden="true">
                  {monthLabels.map((m, i) => (
                    <span key={i}>{m}</span>
                  ))}
                </div>
                <div className="gh-cal__grid" aria-hidden="true">
                  {data.weeks.map((week, wi) => (
                    <div key={wi} className="gh-cal__week" style={wi === 0 ? { justifyContent: 'flex-end' } : undefined}>
                      {week.map((d) => (
                        <span
                          key={d.date}
                          className="gh-cal__day"
                          data-level={d.level}
                          title={`${d.count === 0 ? 'No' : d.count} contribution${d.count === 1 ? '' : 's'} on ${fmtDate(d.date)}`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <figcaption className="mt-3 flex items-center justify-end gap-1.5 text-xs text-muted" aria-hidden="true">
              Less
              {[0, 1, 2, 3, 4].map((l) => (
                <span key={l} className="gh-cal__day" data-level={l} />
              ))}
              More
            </figcaption>
          </figure>

          {data.repos.length > 0 && (
            <>
              <h4 className="mt-10 text-sm font-medium text-ink-soft">Latest repositories</h4>
              <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.repos.map((r) => (
                  <li key={r.name} className="gh-repo">
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="gh-repo__name">
                      {r.name}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                    <p className="gh-repo__desc">{r.description || 'No description yet.'}</p>
                    <div className="gh-repo__meta">
                      {r.language && (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="gh-repo__lang" style={{ background: LANG_COLORS[r.language] ?? 'var(--muted)' }} aria-hidden="true" />
                          {r.language}
                        </span>
                      )}
                      <span>Updated {timeAgo(r.pushedAt)}</span>
                      {r.homepage && (
                        <a href={r.homepage} target="_blank" rel="noopener noreferrer" className="link-quiet ml-auto inline-flex items-center gap-1">
                          Live <ArrowUpRight size={12} aria-hidden="true" />
                          <span className="sr-only">site of {r.name} (opens in a new tab)</span>
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </div>
  );
}
