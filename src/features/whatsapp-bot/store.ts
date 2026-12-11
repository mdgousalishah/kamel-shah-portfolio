import type { Booking, BookingStore, NewBooking } from './types.js';

/**
 * Bookings kept in memory. Right for the website demo (each visitor gets a fresh diary)
 * and for trying the real webhook. Serverless instances restart, so a client deployment
 * swaps this for a database or Google Calendar behind the same BookingStore interface.
 */
export class MemoryBookingStore implements BookingStore {
  private bookings = new Map<string, Booking>();
  private counter = 0;
  private random: () => number;

  constructor(random: () => number = Math.random) {
    this.random = random;
  }

  async listForDay(businessId: string, date: string): Promise<Booking[]> {
    return [...this.bookings.values()].filter((b) => b.businessId === businessId && b.date === date);
  }

  async listForCustomer(businessId: string, customerId: string): Promise<Booking[]> {
    return [...this.bookings.values()].filter((b) => b.businessId === businessId && b.customerId === customerId);
  }

  async get(id: string): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async add(input: NewBooking, code: string): Promise<Booking> {
    this.counter += 1;
    const id = `bk${Date.now().toString(36)}${this.counter.toString(36)}`;
    const taken = new Set([...this.bookings.values()].map((b) => b.ref));
    let ref = '';
    do {
      ref = `${code}-${1000 + Math.floor(this.random() * 9000)}`;
    } while (taken.has(ref));
    const booking: Booking = { ...input, id, ref, status: 'confirmed', createdAt: new Date().toISOString() };
    this.bookings.set(id, booking);
    return booking;
  }

  async cancel(id: string): Promise<Booking | undefined> {
    const booking = this.bookings.get(id);
    if (!booking) return undefined;
    const cancelled: Booking = { ...booking, status: 'cancelled' };
    this.bookings.set(id, cancelled);
    return cancelled;
  }

  /** Every booking, newest first (used by the demo's "owner view"). */
  all(): Booking[] {
    return [...this.bookings.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));
  }
}
