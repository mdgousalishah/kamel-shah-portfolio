/**
 * Shared types for the WhatsApp booking bot.
 * The same engine powers the website demo and the real WhatsApp webhook (api/whatsapp.ts),
 * so nothing in here depends on React, the browser or Node.
 */

/** A tappable option. Becomes a reply button or a list row on WhatsApp. */
export interface Choice {
  /** Stable id sent back by WhatsApp when the customer taps it (max 200 chars). */
  id: string;
  /** Visible label. WhatsApp limits: button ≤ 20 chars, list row ≤ 24 chars. */
  title: string;
  /** Second line under a list row (≤ 72 chars). Ignored for buttons. */
  description?: string;
}

/** One message the bot sends. Mirrors what the WhatsApp Cloud API can deliver. */
export type OutMessage =
  | { kind: 'text'; body: string }
  | { kind: 'buttons'; body: string; header?: string; footer?: string; buttons: Choice[] }
  | {
      kind: 'list';
      body: string;
      header?: string;
      footer?: string;
      /** Label of the button that opens the list (≤ 20 chars). */
      button: string;
      sections: { title: string; rows: Choice[] }[];
    };

/** What the customer sent: typed text, or a tap on a button / list row. */
export type Inbound = { kind: 'text'; text: string } | { kind: 'reply'; id: string; title?: string };

/** Opening hours window in 24-hour "HH:MM" local time. */
export interface HoursWindow {
  start: string;
  end: string;
}

export interface Service {
  id: string;
  name: string;
  minutes: number;
  /** Price in rupees; 0 shows as "Free". */
  price: number;
  /** Words a customer might type to ask for this service directly. */
  keywords: string[];
}

export interface Business {
  id: string;
  /** Short code used in booking references, e.g. "VS" → VS-4821. */
  code: string;
  name: string;
  /** What kind of business it is, shown in the demo switcher. */
  kind: string;
  emoji: string;
  greeting: string;
  address: string;
  /** Hours that apply on every open day. Several windows allow split shifts (e.g. clinics). */
  hours: HoursWindow[];
  /** Days the business is closed (0 = Sunday … 6 = Saturday). */
  closedDays: number[];
  /** Minutes between slot start times. */
  slotStep: number;
  /** How many customers can be served at the same time (chairs, doctors, seats). */
  capacity: number;
  /** How many upcoming open days customers can choose from. */
  daysAhead: number;
  /** Minimum notice for a same-day booking, in minutes. */
  leadMinutes: number;
  /** Local time offset from UTC in minutes. India is +330 all year (no daylight saving). */
  utcOffsetMinutes: number;
  services: Service[];
}

export interface Booking {
  id: string;
  /** Human-friendly reference shown to the customer, e.g. "VS-4821". */
  ref: string;
  businessId: string;
  serviceId: string;
  /** Local date, "YYYY-MM-DD". */
  date: string;
  /** Local start time, "HH:MM". */
  time: string;
  minutes: number;
  customerId: string;
  customerName: string;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
}

export type NewBooking = Omit<Booking, 'id' | 'ref' | 'status' | 'createdAt'>;

/**
 * Where bookings live. The demo and the reference webhook use the in-memory store;
 * a client deployment plugs in a database or Google Calendar behind the same interface.
 */
export interface BookingStore {
  listForDay(businessId: string, date: string): Promise<Booking[]>;
  listForCustomer(businessId: string, customerId: string): Promise<Booking[]>;
  get(id: string): Promise<Booking | undefined>;
  add(booking: NewBooking, code: string): Promise<Booking>;
  cancel(id: string): Promise<Booking | undefined>;
}

/**
 * The little the bot remembers between messages. Every button id also carries its own
 * context (service, date, time), so a lost state only ever costs the "what's your name?" step.
 */
export interface ConversationState {
  name?: string;
  awaiting?: 'name';
  pending?: { serviceId: string; date: string; time: string };
}

export interface Customer {
  /** Stable id: the WhatsApp number on the real bot, a session id in the demo. */
  id: string;
  /** WhatsApp profile name, when the platform provides one. */
  profileName?: string;
}

export interface BotResult {
  state: ConversationState;
  replies: OutMessage[];
  /** Set when this message created or cancelled a booking. */
  booking?: { action: 'created' | 'cancelled'; booking: Booking };
}
