import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { IntroSandCanvas } from './components/IntroSandCanvas';
import { LiquidGlassBar } from './components/LiquidGlassBar';
import { LiquidGlassButton } from './components/LiquidGlassButton';
import { PortfolioViews, type PortfolioSection } from './components/PortfolioViews';

const SESSION_KEY = 'introPlayed';

const MENU_ITEMS: Array<{ id: PortfolioSection; label: string }> = [
  { id: 'projects', label: 'ПРОЕКТЫ' },
  { id: 'stack', label: 'СТЕК' },
  { id: 'achievements', label: 'ДОСТИЖЕНИЯ' },
  { id: 'contact', label: 'КОНТАКТ' },
];

function computeWordmarkFontSize(): number {
  if (typeof window === 'undefined') return 92;
  return Math.round(Math.max(40, Math.min(116, window.innerWidth * 0.084)));
}

export default function App() {
  const [alreadyPlayed, setAlreadyPlayed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [introDone, setIntroDone] = useState<boolean>(() => alreadyPlayed);
  const [replayToken, setReplayToken] = useState(0);
  const [activeSection, setActiveSection] = useState<PortfolioSection | null>(null);
  const [wordmarkSize, setWordmarkSize] = useState<number>(() => computeWordmarkFontSize());

  // Direct DOM ref avoids 60fps React re-renders while cross-fading pixel sand -> crisp HTML ALEZ
  const wordmarkRef = useRef<HTMLHeadingElement | null>(null);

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
    try {
      sessionStorage.setItem(SESSION_KEY, 'true');
    } catch {
      // ignore storage restrictions
    }
    if (wordmarkRef.current) {
      wordmarkRef.current.style.opacity = '1';
    }
    setIntroDone(true);
  }, []);

  const handleReplayIntro = () => {
    setActiveSection(null);
    setIntroDone(false);
    setAlreadyPlayed(false);
    if (wordmarkRef.current) {
      wordmarkRef.current.style.opacity = '0';
    }
    setReplayToken((n) => n + 1);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#050507] text-white">
      {/* Unified full-screen pixel-sand morphing canvas (switches to subtle ambient dust after intro) */}
      <IntroSandCanvas
        key={replayToken}
        onComplete={handleIntroComplete}
        onWordmarkOpacity={handleWordmarkOpacity}
        initialCompleted={alreadyPlayed}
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

              {/* Zone 2: Unified sliding-droplet navigation bar (desktop) */}
              <div className="hidden md:flex justify-center">
                <LiquidGlassBar
                  items={MENU_ITEMS}
                  activeId={activeSection}
                  onSelect={(id) => setActiveSection(id)}
                />
              </div>

              {/* Zone 3: Single right action */}
              <div className="flex items-center justify-end shrink-0">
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
                      REPLAY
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
                        Назад
                      </LiquidGlassButton>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Mobile unified navigation row */}
            <div className="mt-3 flex w-full justify-center overflow-x-auto pb-1 md:hidden">
              <LiquidGlassBar
                items={MENU_ITEMS}
                activeId={activeSection}
                onSelect={(id) => setActiveSection(id)}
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
            <h1
              ref={wordmarkRef}
              style={{
                fontSize: `${wordmarkSize}px`,
                lineHeight: 1,
                letterSpacing: '0.18em',
                paddingLeft: '0.18em', // Balances trailing letter-spacing to align mathematically with canvas text
                opacity: introDone ? 1 : 0,
              }}
              className="select-none font-display font-extrabold text-white transition-transform duration-500"
            >
              ALEZ
            </h1>
          </motion.main>
        ) : (
          <PortfolioViews section={activeSection} />
        )}
      </AnimatePresence>
    </div>
  );
}
