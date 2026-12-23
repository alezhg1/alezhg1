import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { IntroSandCanvas } from './components/IntroSandCanvas';
import { LiquidGlassBar } from './components/LiquidGlassBar';
import { LiquidGlassButton } from './components/LiquidGlassButton';
import { PortfolioViews, type PortfolioSection } from './components/PortfolioViews';
import { COPY, type Lang } from './utils/i18n';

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
  const [introDone, setIntroDone] = useState<boolean>(false);
  const [replayToken, setReplayToken] = useState(0);
  const [activeSection, setActiveSection] = useState<PortfolioSection | null>(null);
  const [wordmarkSize, setWordmarkSize] = useState<number>(() => computeWordmarkFontSize());
  const [lang, setLang] = useState<Lang>(getInitialLang);

  // Direct DOM ref avoids 60fps React re-renders while cross-fading pixel sand -> crisp HTML ALEZ
  const wordmarkRef = useRef<HTMLHeadingElement | null>(null);

  const t = COPY[lang];

  const menuItems = useMemo<Array<{ id: PortfolioSection; label: string }>>(
    () => [
      { id: 'projects', label: t.menu.projects },
      { id: 'stack', label: t.menu.stack },
      { id: 'achievements', label: t.menu.achievements },
      { id: 'contact', label: t.menu.contact },
    ],
    [t],
  );

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage restrictions
    }
  }, [lang]);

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

  const handleReplayIntro = () => {
    setActiveSection(null);
    setIntroDone(false);
    if (wordmarkRef.current) {
      wordmarkRef.current.style.opacity = '0';
    }
    setReplayToken((n) => n + 1);
  };

  const toggleLang = () => {
    setLang((prev) => (prev === 'ru' ? 'en' : 'ru'));
  };

  return (
    <div className="relative min-h-screen w-full bg-[#050507] text-white">
      {/* Unified full-screen pixel-sand morphing canvas (switches to subtle ambient dust after intro) */}
      <IntroSandCanvas
        key={replayToken}
        onComplete={handleIntroComplete}
        onWordmarkOpacity={handleWordmarkOpacity}
        wordmarkFontSize={wordmarkSize}
        replayToken={replayToken}
      />

      {/* Persistent full-width top menu sliding down smoothly once the intro settles */}
      <AnimatePresence>
        {introDone && (
          <motion.header
            key="top-bar"
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-0 z-40 w-full px-5 pt-5 md:px-10 lg:px-14"
          >
            <div className="flex w-full items-center justify-between gap-4">
              {/* Zone 1: Brand wordmark */}
              <button
                type="button"
                onClick={() => setActiveSection(null)}
                className={`font-display text-sm font-extrabold tracking-[0.18em] text-white whitespace-nowrap shrink-0 cursor-pointer transition-opacity duration-300 ${
                  activeSection === null
                    ? 'opacity-70 hover:opacity-100'
                    : 'opacity-100 hover:opacity-80'
                }`}
              >
                ALEZ
              </button>

              {/* Zone 2: Unified Liquid Glass navigation bar (desktop) */}
              <div className="hidden md:flex justify-center">
                <LiquidGlassBar
                  items={menuItems}
                  activeId={activeSection}
                  onSelect={(id) => setActiveSection(id)}
                  ariaLabel={t.navAria}
                />
              </div>

              {/* Zone 3: Language toggle + right contextual action */}
              <div className="flex items-center justify-end gap-3 shrink-0">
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

                <AnimatePresence mode="wait">
                  {activeSection === null ? (
                    <motion.button
                      key="replay-action"
                      type="button"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.45 }}
                      exit={{ opacity: 0 }}
                      whileHover={{ opacity: 0.95 }}
                      transition={{ duration: 0.25 }}
                      onClick={handleReplayIntro}
                      className="font-display text-[10px] font-medium tracking-[0.16em] text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:opacity-100 focus-visible:outline-none"
                    >
                      {t.replayAnim}
                    </motion.button>
                  ) : (
                    <motion.div
                      key="back-action"
                      initial={{ opacity: 0, x: 6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 6 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <LiquidGlassButton compact onClick={() => setActiveSection(null)}>
                        <ArrowLeft className="h-3.5 w-3.5" />
                        {t.back}
                      </LiquidGlassButton>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Mobile unified navigation row */}
            <div className="mt-2.5 flex w-full justify-center overflow-x-auto py-1.5 md:hidden">
              <LiquidGlassBar
                items={menuItems}
                activeId={activeSection}
                onSelect={(id) => setActiveSection(id)}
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
              className="select-none font-display font-extrabold text-white transition-transform duration-500"
            >
              ALEZ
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
                  className="absolute left-1/2 w-full max-w-2xl -translate-x-1/2 px-6 text-center text-[13px] leading-relaxed text-[#9e9eaa] sm:text-[14.5px]"
                >
                  {t.hubBio}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.main>
        ) : (
          <PortfolioViews section={activeSection} lang={lang} />
        )}
      </AnimatePresence>
    </div>
  );
}
