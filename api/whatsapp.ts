/**
 * Vercel serverless function — /api/whatsapp
 *
 * Webhook for the WhatsApp booking bot. Point a Kapso phone-number webhook
 * (event: whatsapp.message.received, payload version v2, buffering off) at
 * https://<your-domain>/api/whatsapp and set the variables listed in
 * src/server/whatsappWebhook.ts. GET returns a simple readiness check.
 *
 * Uses the Web Request/Response signature so the raw body is available
 * for signature verification before it is parsed.
 */
// The .js extension is required for Node ESM on Vercel; TypeScript and Vite map it to the .ts source.
import { handleWhatsAppWebhook } from '../src/server/whatsappWebhook.js';

export default {
  async fetch(request: Request): Promise<Response> {
    let result;
    try {
      const rawBody = request.method === 'POST' ? await request.text() : '';
      result = await handleWhatsAppWebhook({
        method: request.method,
        header: (name) => request.headers.get(name),
        rawBody,
      });
    } catch (error) {
      console.error('[WhatsAppBot] Unexpected error:', error instanceof Error ? error.message : error);
      result = { status: 500, body: { error: 'Unexpected error.' } };
    }
    return Response.json(result.body, { status: result.status, headers: { 'Cache-Control': 'no-store' } });
  },
};
