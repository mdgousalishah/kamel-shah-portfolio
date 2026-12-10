/**
 * Vercel serverless function — GET /api/github
 * Returns the portfolio owner's public GitHub contribution calendar and latest repos.
 * Cached at Vercel's edge for 6 hours, so GitHub is contacted only a few times a day.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
// The .js extension is required for Node ESM on Vercel; TypeScript and Vite map it to the .ts source.
import { getGithubActivity } from '../src/server/githubCore.js';

export default async function handler(_req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const data = await getGithubActivity();
    res.statusCode = 200;
    res.setHeader('Cache-Control', 'public, s-maxage=21600, stale-while-revalidate=86400');
    res.end(JSON.stringify(data));
  } catch (error) {
    console.error('GitHub activity error:', error);
    res.statusCode = 502;
    res.setHeader('Cache-Control', 'public, s-maxage=300');
    res.end(JSON.stringify({ error: 'GitHub activity is unavailable right now.' }));
  }
}
