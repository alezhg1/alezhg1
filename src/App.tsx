import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { IntroSandCanvas } from './components/IntroSandCanvas';
import { LiquidGlassBar } from './components/LiquidGlassBar';
import { ProjectDetailPage } from './components/ProjectDetailPage';
import { SinglePagePortfolio } from './components/SinglePagePortfolio';
import { COPY, type Lang } from './utils/i18n';
import {
  buildHomePath,
  buildProjectPath,
  parseLocationRoute,
  updateDocumentSeo,
} from './utils/seo';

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
  const [introDone, setIntroDone] = useState<boolean>(
    () => initialRoute.projectSlug !== null || initialRoute.anchor !== null,
  );
  const [projectSlug, setProjectSlug] = useState<string | null>(initialRoute.projectSlug);
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [wordmarkSize, setWordmarkSize] = useState<number>(() => computeWordmarkFontSize());
  const [activeSection, setActiveSection] = useState<'projects' | 'achievements' | 'stack' | 'contact' | null>(null);
  const wordmarkRef = useRef<HTMLSpanElement | null>(null);
  const introExitTimerRef = useRef<number | null>(null);

  const t = COPY[lang];

  const activeProject = useMemo(
    () => (projectSlug ? t.projects.items.find((p) => p.slug === projectSlug) ?? null : null),
    [projectSlug, t.projects.items],
  );

  // Sync browser back/forward navigation
  useEffect(() => {
    const onRouteChange = () => {
      const parsed = parseLocationRoute();
      setProjectSlug(parsed.projectSlug);
      if (parsed.projectSlug !== null || parsed.anchor !== null) {
        setIntroDone(true);
      }
      if (!parsed.projectSlug && parsed.anchor) {
        requestAnimationFrame(() => {
          document.getElementById(parsed.anchor!)?.scrollIntoView({ behavior: 'auto' });
        });
      }
    };
    window.addEventListener('popstate', onRouteChange);
    return () => window.removeEventListener('popstate', onRouteChange);
  }, []);

  // Scroll to initial anchor if loaded directly on e.g. /#projects
  useEffect(() => {
    if (introDone && !projectSlug && initialRoute.anchor) {
      const id = initialRoute.anchor;
      const timer = window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'auto' });
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [introDone, projectSlug, initialRoute.anchor]);

  useEffect(() => {
    updateDocumentSeo(lang, projectSlug);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage restrictions
    }
  }, [lang, projectSlug]);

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

  useEffect(() => {
    return () => {
      if (introExitTimerRef.current !== null) {
        window.clearTimeout(introExitTimerRef.current);
      }
    };
  }, []);

  const handleWordmarkOpacity = useCallback((opacity: number) => {
    if (wordmarkRef.current) {
      wordmarkRef.current.style.opacity = String(opacity);
    }
  }, []);

  const handleIntroComplete = useCallback((skipped?: boolean) => {
    if (introExitTimerRef.current !== null) {
      window.clearTimeout(introExitTimerRef.current);
      introExitTimerRef.current = null;
    }
    if (skipped) {
      if (wordmarkRef.current) wordmarkRef.current.style.opacity = '0';
      setIntroDone(true);
      return;
    }
    introExitTimerRef.current = window.setTimeout(() => {
      introExitTimerRef.current = null;
      setIntroDone(true);
    }, 450);
  }, []);

  const handleOpenProject = useCallback((slug: string) => {
    setProjectSlug(slug);
    const nextPath = buildProjectPath(slug);
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleBackToPortfolio = useCallback((anchor?: string) => {
    setProjectSlug(null);
    const nextPath = buildHomePath(anchor);
    if (`${window.location.pathname}${window.location.hash}` !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
    if (anchor && anchor !== 'home') {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' });
        });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, anchor: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (projectSlug) {
      handleBackToPortfolio(anchor);
      return;
    }
    const target = document.getElementById(anchor);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
      window.history.replaceState(null, '', buildHomePath(anchor));
    }
  };

  // Track visible section so the centered glass pill highlights the active link
  useEffect(() => {
    if (!introDone || projectSlug) {
      setActiveSection(null);
      return;
    }
    const ids: Array<'home' | 'projects' | 'achievements' | 'stack' | 'contact'> = [
      'home',
      'projects',
      'achievements',
      'stack',
      'contact',
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const id = visible.target.id;
        setActiveSection(
          id === 'projects' || id === 'achievements' || id === 'stack' || id === 'contact'
            ? id
            : null,
        );
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [introDone, projectSlug]);

  const navigateToSection = useCallback(
    (anchor: string) => {
      if (projectSlug) {
        handleBackToPortfolio(anchor);
        return;
      }
      const target = document.getElementById(anchor);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        window.history.replaceState(null, '', buildHomePath(anchor));
      }
    },
    [projectSlug, handleBackToPortfolio],
  );

  const navLinks: Array<{
    id: 'projects' | 'achievements' | 'stack' | 'contact';
    label: string;
    href: string;
  }> = [
    { id: 'projects', label: t.menu.projects, href: '#projects' },
    { id: 'achievements', label: t.menu.achievements, href: '#achievements' },
    { id: 'stack', label: t.menu.stack, href: '#stack' },
    { id: 'contact', label: t.menu.contact, href: '#contact' },
  ];

  return (
    <div className="relative min-h-screen w-full bg-[#070709] text-[#F3F3F6]">
      {/* Intro particle animation overlay (Black Hole -> Grail OS Shield -> Neurograph -> ALEZ) */}
      <AnimatePresence>
        {!introDone && (
          <motion.div
            key="intro-overlay"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 bg-[#070709]"
          >
            <IntroSandCanvas
              onComplete={handleIntroComplete}
              onWordmarkOpacity={handleWordmarkOpacity}
              initialCompleted={false}
              wordmarkFontSize={wordmarkSize}
            />
            <span
              ref={wordmarkRef}
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 z-10 flex select-none items-center justify-center pl-[0.18em] font-display text-[clamp(40px,8.4vw,116px)] font-extrabold leading-none tracking-[0.18em] text-[#F3F3F6] opacity-0"
            >
              ALEZ
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky borderless header with centered minimal navigation capsule */}
      {introDone && (
        <header className="sticky top-0 z-40 w-full bg-[#070709]/80 backdrop-blur-md">
          {activeProject ? (
            <div className="flex h-16 w-full items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-8 lg:px-12 xl:px-16">
              <a
                href={buildHomePath('home')}
                onClick={(e) => handleAnchorClick(e, 'home')}
                className="font-display text-sm font-extrabold tracking-[0.18em] text-[#F3F3F6] whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
              >
                ALEZ
              </a>
              <div className="flex items-center gap-4 sm:gap-6 shrink-0">
                <a
                  href={buildHomePath('projects')}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      handleBackToPortfolio('projects');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#8F8F9E] whitespace-nowrap shrink-0 transition-colors hover:text-[#F3F3F6]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {t.menu.backToPortfolio}
                </a>
                <button
                  type="button"
                  onClick={() => setLang((prev) => (prev === 'ru' ? 'en' : 'ru'))}
                  aria-label={lang === 'ru' ? 'Switch to English' : 'Переключить на русский'}
                  className="font-mono text-[11px] font-medium text-[#8F8F9E] whitespace-nowrap shrink-0 transition-colors hover:text-[#F3F3F6] cursor-pointer"
                >
                  <span className={lang === 'ru' ? 'text-[#F3F3F6]' : 'text-[#8F8F9E]'}>RU</span>
                  <span className="mx-1 text-[#3A3A4A]">/</span>
                  <span className={lang === 'en' ? 'text-[#F3F3F6]' : 'text-[#8F8F9E]'}>EN</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid w-full grid-cols-[1fr_auto] items-center gap-y-2.5 px-4 py-3 sm:h-[72px] sm:grid-cols-[1fr_auto_1fr] sm:gap-x-6 sm:gap-y-0 sm:px-8 sm:py-0 lg:px-12 xl:px-16">
              <a
                href={buildHomePath('home')}
                onClick={(e) => handleAnchorClick(e, 'home')}
                className="justify-self-start font-display text-sm font-extrabold tracking-[0.18em] text-[#F3F3F6] whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
              >
                ALEZ
              </a>

              <button
                type="button"
                onClick={() => setLang((prev) => (prev === 'ru' ? 'en' : 'ru'))}
                aria-label={lang === 'ru' ? 'Switch to English' : 'Переключить на русский'}
                className="justify-self-end sm:order-3 inline-flex items-center font-mono text-[11px] font-medium text-[#8F8F9E] whitespace-nowrap shrink-0 transition-colors hover:text-[#F3F3F6] cursor-pointer"
              >
                <span className={lang === 'ru' ? 'text-[#F3F3F6]' : 'text-[#8F8F9E]'}>RU</span>
                <span className="mx-1 text-[#3A3A4A]">/</span>
                <span className={lang === 'en' ? 'text-[#F3F3F6]' : 'text-[#8F8F9E]'}>EN</span>
              </button>

              <div className="col-span-2 flex min-w-0 justify-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:order-2 sm:col-span-1 sm:overflow-visible">
                <LiquidGlassBar
                  items={navLinks}
                  activeId={activeSection}
                  onSelect={navigateToSection}
                  ariaLabel={t.navAria}
                />
              </div>
            </div>
          )}
        </header>
      )}

      {/* Main Content: Single-Page Portfolio OR Dedicated Project Detail Page */}
      {introDone && (
        <AnimatePresence mode="wait">
          {activeProject ? (
            <ProjectDetailPage
              key={activeProject.slug}
              project={activeProject}
              lang={lang}
              onBack={() => handleBackToPortfolio('projects')}
            />
          ) : (
            <SinglePagePortfolio
              key="home-portfolio"
              lang={lang}
              onOpenProject={handleOpenProject}
            />
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
