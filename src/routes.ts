/** Which page a URL shows, and which shared pieces that page uses. */
export type PageId = 'home' | 'profile' | 'showcase' | 'campusone' | 'whatsapp-bot' | 'aws-cloud' | 'recruiters' | 'hire' | 'league';

export interface PageChrome {
  /** "Skip to main content" link. */
  skipLink: boolean;
  /** Reading-progress hairline at the top. */
  progress: boolean;
  /** Brief logo intro. */
  preloader: boolean;
  smoothScroll: boolean;
  /** Kamel AI button. */
  chatbot: boolean;
}

const BASE: PageChrome = { skipLink: true, progress: false, preloader: false, smoothScroll: false, chatbot: true };
const CASE_STUDY: PageChrome = { ...BASE, progress: true, smoothScroll: true };

export const PAGES: Record<PageId, PageChrome> = {
  home: { ...BASE, progress: true, preloader: true, smoothScroll: true },
  profile: { ...BASE, progress: true, preloader: true },
  showcase: { ...BASE, skipLink: false, chatbot: false },
  campusone: CASE_STUDY,
  // Has its own chat demo; the assistant button would cover its send button on phones.
  'whatsapp-bot': { ...CASE_STUDY, chatbot: false },
  'aws-cloud': CASE_STUDY,
  recruiters: BASE,
  hire: BASE,
  league: { ...BASE, chatbot: false },
};

const EXACT: Record<string, PageId> = {
  '/work/campusone': 'campusone',
  '/work/whatsapp-bot': 'whatsapp-bot',
  '/work/aws-cloud': 'aws-cloud',
  '/recruiters': 'recruiters',
  '/hire': 'hire',
  '/league': 'league',
};

export function matchPage(pathname: string): PageId {
  const path = pathname.toLowerCase().replace(/\/+$/, '');
  if (path.startsWith('/showcase')) return 'showcase';
  if (path.startsWith('/profile')) return 'profile';
  return EXACT[path] ?? 'home';
}
