import { useState, useRef, useEffect, useCallback, type ReactNode } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { X, ArrowUp, RotateCcw, Mic, MicOff, Copy, Check, ArrowUpRight, Download, Maximize2, Minimize2, Sparkles, MonitorSmartphone, FolderKanban, Trophy, Briefcase } from 'lucide-react';
import { getChatbotReply, type ChatAction } from '../data/chatbotKnowledge';
import './chatbot.css';
import { isTouch } from '../lib/device';

/**
 * Kamel AI — the portfolio assistant.
 * Answers from the portfolio's own data (or an AI model when the server has a key),
 * types its replies out, offers next steps as buttons, suggests follow-up questions,
 * supports voice input where the browser allows it, and remembers the chat for the visit.
 */

interface Message {
  id: string;
  type: 'bot' | 'user';
  text: string;
  actions?: ChatAction[];
  followUps?: string[];
  animate?: boolean;
}

const STORE = 'ks-chat-v2';
const WELCOME: Message = { id: 'welcome', type: 'bot', text: '' };

const STARTERS: { label: string; q: string; icon: ReactNode }[] = [
  { label: 'Build my website', q: 'What can Kamel build for me?', icon: <MonitorSmartphone size={16} /> },
  { label: 'See his projects', q: 'Show his projects', icon: <FolderKanban size={16} /> },
  { label: 'Football league tools', q: 'Tell me about the football league tools', icon: <Trophy size={16} /> },
  { label: "I'm hiring", q: 'Is Kamel open to jobs?', icon: <Briefcase size={16} /> },
];

type SpeechRec = { lang: string; interimResults: boolean; continuous: boolean; start: () => void; stop: () => void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };
const getSpeech = (): (new () => SpeechRec) | null => {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

function load(): Message[] {
  try {
    const raw = sessionStorage.getItem(STORE);
    if (!raw) return [WELCOME];
    const list = JSON.parse(raw) as Message[];
    return Array.isArray(list) && list.length ? list.map((m) => ({ ...m, animate: false })) : [WELCOME];
  } catch {
    return [WELCOME];
  }
}

/** Bold, bullets, numbered steps and links. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, i) => {
        if (!line.trim()) return <span key={i} className="kai-gap" />;
        const bullet = /^\s*[•-]\s+/.test(line);
        const body = line.replace(/^\s*[•-]\s+/, '');
        const parts = body.split(/(\*\*.*?\*\*|https?:\/\/\S+|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,})/g);
        return (
          <span key={i} className={`kai-line${bullet ? ' kai-line--bullet' : ''}`}>
            {parts.map((part, j) => {
              if (/^\*\*.*\*\*$/.test(part)) return <strong key={j}>{part.slice(2, -2)}</strong>;
              if (/^https?:\/\//.test(part)) {
                const clean = part.replace(/[.,!?;:)]+$/, '');
                return <a key={j} href={clean} target="_blank" rel="noopener noreferrer">{clean.replace(/^https?:\/\//, '').replace(/\/$/, '')}</a>;
              }
              if (/^[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(part)) return <a key={j} href={`mailto:${part}`}>{part}</a>;
              return part;
            })}
          </span>
        );
      })}
    </>
  );
}

/** Types the reply out (instantly when reduced motion is on). */
function Typed({ text, animate, onDone, onTick }: { text: string; animate: boolean; onDone: () => void; onTick: () => void }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(animate && !reduce ? 0 : text.length);
  useEffect(() => {
    if (n >= text.length) {
      onDone();
      return;
    }
    const step = Math.max(2, Math.round(text.length / 90));
    const t = window.setTimeout(() => {
      setN((v) => Math.min(text.length, v + step));
      onTick();
    }, 14);
    return () => window.clearTimeout(t);
  }, [n, text, onDone, onTick]);
  const done = n >= text.length;
  return (
    <>
      <span className="sr-only">{text.replace(/\*\*/g, '')}</span>
      <span aria-hidden="true">
        <Rich text={done ? text : text.slice(0, n)} />
        {!done && <span className="kai-caret" />}
      </span>
    </>
  );
}

/** The launcher orb has eyes that follow the cursor and blink now and then. */
function WatchingOrb() {
  const eyes = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (isTouch || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    const onMove = (e: PointerEvent) => {
      const el = eyes.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.max(1, Math.hypot(dx, dy));
      const k = Math.min(1, d / 260);
      tx = (dx / d) * 3.2 * k;
      ty = (dy / d) * 3.2 * k;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const tick = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      eyes.current?.style.setProperty('--ex', `${x.toFixed(2)}px`);
      eyes.current?.style.setProperty('--ey', `${y.toFixed(2)}px`);
      // Sleep once the eyes have settled; the next pointer move wakes them.
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.02 ? requestAnimationFrame(tick) : 0;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <span className="kai-orb kai-orb--eyes" style={{ width: 52, height: 52 }} aria-hidden="true">
      <span className="kai-orb__core" />
      <span ref={eyes} className="kai-eyes">
        <span className="kai-eye"><span className="kai-pupil" /></span>
        <span className="kai-eye"><span className="kai-pupil" /></span>
      </span>
    </span>
  );
}

function Orb({ size = 36, thinking = false }: { size?: number; thinking?: boolean }) {
  return (
    <span className={`kai-orb${thinking ? ' is-thinking' : ''}`} style={{ width: size, height: size }} aria-hidden="true">
      <span className="kai-orb__core" />
      <Sparkles size={Math.round(size * 0.42)} className="kai-orb__icon" />
    </span>
  );
}

export default function Chatbot() {
  const reduceMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [overForm, setOverForm] = useState(false);
  const [wide, setWide] = useState(false);
  const [messages, setMessages] = useState<Message[]>(load);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingId, setTypingId] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const requestControllerRef = useRef<AbortController | null>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<SpeechRec | null>(null);
  const wasOpenRef = useRef(false);
  const Speech = getSpeech();

  const scrollDown = useCallback(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORE, JSON.stringify(messages.slice(-30).map(({ animate: _a, ...m }) => m)));
    } catch {
      /* private mode: keep the chat in memory only */
    }
  }, [messages]);

  useEffect(() => {
    scrollDown();
  }, [messages, isTyping, isOpen, scrollDown]);

  useEffect(() => {
    if (!isOpen) return;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 250);
    return () => window.clearTimeout(focusTimer);
  }, [isOpen]);

  // On phones, step aside while the contact form's buttons are on screen.
  useEffect(() => {
    if (!window.matchMedia('(max-width: 639px)').matches) return;
    let io: IntersectionObserver | undefined;
    const watch = () => {
      const submit = document.querySelector('#contact form button[type="submit"]');
      if (!submit || io) return;
      io = new IntersectionObserver(([e]) => setOverForm(e.isIntersecting), { rootMargin: '0px 0px 60px 0px' });
      io.observe(submit);
    };
    watch();
    window.addEventListener('ks-sections-ready', watch);
    return () => {
      window.removeEventListener('ks-sections-ready', watch);
      io?.disconnect();
    };
  }, []);

  // Return focus to the launcher on close.
  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      return;
    }
    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;
    const active = document.activeElement;
    if (!active || active === document.body || panelRef.current?.contains(active)) launcherRef.current?.focus();
  }, [isOpen]);

  useEffect(() => () => {
    requestControllerRef.current?.abort();
    recRef.current?.stop();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    const onOpen = () => setIsOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('ks-open-chat', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('ks-open-chat', onOpen);
    };
  }, []);

  const handleSendMessage = async (text: string) => {
    const question = text.trim();
    if (!question || isTyping) return;
    recRef.current?.stop();

    const userMsg: Message = { id: `${Date.now()}-u`, type: 'user', text: question };
    const history = [...messages.filter((m) => m.id !== 'welcome').slice(-10), userMsg].map((message) => ({
      role: message.type === 'bot' ? ('assistant' as const) : ('user' as const),
      text: message.text.slice(0, 1000),
    }));
    const controller = new AbortController();
    requestControllerRef.current = controller;
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    const local = getChatbotReply(question);
    let answer = local.text;
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });
      if (response.ok) {
        const result = (await response.json()) as { text?: string; mode?: 'ai' | 'knowledge' };
        if (result.mode === 'ai' && result.text?.trim()) answer = result.text.trim();
      }
    } catch {
      if (controller.signal.aborted) return;
    }
    // A short pause feels more natural than an instant wall of text.
    await new Promise((r) => window.setTimeout(r, 380));
    if (controller.signal.aborted) return;
    const id = `${Date.now()}-b`;
    setMessages((prev) => [...prev, { id, type: 'bot', text: answer, actions: local.actions, followUps: local.followUps, animate: true }]);
    setTypingId(id);
    if (requestControllerRef.current === controller) {
      requestControllerRef.current = null;
      setIsTyping(false);
    }
  };

  const startNewChat = () => {
    requestControllerRef.current?.abort();
    requestControllerRef.current = null;
    setMessages([WELCOME]);
    setInputValue('');
    setIsTyping(false);
    setTypingId(null);
    inputRef.current?.focus();
  };

  const toggleMic = () => {
    if (!Speech) return;
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const rec = new Speech();
    rec.lang = navigator.language?.startsWith('hi') ? 'hi-IN' : 'en-IN';
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e) => {
      const said = Array.from(e.results).map((r) => r[0].transcript).join('');
      setInputValue(said);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const copy = (m: Message) => {
    navigator.clipboard?.writeText(m.text.replace(/\*\*/g, '')).then(() => {
      setCopied(m.id);
      window.setTimeout(() => setCopied(null), 1400);
    }, () => undefined);
  };

  const lastBot = [...messages].reverse().find((m) => m.type === 'bot' && m.id !== 'welcome');
  const fresh = messages.length === 1;

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setIsOpen(true)}
        className={`kai-launcher ${isOpen || overForm ? 'is-hidden' : ''}`}
        tabIndex={overForm ? -1 : undefined}
        aria-label="Open Kamel AI assistant"
        aria-expanded={isOpen}
        title="Ask Kamel AI"
      >
        <WatchingOrb />
        <span className="kai-launcher__label">Ask Kamel AI</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={panelRef}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 1, clipPath: 'circle(26px at calc(100% - 42px) calc(100% - 42px))' }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, clipPath: 'circle(150% at calc(100% - 42px) calc(100% - 42px))' }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 1, clipPath: 'circle(26px at calc(100% - 42px) calc(100% - 42px))', transition: { duration: 0.35, ease: [0.55, 0, 0.75, 0.2] } }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-label="Kamel AI assistant"
            className={`kai-panel${wide ? ' is-wide' : ''}`}
          >
            <div className="kai-head">
              <Orb size={38} thinking={isTyping} />
              <div className="kai-head__text">
                <h3>Kamel AI</h3>
                <p><span className="kai-live" aria-hidden="true" /> {isTyping ? 'Thinking…' : 'Online · answers instantly'}</p>
              </div>
              <div className="kai-head__btns">
                <button type="button" onClick={startNewChat} aria-label="Start a new chat" title="New chat"><RotateCcw size={15} /></button>
                <button type="button" className="kai-only-desktop" onClick={() => setWide((w) => !w)} aria-label={wide ? 'Make the chat smaller' : 'Make the chat bigger'} title={wide ? 'Smaller' : 'Bigger'}>
                  {wide ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                </button>
                <button type="button" onClick={() => setIsOpen(false)} aria-label="Close Kamel AI assistant"><X size={17} /></button>
              </div>
            </div>

            <div ref={listRef} className="kai-list" aria-live="polite" aria-relevant="additions" data-lenis-prevent>
              {fresh && (
                <motion.div className="kai-welcome" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
                  <Orb size={64} />
                  <h4>Hi, I'm Kamel AI</h4>
                  <p>Ask me anything about Kamel's work, getting a website built, or his free football league tools.</p>
                  <div className="kai-starters">
                    {STARTERS.map((s, i) => (
                      <motion.button
                        key={s.label}
                        type="button"
                        onClick={() => handleSendMessage(s.q)}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 + i * 0.06 }}
                      >
                        {s.icon}
                        <span>{s.label}</span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              {messages.filter((m) => m.id !== 'welcome').map((msg) => {
                const typing = msg.id === typingId;
                return (
                  <motion.div
                    key={msg.id}
                    className={`kai-msg kai-msg--${msg.type}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22 }}
                  >
                    {msg.type === 'bot' && <Orb size={26} />}
                    <div className="kai-msg__col">
                      <div className="kai-bubble">
                        {msg.type === 'bot' ? (
                          <Typed text={msg.text} animate={!!msg.animate && typing} onDone={() => typing && setTypingId(null)} onTick={scrollDown} />
                        ) : (
                          msg.text
                        )}
                      </div>
                      {msg.type === 'bot' && !typing && (
                        <>
                          {!!msg.actions?.length && (
                            <div className="kai-actions">
                              {msg.actions.map((a) => (
                                <a
                                  key={a.href + a.label}
                                  href={a.href}
                                  target={a.external ? '_blank' : undefined}
                                  rel={a.external ? 'noopener noreferrer' : undefined}
                                  download={a.download ? '' : undefined}
                                  className="kai-action"
                                  onClick={() => { if (a.href.startsWith('/#')) setIsOpen(false); }}
                                >
                                  {a.download ? <Download size={13} aria-hidden="true" /> : <ArrowUpRight size={13} aria-hidden="true" />}
                                  {a.label}
                                </a>
                              ))}
                            </div>
                          )}
                          <button type="button" className="kai-copy" onClick={() => copy(msg)} aria-label="Copy answer">
                            {copied === msg.id ? <Check size={12} /> : <Copy size={12} />} {copied === msg.id ? 'Copied' : 'Copy'}
                          </button>
                        </>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {isTyping && (
                <div className="kai-msg kai-msg--bot" role="status">
                  <Orb size={26} thinking />
                  <div className="kai-thinking"><span>Thinking</span><i /><i /><i /></div>
                </div>
              )}

              {!isTyping && !typingId && lastBot?.followUps && lastBot.id === messages[messages.length - 1]?.id && (
                <div className="kai-follow" aria-label="Suggested questions">
                  {lastBot.followUps.map((f) => (
                    <button key={f} type="button" onClick={() => handleSendMessage(f)}>{f}</button>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                handleSendMessage(inputValue);
              }}
              className="kai-input"
            >
              <div className="kai-input__box">
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value.slice(0, 600))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(inputValue);
                    }
                  }}
                  aria-label="Ask Kamel AI a question"
                  placeholder={listening ? 'Listening…' : 'Ask anything…'}
                />
                {Speech && (
                  <button type="button" className={`kai-mic${listening ? ' is-on' : ''}`} onClick={toggleMic} aria-label={listening ? 'Stop voice input' : 'Speak your question'} aria-pressed={listening}>
                    {listening ? <MicOff size={16} /> : <Mic size={16} />}
                  </button>
                )}
                <button type="submit" className="kai-send" disabled={!inputValue.trim() || isTyping} aria-label="Send message">
                  <ArrowUp size={17} />
                </button>
              </div>
              <p className="kai-foot">Answers come from Kamel's portfolio. For anything else, message him directly.</p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
