import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { ArrowUpRight, Mail, MessageCircle } from 'lucide-react';
import { useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import CodeBackdrop, { useActiveSection } from '../components/dev/CodeBackdrop';
import { StatusBar, TabBar } from '../components/dev/EditorChrome';
import BuildPreview from '../components/dev/BuildPreview';
import { SITE_CONFIG, whatsappHref } from '../data/config';
import { PROJECTS } from '../data/projects';
import { FAQ, GUIDE, PROCESS, SERVICES, SNIPPETS, type ServiceKey } from './hire/content';
import './hire/hire.css';

/**
 * /hire — the freelance page for clients: what I build, proof, a guide to the right
 * kind of site, how we work, and a brief builder that opens WhatsApp or email.
 */

const SECTION_IDS = SNIPPETS.map((s) => s.id);
const EASE = [0.22, 1, 0.36, 1] as const;

const LIVE_WORK = PROJECTS.filter((p) => p.link && p.id !== 'campusone').map((p) => ({
  id: p.id,
  title: p.title,
  link: p.link as string,
  tech: p.tech.slice(0, 3),
  image: `/Photos/optimized/${p.image.split('/').pop()!.replace(/\.(png|jpe?g)$/i, '.webp')}`,
  type: p.category,
}));

function Rise({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function Words({ text, className }: { text: string; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className={className}>
      {text.split(' ').map((w, i) => (
        <span key={i} className="hire-word">
          <motion.span
            initial={reduce ? false : { y: '110%' }}
            animate={{ y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 + i * 0.07, ease: EASE }}
          >
            {w}
          </motion.span>
        </span>
      )).flatMap((el, i) => (i ? [' ', el] : [el]))}
    </span>
  );
}

/** Small line icons that draw themselves in when their card scrolls into view. */
function Glyph({ kind }: { kind: ServiceKey }) {
  const reduce = useReducedMotion();
  const paths: Record<ServiceKey, string[]> = {
    business: ['M5 20h22', 'M7 20V11h18v9', 'M4 11l3-6h18l3 6', 'M14 20v-5h4v5'],
    store: ['M4 6h3l3 12h14l2-9H9', 'M12 23a1.5 1.5 0 1 0 0.01 0', 'M22 23a1.5 1.5 0 1 0 0.01 0'],
    institution: ['M4 25h24', 'M6 25V13', 'M12 25V13', 'M20 25V13', 'M26 25V13', 'M3 13l13-8 13 8z'],
    invite: ['M4 9h24v15H4z', 'M4 9l12 9 12-9', 'M16 3v4'],
    react: ['M16 16m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0', 'M16 16m-12 0a12 5 0 1 0 24 0a12 5 0 1 0-24 0'],
    care: ['M6 24a11 11 0 1 1 20 0', 'M16 20l6-7', 'M16 20m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0'],
  };
  return (
    <svg viewBox="0 0 32 32" className={`hire-glyph hire-glyph--${kind}`} aria-hidden="true">
      {paths[kind].map((d, i) => (
        <motion.path
          key={i}
          d={d}
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.15 * i, ease: 'easeInOut' }}
        />
      ))}
      {kind === 'react' && (
        <>
          <path d="M16 16m-12 0a12 5 0 1 0 24 0a12 5 0 1 0-24 0" transform="rotate(60 16 16)" />
          <path d="M16 16m-12 0a12 5 0 1 0 24 0a12 5 0 1 0-24 0" transform="rotate(-60 16 16)" />
        </>
      )}
    </svg>
  );
}

function ServiceCard({ s, i }: { s: (typeof SERVICES)[number]; i: number }) {
  const onMove = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <Rise delay={(i % 3) * 0.08} className="hire-svc-wrap">
      <article className="hire-svc" onMouseMove={onMove}>
        <div className="hire-svc__head">
          <Glyph kind={s.key} />
          <span className="hire-svc__idx">{`<${s.key} />`}</span>
        </div>
        <h3 className="hire-svc__title">{s.title}</h3>
        <p className="hire-svc__line">{s.line}</p>
        <p className="hire-svc__for"><span>Good for</span> {s.goodFor}</p>
        <ul className="hire-svc__list">
          {s.youGet.map((g) => <li key={g}>{g}</li>)}
        </ul>
        <p className="hire-svc__proof">// built: {s.proof}</p>
      </article>
    </Rise>
  );
}

function WorkCard({ w, i }: { w: (typeof LIVE_WORK)[number]; i: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.a
      href={w.link}
      target="_blank"
      rel="noopener noreferrer"
      className="hire-work"
      initial={reduce ? false : { opacity: 0, y: 40, rotateX: 12 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.8, delay: (i % 2) * 0.1, ease: EASE }}
      whileHover={reduce ? undefined : { y: -6 }}
    >
      <div className="hire-work__shot">
        <div className="hire-work__bar"><i /><i /><i /><span>{w.link.replace(/^https?:\/\//, '').replace(/\/.*$/, '')}</span></div>
        <picture>
          <source media="(max-width: 767px)" srcSet={w.image.replace(/\.webp$/, '-720.webp')} type="image/webp" />
          <img src={w.image} alt={`${w.title} website`} loading="lazy" decoding="async" />
        </picture>
      </div>
      <div className="hire-work__meta">
        <div>
          <h3>{w.title}</h3>
          <p>{w.tech.join(' · ')}</p>
        </div>
        <span className="hire-work__open">Open live <ArrowUpRight size={15} aria-hidden="true" /></span>
      </div>
    </motion.a>
  );
}

function Guide() {
  const [pick, setPick] = useState(GUIDE[0].id);
  const g = GUIDE.find((x) => x.id === pick)!;
  const svc = SERVICES.find((s) => s.key === g.service)!;
  return (
    <div className="hire-guide">
      <div className="hire-guide__picks" role="tablist" aria-label="Your situation">
        {GUIDE.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={x.id === pick}
            className={`hire-chip${x.id === pick ? ' is-on' : ''}`}
            onClick={() => setPick(x.id)}
          >
            {x.id === pick && <motion.span layoutId="guide-pill" className="hire-chip__bg" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span className="hire-chip__txt">{x.label}</span>
          </button>
        ))}
      </div>
      <div className="hire-guide__panel" role="tabpanel">
        <AnimatePresence mode="wait">
          <motion.div
            key={g.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <p className="hire-guide__call">
              <span className="tk-f">recommend</span>(<span className="tk-s">'{g.label.toLowerCase()}'</span>) <span className="tk-c">→</span>{' '}
              <span className="tk-k">{svc.title}</span>
            </p>
            <h3 className="hire-guide__build">{g.build}</h3>
            <p className="hire-guide__why">{g.why}</p>
            <div className="hire-guide__prep">
              <p>Keep ready:</p>
              <ul>
                {g.prepare.map((p, i) => (
                  <motion.li key={p} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.08 }}>
                    {p}
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Process() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 55%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 110, damping: 28 });
  return (
    <ol className="hire-process" ref={ref}>
      <div className="hire-process__rail" aria-hidden="true"><motion.div style={{ scaleY: fill }} /></div>
      {PROCESS.map((p, i) => (
        <Rise key={p.title} delay={0.05} className="hire-process__step">
          <li>
            <span className="hire-process__node">{i + 1}</span>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </li>
        </Rise>
      ))}
    </ol>
  );
}

function BriefBuilder() {
  const [picked, setPicked] = useState<ServiceKey[]>([]);
  const [name, setName] = useState('');
  const [biz, setBiz] = useState('');
  const [details, setDetails] = useState('');

  const message = useMemo(() => {
    const what = picked.length ? SERVICES.filter((s) => picked.includes(s.key)).map((s) => s.title).join(', ') : 'a website';
    return [
      `Hi Kamel, I'm ${name.trim() || '[your name]'}${biz.trim() ? ` from ${biz.trim()}` : ''}.`,
      `I'm interested in: ${what}.`,
      details.trim() ? `Details: ${details.trim()}` : '',
      'Could you share a quote?',
    ].filter(Boolean).join('\n');
  }, [picked, name, biz, details]);

  const toggle = (k: ServiceKey) => setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));
  const mail = `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(`Website enquiry${biz.trim() ? ` — ${biz.trim()}` : ''}`)}&body=${encodeURIComponent(message)}`;

  return (
    <div className="hire-brief">
      <form className="hire-brief__form" onSubmit={(e) => e.preventDefault()}>
        <fieldset>
          <legend>What do you need?</legend>
          <div className="hire-brief__chips">
            {SERVICES.map((s) => (
              <label key={s.key} className={`hire-pick${picked.includes(s.key) ? ' is-on' : ''}`}>
                <input type="checkbox" checked={picked.includes(s.key)} onChange={() => toggle(s.key)} />
                {s.title}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="hire-brief__row">
          <label>
            <span>Your name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </label>
          <label>
            <span>Business / organisation</span>
            <input value={biz} onChange={(e) => setBiz(e.target.value)} autoComplete="organization" />
          </label>
        </div>
        <label>
          <span>Anything else? <em>(pages, features, deadline)</em></span>
          <textarea rows={3} value={details} onChange={(e) => setDetails(e.target.value)} />
        </label>
      </form>

      <div className="hire-term" aria-live="polite">
        <div className="hire-term__bar"><i /><i /><i /><span>message preview</span></div>
        <pre className="hire-term__body">
          <span className="tk-c">$ </span><span className="tk-f">compose</span> --to kamel{'\n'}
          {message}
          <span className="dev-caret" />
        </pre>
        <div className="hire-term__actions">
          <a className="hire-btn hire-btn--primary" href={whatsappHref(message)} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={17} aria-hidden="true" /> Send on WhatsApp
          </a>
          <a className="hire-btn" href={mail}>
            <Mail size={17} aria-hidden="true" /> Send by email
          </a>
        </div>
      </div>
    </div>
  );
}

export default function HirePage() {
  const active = useActiveSection(SECTION_IDS);
  const file = SNIPPETS.find((s) => s.id === active)?.file ?? 'hello.ts';
  const waStart = whatsappHref('Hi Kamel, I would like to discuss a website for my business.');

  return (
    <div className="dev-page">
      <CodeBackdrop snippets={SNIPPETS} active={active} />
      <TabBar
        tabs={SNIPPETS.map(({ id, file }) => ({ id, file }))}
        active={active}
        right={<a href="/recruiters" className="dev-tabs__link">Recruiter? →</a>}
      />

      <main id="main-content" tabIndex={-1} className="dev-main">
        {/* HERO */}
        <section id="top" className="hire-hero">
          <div className="hire-hero__copy">
            <motion.p className="hire-hero__tag" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
              <span className="hire-dot" /> Taking new projects · {SITE_CONFIG.location}
            </motion.p>
            <h1 className="hire-h1">
              <Words text="Websites that bring" />{' '}
              <Words text="your business" className="hire-h1__accent" />{' '}
              <Words text="real enquiries." />
            </h1>
            <Rise delay={0.5}>
              <p className="hire-lead">
                I'm Kamel Shah, a frontend developer. I design and build fast, mobile-first websites for shops,
                schools, local businesses and events — and look after them after launch.
              </p>
            </Rise>
            <Rise delay={0.65} className="hire-hero__ctas">
              <a className="hire-btn hire-btn--primary" href={waStart} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={18} aria-hidden="true" /> Start your project on WhatsApp
              </a>
              <a className="hire-btn" href="#services" onClick={(e) => { e.preventDefault(); document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' }); }}>
                See what I build
              </a>
            </Rise>
          </div>
          <Rise delay={0.3} className="hire-hero__art">
            <BuildPreview />
          </Rise>
        </section>

        {/* SERVICES */}
        <section id="services" className="hire-sec">
          <Rise><h2 className="hire-h2">What I can build for you</h2></Rise>
          <Rise delay={0.08}><p className="hire-sub">Six kinds of work I have actually delivered. Pick one, or mix them.</p></Rise>
          <div className="hire-svc-grid">
            {SERVICES.map((s, i) => <ServiceCard key={s.key} s={s} i={i} />)}
          </div>
        </section>

        {/* WORK */}
        <section id="work" className="hire-sec">
          <Rise><h2 className="hire-h2">Sites that are live right now</h2></Rise>
          <Rise delay={0.08}><p className="hire-sub">Open any of them on your phone — that is exactly what your customers would see.</p></Rise>
          <div className="hire-work-grid">
            {LIVE_WORK.map((w, i) => <WorkCard key={w.id} w={w} i={i} />)}
          </div>
        </section>

        {/* GUIDE */}
        <section id="guide" className="hire-sec">
          <Rise><h2 className="hire-h2">Not sure what you need?</h2></Rise>
          <Rise delay={0.08}><p className="hire-sub">Pick what sounds like you. Here is what I'd suggest, and what to keep ready.</p></Rise>
          <Rise delay={0.12}><Guide /></Rise>
        </section>

        {/* PROCESS */}
        <section id="process" className="hire-sec">
          <Rise><h2 className="hire-h2">How we work together</h2></Rise>
          <Rise delay={0.08}><p className="hire-sub">No surprises: you see the price before work starts and the design before it's built.</p></Rise>
          <Process />
        </section>

        {/* CONTACT */}
        <section id="contact" className="hire-sec">
          <Rise><h2 className="hire-h2">Tell me about your project</h2></Rise>
          <Rise delay={0.08}><p className="hire-sub">Fill in what you can — it writes the message for you. Nothing is sent until you press a button.</p></Rise>
          <Rise delay={0.12}><BriefBuilder /></Rise>

          <div className="hire-faq">
            <h3 className="hire-h3">Common questions</h3>
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <footer className="hire-foot">
          <p>© {new Date().getFullYear()} Md. Gous Ali Shah (Kamel Shah)</p>
          <nav aria-label="More">
            <a href="/">Portfolio</a>
            <a href="/work/campusone">CampusOne case study</a>
            <a href="/recruiters">For recruiters</a>
            <a href={SITE_CONFIG.socials.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={SITE_CONFIG.socials.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={SITE_CONFIG.socials.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
          </nav>
        </footer>
      </main>

      <StatusBar
        file={file}
        cta={<a href={waStart} target="_blank" rel="noopener noreferrer">Start a project →</a>}
      />
    </div>
  );
}
