import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { CheckCheck, List, RotateCcw, SendHorizontal, X } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { DEMO_BUSINESSES } from './businesses';
import { handleMessage } from './engine';
import { MemoryBookingStore } from './store';
import { formatDate, formatTime } from './time';
import { inboundAsCloudApi, toCloudApiMessage } from './whatsappPayload';
import type { Booking, Business, Choice, ConversationState, Inbound, OutMessage } from './types';
import './botDemo.css';

/**
 * Live demo of the WhatsApp booking bot. It runs the exact engine the real webhook uses,
 * in the browser, and shows the WhatsApp Cloud API payloads that would travel each way.
 * Nothing is sent anywhere: bookings live in this tab only.
 */

type ChatItem =
  | { id: number; from: 'customer'; text: string; time: string }
  | { id: number; from: 'bot'; message: OutMessage; time: string };

type LogItem = { id: number; kind: 'in' | 'out' | 'booking'; title: string; detail: string; json?: unknown };

const CUSTOMER_ID = 'website-visitor';
const SAMPLE_NUMBER = '91XXXXXXXXXX';

const CHIPS: Record<string, string[]> = {
  salon: ['Hi', 'Haircut chahiye', 'Price kitna hai?', 'My booking', 'Address?'],
  clinic: ['Hi', 'Teeth cleaning', 'Fees kitni hai?', 'My booking', 'Timings?'],
  coaching: ['Hi', 'Free demo class', 'Fees kitni hai?', 'My booking', 'Address?'],
};

const clock = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** WhatsApp-style formatting: *bold*, _italic_, ~strikethrough~. */
function formatWhatsApp(text: string): ReactNode[] {
  return text.split(/(\*[^*\n]+\*|~[^~\n]+~|_[^_\n]+_)/g).map((part, i) => {
    if (part.length > 2 && part.startsWith('*') && part.endsWith('*')) return <strong key={i}>{part.slice(1, -1)}</strong>;
    if (part.length > 2 && part.startsWith('~') && part.endsWith('~')) return <s key={i}>{part.slice(1, -1)}</s>;
    if (part.length > 2 && part.startsWith('_') && part.endsWith('_')) return <em key={i}>{part.slice(1, -1)}</em>;
    return part;
  });
}

function messageSummary(message: OutMessage): string {
  if (message.kind === 'text') return 'text';
  if (message.kind === 'buttons') return `interactive · ${message.buttons.length} reply button${message.buttons.length === 1 ? '' : 's'}`;
  const rows = message.sections.reduce((n, s) => n + s.rows.length, 0);
  return `interactive · list of ${rows}`;
}

function BotBubble({ item, onChoose, onOpenList }: {
  item: Extract<ChatItem, { from: 'bot' }>;
  onChoose: (choice: Choice, kind: 'button' | 'list') => void;
  onOpenList: (message: Extract<OutMessage, { kind: 'list' }>) => void;
}) {
  const m = item.message;
  return (
    <div className="wab-row wab-row--in">
      <div className="wab-stack">
        <div className="wab-bubble wab-bubble--in">
          {m.kind !== 'text' && m.header && <p className="wab-bubble__header">{m.header}</p>}
          <p className="wab-bubble__text">{formatWhatsApp(m.body)}</p>
          {m.kind !== 'text' && m.footer && <p className="wab-bubble__footer">{m.footer}</p>}
          <span className="wab-bubble__time">{item.time}</span>
        </div>
        {m.kind === 'buttons' &&
          m.buttons.map((b) => (
            <button key={b.id} type="button" className="wab-reply" onClick={() => onChoose(b, 'button')}>
              {b.title}
            </button>
          ))}
        {m.kind === 'list' && (
          <button type="button" className="wab-reply" onClick={() => onOpenList(m)}>
            <List size={16} aria-hidden="true" />
            {m.button}
          </button>
        )}
      </div>
    </div>
  );
}

function ListSheet({ message, onPick, onClose }: {
  message: Extract<OutMessage, { kind: 'list' }>;
  onPick: (choice: Choice) => void;
  onClose: () => void;
}) {
  const firstRef = useRef<HTMLButtonElement>(null);
  useEffect(() => firstRef.current?.focus(), []);
  let first = true;
  return (
    <div className="wab-sheet" role="dialog" aria-modal="true" aria-label={message.button} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <button type="button" className="wab-sheet__scrim" aria-label="Close list" tabIndex={-1} onClick={onClose} />
      <div className="wab-sheet__panel" data-lenis-prevent>
        <div className="wab-sheet__head">
          <button type="button" className="wab-icon-btn" onClick={onClose} aria-label="Close list">
            <X size={18} />
          </button>
          <p>{message.button}</p>
        </div>
        {message.sections.map((section) => (
          <div key={section.title}>
            <p className="wab-sheet__section">{section.title}</p>
            <ul>
              {section.rows.map((row) => {
                const ref = first ? firstRef : undefined;
                first = false;
                return (
                  <li key={row.id}>
                    <button ref={ref} type="button" className="wab-sheet__row" onClick={() => onPick(row)}>
                      <span>
                        <span className="wab-sheet__title">{row.title}</span>
                        {row.description && <span className="wab-sheet__desc">{row.description}</span>}
                      </span>
                      <span className="wab-radio" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function Diary({ business, bookings }: { business: Business; bookings: Booking[] }) {
  const mine = bookings.filter((b) => b.businessId === business.id);
  if (mine.length === 0) {
    return (
      <p className="wab-empty">
        No bookings yet. Book an appointment in the chat and it appears here, the way the owner would see it.
      </p>
    );
  }
  return (
    <ul className="wab-diary">
      {mine.map((b) => {
        const service = business.services.find((s) => s.id === b.serviceId);
        return (
          <li key={b.id} className={b.status === 'cancelled' ? 'is-cancelled' : undefined}>
            <span className="wab-diary__when">
              {formatDate(b.date)}, {formatTime(b.time)}
            </span>
            <span className="wab-diary__what">
              {service?.name ?? 'Appointment'} for {b.customerName}
            </span>
            <span className="wab-diary__ref">{b.ref}</span>
            <span className={`wab-status ${b.status === 'cancelled' ? 'wab-status--off' : ''}`}>
              {b.status === 'cancelled' ? 'Cancelled' : 'Confirmed'}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export default function BotDemo() {
  const reduce = useReducedMotion();
  const [businessId, setBusinessId] = useState(DEMO_BUSINESSES[0].id);
  const business = useMemo(() => DEMO_BUSINESSES.find((b) => b.id === businessId)!, [businessId]);
  const store = useRef(new MemoryBookingStore());
  const states = useRef<Record<string, ConversationState>>({});
  const nextId = useRef(1);
  const busyRef = useRef(false);

  const [chat, setChat] = useState<ChatItem[]>([]);
  const [log, setLog] = useState<LogItem[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [typing, setTyping] = useState(false);
  const [sheet, setSheet] = useState<Extract<OutMessage, { kind: 'list' }> | null>(null);
  const [draft, setDraft] = useState('');
  const [panel, setPanel] = useState<'log' | 'diary'>('log');

  const chatRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const startedFor = useRef<string | null>(null);
  const runId = useRef(0);

  const id = () => nextId.current++;
  const addLog = (item: Omit<LogItem, 'id'>) => setLog((l) => [...l.slice(-59), { ...item, id: id() }]);

  // Keep the newest message in view without scrolling the page itself.
  useEffect(() => {
    const el = chatRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  }, [chat, typing, reduce]);
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log, panel]);

  const send = useCallback(
    async (inbound: Inbound, shown: string, choiceKind: 'button' | 'list' = 'button') => {
      if (busyRef.current) return;
      busyRef.current = true;
      const run = runId.current;
      setSheet(null);
      setChat((c) => [...c, { id: id(), from: 'customer', text: shown, time: clock() }]);
      addLog({
        kind: 'in',
        title: 'Webhook received',
        detail: inbound.kind === 'text' ? `text “${inbound.text}”` : `${choiceKind === 'list' ? 'list_reply' : 'button_reply'} ${inbound.id}`,
        json: { event: 'whatsapp.message.received', message: inboundAsCloudApi(inbound, choiceKind) },
      });

      try {
        const result = await handleMessage({
          business,
          store: store.current,
          state: states.current[business.id] ?? {},
          inbound,
          customer: { id: CUSTOMER_ID },
          now: new Date(),
        });
        states.current[business.id] = result.state;
        if (result.booking) {
          const b = result.booking.booking;
          addLog({
            kind: 'booking',
            title: result.booking.action === 'created' ? `Booking saved ${b.ref}` : `Booking cancelled ${b.ref}`,
            detail: `${formatDate(b.date)}, ${formatTime(b.time)}`,
          });
          setBookings(store.current.all());
        }

        setTyping(true);
        for (const [i, message] of result.replies.entries()) {
          await wait(reduce ? 120 : i === 0 ? 650 : 400);
          if (runId.current !== run) return;
          setChat((c) => [...c, { id: id(), from: 'bot', message, time: clock() }]);
          addLog({
            kind: 'out',
            title: 'POST /{phone_number_id}/messages',
            detail: messageSummary(message),
            json: toCloudApiMessage(message, SAMPLE_NUMBER),
          });
        }
      } finally {
        if (runId.current === run) {
          setTyping(false);
          busyRef.current = false;
        }
      }
    },
    [business, reduce],
  );

  const reset = useCallback(() => {
    runId.current += 1;
    busyRef.current = false;
    states.current[business.id] = {};
    setChat([]);
    setLog([]);
    setTyping(false);
    setSheet(null);
    setDraft('');
  }, [business.id]);

  // When the phone first comes into view (and after switching business), the customer says hi.
  useEffect(() => {
    const el = phoneRef.current;
    if (!el || startedFor.current === business.id) return;
    const start = () => {
      if (startedFor.current === business.id) return;
      startedFor.current = business.id;
      void send({ kind: 'text', text: 'Hi' }, 'Hi');
    };
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && start(), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [business.id, send]);

  const switchTo = (next: string) => {
    if (next === businessId) return;
    reset();
    startedFor.current = null;
    setBusinessId(next);
  };

  const submit = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    void send({ kind: 'text', text }, text);
  };

  const confirmedCount = bookings.filter((b) => b.businessId === business.id && b.status === 'confirmed').length;

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="wab">
      <div className="wab-toolbar">
        <div role="group" aria-label="Choose a demo business" className="wab-switch">
          {DEMO_BUSINESSES.map((b) => (
            <button key={b.id} type="button" aria-pressed={b.id === businessId} onClick={() => switchTo(b.id)}>
              <span aria-hidden="true">{b.emoji}</span> {b.kind}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-quiet btn-sm"
          onClick={() => {
            reset();
            startedFor.current = business.id;
            void send({ kind: 'text', text: 'Hi' }, 'Hi');
          }}
        >
          <RotateCcw size={14} aria-hidden="true" />
          Start over
        </button>
      </div>

      <div className="wab-grid">
        <div className="wab-phone" ref={phoneRef}>
          <div className="wab-phone__head">
            <span className="wab-avatar" aria-hidden="true">{business.emoji}</span>
            <span className="min-w-0">
              <span className="wab-phone__name">{business.name}</span>
              <span className="wab-phone__sub">{typing ? 'typing…' : 'Business account · demo'}</span>
            </span>
          </div>

          <div ref={chatRef} className="wab-chat" role="log" aria-live="polite" aria-label={`Chat with ${business.name}`} data-lenis-prevent>
            <p className="wab-note">This demo runs in your browser. Nothing is sent to WhatsApp.</p>
            {chat.map((item) =>
              item.from === 'customer' ? (
                <div key={item.id} className="wab-row wab-row--out">
                  <div className="wab-bubble wab-bubble--out">
                    <p className="wab-bubble__text">{item.text}</p>
                    <span className="wab-bubble__time">
                      {item.time}
                      <CheckCheck size={15} className="wab-ticks" aria-label="Read" />
                    </span>
                  </div>
                </div>
              ) : (
                <BotBubble
                  key={item.id}
                  item={item}
                  onChoose={(choice, kind) => void send({ kind: 'reply', id: choice.id, title: choice.title }, choice.title, kind)}
                  onOpenList={setSheet}
                />
              ),
            )}
            {typing && (
              <div className="wab-row wab-row--in" aria-hidden="true">
                <div className="wab-bubble wab-bubble--in wab-typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
          </div>

          <div className="wab-chips" data-lenis-prevent>
            {(CHIPS[business.id] ?? CHIPS.salon).map((chip) => (
              <button key={chip} type="button" onClick={() => void send({ kind: 'text', text: chip }, chip)}>
                {chip}
              </button>
            ))}
          </div>

          <div className="wab-composer">
            <label className="sr-only" htmlFor="wab-input">
              Message {business.name}
            </label>
            <input
              id="wab-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onKey}
              placeholder="Type a message"
              autoComplete="off"
              maxLength={300}
            />
            <button type="button" className="wab-send" onClick={submit} aria-label="Send message" disabled={!draft.trim()}>
              <SendHorizontal size={18} />
            </button>
          </div>

          {sheet && (
            <ListSheet
              message={sheet}
              onClose={() => setSheet(null)}
              onPick={(row) => void send({ kind: 'reply', id: row.id, title: row.title }, row.title, 'list')}
            />
          )}
        </div>

        <div className="wab-side">
          <div role="tablist" aria-label="Demo panels" className="wab-tabs">
            <button type="button" role="tab" aria-selected={panel === 'log'} onClick={() => setPanel('log')}>
              What the server sees
            </button>
            <button type="button" role="tab" aria-selected={panel === 'diary'} onClick={() => setPanel('diary')}>
              Owner’s diary
              {confirmedCount > 0 && <span className="wab-count">{confirmedCount}</span>}
            </button>
          </div>

          <div className="wab-panel" role="tabpanel" ref={logRef} data-lenis-prevent tabIndex={0}>
            {panel === 'diary' ? (
              <Diary business={business} bookings={bookings} />
            ) : log.length === 0 ? (
              <p className="wab-empty">Each message in the chat shows up here as the WhatsApp Cloud API payload the real bot receives or sends.</p>
            ) : (
              <ol className="wab-log">
                {log.map((item) => (
                  <li key={item.id} className={`wab-log__item wab-log__item--${item.kind}`}>
                    {item.json ? (
                      <details>
                        <summary>
                          <span className="wab-log__title">{item.title}</span>
                          <span className="wab-log__detail">{item.detail}</span>
                        </summary>
                        <pre>{JSON.stringify(item.json, null, 2)}</pre>
                      </details>
                    ) : (
                      <p>
                        <span className="wab-log__title">{item.title}</span>
                        <span className="wab-log__detail">{item.detail}</span>
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </div>
          <p className="wab-foot">
            Slots follow India time and the business’s real hours, closed days and capacity. Sample businesses and prices.
          </p>
        </div>
      </div>
    </div>
  );
}
