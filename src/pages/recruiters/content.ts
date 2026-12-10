import type { Snippet, Tok } from '../../components/dev/CodeBackdrop';

const L = (...t: Tok[]) => t;

/** Background code for /recruiters, one "file" per section. */
export const REC_SNIPPETS: Snippet[] = [
  {
    id: 'top',
    file: 'profile.ts',
    lines: [
      L(['export const', 'k'], [' candidate', 'p'], [': ', 'p'], ['Developer', 't'], [' = {', 'p']),
      L(['  name', 'f'], [': ', 'p'], ["'Md. Gous Ali Shah'", 's'], [',', 'p']),
      L(['  alias', 'f'], [': ', 'p'], ["'Kamel Shah'", 's'], [',', 'p']),
      L(['  role', 'f'], [': ', 'p'], ["'Frontend Developer (React)'", 's'], [',', 'p']),
      L(['  stack', 'f'], [': [', 'p'], ["'React'", 's'], [', ', 'p'], ["'TypeScript'", 's'], [', ', 'p'], ["'Tailwind'", 's'], ['],', 'p']),
      L(['  openToWork', 'f'], [': ', 'p'], ['true', 'n'], [',', 'p']),
      L(['}', 'p']),
    ],
  },
  {
    id: 'skills',
    file: 'skills.ts',
    lines: [
      L(['const', 'k'], [' frontend', 'p'], [' = [', 'p'], ["'React'", 's'], [', ', 'p'], ["'TypeScript'", 's'], [', ', 'p'], ["'Tailwind CSS'", 's'], [']', 'p']),
      L(['const', 'k'], [' backend', 'p'], [' = [', 'p'], ["'Node.js'", 's'], [', ', 'p'], ["'Express'", 's'], [', ', 'p'], ["'Laravel'", 's'], [']', 'p']),
      L(['const', 'k'], [' data', 'p'], [' = [', 'p'], ["'PostgreSQL'", 's'], [', ', 'p'], ["'Supabase'", 's'], [', ', 'p'], ["'MySQL'", 's'], [']', 'p']),
      L(),
      L(['// every skill is linked to a real project on the portfolio', 'c']),
    ],
  },
  {
    id: 'experience',
    file: 'experience.md',
    lines: [
      L(['## Experience', 'k']),
      L(),
      L(['- ', 'p'], ['IT & Technical Support', 'f'], ['  · Kamel Education Society', 'c']),
      L(['- ', 'p'], ['Developer Intern', 'f'], ['        · Bilim Technologies', 'c']),
    ],
  },
  {
    id: 'projects',
    file: 'projects.json',
    lines: [
      L(['{', 'p']),
      L(['  "featured"', 'f'], [': ', 'p'], ['"CampusOne"', 's'], [',', 'p']),
      L(['  "architecture"', 'f'], [': ', 'p'], ['"multi-tenant, RLS isolation"', 's'], [',', 'p']),
      L(['  "live"', 'f'], [': ', 'p'], ['5', 'n'], [',', 'p']),
      L(['  "caseStudy"', 'f'], [': ', 'p'], ['"/work/campusone"', 's']),
      L(['}', 'p']),
    ],
  },
  {
    id: 'education',
    file: 'education.yml',
    lines: [
      L(['degree', 'f'], [': ', 'p'], ['B.Tech, Electronics & Computer Engineering', 's']),
      L(['mba', 'f'], [': ', 'p'], ['AI & Machine Learning (pursuing)', 's']),
      L(['certifications', 'f'], [':', 'p']),
      L(['  - ', 'p'], ['PostgreSQL for AI · NPTEL+ (IIT Madras)', 's']),
      L(['  - ', 'p'], ['Microsoft Azure Essentials', 's']),
    ],
  },
  {
    id: 'contact',
    file: 'contact.sh',
    lines: [
      L(['$ ', 'c'], ['curl', 'f'], [' -O', 'k'], [' /resume.pdf', 's']),
      L(['  ✓ downloaded', 's']),
      L(['$ ', 'c'], ['mail', 'f'], [' kamelshah2003@gmail.com', 's']),
      L(['$ ', 'c'], ['schedule', 'f'], [' --interview', 'k']),
    ],
  },
];
