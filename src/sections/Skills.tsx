import { lazy, Suspense, type PointerEvent } from 'react';
import Reveal from '../components/Reveal';
import { Headline } from '../components/Motion';
import { PROJECTS } from '../data/projects';
import { CERTIFICATIONS } from '../data/certifications';
import GithubActivity from '../components/GithubActivity';
import PixelProfile from '../components/fx/PixelProfile';
import SkillKeyboard from '../components/fx/SkillKeyboard';
import ToolPit from '../components/fx/ToolPit';
import { ArrowUpRight } from 'lucide-react';

const CraftFigures = lazy(() => import('../components/fx/CraftFigures'));

/** Gives every card the pointer's position so its border can light up on the nearest side. */
function trackSpotlight(e: PointerEvent<HTMLDivElement>) {
  if (e.pointerType !== 'mouse') return;
  const cards = [...e.currentTarget.children] as HTMLElement[];
  const rects = cards.map((c) => c.getBoundingClientRect());
  cards.forEach((card, i) => {
    card.style.setProperty('--mx', `${e.clientX - rects[i].left}px`);
    card.style.setProperty('--my', `${e.clientY - rects[i].top}px`);
  });
}

const skillCategories = [
  {
    title: 'Frontend Development',
    skills: ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'React', 'Tailwind CSS', 'Bootstrap', 'Zustand', 'Responsive Design']
  },
  {
    title: 'Backend Development',
    skills: ['Node.js', 'Express', 'PHP', 'Laravel', 'Lumen', 'REST APIs']
  },
  {
    title: 'Databases',
    skills: ['MongoDB', 'Mongoose', 'MySQL', 'SQLite', 'Firebase']
  },
  {
    title: 'Programming Languages',
    skills: ['JavaScript', 'TypeScript', 'PHP', 'Java', 'Python', 'OOP Principles']
  },
  {
    title: 'Tools & Platforms',
    skills: ['Git', 'GitHub', 'Vite', 'Postman', 'VS Code', 'Adobe Photoshop', 'Adobe Illustrator', 'Microsoft Office']
  },
  {
    title: 'Technical Support',
    skills: ['Hardware Support', 'OS Troubleshooting', 'Wi-Fi & LAN Networking', 'Debugging', 'CampusOne ERP Support']
  }
];

// ── Proof: where each skill was actually used ─────────────────────────────
// Matched automatically against each project's tech list, plus a few honest sources
// that are not projects (this portfolio, the IT role, a certificate).
type Proof = { label: string; href: string };

const norm = (t: string) =>
  t.toLowerCase().replace(/\s+v?\d+(\.\d+)*$/, '').replace(/\.js$/, '').trim(); // "React 19" → "react"

// Project tech names that mean the same skill.
const ALIASES: Record<string, string[]> = {
  'responsive design': ['responsive layout'],
  'rest apis': ['express'],
};

const PORTFOLIO: Proof = { label: 'This portfolio', href: '/#home' };
const IT_ROLE: Proof = { label: 'IT role · Kamel Education Society', href: '#experience' };
const EXTRA: Record<string, Proof[]> = {
  react: [PORTFOLIO],
  typescript: [PORTFOLIO],
  'tailwind css': [PORTFOLIO],
  vite: [PORTFOLIO],
  'responsive design': [PORTFOLIO],
  git: [PORTFOLIO],
  github: [{ label: 'GitHub profile', href: 'https://github.com/mdgousalishah' }],
  'microsoft office': [{ label: 'SDN certificate', href: '#certifications' }],
  'hardware support': [IT_ROLE],
  'os troubleshooting': [IT_ROLE],
  'wi-fi & lan networking': [IT_ROLE],
  debugging: [IT_ROLE],
  'campusone erp support': [IT_ROLE],
};

function proofFor(skill: string): Proof[] {
  const key = norm(skill);
  const names = [key, ...(ALIASES[key] ?? [])];
  const fromProjects = PROJECTS.filter((p) => p.tech.some((t) => names.includes(norm(t)))).map((p) => ({
    label: p.title,
    href: `#project-${p.id}`,
  }));
  if (key === 'campusone erp support') fromProjects.push({ label: 'CampusOne', href: '#project-campusone' });
  return [...fromProjects, ...(EXTRA[key] ?? [])];
}

// Each skill appears once, in the first group that lists it.
const seen = new Set<string>();
const PROVEN = skillCategories
  .map((g) => ({
    title: g.title,
    rows: g.skills
      .filter((skill) => !seen.has(skill) && (seen.add(skill), true))
      .map((skill) => ({ skill, proof: proofFor(skill) }))
      .filter((r) => r.proof.length),
  }))
  .filter((g) => g.rows.length);
// Listed without a public project behind them yet, so they are not presented as proven.
const FAMILIAR = Array.from(new Set(skillCategories.flatMap((g) => g.skills).filter((s) => !proofFor(s).length)));

const MAX_CHIPS = 3;

// Unique skills for the two auto-scrolling rows (the grid below stays the full, grouped list).
const unique = (list: string[]) => Array.from(new Set(list));
const ROW_ONE = unique(skillCategories.slice(0, 3).flatMap((g) => g.skills));
const ROW_TWO = unique(skillCategories.slice(3).flatMap((g) => g.skills)).filter((s) => !ROW_ONE.includes(s));
const MARQUEE_ROWS = [ROW_ONE, ROW_TWO];
/** Tags for the physics pit: everyday tools first, support skills left out (they are long phrases). */
const PIT_TOOLS = unique(skillCategories.filter((g) => g.title !== 'Technical Support').flatMap((g) => g.skills)).filter((s) => s.length <= 18);

function SkillMarquee() {
  return (
    // Decorative: every skill is also in the grouped grid, so screen readers skip this.
    <div aria-hidden="true" className="skill-marquee mt-10 lg:mt-12" data-pause-offscreen>
      {MARQUEE_ROWS.map((row, r) => (
        <div
          key={r}
          className={`skill-marquee__row ${r % 2 ? 'skill-marquee__row--reverse' : ''}`}
          style={{ ['--marquee-duration' as string]: `${row.length * 3.2}s` }}
        >
          {/* Two identical copies; the track slides by exactly one copy for a seamless loop. */}
          {[0, 1].map((copy) => (
            <ul key={copy} className="skill-marquee__track">
              {row.map((skill) => (
                <li key={skill} className="skill-marquee__item">
                  <span className="skill-marquee__dot" />
                  {skill}
                </li>
              ))}
            </ul>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="section">
      <div className="wrap">

        <Headline id="skills-title" kicker="My toolkit" className="h-section max-w-[22ch]">
            Every skill, matched to the work that used it.
          </Headline>

        <ToolPit tools={PIT_TOOLS} />
        <Reveal><SkillKeyboard /></Reveal>

        <div className="bento mt-12 lg:mt-16" onPointerMove={trackSpotlight}>
          {PROVEN.map((group, i) => (
            <Reveal key={group.title} delay={(i % 3) * 0.05} className={`bento-card bento-card--g${i}`}>
              <h3 className="bento-title">{group.title}</h3>
              <ul className="mt-4 divide-y divide-line">
                {group.rows.map(({ skill, proof }) => (
                  <li key={skill} className="skill-proof">
                    <span className="skill-proof__name">{skill}</span>
                    <span className="skill-proof__used">
                      <span className="sr-only">Used in: </span>
                      {proof.slice(0, MAX_CHIPS).map((p) => (
                        <a
                          key={p.label}
                          href={p.href}
                          className="skill-proof__chip"
                          {...(p.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        >
                          {p.label}
                        </a>
                      ))}
                      {proof.length > MAX_CHIPS && (
                        <span className="skill-proof__more" title={proof.slice(MAX_CHIPS).map((p) => p.label).join(', ')}>
                          +{proof.length - MAX_CHIPS}
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}

          <Reveal className="bento-card bento-card--certs">
            <h3 className="bento-title">
              <span className="gh-accent">{CERTIFICATIONS.length}</span> certificates
            </h3>
            <ul className="mt-4 divide-y divide-line">
              {CERTIFICATIONS.slice(0, 3).map((c) => (
                <li key={c.id} className="py-3">
                  <p className="text-[0.9375rem] leading-snug text-ink">{c.title}</p>
                  <p className="mt-0.5 text-xs text-muted">{c.issuer}</p>
                </li>
              ))}
            </ul>
            <a href="#certifications" className="link-quiet mt-4 inline-flex items-center gap-1.5 text-sm font-medium">
              See all certificates <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </Reveal>

          <Reveal className="bento-card bento-card--craft">
            <h3 className="bento-title">What I work on</h3>
            <Suspense fallback={<div className="craft-hold" aria-hidden="true" />}>
              <CraftFigures />
            </Suspense>
          </Reveal>

          <div className="bento-card bento-card--github">
            <PixelProfile />
            <GithubActivity />
          </div>

          {FAMILIAR.length > 0 && (
            <Reveal className="bento-card bento-card--familiar">
              <p className="text-sm text-muted">
                <span className="font-medium text-ink-soft">Also familiar with</span>
                <span className="sr-only">:</span>
                <span aria-hidden="true"> · </span>
                {FAMILIAR.join(', ')}
              </p>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
