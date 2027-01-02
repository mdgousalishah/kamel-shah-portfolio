import { useState, useEffect, useCallback, lazy, Suspense, type ComponentType } from 'react';
import { AnimatePresence } from 'motion/react';
import ScrollProgress from './components/ScrollProgress';
import Navigation from './components/Navigation';
import Preloader from './components/Preloader';
import HeroAbout from './sections/HeroAbout';
import SmoothScroll from './components/SmoothScroll';
import { applyTheme, getStoredTheme } from './lib/theme';
import { startPauseOffscreen } from './lib/pauseOffscreen';
import { startMagnetic } from './lib/magnetic';
import { matchPage, PAGES, type PageId } from './routes';
// Loaded on demand so the home page ships less JavaScript up front.
const Chatbot = lazy(() => import('./components/Chatbot'));
// Sections below the hero/About load in their own chunk, right after the first paint.
const BelowFold = lazy(() => import('./sections/BelowFold'));
const LazyFooter = lazy(() => import('./sections/BelowFold').then((m) => ({ default: m.Footer })));

/** Shows the footer only once every section above it has mounted. */
function FooterWhenReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const on = () => setReady(true);
    window.addEventListener('ks-sections-ready', on);
    return () => window.removeEventListener('ks-sections-ready', on);
  }, []);
  return ready ? <LazyFooter /> : null;
}
// Every page except home, in its own chunk.
const LAZY_PAGES: Record<Exclude<PageId, 'home'>, ComponentType> = {
  profile: lazy(() => import('./pages/KamelShahProfile')),
  showcase: lazy(() => import('./pages/Showcase')),
  campusone: lazy(() => import('./pages/CampusOneCaseStudy')),
  'whatsapp-bot': lazy(() => import('./pages/WhatsAppBotCaseStudy')),
  'aws-cloud': lazy(() => import('./pages/AwsCloudCaseStudy')),
  recruiters: lazy(() => import('./pages/RecruitersPage')),
  hire: lazy(() => import('./pages/HirePage')),
  league: lazy(() => import('./pages/league/LeaguePage')),
};
/** These two paint their own navy background while loading. */
const NAVY_FALLBACK: PageId[] = ['hire', 'league'];
const HomeBackdrop = lazy(() => import('./components/dev/HomeBackdrop'));
const CommandPalette = lazy(() => import('./components/CommandPalette'));
const CursorSwarm = lazy(() => import('./components/fx/CursorSwarm'));

export default function App() {
  const [loading, setLoading] = useState(true);
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);

  const page = matchPage(currentPath);
  const chrome = PAGES[page];
  const Page = page === 'home' ? null : LAZY_PAGES[page];

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);

    // Links to / glide to the top when already home. Every other page is a separate document with its
    // own fonts and head, so those links load normally instead of swapping the content in place.
    const handleLinkClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a');
      if (!target) return;
      const href = target.getAttribute('href');
      if (!href) return;

      if (href === '/' && window.location.pathname === '/') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    document.addEventListener('click', handleLinkClick);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('click', handleLinkClick);
    };
  }, []);

  // Looping decorative animations pause while off-screen.
  useEffect(() => startPauseOffscreen(), []);
  useEffect(() => startMagnetic(), []);

  // Profile and showcase pages always stay light; the main page uses the saved theme.
  useEffect(() => {
    applyTheme(getStoredTheme());
  }, [currentPath]);

  const finishLoading = useCallback(() => setLoading(false), []);

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-ivory font-sans text-ink">
      {chrome.skipLink && <a className="skip-link" href="#main-content">Skip to main content</a>}

      {/* Thin reading-progress hairline */}
      {chrome.progress && <ScrollProgress />}

      {/* Brief branded intro (logo) */}
      <AnimatePresence mode="wait">
        {loading && chrome.preloader && <Preloader key="preloader" onComplete={finishLoading} />}
      </AnimatePresence>

      {chrome.smoothScroll && <SmoothScroll />}
      {Page ? (
        <Suspense fallback={<div className={NAVY_FALLBACK.includes(page) ? 'min-h-screen bg-[#070B18]' : 'min-h-screen'} />}><Page /></Suspense>
      ) : (
        /* Main portfolio page — natural document flow, no scroll-jacking */
        <>
          <Suspense fallback={null}><HomeBackdrop /></Suspense>
          <Suspense fallback={null}><CursorSwarm /></Suspense>
          <Suspense fallback={null}><CommandPalette /></Suspense>
          <Navigation />
          <main id="main-content" tabIndex={-1} className="relative z-[1] w-full outline-none">
            <HeroAbout />
            <Suspense fallback={<div className="min-h-screen" aria-hidden="true" />}>
              <BelowFold />
            </Suspense>
          </main>
          <div className="relative z-[1]">
            <Suspense fallback={null}>
              <FooterWhenReady />
            </Suspense>
          </div>
        </>
      )}

      {/* Portfolio assistant */}
      {chrome.chatbot && <Suspense fallback={null}><Chatbot /></Suspense>}
    </div>
  );
}
