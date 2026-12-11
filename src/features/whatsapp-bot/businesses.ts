import type { Business } from './types.js';

/**
 * Demo businesses. The names are made up and the prices are sample prices —
 * swap in a real client's services, hours and address to deploy for them.
 */
export const DEMO_BUSINESSES: Business[] = [
  {
    id: 'salon',
    code: 'VS',
    name: 'Velora Salon',
    kind: 'Salon',
    emoji: '💇',
    greeting: 'Welcome to Velora Salon! I can book your appointment in under a minute.',
    address: 'Station Road, Parbhani (demo address)',
    hours: [{ start: '10:00', end: '20:00' }],
    closedDays: [2],
    slotStep: 30,
    capacity: 2,
    daysAhead: 6,
    leadMinutes: 30,
    utcOffsetMinutes: 330,
    services: [
      { id: 'haircut', name: 'Haircut', minutes: 30, price: 150, keywords: ['haircut', 'hair cut', 'cutting', 'baal'] },
      { id: 'beard', name: 'Beard styling', minutes: 30, price: 100, keywords: ['beard', 'shave', 'dadhi'] },
      { id: 'facial', name: 'Facial', minutes: 45, price: 500, keywords: ['facial', 'face'] },
      { id: 'spa', name: 'Hair spa', minutes: 60, price: 600, keywords: ['spa', 'hair spa'] },
      { id: 'colour', name: 'Hair colour', minutes: 90, price: 1200, keywords: ['colour', 'color', 'dye'] },
    ],
  },
  {
    id: 'clinic',
    code: 'ND',
    name: 'Nuvia Dental Care',
    kind: 'Clinic',
    emoji: '🦷',
    greeting: 'Welcome to Nuvia Dental Care. I can book your visit with the doctor.',
    address: 'Vasmat Road, Parbhani (demo address)',
    hours: [
      { start: '10:00', end: '13:30' },
      { start: '17:00', end: '21:00' },
    ],
    closedDays: [0],
    slotStep: 30,
    capacity: 1,
    daysAhead: 6,
    leadMinutes: 60,
    utcOffsetMinutes: 330,
    services: [
      { id: 'consult', name: 'Consultation', minutes: 30, price: 300, keywords: ['consult', 'checkup', 'check up', 'doctor', 'pain'] },
      { id: 'cleaning', name: 'Teeth cleaning', minutes: 45, price: 800, keywords: ['cleaning', 'scaling', 'clean'] },
      { id: 'filling', name: 'Tooth filling', minutes: 45, price: 1000, keywords: ['filling', 'cavity'] },
      { id: 'xray', name: 'Dental X-ray', minutes: 30, price: 250, keywords: ['xray', 'x-ray', 'x ray'] },
    ],
  },
  {
    id: 'coaching',
    code: 'BP',
    name: 'BrightPath Classes',
    kind: 'Coaching',
    emoji: '📚',
    greeting: 'Welcome to BrightPath Classes! Book a free demo class or a counselling session.',
    address: 'Jintur Road, Parbhani (demo address)',
    hours: [{ start: '16:00', end: '20:00' }],
    closedDays: [0],
    slotStep: 60,
    capacity: 3,
    daysAhead: 6,
    leadMinutes: 60,
    utcOffsetMinutes: 330,
    services: [
      { id: 'demo', name: 'Free demo class', minutes: 60, price: 0, keywords: ['demo', 'trial', 'free class'] },
      { id: 'counselling', name: 'Career counselling', minutes: 60, price: 200, keywords: ['counselling', 'counseling', 'career', 'guidance'] },
      { id: 'doubt', name: 'Doubt-solving session', minutes: 60, price: 150, keywords: ['doubt', 'doubts'] },
    ],
  },
];

export function getBusiness(id: string): Business | undefined {
  return DEMO_BUSINESSES.find((b) => b.id === id);
}
