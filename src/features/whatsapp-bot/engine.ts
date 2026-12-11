/**
 * WhatsApp booking bot — conversation engine.
 *
 * One function, `handleMessage`, takes what the customer sent and returns the replies.
 * The website demo calls it in the browser; api/whatsapp.ts calls it for real WhatsApp
 * messages and sends the replies through the WhatsApp Cloud API (via Kapso).
 *
 * Customers mostly tap buttons and list rows instead of typing, which keeps bookings
 * accurate in any language. Each button id carries its own context
 * (e.g. "slot|haircut|2026-12-13|16:30"), so the flow survives serverless restarts.
 */
import type {
  BotResult,
  Booking,
  BookingStore,
  Business,
  Choice,
  ConversationState,
  Customer,
  Inbound,
  OutMessage,
  Service,
} from './types.js';
import {
  addDays,
  daysBetween,
  formatDate,
  formatPrice,
  formatTime,
  fromMinutes,
  isValidDate,
  isValidTime,
  localNow,
  toMinutes,
  weekday,
} from './time.js';

export interface HandleArgs {
  business: Business;
  store: BookingStore;
  state: ConversationState;
  inbound: Inbound;
  customer: Customer;
  now: Date;
}

type Part = 'm' | 'a' | 'e';
const PARTS: Record<Part, { label: string; from: number; to: number }> = {
  m: { label: 'Morning', from: 0, to: 12 * 60 },
  a: { label: 'Afternoon', from: 12 * 60, to: 16 * 60 },
  e: { label: 'Evening', from: 16 * 60, to: 24 * 60 },
};

const DAY_NAMES_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const BTN = {
  book: { id: 'book', title: 'Book appointment' },
  prices: { id: 'prices', title: 'Services & prices' },
  mine: { id: 'mine', title: 'My booking' },
  info: { id: 'info', title: 'Timings & address' },
  menu: { id: 'menu', title: 'Main menu' },
} satisfies Record<string, Choice>;

// ── Availability ────────────────────────────────────────────────────────────

function hoursLabel(business: Business): string {
  return business.hours.map((w) => `${formatTime(w.start)}–${formatTime(w.end)}`).join(' & ');
}

function closedLabel(business: Business): string {
  if (business.closedDays.length === 0) return 'Open every day';
  return `Closed on ${business.closedDays.map((d) => DAY_NAMES_LONG[d]).join(', ')}`;
}

/** The upcoming open days customers may book (today included when open). */
function bookableDays(business: Business, now: Date): string[] {
  const today = localNow(now, business.utcOffsetMinutes).date;
  const days: string[] = [];
  for (let offset = 0; days.length < business.daysAhead && offset < business.daysAhead + 14; offset += 1) {
    const date = addDays(today, offset);
    if (!business.closedDays.includes(weekday(date))) days.push(date);
  }
  return days;
}

function slotStarts(business: Business, service: Service): number[] {
  const starts: number[] = [];
  for (const window of business.hours) {
    const end = toMinutes(window.end);
    for (let t = toMinutes(window.start); t + service.minutes <= end; t += business.slotStep) starts.push(t);
  }
  return starts;
}

function overlaps(start: number, minutes: number, booking: Booking): boolean {
  const bStart = toMinutes(booking.time);
  return start < bStart + booking.minutes && bStart < start + minutes;
}

async function freeSlots(business: Business, store: BookingStore, service: Service, date: string, now: Date): Promise<number[]> {
  const local = localNow(now, business.utcOffsetMinutes);
  if (!bookableDays(business, now).includes(date)) return [];
  const booked = (await store.listForDay(business.id, date)).filter((b) => b.status === 'confirmed');
  const earliest = date === local.date ? local.minutes + business.leadMinutes : -1;
  return slotStarts(business, service).filter(
    (t) => t >= earliest && booked.filter((b) => overlaps(t, service.minutes, b)).length < business.capacity,
  );
}

function partOf(minutes: number): Part {
  return minutes < PARTS.m.to ? 'm' : minutes < PARTS.a.to ? 'a' : 'e';
}

function dayHint(date: string, now: Date, business: Business): string {
  const diff = daysBetween(localNow(now, business.utcOffsetMinutes).date, date);
  return diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : DAY_NAMES_LONG[weekday(date)];
}

// ── Messages ────────────────────────────────────────────────────────────────

function menu(business: Business, intro?: string): OutMessage {
  return {
    kind: 'buttons',
    header: `${business.emoji} ${business.name}`,
    body: `${intro ?? business.greeting}\n\nWhat would you like to do?`,
    footer: `${hoursLabel(business)} · ${closedLabel(business)}`.slice(0, 60),
    buttons: [BTN.book, BTN.prices, BTN.mine],
  };
}

function serviceList(business: Business): OutMessage {
  return {
    kind: 'list',
    body: 'Which service would you like to book?',
    button: 'Choose service',
    sections: [
      {
        title: 'Services',
        rows: business.services.slice(0, 10).map((s) => ({
          id: `svc|${s.id}`,
          title: s.name,
          description: `${formatPrice(s.price)} · ${s.minutes} min`,
        })),
      },
    ],
  };
}

function prices(business: Business): OutMessage {
  const lines = business.services.map((s) => `• ${s.name} — ${formatPrice(s.price)} (${s.minutes} min)`);
  return {
    kind: 'buttons',
    body: `*Services & prices*\n\n${lines.join('\n')}\n\nWant to book one?`,
    buttons: [BTN.book, BTN.info, BTN.menu],
  };
}

function info(business: Business): OutMessage {
  return {
    kind: 'buttons',
    body: `📍 ${business.address}\n🕒 ${hoursLabel(business)}\n🚫 ${closedLabel(business)}`,
    buttons: [BTN.book, BTN.prices, BTN.menu],
  };
}

async function dayList(business: Business, store: BookingStore, service: Service, now: Date, intro?: string): Promise<OutMessage> {
  const rows: Choice[] = [];
  for (const date of bookableDays(business, now)) {
    const free = (await freeSlots(business, store, service, date, now)).length;
    if (free > 0) {
      rows.push({
        id: `day|${service.id}|${date}`,
        title: formatDate(date),
        description: `${dayHint(date, now, business)} · ${free} slot${free === 1 ? '' : 's'} free`,
      });
    }
  }
  if (rows.length === 0) {
    return menu(business, `Sorry, ${service.name} is fully booked for the next few days. Please check again soon.`);
  }
  return {
    kind: 'list',
    body: `${intro ? `${intro}\n\n` : ''}*${service.name}* · ${formatPrice(service.price)} · ${service.minutes} min\n\nWhich day suits you?`,
    button: 'Choose day',
    sections: [{ title: 'Available days', rows: rows.slice(0, 10) }],
  };
}

function slotList(service: Service, date: string, part: Part, slots: number[]): OutMessage {
  const rows = slots.slice(0, 10).map((t) => ({
    id: `slot|${service.id}|${date}|${fromMinutes(t)}`,
    title: formatTime(fromMinutes(t)),
    description: `${service.name} until ${formatTime(fromMinutes(t + service.minutes))}`,
  }));
  return {
    kind: 'list',
    body: `${formatDate(date)} · ${PARTS[part].label}\n\nPick a time that works for you.`,
    button: 'Choose time',
    sections: [{ title: `${PARTS[part].label} slots`, rows }],
  };
}

async function timeOfDay(business: Business, store: BookingStore, service: Service, date: string, now: Date): Promise<OutMessage> {
  const slots = await freeSlots(business, store, service, date, now);
  if (slots.length === 0) return dayList(business, store, service, now, `Sorry, ${formatDate(date)} just filled up.`);
  const byPart = (['m', 'a', 'e'] as Part[])
    .map((p) => ({ p, slots: slots.filter((t) => partOf(t) === p) }))
    .filter((x) => x.slots.length > 0);
  if (byPart.length === 1) return slotList(service, date, byPart[0].p, byPart[0].slots);
  return {
    kind: 'buttons',
    body: `*${formatDate(date)}* — what time of day suits you?`,
    buttons: byPart.map(({ p, slots: s }) => ({ id: `part|${service.id}|${date}|${p}`, title: `${PARTS[p].label} (${s.length})` })),
  };
}

function summary(business: Business, service: Service, date: string, time: string, name: string): OutMessage {
  const end = fromMinutes(toMinutes(time) + service.minutes);
  return {
    kind: 'buttons',
    body:
      `Please confirm your booking:\n\n` +
      `🧾 ${service.name}\n` +
      `📅 ${formatDate(date)}\n` +
      `⏰ ${formatTime(time)} – ${formatTime(end)}\n` +
      `💰 ${formatPrice(service.price)}${service.price > 0 ? ' (pay at visit)' : ''}\n` +
      `👤 ${name}\n` +
      `📍 ${business.address}`,
    buttons: [
      { id: `ok|${service.id}|${date}|${time}`, title: '✅ Confirm' },
      { id: `day|${service.id}|${date}`, title: 'Change time' },
      { id: 'menu', title: 'Cancel' },
    ],
  };
}

function bookingLine(business: Business, b: Booking): string {
  const service = business.services.find((s) => s.id === b.serviceId);
  return `*${b.ref}* · ${service?.name ?? 'Appointment'} · ${formatDate(b.date)}, ${formatTime(b.time)}`;
}

// ── Helpers ─────────────────────────────────────────────────────────────────

const normalise = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const hasWord = (text: string, words: string[]) =>
  words.some((w) => (w.includes(' ') ? text.includes(w) : new RegExp(`(^|\\s)${w}(\\s|$)`).test(text)));

const INTENTS = {
  thanks: ['thanks', 'thank you', 'thank', 'thx', 'shukriya', 'dhanyavad', 'dhanyawad'],
  mine: ['my booking', 'my bookings', 'my appointment', 'cancel', 'reschedule', 'booking status'],
  book: ['book', 'booking', 'appointment', 'slot', 'reserve', 'schedule'],
  prices: ['price', 'prices', 'rate', 'rates', 'cost', 'charges', 'fees', 'fee', 'kitna', 'menu card', 'services'],
  info: ['timing', 'timings', 'time', 'open', 'address', 'location', 'where', 'kaha', 'kahan', 'directions'],
  menu: ['hi', 'hii', 'hello', 'hey', 'menu', 'start', 'salaam', 'salam', 'assalamualaikum', 'namaste', 'namaskar', 'help'],
};

function cleanName(text: string): string | undefined {
  const name = text.replace(/\s+/g, ' ').trim();
  if (name.length < 2 || name.length > 40) return undefined;
  if (!/\p{L}/u.test(name) || /\d{3,}|https?:|www\./i.test(name)) return undefined;
  return name;
}

function upcoming(bookings: Booking[], business: Business, now: Date): Booking[] {
  const local = localNow(now, business.utcOffsetMinutes);
  return bookings
    .filter((b) => b.status === 'confirmed')
    .filter((b) => b.date > local.date || (b.date === local.date && toMinutes(b.time) >= local.minutes))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}

// ── Main handler ────────────────────────────────────────────────────────────

export async function handleMessage(args: HandleArgs): Promise<BotResult> {
  const { business, store, inbound, customer, now } = args;
  const state: ConversationState = { ...args.state };
  const knownName = state.name ?? customer.profileName?.trim() ?? undefined;
  const reply = (...replies: OutMessage[]): BotResult => ({ state, replies });
  const findService = (id: string) => business.services.find((s) => s.id === id);

  /** Validates a service/date/time coming back from a button id. */
  const parseSlot = (serviceId: string, date: string, time?: string) => {
    const service = findService(serviceId);
    if (!service || !isValidDate(date) || !bookableDays(business, now).includes(date)) return undefined;
    if (time !== undefined && (!isValidTime(time) || !slotStarts(business, service).includes(toMinutes(time)))) return undefined;
    return { service, date, time };
  };

  const offerSlotOrName = async (serviceId: string, date: string, time: string): Promise<BotResult> => {
    const slot = parseSlot(serviceId, date, time);
    if (!slot) return reply(menu(business, 'That option has expired. Let’s start again.'));
    const free = await freeSlots(business, store, slot.service, date, now);
    if (!free.includes(toMinutes(time))) {
      return reply({ kind: 'text', body: `Sorry, ${formatTime(time)} was just taken.` }, await timeOfDay(business, store, slot.service, date, now));
    }
    const name = state.name ?? customer.profileName?.trim();
    if (!name) {
      state.awaiting = 'name';
      state.pending = { serviceId, date, time };
      return reply({ kind: 'text', body: 'Almost done! What name should I book this under?' });
    }
    return reply(summary(business, slot.service, date, time, name));
  };

  // ── Taps on buttons and list rows ──
  if (inbound.kind === 'reply') {
    state.awaiting = undefined;
    const [action, a = '', b = '', c = ''] = inbound.id.split('|');

    switch (action) {
      case 'menu':
        return reply(menu(business, knownName ? `Hi ${knownName}! 👋` : undefined));
      case 'book':
        return reply(serviceList(business));
      case 'prices':
        return reply(prices(business));
      case 'info':
        return reply(info(business));
      case 'mine':
        break; // handled below, shared with typed "cancel" / "my booking"
      case 'svc': {
        const service = findService(a);
        if (!service) return reply(serviceList(business));
        return reply(await dayList(business, store, service, now));
      }
      case 'day': {
        const slot = parseSlot(a, b);
        if (!slot) return reply(menu(business, 'That day is no longer available. Let’s start again.'));
        return reply(await timeOfDay(business, store, slot.service, b, now));
      }
      case 'part': {
        const slot = parseSlot(a, b);
        if (!slot || !(c in PARTS)) return reply(menu(business, 'That option has expired. Let’s start again.'));
        const slots = (await freeSlots(business, store, slot.service, b, now)).filter((t) => partOf(t) === c);
        if (slots.length === 0) return reply(await timeOfDay(business, store, slot.service, b, now));
        return reply(slotList(slot.service, b, c as Part, slots));
      }
      case 'slot':
        return offerSlotOrName(a, b, c);
      case 'ok': {
        const slot = parseSlot(a, b, c);
        if (!slot) return reply(menu(business, 'That booking option has expired. Let’s start again.'));
        const name = state.name ?? customer.profileName?.trim();
        if (!name) return offerSlotOrName(a, b, c);
        const mineNow = await store.listForCustomer(business.id, customer.id);
        const duplicate = mineNow.find((x) => x.status === 'confirmed' && x.serviceId === a && x.date === b && x.time === c);
        if (duplicate) {
          return reply({
            kind: 'buttons',
            body: `You're already booked ✅\n\n${bookingLine(business, duplicate)}`,
            buttons: [BTN.mine, BTN.menu],
          });
        }
        const free = await freeSlots(business, store, slot.service, b, now);
        if (!free.includes(toMinutes(c))) {
          return reply({ kind: 'text', body: `Sorry, ${formatTime(c)} was just taken.` }, await timeOfDay(business, store, slot.service, b, now));
        }
        const booking = await store.add(
          { businessId: business.id, serviceId: a, date: b, time: c, minutes: slot.service.minutes, customerId: customer.id, customerName: name },
          business.code,
        );
        state.pending = undefined;
        return {
          state,
          booking: { action: 'created', booking },
          replies: [
            {
              kind: 'buttons',
              body:
                `✅ *Booked!* See you soon, ${name}.\n\n` +
                `${bookingLine(business, booking)}\n📍 ${business.address}\n\n` +
                `Booking ref: *${booking.ref}*. Tap *My booking* anytime to view or cancel.`,
              buttons: [BTN.mine, BTN.menu],
            },
          ],
        };
      }
      case 'cxl':
      case 'cxlok': {
        const booking = await store.get(a);
        const owned = booking && booking.businessId === business.id && booking.customerId === customer.id;
        if (!owned || booking.status !== 'confirmed') {
          return reply({ kind: 'buttons', body: 'That booking is no longer active.', buttons: [BTN.mine, BTN.book, BTN.menu] });
        }
        if (action === 'cxl') {
          return reply({
            kind: 'buttons',
            body: `Cancel this booking?\n\n${bookingLine(business, booking)}`,
            buttons: [
              { id: `cxlok|${booking.id}`, title: 'Yes, cancel it' },
              { id: 'mine', title: 'Keep it' },
            ],
          });
        }
        const cancelled = (await store.cancel(booking.id)) ?? booking;
        return {
          state,
          booking: { action: 'cancelled', booking: cancelled },
          replies: [
            {
              kind: 'buttons',
              body: `Cancelled ✅\n\n${bookingLine(business, cancelled)}\n\nThe slot is free again for other customers.`,
              buttons: [{ id: 'book', title: 'Book again' }, BTN.menu],
            },
          ],
        };
      }
      default:
        return reply(menu(business));
    }
  }

  // ── Typed text ──
  const text = inbound.kind === 'text' ? normalise(inbound.text) : '';
  const raw = inbound.kind === 'text' ? inbound.text : '';

  if (inbound.kind === 'reply' || hasWord(text, INTENTS.mine)) {
    state.awaiting = undefined;
    const list = upcoming(await store.listForCustomer(business.id, customer.id), business, now);
    if (list.length === 0) {
      return reply({ kind: 'buttons', body: 'You have no upcoming bookings.', buttons: [BTN.book, BTN.menu] });
    }
    if (list.length === 1) {
      return reply({
        kind: 'buttons',
        body: `Your upcoming booking:\n\n${bookingLine(business, list[0])}\n📍 ${business.address}`,
        buttons: [{ id: `cxl|${list[0].id}`, title: 'Cancel booking' }, { id: 'book', title: 'Book another' }, BTN.menu],
      });
    }
    return reply({
      kind: 'list',
      body: `Your upcoming bookings:\n\n${list.slice(0, 10).map((b) => bookingLine(business, b)).join('\n')}\n\nNeed to cancel one?`,
      button: 'Manage bookings',
      sections: [
        {
          title: 'Tap to cancel',
          rows: list.slice(0, 10).map((b) => ({
            id: `cxl|${b.id}`,
            title: `Cancel ${b.ref}`,
            description: `${business.services.find((s) => s.id === b.serviceId)?.name ?? 'Appointment'} · ${formatDate(b.date)}, ${formatTime(b.time)}`,
          })),
        },
      ],
    });
  }

  if (state.awaiting === 'name' && state.pending) {
    if (['menu', 'start', 'help', 'back', 'hi', 'hello', 'hey'].includes(text)) {
      state.awaiting = undefined;
      return reply(menu(business));
    }
    const name = cleanName(raw);
    if (!name) return reply({ kind: 'text', body: 'Please type just your name (for example: Ayesha Khan).' });
    state.name = name;
    state.awaiting = undefined;
    const { serviceId, date, time } = state.pending;
    return offerSlotOrName(serviceId, date, time);
  }

  if (hasWord(text, INTENTS.thanks)) {
    return reply({ kind: 'buttons', body: 'You’re welcome! 😊 Anything else I can help with?', buttons: [BTN.book, BTN.mine, BTN.menu] });
  }

  const service = business.services.find((s) => hasWord(text, s.keywords.map(normalise)));
  if (service) return reply(await dayList(business, store, service, now));
  if (hasWord(text, INTENTS.book)) return reply(serviceList(business));
  if (hasWord(text, INTENTS.prices)) return reply(prices(business));
  if (hasWord(text, INTENTS.info)) return reply(info(business));
  if (hasWord(text, INTENTS.menu)) return reply(menu(business, knownName ? `Hi ${knownName}! 👋 ${business.greeting}` : undefined));

  return reply(menu(business, 'Sorry, I didn’t catch that — I’m the booking assistant. Please tap an option below.'));
}
