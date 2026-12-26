import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { IntroSandCanvas } from './components/IntroSandCanvas';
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
const INTRO_SESSION_KEY = 'alez-intro-seen';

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

function hasSeenIntro(): boolean {
  try {
    return sessionStorage.getItem(INTRO_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const initialRoute = useMemo(() => parseLocationRoute(), []);
  const [introDone, setIntroDone] = useState<boolean>(
    () => initialRoute.projectSlug !== null || initialRoute.anchor !== null || hasSeenIntro(),
  );
  const [projectSlug, setProjectSlug] = useState<string | null>(initialRoute.projectSlug);
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [wordmarkSize, setWordmarkSize] = useState<number>(() => computeWordmarkFontSize());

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

  const handleIntroComplete = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // ignore storage restrictions
    }
    setIntroDone(true);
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

  const navLinks = [
    { id: 'projects', label: t.menu.projects },
    { id: 'achievements', label: t.menu.achievements },
    { id: 'stack', label: t.menu.stack },
    { id: 'contact', label: t.menu.contact },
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
              initialCompleted={false}
              wordmarkFontSize={wordmarkSize}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky 3-zone dark minimalist header */}
      {introDone && (
        <header className="sticky top-0 z-40 w-full border-b border-[#1D1D26] bg-[#070709]/88 backdrop-blur-md">
          <div className="flex h-16 w-full items-center justify-between gap-6 px-5 sm:px-8 lg:px-12 xl:px-16">
            <a
              href={buildHomePath('home')}
              onClick={(e) => handleAnchorClick(e, 'home')}
              className="font-display text-sm font-extrabold tracking-[0.18em] text-[#F3F3F6] whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
            >
              ALEZ
            </a>

            {activeProject ? (
              <div className="flex items-center gap-5 shrink-0">
                <a
                  href={buildHomePath('projects')}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      handleBackToPortfolio('projects');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8F8F9E] whitespace-nowrap shrink-0 transition-colors hover:text-[#F3F3F6]"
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
            ) : (
              <div className="flex items-center gap-5 sm:gap-7 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <nav
                  aria-label={t.navAria}
                  className="flex items-center gap-4 sm:gap-7"
                >
                  {navLinks.map((link) => (
                    <a
                      key={link.id}
                      href={`#${link.id}`}
                      onClick={(e) => handleAnchorClick(e, link.id)}
                      className="text-xs sm:text-[13.5px] font-medium text-[#8F8F9E] whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#F3F3F6]"
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>
                <button
                  type="button"
                  onClick={() => setLang((prev) => (prev === 'ru' ? 'en' : 'ru'))}
                  aria-label={lang === 'ru' ? 'Switch to English' : 'Переключить на русский'}
                  className="hidden sm:inline-flex items-center font-mono text-[11px] font-medium text-[#8F8F9E] whitespace-nowrap shrink-0 border-l border-[#1D1D26] pl-5 transition-colors hover:text-[#F3F3F6] cursor-pointer"
                >
                  <span className={lang === 'ru' ? 'text-[#F3F3F6]' : 'text-[#8F8F9E]'}>RU</span>
                  <span className="mx-1 text-[#3A3A4A]">/</span>
                  <span className={lang === 'en' ? 'text-[#F3F3F6]' : 'text-[#8F8F9E]'}>EN</span>
                </button>
              </div>
            )}
          </div>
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
