import { ArrowLeft, ArrowUpRight, Download, Mail, Phone, Github, Linkedin, MapPin, FileText } from 'lucide-react';
import { SITE_CONFIG, whatsappHref } from '../data/config';
import { PROJECTS } from '../data/projects';
import { CERTIFICATIONS } from '../data/certifications';
import { experiences } from '../sections/Experience';
import { educationData } from '../sections/Education';
import ThemeToggle from '../components/ThemeToggle';

/**
 * /recruiters — a one-page, skim-in-a-minute summary for hiring teams.
 * Everything is read from the same data files as the main portfolio, so it stays in sync.
 * Every block ends in a direct link to the full detail.
 */

const PROFILE_GITHUB = SITE_CONFIG.socials.github.replace(/\/+$/, '');

const AT_A_GLANCE = [
  { label: 'Role', value: 'Software Developer · Full-Stack Web Development' },
  { label: 'Open to', value: 'Software Developer and Full-Stack Developer roles' },
  { label: 'Location', value: SITE_CONFIG.location },
  { label: 'Experience', value: 'IT & technical support since June 2023 · Developer internship (2025)' },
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
  { label: 'Full profile', href: '/kamel-shah', note: 'Identity & background' },
];

const TOP_CERTS = CERTIFICATIONS.slice(0, 5);

const shortYear = (period: string) => period.replace(/\s*—\s*/g, '–');

function SectionTitle({ index, children }: { index: string; children: string }) {
  return (
    <div className="flex items-baseline gap-3 border-t border-line pt-5">
      <span className="section-index text-sm">{index}</span>
      <h2 className="font-serif text-[1.6rem] leading-tight text-ink">{children}</h2>
    </div>
  );
}

function MoreLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} className="link-quiet mt-5 inline-flex items-center gap-1.5 text-sm font-medium">
      {children}
      <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );
}

export default function RecruitersPage() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <header className="sticky top-0 z-50 border-b border-line bg-ivory/92 backdrop-blur-md">
        <div className="wrap flex h-[var(--nav-height)] items-center justify-between gap-4">
          <a href="/" className="link-quiet inline-flex items-center gap-2 text-sm font-medium">
            <ArrowLeft size={16} aria-hidden="true" />
            Full portfolio
          </a>
          <a href="/" className="flex items-center gap-3" aria-label="Kamel Shah — home">
            <img src={SITE_CONFIG.logo} alt="" width={320} height={127} className="h-6 w-auto" />
            <span className="hidden text-[0.8125rem] font-semibold tracking-[0.2em] text-ink sm:inline">KAMEL SHAH</span>
          </a>
          <ThemeToggle />
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="outline-none">
        {/* ── Intro ─────────────────────────────── */}
        <section className="wrap pt-12 pb-12 sm:pt-16">
          <p className="eyebrow">For recruiters · one-minute summary</p>
          <div className="mt-6 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h1 className="display text-[clamp(2.6rem,7vw,5.25rem)] text-ink">Md. Gous Ali Shah</h1>
              <p className="mt-3 font-serif text-[clamp(1.2rem,2.2vw,1.5rem)] italic text-ink-soft">
                Kamel Shah · Full-stack web developer
              </p>
              <p className="lead mt-6 max-w-[40rem]">
                I build practical web applications with React, TypeScript and Node.js. I’m currently building
                CampusOne, a multi-tenant school ERP on Supabase and PostgreSQL, and I’ve supported IT across five
                schools since 2023.
              </p>
              <p className="mt-4 inline-flex items-center gap-2 text-sm text-muted">
                <MapPin size={15} aria-hidden="true" />
                {SITE_CONFIG.location}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:flex-col lg:items-stretch">
              <a href={SITE_CONFIG.resume} download className="btn btn-primary justify-center">
                Download resume
                <Download size={16} aria-hidden="true" />
              </a>
              <a href={`mailto:${SITE_CONFIG.email}`} className="btn btn-outline justify-center">
                Email me
                <Mail size={16} aria-hidden="true" />
              </a>
              <div className="flex gap-3">
                <a href={SITE_CONFIG.socials.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-outline flex-1 justify-center" aria-label="LinkedIn (opens in a new tab)">
                  <Linkedin size={16} aria-hidden="true" />
                  LinkedIn
                </a>
                <a href={SITE_CONFIG.socials.github} target="_blank" rel="noopener noreferrer" className="btn btn-outline flex-1 justify-center" aria-label="GitHub (opens in a new tab)">
                  <Github size={16} aria-hidden="true" />
                  GitHub
                </a>
              </div>
            </div>
          </div>

          <dl className="mt-12 grid grid-cols-1 border-t border-line sm:grid-cols-2 lg:grid-cols-4">
            {AT_A_GLANCE.map((f, i) => (
              <div key={f.label} className={`border-b border-line py-5 sm:pr-5 lg:border-b-0 ${i > 0 ? 'lg:border-l lg:pl-6' : ''} ${i % 2 === 1 ? 'sm:border-l sm:pl-5' : ''}`}>
                <dt className="eyebrow">{f.label}</dt>
                <dd className="mt-2 font-serif text-lg leading-snug text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ── Skills + Experience ───────────────── */}
        <section className="wrap grid grid-cols-1 gap-14 pb-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionTitle index="01">Core skills</SectionTitle>
            <dl className="mt-6 space-y-4">
              {SKILLS.map((s) => (
                <div key={s.group} className="grid grid-cols-[6.5rem_1fr] gap-3">
                  <dt className="pt-1 text-sm font-medium text-muted">{s.group}</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {s.items.map((item) => (
                      <span key={item} className="tag">{item}</span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
            <MoreLink href="/#skills">See all skills</MoreLink>
          </div>

          <div className="lg:col-span-7">
            <SectionTitle index="02">Experience</SectionTitle>
            <ol className="mt-6 space-y-6">
              {experiences.map((exp) => (
                <li key={exp.company} className="grid grid-cols-1 gap-1 sm:grid-cols-[10rem_1fr] sm:gap-6">
                  <p className="text-sm text-muted">{shortYear(exp.period)}</p>
                  <div>
                    <h3 className="font-serif text-xl leading-snug text-ink">{exp.role}</h3>
                    <p className="text-sm text-muted">{exp.company}</p>
                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">{exp.tasks[0]}</p>
                  </div>
                </li>
              ))}
            </ol>
            <MoreLink href="/#experience">Full experience</MoreLink>
          </div>
        </section>

        {/* ── Projects ──────────────────────────── */}
        <section className="wrap pb-14">
          <SectionTitle index="03">Selected projects</SectionTitle>
          <ul className="mt-6 divide-y divide-line border-b border-line">
            {PROJECTS.map((p) => {
              const repo = p.github && p.github.replace(/\/+$/, '') !== PROFILE_GITHUB ? p.github : undefined;
              return (
                <li key={p.id} className="grid grid-cols-1 gap-3 py-5 md:grid-cols-12 md:items-center md:gap-6">
                  <div className="md:col-span-5">
                    <h3 className="font-serif text-xl leading-snug text-ink">{p.title}</h3>
                    <p className="text-sm text-muted">{p.category}</p>
                  </div>
                  <p className="text-sm text-ink-soft md:col-span-4">{p.tech.slice(0, 5).join(' · ')}</p>
                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium md:col-span-3 md:justify-end">
                    {p.caseStudy && (
                      <a href={p.caseStudy} className="link-quiet inline-flex items-center gap-1" aria-label={`Case study: ${p.title}`}>
                        Case study <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    )}
                    {p.link && (
                      <a href={p.link} target="_blank" rel="noopener noreferrer" className="link-quiet inline-flex items-center gap-1" aria-label={`Live site: ${p.title} (opens in a new tab)`}>
                        Live <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    )}
                    {repo && (
                      <a href={repo} target="_blank" rel="noopener noreferrer" className="link-quiet inline-flex items-center gap-1" aria-label={`Source code: ${p.title} (opens in a new tab)`}>
                        Code <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <MoreLink href="/#projects">Projects in detail</MoreLink>
        </section>

        {/* ── Education + Certifications ────────── */}
        <section className="wrap grid grid-cols-1 gap-14 pb-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <SectionTitle index="04">Education</SectionTitle>
            <ul className="mt-6 space-y-5">
              {educationData.map((e) => (
                <li key={e.degree}>
                  <h3 className="font-serif text-lg leading-snug text-ink">{e.degree}</h3>
                  <p className="text-sm text-muted">
                    {e.institution} · {e.status}
                  </p>
                </li>
              ))}
            </ul>
            <MoreLink href="/#education">Education details</MoreLink>
          </div>

          <div className="lg:col-span-6">
            <SectionTitle index="05">Top certifications</SectionTitle>
            <ul className="mt-6 space-y-5">
              {TOP_CERTS.map((c) => (
                <li key={c.id}>
                  <h3 className="font-serif text-lg leading-snug text-ink">{c.title}</h3>
                  <p className="text-sm text-muted">
                    {c.issuer}
                    {c.date ? ` · ${c.date}` : ''}
                  </p>
                </li>
              ))}
            </ul>
            <MoreLink href="/#certifications">{`View all ${CERTIFICATIONS.length} certificates`}</MoreLink>
          </div>
        </section>

        {/* ── Quick links ───────────────────────── */}
        <section className="wrap pb-14">
          <SectionTitle index="06">Go straight to</SectionTitle>
          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {QUICK_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="group flex h-full items-center justify-between gap-4 rounded-xl border border-line bg-paper px-5 py-4 transition-colors hover:border-ink">
                  <span>
                    <span className="block font-serif text-lg text-ink">{l.label}</span>
                    <span className="block text-sm text-muted">{l.note}</span>
                  </span>
                  <ArrowUpRight size={18} aria-hidden="true" className="shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Contact ───────────────────────────── */}
        <section className="border-t border-line bg-paper">
          <div className="wrap grid grid-cols-1 gap-8 py-14 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="eyebrow">Hiring?</p>
              <h2 className="display mt-4 text-[clamp(2rem,4.5vw,3.25rem)] text-ink">Let’s talk.</h2>
              <p className="mt-3 text-ink-soft">Email, call or message, whichever is easiest.</p>
            </div>
            <ul className="space-y-3 text-[0.9375rem] lg:col-span-6">
              <li>
                <a href={`mailto:${SITE_CONFIG.email}`} className="link-quiet inline-flex items-center gap-3">
                  <Mail size={18} aria-hidden="true" /> {SITE_CONFIG.email}
                </a>
              </li>
              <li>
                <a href={`tel:${SITE_CONFIG.phone.replace(/\s/g, '')}`} className="link-quiet inline-flex items-center gap-3">
                  <Phone size={18} aria-hidden="true" /> {SITE_CONFIG.phone}
                </a>
                <span className="text-muted"> · </span>
                <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="link-quiet">WhatsApp</a>
              </li>
              <li>
                <a href={SITE_CONFIG.socials.linkedin} target="_blank" rel="noopener noreferrer" className="link-quiet inline-flex items-center gap-3">
                  <Linkedin size={18} aria-hidden="true" /> LinkedIn profile
                </a>
              </li>
              <li>
                <a href={SITE_CONFIG.resume} download className="link-quiet inline-flex items-center gap-3">
                  <FileText size={18} aria-hidden="true" /> Resume (PDF)
                </a>
              </li>
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}
