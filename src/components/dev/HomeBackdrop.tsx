import { isTouch } from '../../lib/device';
import CodeBackdrop, { useActiveSection, type Snippet, type Tok } from './CodeBackdrop';

/** Background code for the homepage — one "file" per section, changing as you scroll. */
const L = (...t: Tok[]) => t;

const SNIPPETS: Snippet[] = [
  {
    id: 'home',
    file: 'index.tsx',
    lines: [
      L(['import', 'k'], [' { ', 'p'], ['Developer', 't'], [' } ', 'p'], ['from', 'k'], [" './kamel'", 's']),
      L(),
      L(['export default function', 'k'], [' Portfolio', 'f'], ['() {', 'p']),
      L(['  return', 'k'], [' <', 'p'], ['Developer', 't'], [' name', 'f'], ['=', 'p'], ['"Md. Gous Ali Shah"', 's'], [' />', 'p']),
      L(['}', 'p']),
    ],
  },
  {
    id: 'projects',
    file: 'projects.tsx',
    lines: [
      L(['const', 'k'], [' work', 'p'], [' = ', 'p'], ['await', 'k'], [' getProjects', 'f'], ['()', 'p']),
      L(),
      L(['work', 'p'], ['.', 'p'], ['filter', 'f'], ['((p) => p.', 'p'], ['live', 'f'], [')', 'p']),
      L(['    .', 'p'], ['map', 'f'], ['((p) => <', 'p'], ['Case', 't'], [' {...p} />)', 'p']),
    ],
  },
  {
    id: 'about',
    file: 'about.md',
    lines: [
      L(['# About', 'k']),
      L(),
      L(['- ', 'p'], ['Frontend developer', 'f'], [' · React & TypeScript', 'c']),
      L(['- ', 'p'], ['IT support', 'f'], [' · five schools since 2023', 'c']),
      L(['- ', 'p'], ['Based in', 'f'], [' · Parbhani, Maharashtra', 'c']),
    ],
  },
  {
    id: 'skills',
    file: 'skills.ts',
    lines: [
      L(['export const', 'k'], [' stack', 'p'], [' = {', 'p']),
      L(['  ui', 'f'], [': [', 'p'], ["'React'", 's'], [', ', 'p'], ["'TypeScript'", 's'], [', ', 'p'], ["'Tailwind'", 's'], ['],', 'p']),
      L(['  data', 'f'], [': [', 'p'], ["'PostgreSQL'", 's'], [', ', 'p'], ["'Supabase'", 's'], ['],', 'p']),
      L(['  proof', 'f'], [': ', 'p'], ["'every skill → a real project'", 's'], [',', 'p']),
      L(['}', 'p']),
    ],
  },
  {
    id: 'experience',
    file: 'experience.log',
    lines: [
      L(['[2023-06]', 'n'], [' joined', 'f'], [' Kamel Education Society', 's']),
      L(['[2025-09]', 'n'], [' started', 'f'], [' Developer Intern · Bilim', 's']),
      L(['[now]', 'n'], ['     building', 'f'], [' CampusOne', 's']),
    ],
  },
  {
    id: 'certifications',
    file: 'certificates.json',
    lines: [
      L(['{', 'p']),
      L(['  "top"', 'f'], [': ', 'p'], ['"PostgreSQL for AI · IIT Madras"', 's'], [',', 'p']),
      L(['  "cloud"', 'f'], [': ', 'p'], ['"Microsoft Azure Essentials"', 's'], [',', 'p']),
      L(['  "verified"', 'f'], [': ', 'p'], ['true', 'n']),
      L(['}', 'p']),
    ],
  },
  {
    id: 'services',
    file: 'services.ts',
    lines: [
      L(['type', 'k'], [' Service', 't'], [' =', 'p']),
      L(['  | ', 'p'], ["'business website'", 's']),
      L(['  | ', 'p'], ["'online store'", 's']),
      L(['  | ', 'p'], ["'school site'", 's']),
      L(['  | ', 'p'], ["'fixes & upkeep'", 's']),
    ],
  },
  {
    id: 'contact',
    file: 'contact.sh',
    lines: [
      L(['$ ', 'c'], ['say', 'f'], [' --hello', 'k'], [' kamel', 's']),
      L(['  ✓ contact form ready', 's']),
      L(['$ ', 'c'], ['open', 'f'], [' /hire', 's']),
    ],
  },
];

const IDS = SNIPPETS.map((s) => s.id);

export default function HomeBackdrop() {
  return isTouch ? <StillBackdrop /> : <LiveBackdrop />;
}

/** Phones: grid and glow only. The code, scan line and minimap are hidden there, so nothing needs to follow the scroll. */
function StillBackdrop() {
  return (
    <div className="dev-bg dev-bg--home" aria-hidden="true">
      <div className="dev-bg__grid" />
      <div className="dev-bg__glow" style={{ left: '50%' }} />
    </div>
  );
}

function LiveBackdrop() {
  const active = useActiveSection(IDS);
  return <CodeBackdrop snippets={SNIPPETS} active={active} className="dev-bg--home" />;
}
