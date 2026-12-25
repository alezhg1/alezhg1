import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IntroSandCanvas } from './components/IntroSandCanvas';
import { LiquidGlassBar } from './components/LiquidGlassBar';
import { PortfolioViews, type PortfolioSection } from './components/PortfolioViews';
import { COPY, type Lang } from './utils/i18n';
import { buildRoutePath, parseLocationRoute, updateDocumentSeo } from './utils/seo';

type NavSection = 'home' | PortfolioSection;

const LANG_STORAGE_KEY = 'alez-lang';

function computeWordmarkFontSize(): number {
  if (typeof window === 'undefined') return 92;
  return Math.round(Math.max(40, Math.min(116, window.innerWidth * 0.084)));
}

function getInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'ru') return saved;
  } catch {
    // ignore storage restrictions
  }
  return 'ru';
}

export default function App() {
  const initialRoute = useMemo(() => parseLocationRoute(), []);
  const [introDone, setIntroDone] = useState<boolean>(() => initialRoute.section !== null);
  const [activeSection, setActiveSection] = useState<PortfolioSection | null>(initialRoute.section);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(initialRoute.projectId);
  const [wordmarkSize, setWordmarkSize] = useState<number>(() => computeWordmarkFontSize());
  const [lang, setLang] = useState<Lang>(getInitialLang);

  // Direct DOM ref avoids 60fps React re-renders while cross-fading pixel sand -> crisp HTML ALEZ
  const wordmarkRef = useRef<HTMLHeadingElement | null>(null);

  const t = COPY[lang];

  const menuItems = useMemo<Array<{ id: NavSection; label: string; href: string }>>(
    () => [
      { id: 'home', label: t.menu.home, href: buildRoutePath(null) },
      { id: 'projects', label: t.menu.projects, href: buildRoutePath('projects') },
      { id: 'stack', label: t.menu.stack, href: buildRoutePath('stack') },
      { id: 'achievements', label: t.menu.achievements, href: buildRoutePath('achievements') },
      { id: 'contact', label: t.menu.contact, href: buildRoutePath('contact') },
    ],
    [t],
  );

  const activeNavId: NavSection = activeSection ?? 'home';

  const handleSelectNav = (id: NavSection) => {
    const nextSection = id === 'home' ? null : id;
    setActiveSection(nextSection);
    setSelectedProjectId(null);
    const nextPath = buildRoutePath(nextSection);
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState(null, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectProject = useCallback((projectId: string | null) => {
    setSelectedProjectId(projectId);
    const nextPath = buildRoutePath('projects', projectId);
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState(null, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    // Normalize legacy hash URLs (e.g. /#projects -> /projects/) without breaking history
    if (window.location.hash && initialRoute.section !== null) {
      window.history.replaceState(null, '', buildRoutePath(initialRoute.section, initialRoute.projectId));
    }
    const onRouteChange = () => {
      const parsed = parseLocationRoute();
      setActiveSection(parsed.section);
      setSelectedProjectId(parsed.projectId);
      if (parsed.section !== null) setIntroDone(true);
    };
    window.addEventListener('popstate', onRouteChange);
    window.addEventListener('hashchange', onRouteChange);
    return () => {
      window.removeEventListener('popstate', onRouteChange);
      window.removeEventListener('hashchange', onRouteChange);
    };
  }, [initialRoute]);

  useEffect(() => {
    updateDocumentSeo(lang, activeSection, selectedProjectId);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage restrictions
    }
  }, [lang, activeSection, selectedProjectId]);

  useEffect(() => {
    const onResize = () => setWordmarkSize(computeWordmarkFontSize());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Lock page scroll strictly during the intro animation
  useEffect(() => {
    if (!introDone) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [introDone]);

  const handleWordmarkOpacity = useCallback((opacity: number) => {
    if (wordmarkRef.current) {
      wordmarkRef.current.style.opacity = opacity.toFixed(3);
    }
  }, []);

  const handleIntroComplete = useCallback(() => {
    if (wordmarkRef.current) {
      wordmarkRef.current.style.opacity = '1';
    }
    setIntroDone(true);
  }, []);

  const toggleLang = () => {
    setLang((prev) => (prev === 'ru' ? 'en' : 'ru'));
  };

  return (
    <div className="relative min-h-screen w-full bg-[#050507] text-white">
      {/* Unified full-screen pixel-sand morphing canvas (paused/unmounted on 3D WebGL stack page) */}
      {activeSection !== 'stack' && (
        <IntroSandCanvas
          onComplete={handleIntroComplete}
          onWordmarkOpacity={handleWordmarkOpacity}
          initialCompleted={introDone}
          wordmarkFontSize={wordmarkSize}
        />
      )}

      {/* Persistent full-width top menu sliding down smoothly once the intro settles */}
      <AnimatePresence>
        {introDone && (
          <motion.header
            key="top-bar"
            initial={initialRoute.section !== null ? false : { opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-0 z-40 w-full px-5 pt-5 md:px-10 lg:px-14"
          >
            <div className="grid w-full grid-cols-[1fr_auto] items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
              {/* Zone 1: Brand wordmark (left column) */}
              <div className="flex items-center justify-start">
                <a
                  href={buildRoutePath(null)}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      handleSelectNav('home');
                    }
                  }}
                  className={`font-display text-sm font-extrabold tracking-[0.18em] text-white whitespace-nowrap shrink-0 cursor-pointer transition-opacity duration-300 ${
                    activeSection === null
                      ? 'opacity-70 hover:opacity-100'
                      : 'opacity-100 hover:opacity-80'
                  }`}
                >
                  ALEZ
                </a>
              </div>

              {/* Zone 2: Unified Liquid Glass navigation bar locked to exact 50% center (desktop) */}
              <div className="hidden md:flex items-center justify-center">
                <LiquidGlassBar
                  items={menuItems}
                  activeId={activeNavId}
                  onSelect={handleSelectNav}
                  ariaLabel={t.navAria}
                />
              </div>

              {/* Zone 3: Language toggle (right column) */}
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={toggleLang}
                  aria-label={lang === 'ru' ? 'Switch to English' : 'Переключить на русский'}
                  className="glass-btn h-8 px-3 font-display text-[10px] font-medium tracking-[0.14em] whitespace-nowrap shrink-0"
                >
                  <span className={lang === 'ru' ? 'text-white' : 'text-white/40'}>RU</span>
                  <span className="text-white/25">/</span>
                  <span className={lang === 'en' ? 'text-white' : 'text-white/40'}>EN</span>
                </button>
              </div>
            </div>

            {/* Mobile unified navigation row */}
            <div className="mt-2.5 flex w-full justify-start overflow-x-auto py-1.5 sm:justify-center md:hidden">
              <LiquidGlassBar
                items={menuItems}
                activeId={activeNavId}
                onSelect={handleSelectNav}
                ariaLabel={t.navAria}
              />
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {/* Main content transitions smoothly between centered ALEZ hub and full-width pages */}
      <AnimatePresence mode="wait">
        {activeSection === null ? (
          <motion.main
            key="hub"
            initial={false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -12, transition: { duration: 0.26, ease: [0.16, 1, 0.3, 1] } }}
            className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center px-6"
          >
            {/* Subtle architectural white blueprint grid appearing smoothly after intro */}
            <AnimatePresence>
              {introDone && (
                <motion.div
                  key="hub-blueprint-grid"
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  className="blueprint-grid pointer-events-none fixed inset-0 z-0"
                />
              )}
            </AnimatePresence>

            {/* Wordmark stays mathematically centered at 50% height for exact pixel-sand alignment */}
            <h1
              ref={wordmarkRef}
              style={{
                fontSize: `${wordmarkSize}px`,
                lineHeight: 1,
                letterSpacing: '0.18em',
                paddingLeft: '0.18em', // Balances trailing letter-spacing to align with canvas text
                opacity: introDone ? 1 : 0,
              }}
              className="relative z-10 select-none font-display font-extrabold text-white transition-transform duration-500"
            >
              ALEZ
              <span className="sr-only"> — Systems &amp; AI Engineer (alezhg1)</span>
            </h1>

            {/* Bio statement positioned smoothly below ALEZ without shifting the wordmark center */}
            <AnimatePresence mode="wait">
              {introDone && (
                <motion.p
                  key={`hub-bio-${lang}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                  style={{ top: `calc(50% + ${Math.round(wordmarkSize * 0.5 + 28)}px)` }}
                  className="absolute left-1/2 z-10 w-full max-w-2xl -translate-x-1/2 px-6 text-center text-[13px] leading-relaxed text-[#9e9eaa] sm:text-[14.5px]"
                >
                  {t.hubBio}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.main>
        ) : (
          <PortfolioViews
            section={activeSection}
            lang={lang}
            selectedProjectId={selectedProjectId}
            onSelectProject={handleSelectProject}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
