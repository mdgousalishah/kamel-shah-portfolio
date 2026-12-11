/**
 * Engine tests — run with `npm run test:bot`.
 * Uses Node's built-in test runner; no extra packages.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleMessage } from './engine.js';
import { DEMO_BUSINESSES } from './businesses.js';
import { MemoryBookingStore } from './store.js';
import { fromCloudApiMessage, toCloudApiMessage } from './whatsappPayload.js';
import type { BotResult, Business, ConversationState, Customer, Inbound, OutMessage } from './types.js';

const salon = DEMO_BUSINESSES.find((b) => b.id === 'salon')!;
const clinic = DEMO_BUSINESSES.find((b) => b.id === 'clinic')!;

// Saturday 12 Dec 2026, 10:00 AM in India (04:30 UTC).
const SAT_10AM = new Date('2026-12-12T04:30:00Z');

/** Every message must fit WhatsApp's limits, or the Cloud API rejects it. */
function assertWhatsAppLimits(message: OutMessage) {
  if (message.kind === 'text') {
    assert.ok(message.body.length <= 4096);
    return;
  }
  assert.ok(message.body.length <= 1024, 'body ≤ 1024');
  if (message.header) assert.ok(message.header.length <= 60, 'header ≤ 60');
  if (message.footer) assert.ok(message.footer.length <= 60, `footer ≤ 60: ${message.footer}`);
  if (message.kind === 'buttons') {
    assert.ok(message.buttons.length >= 1 && message.buttons.length <= 3, '1–3 buttons');
    for (const b of message.buttons) {
      assert.ok(b.title.length <= 20, `button title ≤ 20: "${b.title}"`);
      assert.ok(b.id.length <= 256);
    }
    assert.equal(new Set(message.buttons.map((b) => b.id)).size, message.buttons.length, 'unique button ids');
  } else {
    assert.ok(message.button.length <= 20, 'list button ≤ 20');
    const rows = message.sections.flatMap((s) => s.rows);
    assert.ok(rows.length >= 1 && rows.length <= 10, `1–10 rows (got ${rows.length})`);
    for (const r of rows) {
      assert.ok(r.title.length <= 24, `row title ≤ 24: "${r.title}"`);
      assert.ok((r.description ?? '').length <= 72, 'row description ≤ 72');
      assert.ok(r.id.length <= 200);
    }
  }
}

function makeChat(business: Business, customer: Customer, store = new MemoryBookingStore(() => 0.5), now = SAT_10AM) {
  let state: ConversationState = {};
  const send = async (inbound: Inbound): Promise<BotResult> => {
    const result = await handleMessage({ business, store, state, inbound, customer, now });
    state = result.state;
    result.replies.forEach(assertWhatsAppLimits);
    return result;
  };
  return {
    store,
    say: (text: string) => send({ kind: 'text', text }),
    tap: (id: string) => send({ kind: 'reply', id }),
  };
}

const last = (r: BotResult) => r.replies[r.replies.length - 1];
const choiceIds = (m: OutMessage) =>
  m.kind === 'buttons' ? m.buttons.map((b) => b.id) : m.kind === 'list' ? m.sections.flatMap((s) => s.rows.map((r) => r.id)) : [];

/** Walks the booking flow and returns the id of the first offered slot for that day. */
async function firstSlotId(chat: ReturnType<typeof makeChat>, serviceId: string, date: string) {
  let m = last(await chat.tap(`day|${serviceId}|${date}`));
  if (m.kind === 'buttons') m = last(await chat.tap(m.buttons[0].id));
  const slot = choiceIds(m).find((id) => id.startsWith('slot|'));
  assert.ok(slot, 'a slot is offered');
  return slot!;
}

test('greeting shows the main menu', async () => {
  const chat = makeChat(salon, { id: 'c1' });
  const m = last(await chat.say('Hi'));
  assert.equal(m.kind, 'buttons');
  assert.deepEqual(choiceIds(m), ['book', 'prices', 'mine']);
});

test('full booking flow asks for a name, confirms, and stores the booking', async () => {
  const chat = makeChat(salon, { id: 'c1' });
  const services = last(await chat.tap('book'));
  assert.ok(choiceIds(services).includes('svc|haircut'));

  const days = last(await chat.tap('svc|haircut'));
  const dayIds = choiceIds(days);
  assert.equal(dayIds[0], 'day|haircut|2026-12-12', 'today is offered while slots remain');
  assert.ok(!dayIds.some((id) => id.endsWith('2026-12-15')), 'Tuesday (closed) is never offered');
  assert.equal(dayIds.length, salon.daysAhead);

  const slotId = await firstSlotId(chat, 'haircut', '2026-12-12');
  assert.equal(slotId, 'slot|haircut|2026-12-12|10:30', 'first slot respects the 30-minute lead time');

  const ask = last(await chat.tap(slotId));
  assert.equal(ask.kind, 'text');
  assert.match((ask as { body: string }).body, /What name/);

  const summary = last(await chat.say('Ayesha Khan'));
  assert.equal(summary.kind, 'buttons');
  assert.match(summary.body, /Ayesha Khan/);
  assert.equal(choiceIds(summary)[0], 'ok|haircut|2026-12-12|10:30');

  const done = await chat.tap('ok|haircut|2026-12-12|10:30');
  assert.equal(done.booking?.action, 'created');
  assert.equal(done.booking?.booking.customerName, 'Ayesha Khan');
  assert.match(last(done).body as string, /VS-\d{4}/);
  assert.equal((await chat.store.listForCustomer('salon', 'c1')).length, 1);
});

test('WhatsApp profile name skips the name question', async () => {
  const chat = makeChat(salon, { id: '919800000001', profileName: 'Imran' });
  const m = last(await chat.tap('slot|haircut|2026-12-13|11:00'));
  assert.equal(m.kind, 'buttons');
  assert.match(m.body, /Imran/);
});

test('capacity is respected: a third booking for the same salon slot is refused', async () => {
  const store = new MemoryBookingStore();
  for (const id of ['a', 'b']) {
    const chat = makeChat(salon, { id, profileName: id }, store);
    assert.equal((await chat.tap('ok|haircut|2026-12-13|11:00')).booking?.action, 'created');
  }
  const third = makeChat(salon, { id: 'c', profileName: 'c' }, store);
  const r = await third.tap('ok|haircut|2026-12-13|11:00');
  assert.equal(r.booking, undefined);
  assert.match((r.replies[0] as { body: string }).body, /just taken/);
  // And 11:00 is no longer offered to anyone.
  let m = last(await third.tap('day|haircut|2026-12-13'));
  if (m.kind === 'buttons') m = last(await third.tap(m.buttons[0].id));
  assert.ok(!choiceIds(m).includes('slot|haircut|2026-12-13|11:00'));
});

test('longer services cannot overlap a booked slot', async () => {
  const store = new MemoryBookingStore();
  const a = makeChat(clinic, { id: 'a', profileName: 'A' }, store);
  assert.equal((await a.tap('ok|consult|2026-12-14|11:00')).booking?.action, 'created');
  const b = makeChat(clinic, { id: 'b', profileName: 'B' }, store);
  // A 45-minute cleaning at 10:30 would run until 11:15 and clash with the 11:00 consult.
  const r = await b.tap('ok|cleaning|2026-12-14|10:30');
  assert.equal(r.booking, undefined);
});

test('clinic split shift: no slots over lunch, and services end before closing', async () => {
  const chat = makeChat(clinic, { id: 'c1' });
  let m = last(await chat.tap('day|cleaning|2026-12-14'));
  assert.equal(m.kind, 'buttons', 'morning and evening are offered as a choice');
  const all: string[] = [];
  for (const id of choiceIds(m)) all.push(...choiceIds(last(await chat.tap(id))));
  const times = all.map((id) => id.split('|')[3]);
  assert.ok(times.includes('12:30') && !times.includes('13:00'), '45-min cleaning must end by 1:30 PM');
  assert.ok(!times.some((t) => t > '13:00' && t < '17:00'), 'nothing over lunch');
  assert.ok(times.includes('17:00'));
});

test('late at night, today is not offered (time zone is India, not the server)', async () => {
  // 19:40 UTC = 1:10 AM on Sunday 13 Dec in India.
  const chat = makeChat(salon, { id: 'c1' }, new MemoryBookingStore(), new Date('2026-12-12T19:40:00Z'));
  const ids = choiceIds(last(await chat.tap('svc|haircut')));
  assert.equal(ids[0], 'day|haircut|2026-12-13');
  // 7:45 PM in India: the last 30-minute salon slot (7:30 PM) has passed the lead time.
  const evening = makeChat(salon, { id: 'c2' }, new MemoryBookingStore(), new Date('2026-12-12T14:15:00Z'));
  assert.ok(!choiceIds(last(await evening.tap('svc|haircut'))).includes('day|haircut|2026-12-12'));
});

test('tampered or expired button ids are rejected safely', async () => {
  const chat = makeChat(salon, { id: 'c1', profileName: 'X' });
  for (const id of ['ok|haircut|2020-01-01|10:00', 'ok|haircut|2026-12-13|10:15', 'ok|nope|2026-12-13|10:00', 'ok|haircut|2026-12-15|10:00', 'slot|haircut|bad|date']) {
    const r = await chat.tap(id);
    assert.equal(r.booking, undefined, id);
    assert.deepEqual(choiceIds(last(r)), ['book', 'prices', 'mine'], id);
  }
});

test('customers can view and cancel only their own bookings', async () => {
  const store = new MemoryBookingStore();
  const owner = makeChat(salon, { id: 'owner', profileName: 'Owner' }, store);
  const created = (await owner.tap('ok|spa|2026-12-13|12:00')).booking!.booking;

  const other = makeChat(salon, { id: 'other', profileName: 'Other' }, store);
  const denied = await other.tap(`cxlok|${created.id}`);
  assert.equal(denied.booking, undefined);
  assert.equal((await store.get(created.id))?.status, 'confirmed');

  const mine = last(await owner.say('my booking'));
  assert.ok(choiceIds(mine).includes(`cxl|${created.id}`));
  const ask = last(await owner.tap(`cxl|${created.id}`));
  assert.deepEqual(choiceIds(ask), [`cxlok|${created.id}`, 'mine']);
  const cancelled = await owner.tap(`cxlok|${created.id}`);
  assert.equal(cancelled.booking?.action, 'cancelled');
  assert.equal((await store.get(created.id))?.status, 'cancelled');
  assert.match(last(await owner.say('cancel')).body as string, /no upcoming bookings/);
});

test('confirming twice does not double-book', async () => {
  const chat = makeChat(salon, { id: 'c1', profileName: 'Sara' });
  assert.equal((await chat.tap('ok|facial|2026-12-13|15:00')).booking?.action, 'created');
  const again = await chat.tap('ok|facial|2026-12-13|15:00');
  assert.equal(again.booking, undefined);
  assert.match(last(again).body as string, /already booked/);
  assert.equal((await chat.store.listForCustomer('salon', 'c1')).length, 1);
});

test('typed messages in English and Hinglish are understood', async () => {
  const chat = makeChat(salon, { id: 'c1' });
  assert.ok(choiceIds(last(await chat.say('Haircut chahiye kal'))).every((id) => id.startsWith('day|haircut|')));
  assert.match(last(await chat.say('price kitna hai?')).body as string, /Services & prices/);
  assert.match(last(await chat.say('Address kahan hai')).body as string, /Station Road/);
  assert.deepEqual(choiceIds(last(await chat.say('appointment book karna hai'))).length, salon.services.length);
  assert.match(last(await chat.say('asdfgh')).body as string, /didn’t catch that/);
});

test('an invalid name is asked again; "menu" escapes the name question', async () => {
  const chat = makeChat(salon, { id: 'c1' });
  await chat.tap('slot|haircut|2026-12-13|11:00');
  assert.match(last(await chat.say('123456789')).body as string, /type just your name/);
  assert.deepEqual(choiceIds(last(await chat.say('menu'))), ['book', 'prices', 'mine']);
});

test('converts messages to and from the WhatsApp Cloud API format', () => {
  const list = toCloudApiMessage(
    { kind: 'list', body: 'Pick', button: 'Choose', sections: [{ title: 'S', rows: [{ id: 'x', title: 'X', description: 'd' }] }] },
    '919800000001',
  ) as { type: string; interactive: { type: string; action: { sections: { rows: unknown[] }[] } } };
  assert.equal(list.type, 'interactive');
  assert.equal(list.interactive.type, 'list');
  assert.deepEqual(list.interactive.action.sections[0].rows[0], { id: 'x', title: 'X', description: 'd' });

  assert.deepEqual(fromCloudApiMessage({ type: 'text', text: { body: 'hi' } }), { kind: 'text', text: 'hi' });
  assert.deepEqual(fromCloudApiMessage({ type: 'interactive', interactive: { type: 'list_reply', list_reply: { id: 'svc|spa', title: 'Hair spa' } } }), {
    kind: 'reply',
    id: 'svc|spa',
    title: 'Hair spa',
  });
  assert.deepEqual(fromCloudApiMessage({ type: 'interactive', interactive: { type: 'button_reply', button_reply: { id: 'book', title: 'Book' } } }), {
    kind: 'reply',
    id: 'book',
    title: 'Book',
  });
  assert.equal(fromCloudApiMessage({ type: 'image', image: { id: '1' } }), undefined);
});
