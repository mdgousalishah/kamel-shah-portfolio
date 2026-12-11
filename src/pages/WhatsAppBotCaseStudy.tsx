import { lazy, Suspense } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../data/projects';
import { SITE_CONFIG, whatsappHref } from '../data/config';
import { Headline } from '../components/Motion';

const BotDemo = lazy(() => import('../features/whatsapp-bot/BotDemo'));

/**
 * WhatsApp booking bot case study (/work/whatsapp-bot).
 * The demo runs the same engine as the real webhook (api/whatsapp.ts).
 * Keep claims honest: it is a working demo with sample businesses until a client number is connected.
 */
const project = PROJECTS.find((p) => p.id === 'whatsapp-booking-bot')!;

const FACTS = [
  { label: 'Built for', value: 'Salons, clinics, coaching classes' },
  { label: 'Channel', value: 'WhatsApp Business (Cloud API via Kapso)' },
  { label: 'Status', value: 'Working demo, ready to connect' },
  { label: 'Tested', value: '23 automated tests' },
];

const STEPS = [
  { title: 'Customer says hi', text: 'Any time of day. The bot answers instantly with three buttons: book, prices, or my booking.' },
  { title: 'Picks a service', text: 'From a WhatsApp list showing each service’s price and duration.' },
  { title: 'Picks a day and time', text: 'Only open days and free slots are offered — lunch breaks, closed days and full slots never appear.' },
  { title: 'Confirms', text: 'A summary with the service, time, price and address. The name comes from the WhatsApp profile, or is asked once.' },
  { title: 'Gets a booking reference', text: 'The slot is reserved immediately and shows in the owner’s diary.' },
  { title: 'Can cancel later', text: 'Typing “cancel” or tapping My booking shows upcoming bookings; cancelling frees the slot for others.' },
];

const DECISIONS = [
  {
    title: 'Buttons first, typing still works',
    text: 'Customers tap WhatsApp buttons and lists, so there are no spelling or date mistakes. Typed messages in English or Hinglish — “price kitna hai?”, “haircut chahiye” — are understood too.',
  },
  {
    title: 'One engine for the demo and the real bot',
    text: 'The same TypeScript booking engine runs this page’s demo in the browser and the WhatsApp webhook on the server, so what you try here is what customers get.',
  },
  {
    title: 'Every button carries its own context',
    text: 'A tap like “4:30 PM” sends back the service, day and time with it. The conversation keeps working even if the serverless function restarts between messages.',
  },
  {
    title: 'Only Kapso can make it reply',
    text: 'Each webhook is verified with an HMAC-SHA256 signature before anything is read, and each WhatsApp message is answered once, even when a delivery is retried.',
  },
  {
    title: 'Real-world calendar rules',
    text: 'Slots follow India time whatever the server’s time zone, respect split shifts and closed days, allow several customers per slot where there are several chairs, and never double-book.',
  },
  {
    title: 'WhatsApp’s rules built in',
    text: 'The customer starts the conversation and every reply goes out inside WhatsApp’s 24-hour service window. Reminders or offers outside it would need templates approved by WhatsApp.',
  },
];

/** Readable architecture diagram drawn with theme colours, matching the CampusOne case study. */
function ArchitectureDiagram() {
  const box = 'fill-[var(--paper)] stroke-[var(--line)]';
  const sub = 'fill-[var(--muted)]';
  return (
    <figure tabIndex={0} aria-labelledby="wab-arch-title" className="frame overflow-x-auto rounded-xl bg-paper p-4 sm:p-6">
      <svg viewBox="0 0 960 300" role="img" aria-labelledby="wab-arch-title wab-arch-desc" className="mx-auto block h-auto w-full min-w-[680px]">
        <title id="wab-arch-title">WhatsApp booking bot architecture</title>
        <desc id="wab-arch-desc">
          A customer's WhatsApp message goes through Meta's WhatsApp Cloud API to Kapso, which sends a signed webhook to
          the /api/whatsapp function on Vercel. The function checks the signature, runs the booking engine and saves
          bookings, then sends the reply back through Kapso and Meta to the customer. The website demo runs the same
          booking engine in the browser.
        </desc>
        <defs>
          <marker id="wab-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" className="fill-[var(--muted)]" />
          </marker>
        </defs>
        <g fontFamily="Inter, system-ui, sans-serif" className="fill-[var(--ink)]">
          {[
            { x: 16, t: 'Customer', s: 'WhatsApp on their phone' },
            { x: 204, t: 'WhatsApp Cloud API', s: 'Meta' },
            { x: 392, t: 'Kapso', s: 'Meta Business Partner' },
          ].map((b) => (
            <g key={b.t}>
              <rect x={b.x} y={56} width={164} height={64} rx={10} className={box} strokeWidth={1.5} />
              <text x={b.x + 82} y={84} textAnchor="middle" fontSize={15} fontWeight={600}>{b.t}</text>
              <text x={b.x + 82} y={104} textAnchor="middle" fontSize={12} className={sub}>{b.s}</text>
            </g>
          ))}

          <rect x={640} y={18} width={296} height={266} rx={12} fill="none" stroke="#00A884" strokeWidth={1.5} strokeDasharray="6 5" />
          <text x={788} y={42} textAnchor="middle" fontSize={13} fontWeight={600} fill="#00A884">Vercel function · /api/whatsapp</text>
          {[
            { y: 56, t: 'Signature check', s: 'HMAC-SHA256 · each message once' },
            { y: 132, t: 'Booking engine', s: 'TypeScript, shared with the demo' },
            { y: 208, t: 'Bookings', s: 'Database or Google Calendar for clients' },
          ].map((b) => (
            <g key={b.t}>
              <rect x={664} y={b.y} width={248} height={58} rx={10} className={box} strokeWidth={1.5} />
              <text x={788} y={b.y + 26} textAnchor="middle" fontSize={15} fontWeight={600}>{b.t}</text>
              <text x={788} y={b.y + 45} textAnchor="middle" fontSize={12} className={sub}>{b.s}</text>
            </g>
          ))}

          <rect x={392} y={218} width={164} height={58} rx={10} className={box} strokeWidth={1.5} />
          <text x={474} y={244} textAnchor="middle" fontSize={14} fontWeight={600}>Website demo</text>
          <text x={474} y={263} textAnchor="middle" fontSize={12} className={sub}>same engine, in the browser</text>

          <g className="stroke-[var(--muted)]" strokeWidth={1.5} fill="none" markerEnd="url(#wab-arrow)">
            <path d="M180 76 L202 76" />
            <path d="M368 76 L390 76" />
            <path d="M556 78 L662 82" />
            <path d="M788 114 L788 130" />
            <path d="M788 190 L788 206" />
            {/* Reply back through Kapso and Meta to the customer */}
            <path d="M664 150 L536 150 L536 122" />
            <path d="M392 104 L370 104" />
            <path d="M204 104 L182 104" />
          </g>
          <path d="M556 240 L662 178" className="stroke-[var(--muted)]" strokeWidth={1.5} strokeDasharray="5 4" fill="none" markerEnd="url(#wab-arrow)" />
          <text x={600} y={56} textAnchor="middle" fontSize={11} className={sub}>signed</text>
          <text x={600} y={69} textAnchor="middle" fontSize={11} className={sub}>webhook</text>
          <text x={600} y={142} textAnchor="middle" fontSize={11} className={sub}>replies</text>
        </g>
      </svg>
      <figcaption className="mt-3 text-center text-xs text-muted">How a WhatsApp message becomes a booking</figcaption>
    </figure>
  );
}

export default function WhatsAppBotCaseStudy() {
  const enquiry = whatsappHref('Hello Kamel, I saw your WhatsApp booking bot demo and would like one for my business.');

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <header className="sticky top-0 z-50 border-b border-line bg-ivory/92 backdrop-blur-md">
        <div className="wrap flex h-[var(--nav-height)] items-center justify-between gap-4">
          <a href="/#projects" className="link-quiet inline-flex items-center gap-2 text-sm font-medium">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to portfolio
          </a>
          <a href="/" className="flex items-center gap-3" aria-label="Kamel Shah — home">
            <img src={SITE_CONFIG.logo} alt="" width={320} height={127} className="h-6 w-auto" />
            <span className="hidden text-[0.8125rem] font-semibold tracking-[0.2em] text-ink sm:inline">KAMEL SHAH</span>
          </a>
          <span className="w-11" aria-hidden="true" />
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="outline-none">
        <section className="wrap pt-12 pb-10 sm:pt-16">
          <p className="eyebrow">Case study · {project.category}</p>
          <h1 className="display mt-5 text-[clamp(2.6rem,7.5vw,5.6rem)] text-ink">{project.title}</h1>
          <p className="mt-4 max-w-[40rem] font-serif text-[clamp(1.25rem,2.4vw,1.6rem)] italic leading-snug text-ink-soft">
            {project.tagline}
          </p>

          <dl className="mt-10 grid grid-cols-2 border-t border-line lg:grid-cols-4">
            {FACTS.map((f, i) => (
              <div key={f.label} className={`py-5 pr-4 ${i > 0 ? 'lg:border-l lg:border-line lg:pl-6' : ''} ${i % 2 === 1 ? 'border-l border-line pl-4 lg:pl-6' : ''}`}>
                <dt className="eyebrow">{f.label}</dt>
                <dd className="mt-2 font-serif text-lg leading-snug text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Live demo */}
        <section id="demo" aria-labelledby="demo-title" className="wrap pb-16">
          <div className="mb-8 max-w-[44rem]">
            <h2 id="demo-title" className="font-serif text-[clamp(1.7rem,3.4vw,2.4rem)] leading-tight text-ink">
              Book an appointment the way a customer would.
            </h2>
            <p className="lead mt-3">
              Tap the buttons or type a message. Switch businesses to see the same bot run a salon, a clinic with a lunch
              break, or a coaching class.
            </p>
          </div>
          <Suspense fallback={<div className="h-[640px] rounded-[28px] border border-line bg-paper" aria-hidden="true" />}>
            <BotDemo />
          </Suspense>
        </section>

        {/* Problem */}
        <section className="section">
          <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <span className="eyebrow">01 · The problem</span>
              <Headline className="h-section mt-4">Bookings arrive while the owner is busy.</Headline>
            </div>
            <div className="lead space-y-5 lg:col-span-8">
              <p>
                In a town like Parbhani, customers book a haircut, a dentist visit or a demo class by sending a WhatsApp
                message — often late at night or while the owner is with another customer.
              </p>
              <p>
                Replying by hand means slow answers, the same price questions again and again, and the occasional double
                booking. This bot answers instantly, offers only real free slots, and keeps a clean diary for the owner.
              </p>
            </div>
          </div>
        </section>

        {/* Flow */}
        <section className="section">
          <div className="wrap">
            <span className="eyebrow">02 · How a booking works</span>
            <Headline className="h-section mt-4 max-w-[20ch]">From hello to booked, mostly by tapping.</Headline>
            <ol className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="rounded-xl border border-line bg-paper p-6">
                  <span className="section-index">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="mt-2 font-serif text-xl text-ink">{s.title}</h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Architecture */}
        <section className="section">
          <div className="wrap">
            <span className="eyebrow">03 · Architecture</span>
            <Headline className="h-section mt-4 max-w-[22ch]">From a WhatsApp tap to a saved booking.</Headline>
            <div className="mt-10">
              <ArchitectureDiagram />
            </div>
          </div>
        </section>

        {/* Decisions */}
        <section className="section">
          <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <span className="eyebrow">04 · Key decisions</span>
              <Headline className="h-section mt-4">The choices that matter.</Headline>
            </div>
            <ul className="border-t border-ink lg:col-span-8">
              {DECISIONS.map((d) => (
                <li key={d.title} className="border-b border-line py-7">
                  <h3 className="font-serif text-[1.45rem] leading-tight text-ink">{d.title}</h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">{d.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Stack + quality */}
        <section className="section">
          <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <span className="eyebrow">05 · Stack &amp; quality</span>
              <Headline className="h-section mt-4">Tested, not assumed.</Headline>
            </div>
            <div className="lg:col-span-8">
              <ul className="flex flex-wrap gap-2" aria-label="Technologies">
                {project.tech.map((t) => (
                  <li key={t} className="tag">{t}</li>
                ))}
              </ul>
              <p className="lead mt-6">
                23 automated tests cover the full booking flow, closed days and lunch breaks, slot capacity,
                cancellations, tampered or expired buttons, Indian time on a foreign server, WhatsApp’s message limits,
                and the webhook’s signature checks and retries.
              </p>
            </div>
          </div>
        </section>

        {/* Status + CTA */}
        <section className="section">
          <div className="wrap">
            <div className="rounded-2xl bg-ink p-8 text-ivory sm:p-12">
              <span className="eyebrow !text-ivory/60">Status</span>
              <p className="mt-4 max-w-[42rem] font-serif text-[clamp(1.6rem,3.4vw,2.4rem)] leading-tight">
                The bot works end to end with sample businesses. Going live for a business takes their WhatsApp number,
                services and hours.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={enquiry} target="_blank" rel="noopener noreferrer" className="btn bg-ivory text-ink hover:bg-paper">
                  Ask about a bot for your business
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <a href="/#projects" className="btn border border-ivory/40 text-ivory hover:border-ivory">
                  See other work
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
