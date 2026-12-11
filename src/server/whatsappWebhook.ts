/**
 * WhatsApp booking bot — webhook logic (used by the Vercel function api/whatsapp.ts).
 *
 * Kapso (a Meta Business Partner) forwards every WhatsApp message sent to the business number
 * to POST /api/whatsapp. This module checks Kapso's signature, runs the booking engine and
 * sends the replies back through Kapso's WhatsApp Cloud API proxy.
 *
 * Environment variables (Vercel → Project → Settings → Environment Variables):
 *   KAPSO_API_KEY          required — API key from app.kapso.ai
 *   KAPSO_WEBHOOK_SECRET   required — secret_key of the phone-number webhook in Kapso
 *   KAPSO_PHONE_NUMBER_ID  optional — only answer messages sent to this number
 *   KAPSO_API_BASE_URL     optional — defaults to https://api.kapso.ai
 *   WHATSAPP_BOT_BUSINESS  optional — salon | clinic | coaching (defaults to salon)
 *
 * Until KAPSO_API_KEY and KAPSO_WEBHOOK_SECRET are set, the endpoint answers 503 and sends nothing.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import { handleMessage } from '../features/whatsapp-bot/engine.js';
import { getBusiness } from '../features/whatsapp-bot/businesses.js';
import { MemoryBookingStore } from '../features/whatsapp-bot/store.js';
import { fromCloudApiMessage, toCloudApiMessage } from '../features/whatsapp-bot/whatsappPayload.js';
import type { BookingStore, ConversationState, OutMessage } from '../features/whatsapp-bot/types.js';

export interface WebhookRequest {
  method: string;
  header: (name: string) => string | null | undefined;
  rawBody: string;
}

export interface WebhookResult {
  status: number;
  body: Record<string, unknown>;
}

export interface WebhookDeps {
  fetch?: typeof fetch;
  now?: () => Date;
  store?: BookingStore;
  env?: Record<string, string | undefined>;
}

const MAX_BODY_BYTES = 256 * 1024;
/** Kapso expects 200 OK within 10 seconds; stop sending well before that. */
const SEND_BUDGET_MS = 8_000;
const REQUEST_TIMEOUT_MS = 4_000;
const GRAPH_VERSION = 'v24.0';

// Per-instance memory. Serverless instances restart, which only resets these;
// every button id carries its own context, and bookings belong in a database for real clients.
const defaultStore = new MemoryBookingStore();
const conversations = new Map<string, ConversationState>();
const seenMessages = new Map<string, number>();

function remember<K, V>(map: Map<K, V>, key: K, value: V, limit: number) {
  map.delete(key);
  map.set(key, value);
  if (map.size > limit) map.delete(map.keys().next().value as K);
}

function signatureIsValid(rawBody: string, signature: string | null | undefined, secret: string): boolean {
  if (!signature || !/^[0-9a-f]{64}$/i.test(signature.trim())) return false;
  const expected = createHmac('sha256', secret).update(Buffer.from(rawBody, 'utf8')).digest();
  const given = Buffer.from(signature.trim(), 'hex');
  return given.length === expected.length && timingSafeEqual(given, expected);
}

interface ReceivedEvent {
  message?: { id?: unknown; type?: unknown; kapso?: { direction?: unknown } } & Record<string, unknown>;
  conversation?: { phone_number?: unknown; phone_number_id?: unknown; kapso?: { contact_name?: unknown } };
  phone_number_id?: unknown;
}

/** Kapso may batch messages (buffering). Accept a single event, an array, or { data: [...] }. */
function eventsFrom(payload: unknown): ReceivedEvent[] {
  if (Array.isArray(payload)) return payload as ReceivedEvent[];
  if (payload && typeof payload === 'object') {
    const data = (payload as { data?: unknown }).data;
    if (Array.isArray(data)) return data as ReceivedEvent[];
    return [payload as ReceivedEvent];
  }
  return [];
}

export async function handleWhatsAppWebhook(req: WebhookRequest, deps: WebhookDeps = {}): Promise<WebhookResult> {
  const env = deps.env ?? process.env;
  const apiKey = env.KAPSO_API_KEY?.trim();
  const secret = env.KAPSO_WEBHOOK_SECRET?.trim();
  const configured = Boolean(apiKey && secret);

  if (req.method === 'GET') {
    // Health check only — never reveals any configuration values.
    return { status: 200, body: { service: 'whatsapp-booking-bot', ready: configured } };
  }
  if (req.method !== 'POST') return { status: 405, body: { error: 'Method not allowed.' } };
  if (!configured) return { status: 503, body: { error: 'WhatsApp bot is not configured yet.' } };
  if (Buffer.byteLength(req.rawBody, 'utf8') > MAX_BODY_BYTES) return { status: 413, body: { error: 'Payload too large.' } };

  // 1. Only Kapso can trigger replies: verify the HMAC-SHA256 signature over the raw body.
  if (!signatureIsValid(req.rawBody, req.header('x-webhook-signature'), secret!)) {
    return { status: 401, body: { error: 'Invalid signature.' } };
  }

  // 2. Only new inbound messages need a reply. Acknowledge everything else so Kapso doesn't retry.
  const eventType = req.header('x-webhook-event');
  if (eventType && eventType !== 'whatsapp.message.received') return { status: 200, body: { ignored: eventType } };

  let payload: unknown;
  try {
    payload = JSON.parse(req.rawBody);
  } catch {
    return { status: 400, body: { error: 'Invalid JSON.' } };
  }

  const business = getBusiness(env.WHATSAPP_BOT_BUSINESS?.trim() || 'salon') ?? getBusiness('salon')!;
  const store = deps.store ?? defaultStore;
  const now = deps.now ?? (() => new Date());
  const doFetch = deps.fetch ?? fetch;
  // The API host comes only from configuration, never from received data.
  const baseUrl = (env.KAPSO_API_BASE_URL?.trim() || 'https://api.kapso.ai').replace(/\/+$/, '');
  if (!baseUrl.startsWith('https://')) return { status: 500, body: { error: 'KAPSO_API_BASE_URL must use https.' } };
  const onlyNumber = env.KAPSO_PHONE_NUMBER_ID?.trim();
  const startedAt = Date.now();

  const send = async (phoneNumberId: string, body: Record<string, unknown>): Promise<boolean> => {
    if (Date.now() - startedAt > SEND_BUDGET_MS) return false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const res = await doFetch(`${baseUrl}/meta/whatsapp/${GRAPH_VERSION}/${encodeURIComponent(phoneNumberId)}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-API-Key': apiKey! },
        body: JSON.stringify(body),
        redirect: 'error',
        signal: controller.signal,
      });
      if (!res.ok) {
        const detail = (await res.text().catch(() => '')).slice(0, 300);
        console.error(`[WhatsAppBot] Kapso send failed (${res.status}): ${detail}`);
      }
      return res.ok;
    } catch (error) {
      console.error('[WhatsAppBot] Kapso send error:', error instanceof Error ? error.message : error);
      return false;
    } finally {
      clearTimeout(timer);
    }
  };

  let processed = 0;
  let sent = 0;
  let failed = 0;

  for (const event of eventsFrom(payload)) {
    const message = event.message;
    const messageId = typeof message?.id === 'string' ? message.id : undefined;
    const phoneNumberId = String(event.phone_number_id ?? event.conversation?.phone_number_id ?? '');
    const from = String(event.conversation?.phone_number ?? '').replace(/\D/g, '');

    if (!message || !messageId || !phoneNumberId || !from) continue;
    if (message.kapso?.direction && message.kapso.direction !== 'inbound') continue;
    if (onlyNumber && phoneNumberId !== onlyNumber) continue;
    // Retries and duplicates: answer each WhatsApp message once.
    if (seenMessages.has(messageId)) continue;
    remember(seenMessages, messageId, Date.now(), 5_000);
    processed += 1;

    // Read receipt + typing indicator while the reply is prepared (best effort).
    await send(phoneNumberId, { messaging_product: 'whatsapp', status: 'read', message_id: messageId, typing_indicator: { type: 'text' } });

    const inbound = fromCloudApiMessage(message);
    let replies: OutMessage[];
    if (!inbound) {
      replies = [{ kind: 'text', body: 'Sorry, I can only read text and button taps here. Type *hi* to see the menu.' }];
    } else {
      const key = `${business.id}:${from}`;
      const contactName = event.conversation?.kapso?.contact_name;
      const result = await handleMessage({
        business,
        store,
        state: conversations.get(key) ?? {},
        inbound,
        customer: { id: from, profileName: typeof contactName === 'string' && contactName.trim() ? contactName.trim().slice(0, 40) : undefined },
        now: now(),
      });
      remember(conversations, key, result.state, 5_000);
      replies = result.replies;
      if (result.booking) console.log(`[WhatsAppBot] Booking ${result.booking.action}: ${result.booking.booking.ref}`);
    }

    // Replies go out in order, so the conversation reads correctly on the phone.
    for (const reply of replies) {
      if (await send(phoneNumberId, toCloudApiMessage(reply, from))) sent += 1;
      else failed += 1;
    }
  }

  // Always 200 after a verified delivery: a retry would only repeat messages that already went out.
  return { status: 200, body: { ok: true, processed, sent, failed } };
}
