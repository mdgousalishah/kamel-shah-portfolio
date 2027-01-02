/**
 * Shared plumbing for the JSON POST endpoints (/api/chat, /api/contact, /api/resume).
 * Written with plain Node APIs, so the same handler runs as a Vercel function,
 * inside Vite's dev/preview server and on Express.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';

export type ApiRequest = IncomingMessage & { body?: unknown };
export interface ApiResult { status: number; body: Record<string, unknown> }

const MAX_BODY_BYTES = 16 * 1024;

export function sendJson(res: ServerResponse, status: number, body: unknown) {
  if (res.headersSent) return;
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

/** The parsed JSON body, or undefined when it is missing, invalid or too large. */
async function readJsonBody(req: ApiRequest): Promise<unknown> {
  if (Number(req.headers['content-length'] ?? 0) > MAX_BODY_BYTES) return undefined;
  try {
    // Vercel pre-parses JSON into req.body (its getter throws on invalid JSON).
    const parsed = req.body;
    if (parsed !== undefined) return typeof parsed === 'string' ? JSON.parse(parsed) : parsed;

    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req) {
      size += (chunk as Buffer).length;
      if (size > MAX_BODY_BYTES) return undefined;
      chunks.push(chunk as Buffer);
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return undefined;
  }
}

/** Vercel overwrites x-forwarded-for with the real client address, so visitors can't fake it there. */
function clientIdOf(req: ApiRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  return (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown';
}

export function createJsonPostHandler(
  handle: (body: unknown, clientId: string) => Promise<ApiResult>,
  { name, failMessage }: { name: string; failMessage: string },
) {
  return async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return sendJson(res, 405, { error: 'Method not allowed.' });
    }
    // Requiring JSON means another website can't make a visitor's browser post here:
    // a cross-site JSON request needs CORS permission, which this API never gives.
    if (!/^application\/json\b/i.test(req.headers['content-type'] ?? '')) {
      return sendJson(res, 415, { error: 'Please send JSON.' });
    }
    try {
      const { status, body } = await handle(await readJsonBody(req), clientIdOf(req));
      if (status === 429) res.setHeader('Retry-After', '60');
      sendJson(res, status, body);
    } catch (err) {
      // Never let an error escape an async handler: it would crash the dev server.
      console.error(`[${name}] Unexpected error:`, err);
      sendJson(res, 500, { error: failMessage });
    }
  };
}
