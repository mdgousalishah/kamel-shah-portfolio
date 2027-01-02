import { animate, motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Download, Mail, Phone, Github, Linkedin, MapPin, FileText, Instagram } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import CodeBackdrop, { useActiveSection } from '../components/dev/CodeBackdrop';
import { StatusBar, TabBar } from '../components/dev/EditorChrome';
import ResumeByEmail from '../components/ResumeByEmail';
import { SITE_CONFIG, whatsappHref } from '../data/config';
import { PROJECTS } from '../data/projects';
import { CERTIFICATIONS } from '../data/certifications';
import { experiences } from '../sections/Experience';
import { educationData } from '../sections/Education';
import { REC_SNIPPETS } from './recruiters/content';
import './hire/hire.css';
import './recruiters/recruiters.css';

/**
 * /recruiters — a one-page, skim-in-a-minute summary for hiring teams, in the same
 * developer "editor" world as /hire. Everything is read from the portfolio's data files,
 * so it stays in sync. Every block ends in a direct link to the full detail.
 */

const PROFILE_GITHUB = SITE_CONFIG.socials.github.replace(/\/+$/, '');
const SECTION_IDS = REC_SNIPPETS.map((s) => s.id);
const EASE = [0.22, 1, 0.36, 1] as const;

const AT_A_GLANCE: [string, string][] = [
  ['role', 'Frontend Developer · React & TypeScript'],
  ['openTo', 'Frontend Developer and React Developer roles'],
  ['location', SITE_CONFIG.location],
  ['experience', 'IT & technical support since June 2023 · Developer internship (2025)'],
];

const SKILLS = [
  { group: 'Frontend', items: ['React', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'HTML5 / CSS3', 'Responsive design'] },
  { group: 'Backend', items: ['Node.js', 'Express', 'PHP', 'Laravel', 'REST APIs'] },
  { group: 'Data', items: ['PostgreSQL', 'Supabase', 'MySQL', 'MongoDB', 'Firebase'] },
  { group: 'AI & cloud', items: ['RAG & vector databases', 'Agentic AI', 'Microsoft Azure'] },
  { group: 'Tools', items: ['Git', 'GitHub', 'Vite', 'Postman', 'VS Code'] },
];

const QUICK_LINKS = [
  { label: 'Full portfolio', href: '/', note: 'Everything in detail' },
  { label: 'CampusOne case study', href: '/work/campusone', note: 'Architecture & key decisions' },
  { label: 'All projects', href: '/#projects', note: `${PROJECTS.length} projects with live links` },
  { label: 'Experience', href: '/#experience', note: 'Roles and responsibilities' },
  { label: 'Certificates', href: '/#certifications', note: `${CERTIFICATIONS.filter((c) => c.image).length} certificates, viewable` },
  { label: 'Full profile', href: '/profile', note: 'Identity & background' },
];

const TOP_CERTS = CERTIFICATIONS.slice(0, 5);
const LIVE_COUNT = PROJECTS.filter((p) => p.link).length;
const shortYear = (period: string) => period.replace(/\s*—\s*/g, '–');

function Rise({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? to : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration: 1.2, ease: 'easeOut', onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, reduce, to]);
  return <span ref={ref}>{n}</span>;
}

/** Hero motion graphic: a terminal "runs" the candidate profile and prints it line by line. */
function ProfileTerminal() {
  const reduce = useReducedMotion();
  const line = (i: number) => ({
    initial: reduce ? false : { opacity: 0, x: -8 },
    animate: { opacity: 1, x: 0 },
    transition: { delay: 0.9 + i * 0.28, duration: 0.4, ease: EASE },
  });
  return (
    <div className="rec-term">
      <div className="hire-term__bar"><i /><i /><i /><span>~/candidates</span></div>
      <div className="rec-term__body">
        <p>
          <span className="tk-c">$ </span>
          <motion.span
            className="rec-term__cmd"
            initial={reduce ? false : { clipPath: 'inset(0 100% 0 0)' }}
            animate={{ clipPath: 'inset(0 0% 0 0)' }}
            transition={{ duration: 0.7, delay: 0.2, ease: 'linear' }}
          >
            <span className="tk-f">npx</span> view-profile kamel-shah
          </motion.span>
        </p>
        <motion.p {...line(0)} className="tk-c">// loaded from the portfolio's data files</motion.p>
        <motion.p {...line(1)}>{'{'}</motion.p>
        {AT_A_GLANCE.map(([k, v], i) => (
          <motion.p key={k} {...line(2 + i)} className="rec-term__kv">
            <span className="tk-f">{'  '}{k}</span>: <span className="tk-s">"{v}"</span>,
          </motion.p>
        ))}
        <motion.p {...line(6)}>{'}'}</motion.p>
        <motion.p {...line(7)} className="rec-term__ok">
          ✓ resume.pdf ready <span className="dev-caret" />
        </motion.p>
      </div>
    </div>
  );
}

function MoreLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} className="rec-more">
      {children} <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );
}

export default function RecruitersPage() {
  const active = useActiveSection(SECTION_IDS);
  const file = REC_SNIPPETS.find((s) => s.id === active)?.file ?? 'profile.ts';
  const reduce = useReducedMotion();
  const campus = PROJECTS.find((p) => p.id === 'campusone');
  const others = PROJECTS.filter((p) => p.id !== 'campusone');

  return (
    <div className="dev-page">
      <CodeBackdrop snippets={REC_SNIPPETS} active={active} />
      <TabBar
        tabs={REC_SNIPPETS.map(({ id, file }) => ({ id, file }))}
        active={active}
        right={<a href="/hire" className="dev-tabs__link">Need a website? →</a>}
      />

      <main id="main-content" tabIndex={-1} className="dev-main">
        {/* ── Intro ─────────────────────────────── */}
        <section id="top" className="hire-hero rec-hero">
          <div>
            <motion.p className="hire-hero__tag" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <span className="hire-dot" /> Open to frontend roles · one-minute summary
            </motion.p>
            <motion.h1
              className="hire-h1 rec-h1"
              initial={reduce ? false : { opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
            >
              Md. Gous Ali Shah
            </motion.h1>
            <Rise delay={0.25}>
              <p className="rec-alias">Kamel Shah · <span>Frontend developer (React)</span></p>
              <p className="hire-lead">
                I build practical web applications with React, TypeScript and Node.js. I’m currently building
                CampusOne, a multi-tenant school ERP on Supabase and PostgreSQL, and I’ve supported IT across five
                schools since 2023.
              </p>
              <p className="rec-loc"><MapPin size={15} aria-hidden="true" /> {SITE_CONFIG.location}</p>
            </Rise>
            <Rise delay={0.4} className="hire-hero__ctas">
              <a href={SITE_CONFIG.resume} download className="hire-btn hire-btn--primary">
                <Download size={17} aria-hidden="true" /> Download resume
              </a>
              <a href={`mailto:${SITE_CONFIG.email}`} className="hire-btn">
                <Mail size={17} aria-hidden="true" /> Email me
              </a>
              <a href={SITE_CONFIG.socials.linkedin} target="_blank" rel="noopener noreferrer" className="hire-btn" aria-label="LinkedIn (opens in a new tab)">
                <Linkedin size={17} aria-hidden="true" /> LinkedIn
              </a>
              <a href={SITE_CONFIG.socials.github} target="_blank" rel="noopener noreferrer" className="hire-btn" aria-label="GitHub (opens in a new tab)">
                <Github size={17} aria-hidden="true" /> GitHub
              </a>
            </Rise>
            <Rise delay={0.45}>
              <ResumeByEmail className="rec-rbe" />
            </Rise>
          </div>
          <Rise delay={0.2}>
            <ProfileTerminal />
            <dl className="rec-stats">
              <div><dt>Projects</dt><dd><CountUp to={PROJECTS.length} /></dd></div>
              <div><dt>Live sites</dt><dd><CountUp to={LIVE_COUNT} /></dd></div>
              <div><dt>Certificates</dt><dd><CountUp to={CERTIFICATIONS.length} /></dd></div>
            </dl>
          </Rise>
        </section>

        {/* ── Skills ────────────────────────────── */}
        <section id="skills" className="hire-sec">
          <Rise><h2 className="hire-h2">Core skills</h2></Rise>
          <div className="rec-skills">
            {SKILLS.map((s, gi) => (
              <Rise key={s.group} delay={gi * 0.06} className="rec-skill">
                <h3>{s.group}</h3>
                <ul>
                  {s.items.map((item, i) => (
                    <motion.li
                      key={item}
                      initial={reduce ? false : { opacity: 0, scale: 0.85 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.15 + gi * 0.06 + i * 0.04, duration: 0.35 }}
                    >
                      {item}
                    </motion.li>
                  ))}
                </ul>
              </Rise>
            ))}
          </div>
          <MoreLink href="/#skills">See every skill with the project that used it</MoreLink>
        </section>

        {/* ── Experience ────────────────────────── */}
        <section id="experience" className="hire-sec">
          <Rise><h2 className="hire-h2">Experience</h2></Rise>
          <ol className="hire-process rec-exp">
            <div className="hire-process__rail" aria-hidden="true"><motion.div initial={reduce ? false : { scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, ease: EASE }} /></div>
            {experiences.map((exp, i) => (
              <Rise key={exp.company} delay={i * 0.12} className="hire-process__step">
                <li>
                  <span className="hire-process__node">{i + 1}</span>
                  <p className="rec-period">{shortYear(exp.period)}</p>
                  <h3>{exp.role}</h3>
                  <p className="rec-company">{exp.company}</p>
                  <p>{exp.tasks[0]}</p>
                </li>
              </Rise>
            ))}
          </ol>
          <MoreLink href="/#experience">Full experience</MoreLink>
        </section>

        {/* ── Projects ──────────────────────────── */}
        <section id="projects" className="hire-sec">
          <Rise><h2 className="hire-h2">Selected projects</h2></Rise>
          {campus && (
            <Rise delay={0.08}>
              <a href={campus.caseStudy} className="rec-feature">
                <div className="rec-feature__copy">
                  <p className="rec-feature__tag">Featured · case study</p>
                  <h3>{campus.title}</h3>
                  <p>{campus.tagline}</p>
                  <p className="rec-mono">{campus.tech.slice(0, 5).join(' · ')}</p>
                  <span className="rec-feature__go">Read the case study <ArrowUpRight size={16} aria-hidden="true" /></span>
                </div>
                <div className="rec-feature__img">
                  <img src={campus.imageWebp ?? campus.image} alt="CampusOne dashboard preview" loading="lazy" decoding="async" />
                </div>
              </a>
            </Rise>
          )}
          <ul className="rec-projects">
            {others.map((p, i) => {
              const repo = p.github && p.github.replace(/\/+$/, '') !== PROFILE_GITHUB ? p.github : undefined;
              return (
                <motion.li
                  key={p.id}
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-5% 0px' }}
                  transition={{ delay: i * 0.06, duration: 0.5, ease: EASE }}
                >
                  <div>
                    <h3>{p.title}</h3>
                    <p>{p.category}</p>
                  </div>
                  <p className="rec-mono">{p.tech.slice(0, 4).join(' · ')}</p>
                  <div className="rec-projects__links">
                    {p.caseStudy && <a href={p.caseStudy} aria-label={`Case study: ${p.title}`}>Case study <ArrowUpRight size={14} aria-hidden="true" /></a>}
                    {p.link && <a href={p.link} target="_blank" rel="noopener noreferrer" aria-label={`Live site: ${p.title} (opens in a new tab)`}>Live <ArrowUpRight size={14} aria-hidden="true" /></a>}
                    {repo && <a href={repo} target="_blank" rel="noopener noreferrer" aria-label={`Source code: ${p.title} (opens in a new tab)`}>Code <ArrowUpRight size={14} aria-hidden="true" /></a>}
                  </div>
                </motion.li>
              );
            })}
          </ul>
          <MoreLink href="/#projects">Projects in detail</MoreLink>
        </section>

        {/* ── Education + Certifications ────────── */}
        <section id="education" className="hire-sec">
          <Rise><h2 className="hire-h2">Education & certifications</h2></Rise>
          <div className="rec-two">
            <Rise className="rec-panel">
              <h3 className="rec-panel__title">Education</h3>
              <ul>
                {educationData.map((e) => (
                  <li key={e.degree}>
                    <h4>{e.degree}</h4>
                    <p>{e.institution} · {e.status}</p>
                  </li>
                ))}
              </ul>
              <MoreLink href="/#education">Education details</MoreLink>
            </Rise>
            <Rise delay={0.1} className="rec-panel">
              <h3 className="rec-panel__title">Top certifications</h3>
              <ul>
                {TOP_CERTS.map((c) => (
                  <li key={c.id}>
                    <h4>{c.title}</h4>
                    <p>{c.issuer}{c.date ? ` · ${c.date}` : ''}</p>
                  </li>
                ))}
              </ul>
              <MoreLink href="/#certifications">{`View all ${CERTIFICATIONS.length} certificates`}</MoreLink>
            </Rise>
          </div>

          <h3 className="hire-h3 rec-go-title">Go straight to</h3>
          <ul className="rec-links">
            {QUICK_LINKS.map((l, i) => (
              <Rise key={l.href} delay={i * 0.05}>
                <a href={l.href} className="rec-link">
                  <span>
                    <strong>{l.label}</strong>
                    <small>{l.note}</small>
                  </span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              </Rise>
            ))}
          </ul>
        </section>

        {/* ── Contact ───────────────────────────── */}
        <section id="contact" className="hire-sec">
          <Rise className="rec-contact">
            <div>
              <h2 className="hire-h2">Let’s talk.</h2>
              <p className="hire-sub">Email, call or message, whichever is easiest.</p>
            </div>
            <ul>
              <li><a href={`mailto:${SITE_CONFIG.email}`}><Mail size={18} aria-hidden="true" /> {SITE_CONFIG.email}</a></li>
              <li>
                <a href={`tel:${SITE_CONFIG.phone.replace(/\s/g, '')}`}><Phone size={18} aria-hidden="true" /> {SITE_CONFIG.phone}</a>
                <span className="rec-sep">·</span>
                <a href={whatsappHref()} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              </li>
              <li><a href={SITE_CONFIG.socials.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={18} aria-hidden="true" /> LinkedIn profile</a></li>
              <li><a href={SITE_CONFIG.socials.instagram} target="_blank" rel="noopener noreferrer"><Instagram size={18} aria-hidden="true" /> Instagram</a></li>
              <li><a href={SITE_CONFIG.resume} download><FileText size={18} aria-hidden="true" /> Resume (PDF)</a></li>
            </ul>
          </Rise>
        </section>

        <footer className="hire-foot">
          <p>© {new Date().getFullYear()} Md. Gous Ali Shah (Kamel Shah)</p>
          <nav aria-label="More">
            <a href="/">Portfolio</a>
            <a href="/work/campusone">CampusOne case study</a>
            <a href="/hire">Hire me for a website</a>
            <a href="/profile">Full profile</a>
          </nav>
        </footer>
      </main>

      <StatusBar file={file} cta={<a href={SITE_CONFIG.resume} download>Download resume ↓</a>} />
    </div>
  );
}
