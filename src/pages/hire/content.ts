/**
 * Content for /hire — the freelance page for clients.
 * Only services Kamel has actually delivered; no invented prices, timelines or guarantees.
 */

export type ServiceKey = 'business' | 'store' | 'institution' | 'invite' | 'react' | 'care';

export const SERVICES: {
  key: ServiceKey;
  title: string;
  line: string;
  goodFor: string;
  youGet: string[];
  proof: string;
}[] = [
  {
    key: 'business',
    title: 'Business websites',
    line: 'A clear, fast site that tells people what you do and how to reach you.',
    goodFor: 'Shops, contractors, clinics, consultants, local brands',
    youGet: ['Home, services, about & contact pages', 'WhatsApp & call buttons', 'Mobile-first layout', 'Google-ready basics'],
    proof: 'Shah Construction',
  },
  {
    key: 'store',
    title: 'Online stores',
    line: 'A storefront where customers browse your products and place orders.',
    goodFor: 'Clothing, skincare, handmade and retail brands',
    youGet: ['Product catalogue & categories', 'Cart and order enquiry flow', 'Product photos that load fast', 'Works on every phone'],
    proof: 'Decent Apparels · The Soap & Soul',
  },
  {
    key: 'institution',
    title: 'School & institution sites',
    line: 'Notices, timings, galleries and contact for schools, trusts and community bodies.',
    goodFor: 'Schools, coaching classes, masjids, trusts, societies',
    youGet: ['Notices & announcements', 'Timings / schedules', 'Photo gallery & history', 'Simple to keep updated'],
    proof: 'Masjid Mehtab Ali Shah · CampusOne',
  },
  {
    key: 'invite',
    title: 'Digital invitation websites',
    line: 'An interactive invite you share as a link — designed fresh for each event.',
    goodFor: 'Weddings, nikah, engagements, family events',
    youGet: ['Unique design per event', 'Venue map & timings', 'Music, photos & countdown', 'One link for WhatsApp'],
    proof: 'Nikah invitation sites',
  },
  {
    key: 'react',
    title: 'React web apps (frontend)',
    line: 'Interactive screens, dashboards and tools built with React and TypeScript.',
    goodFor: 'Startups, internal tools, existing APIs that need a frontend',
    youGet: ['React + TypeScript + Tailwind', 'Responsive, accessible UI', 'Connected to your existing backend', 'Clean, reusable components'],
    proof: 'CampusOne · Who Will Pay?',
  },
  {
    key: 'care',
    title: 'Fixes, speed & upkeep',
    line: 'Already have a site? I fix what is broken, make it faster and keep it updated.',
    goodFor: 'Any existing website that feels slow, broken or outdated',
    youGet: ['Bug & layout fixes', 'Speed improvements', 'Content & photo updates', 'Basic SEO setup'],
    proof: 'This portfolio: 93 → 98 Lighthouse',
  },
];

export const GUIDE: { id: string; label: string; build: string; why: string; prepare: string[]; service: ServiceKey }[] = [
  {
    id: 'shop',
    label: 'I sell products',
    build: 'An online store, or a catalogue site with WhatsApp ordering to start small.',
    why: 'Customers can see every product with prices and photos before they message you, so fewer back-and-forth questions.',
    prepare: ['Product photos (phone photos are fine)', 'Product names, prices & sizes', 'Your logo and shop timings'],
    service: 'store',
  },
  {
    id: 'service',
    label: 'I offer a service',
    build: 'A business website: services, past work, reviews and a contact button on every page.',
    why: 'People search before they call. A clear site with your work and a WhatsApp button turns that search into an enquiry.',
    prepare: ['List of services', '5–10 photos of your work', 'Address, phone & service area'],
    service: 'business',
  },
  {
    id: 'school',
    label: 'I run a school or institution',
    build: 'An institution site with notices, timings, a gallery and contact details.',
    why: 'Parents and members get answers without calling the office, and notices reach everyone through one link.',
    prepare: ['Recent notices & timings', 'Photos of the campus or events', 'Registration / affiliation details'],
    service: 'institution',
  },
  {
    id: 'event',
    label: 'I have an event coming up',
    build: 'A digital invitation website — one link with the details, map, photos and countdown.',
    why: 'Guests open it on WhatsApp, tap the map, and always have the latest timings.',
    prepare: ['Names, date & venue', 'Event timings', 'A few photos and a colour you like'],
    service: 'invite',
  },
  {
    id: 'existing',
    label: 'I already have a website',
    build: 'A fix-up: speed, mobile layout, broken parts and updated content.',
    why: 'Most visitors leave a slow or broken site within seconds. Fixing it is often quicker and cheaper than starting again.',
    prepare: ['Your website link', 'What is not working', 'Login / hosting access when we start'],
    service: 'care',
  },
];

export const PROCESS = [
  { title: 'Talk', text: 'You tell me about your business and what the site must do. I ask questions and send a clear quote.' },
  { title: 'Design preview', text: 'You see the look first, on your phone and computer, and ask for changes before the build.' },
  { title: 'Build', text: 'I build the real site, share a live preview link, and update you as pages are ready.' },
  { title: 'Launch & support', text: 'We go live on your domain. I stay available for fixes and updates after launch.' },
];

export const FAQ = [
  {
    q: 'How much does a website cost?',
    a: 'It depends on the number of pages and features. Send your requirements with the form below and I will reply with a clear quote before any work starts.',
  },
  {
    q: 'What do I need to get started?',
    a: 'Just your business details. Photos, logo and text help, but if you don\'t have them ready I can guide you on what to prepare.',
  },
  {
    q: 'Do you work with clients outside Parbhani?',
    a: 'Yes. Everything — calls, previews and payments — can happen online, so location does not matter.',
  },
  {
    q: 'Can you update my existing website?',
    a: 'Yes. Share the link and what is wrong, and I will tell you what can be fixed and how.',
  },
  {
    q: 'Will the website work on mobile phones?',
    a: 'Yes. Every site is built mobile-first and checked on phone, tablet and desktop before launch.',
  },
];

/** Background code, one "file" per section. Tokens: k keyword, s string, f function, t type, n number, c comment. */
import type { Snippet, Tok } from '../../components/dev/CodeBackdrop';

const L = (...t: Tok[]) => t;

export const SNIPPETS: Snippet[] = [
  {
    id: 'top',
    file: 'hello.ts',
    lines: [
      L(['// Kamel Shah — websites for real businesses', 'c']),
      L(['import', 'k'], [' { ', 'p'], ['design', 'f'], [', ', 'p'], ['build', 'f'], [', ', 'p'], ['launch', 'f'], [' } ', 'p'], ['from', 'k'], [" './workflow'", 's']),
      L(),
      L(['const', 'k'], [' client', 'p'], [' = ', 'p'], ['await', 'k'], [' you', 'f'], ['()', 'p']),
      L(['const', 'k'], [' site', 'p'], [' = ', 'p'], ['build', 'f'], ['({ ', 'p'], ['fast', 'p'], [': ', 'p'], ['true', 'n'], [', ', 'p'], ['mobile', 'p'], [': ', 'p'], ['true', 'n'], [' })', 'p']),
      L(),
      L(['export default', 'k'], [' launch', 'f'], ['(site, client.', 'p'], ['domain', 'f'], [')', 'p']),
    ],
  },
  {
    id: 'services',
    file: 'services.tsx',
    lines: [
      L(['type', 'k'], [' Service', 't'], [' = ', 'p'], ["'business'", 's'], [' | ', 'p'], ["'store'", 's'], [' | ', 'p'], ["'institution'", 's']),
      L(['  | ', 'p'], ["'invite'", 's'], [' | ', 'p'], ["'react'", 's'], [' | ', 'p'], ["'care'", 's']),
      L(),
      L(['export function', 'k'], [' Services', 'f'], ['() {', 'p']),
      L(['  return', 'k'], [' (', 'p']),
      L(['    <', 'p'], ['Grid', 't'], [' cols', 'f'], ['={', 'p'], ['3', 'n'], ['}>', 'p']),
      L(['      {services.', 'p'], ['map', 'f'], ['((s) => <', 'p'], ['Card', 't'], [' key', 'f'], ['={s.key} {...s} />)}', 'p']),
      L(['    </', 'p'], ['Grid', 't'], ['>', 'p']),
      L(['  )', 'p']),
      L(['}', 'p']),
    ],
  },
  {
    id: 'work',
    file: 'work.json',
    lines: [
      L(['[', 'p']),
      L(['  { ', 'p'], ['"name"', 'f'], [': ', 'p'], ['"Decent Apparels"', 's'], [', ', 'p'], ['"type"', 'f'], [': ', 'p'], ['"store"', 's'], [' },', 'p']),
      L(['  { ', 'p'], ['"name"', 'f'], [': ', 'p'], ['"The Soap & Soul"', 's'], [', ', 'p'], ['"type"', 'f'], [': ', 'p'], ['"store"', 's'], [' },', 'p']),
      L(['  { ', 'p'], ['"name"', 'f'], [': ', 'p'], ['"Masjid Mehtab Ali Shah"', 's'], [', ', 'p'], ['"type"', 'f'], [': ', 'p'], ['"institution"', 's'], [' },', 'p']),
      L(['  { ', 'p'], ['"name"', 'f'], [': ', 'p'], ['"Shah Construction"', 's'], [', ', 'p'], ['"type"', 'f'], [': ', 'p'], ['"business"', 's'], [' },', 'p']),
      L(['  { ', 'p'], ['"name"', 'f'], [': ', 'p'], ['"Who Will Pay?"', 's'], [', ', 'p'], ['"type"', 'f'], [': ', 'p'], ['"react"', 's'], [' }', 'p']),
      L([']', 'p']),
    ],
  },
  {
    id: 'guide',
    file: 'guide.ts',
    lines: [
      L(['function', 'k'], [' recommend', 'f'], ['(you: ', 'p'], ['Business', 't'], ['): ', 'p'], ['Plan', 't'], [' {', 'p']),
      L(['  if', 'k'], [' (you.', 'p'], ['sells', 'f'], [') ', 'p'], ['return', 'k'], [" plan('store')", 's']),
      L(['  if', 'k'], [' (you.', 'p'], ['isSchool', 'f'], [') ', 'p'], ['return', 'k'], [" plan('institution')", 's']),
      L(['  if', 'k'], [' (you.', 'p'], ['hasEvent', 'f'], [') ', 'p'], ['return', 'k'], [" plan('invite')", 's']),
      L(['  if', 'k'], [' (you.', 'p'], ['hasSite', 'f'], [') ', 'p'], ['return', 'k'], [" plan('care')", 's']),
      L(['  return', 'k'], [" plan('business')", 's']),
      L(['}', 'p']),
    ],
  },
  {
    id: 'process',
    file: 'process.md',
    lines: [
      L(['## How we work', 'k']),
      L(),
      L(['1.', 'n'], [' Talk', 'f'], ['           → quote before any work', 'c']),
      L(['2.', 'n'], [' Design preview', 'f'], [' → you approve the look', 'c']),
      L(['3.', 'n'], [' Build', 'f'], ['          → live preview link', 'c']),
      L(['4.', 'n'], [' Launch', 'f'], ['         → your domain + support', 'c']),
    ],
  },
  {
    id: 'contact',
    file: 'contact.sh',
    lines: [
      L(['$ ', 'c'], ['git', 'f'], [' commit', 'p'], [' -m', 'k'], [' "start my website"', 's']),
      L(['$ ', 'c'], ['npm run', 'f'], [' deploy', 'p']),
      L(['  ✓ build complete', 's']),
      L(['  ✓ live on ', 's'], ['https://your-business.com', 'f']),
      L(),
      L(['$ ', 'c'], ['whatsapp', 'f'], [' --to', 'k'], [' kamel', 's']),
    ],
  },
];
