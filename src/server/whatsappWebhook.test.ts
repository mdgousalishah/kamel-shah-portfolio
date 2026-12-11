/**
 * Webhook tests — run with `npm run test:bot`.
 * Kapso is replaced by a fake fetch, so nothing is sent to WhatsApp.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { handleWhatsAppWebhook, type WebhookDeps } from './whatsappWebhook.js';
import { MemoryBookingStore } from '../features/whatsapp-bot/store.js';

const SECRET = 'test-webhook-secret';
const ENV = { KAPSO_API_KEY: 'test-key', KAPSO_WEBHOOK_SECRET: SECRET, KAPSO_PHONE_NUMBER_ID: '123456789012345' };
const NOW = () => new Date('2026-12-12T04:30:00Z'); // Sat 10:00 AM in India

type Sent = { url: string; headers: Record<string, string>; body: Record<string, any> };

function fakeKapso(status = 200) {
  const sent: Sent[] = [];
  const fetchFn = (async (url: string | URL | Request, init?: RequestInit) => {
    sent.push({ url: String(url), headers: init?.headers as Record<string, string>, body: JSON.parse(String(init?.body)) });
    return new Response(JSON.stringify({ messages: [{ id: 'wamid.out' }] }), { status });
  }) as typeof fetch;
  return { sent, fetchFn };
}

let counter = 0;
function event(message: Record<string, unknown>, overrides: Record<string, unknown> = {}) {
  counter += 1;
  return {
    message: { id: `wamid.in${counter}`, timestamp: '1765513800', kapso: { direction: 'inbound' }, ...message },
    conversation: { id: 'conv_1', phone_number: '+91 98000 00001', phone_number_id: ENV.KAPSO_PHONE_NUMBER_ID, kapso: { contact_name: 'Imran' } },
    is_new_conversation: false,
    phone_number_id: ENV.KAPSO_PHONE_NUMBER_ID,
    ...overrides,
  };
}

function signed(body: unknown, secret = SECRET, eventType = 'whatsapp.message.received') {
  const rawBody = JSON.stringify(body);
  const signature = createHmac('sha256', secret).update(rawBody).digest('hex');
  const headers: Record<string, string> = { 'x-webhook-signature': signature, 'x-webhook-event': eventType };
  return { method: 'POST', rawBody, header: (n: string) => headers[n.toLowerCase()] ?? null };
}

const text = (body: string) => ({ type: 'text', text: { body } });
const tap = (id: string) => ({ type: 'interactive', interactive: { type: 'button_reply', button_reply: { id, title: id } } });

test('GET is a readiness check that reveals no settings', async () => {
  assert.deepEqual((await handleWhatsAppWebhook({ method: 'GET', rawBody: '', header: () => null }, { env: {} })).body, {
    service: 'whatsapp-booking-bot',
    ready: false,
  });
  const ready = await handleWhatsAppWebhook({ method: 'GET', rawBody: '', header: () => null }, { env: ENV });
  assert.equal(ready.body.ready, true);
  assert.ok(!JSON.stringify(ready.body).includes('test-key'));
});

test('does nothing until it is configured', async () => {
  const { sent, fetchFn } = fakeKapso();
  const r = await handleWhatsAppWebhook(signed(event(text('hi'))), { env: {}, fetch: fetchFn });
  assert.equal(r.status, 503);
  assert.equal(sent.length, 0);
});

test('rejects missing or wrong signatures without sending anything', async () => {
  const { sent, fetchFn } = fakeKapso();
  const deps: WebhookDeps = { env: ENV, fetch: fetchFn, now: NOW, store: new MemoryBookingStore() };
  assert.equal((await handleWhatsAppWebhook(signed(event(text('hi')), 'wrong-secret'), deps)).status, 401);
  const unsigned = { method: 'POST', rawBody: JSON.stringify(event(text('hi'))), header: () => null };
  assert.equal((await handleWhatsAppWebhook(unsigned, deps)).status, 401);
  // Body changed after signing.
  const req = signed(event(text('hi')));
  assert.equal((await handleWhatsAppWebhook({ ...req, rawBody: req.rawBody.replace('hi', 'yo') }, deps)).status, 401);
  assert.equal(sent.length, 0);
});

test('replies to "hi" with the menu through Kapso', async () => {
  const { sent, fetchFn } = fakeKapso();
  const r = await handleWhatsAppWebhook(signed(event(text('hi'))), { env: ENV, fetch: fetchFn, now: NOW, store: new MemoryBookingStore() });
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { ok: true, processed: 1, sent: 1, failed: 0 });
  assert.equal(sent.length, 2, 'read receipt + menu');
  assert.equal(sent[0].body.status, 'read');
  const menu = sent[1];
  assert.equal(menu.url, 'https://api.kapso.ai/meta/whatsapp/v24.0/123456789012345/messages');
  assert.equal(menu.headers['X-API-Key'], 'test-key');
  assert.equal(menu.body.to, '919800000001');
  assert.equal(menu.body.type, 'interactive');
  assert.deepEqual(
    menu.body.interactive.action.buttons.map((b: any) => b.reply.id),
    ['book', 'prices', 'mine'],
  );
});

test('answers each WhatsApp message once, even when Kapso retries', async () => {
  const { sent, fetchFn } = fakeKapso();
  const deps: WebhookDeps = { env: ENV, fetch: fetchFn, now: NOW, store: new MemoryBookingStore() };
  const req = signed(event(text('hello')));
  await handleWhatsAppWebhook(req, deps);
  const again = await handleWhatsAppWebhook(req, deps);
  assert.equal(again.body.processed, 0);
  assert.equal(sent.length, 2);
});

test('ignores other events, other numbers and outbound echoes', async () => {
  const { sent, fetchFn } = fakeKapso();
  const deps: WebhookDeps = { env: ENV, fetch: fetchFn, now: NOW, store: new MemoryBookingStore() };
  assert.deepEqual((await handleWhatsAppWebhook(signed(event(text('hi')), SECRET, 'whatsapp.message.delivered'), deps)).body, {
    ignored: 'whatsapp.message.delivered',
  });
  assert.equal((await handleWhatsAppWebhook(signed(event(text('hi'), { phone_number_id: '999' })), deps)).body.processed, 0);
  const outbound = event(text('hi'));
  (outbound.message as any).kapso.direction = 'outbound';
  assert.equal((await handleWhatsAppWebhook(signed(outbound), deps)).body.processed, 0);
  assert.equal(sent.length, 0);
});

test('books an appointment end to end over WhatsApp, using the WhatsApp profile name', async () => {
  const { sent, fetchFn } = fakeKapso();
  const store = new MemoryBookingStore();
  const deps: WebhookDeps = { env: ENV, fetch: fetchFn, now: NOW, store };
  for (const id of ['book', 'svc|haircut', 'day|haircut|2026-12-13', 'part|haircut|2026-12-13|e', 'slot|haircut|2026-12-13|16:30']) {
    assert.equal((await handleWhatsAppWebhook(signed(event(tap(id))), deps)).status, 200);
  }
  const summary = sent[sent.length - 1].body;
  assert.match(summary.interactive.body.text, /Imran/);
  await handleWhatsAppWebhook(signed(event(tap('ok|haircut|2026-12-13|16:30'))), deps);
  const bookings = await store.listForCustomer('salon', '919800000001');
  assert.equal(bookings.length, 1);
  assert.equal(bookings[0].customerName, 'Imran');
  assert.match(sent[sent.length - 1].body.interactive.body.text, /Booked!/);
});

test('media messages get a polite text reply', async () => {
  const { sent, fetchFn } = fakeKapso();
  await handleWhatsAppWebhook(signed(event({ type: 'image', image: { id: 'm1' } })), { env: ENV, fetch: fetchFn, now: NOW });
  assert.equal(sent[1].body.type, 'text');
  assert.match(sent[1].body.text.body, /only read text/);
});

test('a Kapso error is reported but still acknowledged (no duplicate retries)', async () => {
  const { fetchFn } = fakeKapso(500);
  const original = console.error;
  console.error = () => {};
  try {
    const r = await handleWhatsAppWebhook(signed(event(text('hi'))), { env: ENV, fetch: fetchFn, now: NOW, store: new MemoryBookingStore() });
    assert.equal(r.status, 200);
    assert.equal(r.body.failed, 1);
  } finally {
    console.error = original;
  }
});

test('refuses a non-https Kapso host', async () => {
  const { sent, fetchFn } = fakeKapso();
  const r = await handleWhatsAppWebhook(signed(event(text('hi'))), {
    env: { ...ENV, KAPSO_API_BASE_URL: 'http://api.kapso.ai' },
    fetch: fetchFn,
  });
  assert.equal(r.status, 500);
  assert.equal(sent.length, 0);
});
