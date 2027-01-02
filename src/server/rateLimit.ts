/**
 * Best-effort, in-memory rate limit shared by the API handlers.
 * Each serverless instance counts separately, so this slows abuse down rather than stopping it;
 * a Vercel Firewall rule is the place for a hard limit.
 */
export function createRateLimiter({ max, windowMs, maxKeys = 2_000 }: { max: number; windowMs: number; maxKeys?: number }) {
  const seen = new Map<string, { startedAt: number; count: number }>();

  /** Counts one request and returns true when the client is over the limit. */
  return function isLimited(key: string, now = Date.now()): boolean {
    const entry = seen.get(key);
    if (entry && now - entry.startedAt < windowMs) {
      entry.count += 1;
      return entry.count > max;
    }
    seen.delete(key); // re-insert at the end, so the map stays ordered oldest first
    seen.set(key, { startedAt: now, count: 1 });
    if (seen.size > maxKeys) seen.delete(seen.keys().next().value as string);
    return false;
  };
}
