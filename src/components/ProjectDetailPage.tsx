import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, X } from 'lucide-react';
import projectAssets from 'virtual:project-assets';
import grailShieldUrl from '../assets/grail-shield.svg';
import { COPY, type Lang, type ProjectTranslation } from '../utils/i18n';
import { buildHomePath, getAppBasePath } from '../utils/seo';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogv)(?:\?.*)?$/i;

export function isVideoAsset(url: string): boolean {
  return VIDEO_EXT_RE.test(url);
}

export function resolveProjectAssetFolder(project: ProjectTranslation): string | null {
  if (projectAssets[project.folder]) return project.folder;
  if (projectAssets[project.slug]) return project.slug;
  for (const candidate of project.fallbackFolders ?? []) {
    if (projectAssets[candidate]) return candidate;
  }
  return null;
}

export function buildProjectAssetUrl(folder: string, filename: string): string {
  return `${getAppBasePath()}assets/project_assets/${folder}/${filename}`;
}

export function getProjectPreviewUrl(project: ProjectTranslation): string | null {
  const folder = resolveProjectAssetFolder(project);
  if (folder) {
    const filename = projectAssets[folder]?.preview ?? null;
    if (filename) return buildProjectAssetUrl(folder, filename);
  }
  return project.remoteImages?.[0] ?? null;
}

export function getProjectGalleryUrls(project: ProjectTranslation): string[] {
  const folder = resolveProjectAssetFolder(project);
  if (folder) {
    const entry = projectAssets[folder];
    if (entry) {
      if (entry.images.length > 0) {
        return entry.images.map((name) => buildProjectAssetUrl(folder, name));
      }
      if (entry.preview) {
        return [buildProjectAssetUrl(folder, entry.preview)];
      }
    }
  }
  return project.remoteImages ? [...project.remoteImages] : [];
}

function NeuroMiniSvg() {
  const coreNodes: Array<[number, number, number, boolean?]> = [
    [100, 56, 4.4, true], [94, 38, 3.2, true], [106, 40, 2.8], [112, 56, 3.2, true],
    [84, 42, 2.6], [104, 49, 2.4], [91, 50, 2.2], [86, 58, 2.6],
    [93, 66, 2.3], [102, 72, 2.7], [114, 67, 2.5], [118, 49, 2.6],
    [128, 52, 2.5, true], [80, 32, 1.8], [114, 32, 1.9],
  ];
  const outerNodes: Array<[number, number, number]> = [
    [14, 86, 2.2], [38, 54, 1.3], [44, 24, 1.4], [68, 8, 1.4],
    [110, 12, 1.8], [146, 10, 1.4], [186, 38, 2.0], [174, 52, 1.5],
    [128, 88, 2.4], [88, 96, 1.3],
  ];
  return (
    <svg viewBox="0 0 200 106" className="h-28 w-full max-w-[240px] opacity-90" fill="none" aria-hidden="true">
      <ellipse cx="100" cy="54" rx="58" ry="44" transform="rotate(-6 100 54)" stroke="#5C5C6C" strokeWidth="0.7" />
      <ellipse cx="100" cy="54" rx="46" ry="34" transform="rotate(24 100 54)" stroke="#4C4C5A" strokeWidth="0.6" />
      <ellipse cx="100" cy="54" rx="70" ry="20" transform="rotate(-22 100 54)" stroke="#444452" strokeWidth="0.55" />
      <g stroke="#6C6C7D" strokeWidth="0.55" opacity="0.72">
        <line x1="14" y1="86" x2="86" y2="58" />
        <line x1="38" y1="54" x2="84" y2="42" />
        <line x1="44" y1="24" x2="80" y2="32" />
        <line x1="68" y1="8" x2="94" y2="38" />
        <line x1="110" y1="12" x2="94" y2="38" />
        <line x1="146" y1="10" x2="118" y2="49" />
        <line x1="186" y1="38" x2="128" y2="52" />
        <line x1="128" y1="88" x2="100" y2="56" />
        <line x1="128" y1="88" x2="102" y2="72" />
        <line x1="88" y1="96" x2="93" y2="66" />
      </g>
      {outerNodes.map(([x, y, r], idx) => (
        <circle key={`o-${idx}`} cx={x} cy={y} r={r} fill="#D0D0DB" />
      ))}
      {coreNodes.map(([x, y, r, ring], idx) => (
        <g key={`c-${idx}`}>
          {ring && <circle cx={x} cy={y} r={r * 1.55} stroke="#C6C6D4" strokeWidth="0.55" opacity="0.65" />}
          <circle cx={x} cy={y} r={r} fill="#F3F3F6" />
        </g>
      ))}
    </svg>
  );
}

export function ProjectFallbackVisual({
  visual,
  title,
}: {
  visual: ProjectTranslation['visual'];
  title: string;
}) {
  if (visual === 'shield') {
    return (
      <img
        src={grailShieldUrl}
        alt={title}
        className="h-28 w-auto opacity-85 transition-transform duration-300 group-hover:scale-105"
      />
    );
  }
  if (visual === 'neuro') {
    return (
      <div className="transition-transform duration-300 group-hover:scale-105">
        <NeuroMiniSvg />
      </div>
    );
  }
  if (visual === 'gargantua') {
    return (
      <svg viewBox="0 0 220 110" className="h-28 w-auto opacity-90 transition-transform duration-300 group-hover:scale-105" fill="none" aria-hidden="true">
        <ellipse cx="110" cy="55" rx="78" ry="12" transform="rotate(-10 110 55)" stroke="#8F8F9E" strokeWidth="0.9" />
        <ellipse cx="110" cy="55" rx="56" ry="8" transform="rotate(-10 110 55)" stroke="#D0D0D8" strokeWidth="1" />
        <circle cx="110" cy="55" r="24" fill="#070709" stroke="#F3F3F6" strokeWidth="1.2" />
        <path d="M84 55 A26 28 0 0 1 136 55" stroke="#D0D0D8" strokeWidth="0.8" opacity="0.65" />
      </svg>
    );
  }
  if (visual === 'achievements') {
    return (
      <svg viewBox="0 0 180 100" className="h-24 w-auto opacity-85 transition-transform duration-300 group-hover:scale-105" fill="none" aria-hidden="true">
        <line x1="28" y1="80" x2="152" y2="80" stroke="#3E3E4C" strokeWidth="0.9" />
        <rect x="42" y="56" width="16" height="24" rx="2" stroke="#8F8F9E" strokeWidth="1" />
        <rect x="70" y="42" width="16" height="38" rx="2" stroke="#B2B2BE" strokeWidth="1" />
        <rect x="98" y="30" width="16" height="50" rx="2" stroke="#D0D0D8" strokeWidth="1" />
        <rect x="126" y="18" width="16" height="62" rx="2" stroke="#F3F3F6" strokeWidth="1.1" />
        <path d="M50 48 L78 34 L106 23 L134 11" stroke="#F3F3F6" strokeWidth="0.9" strokeOpacity="0.55" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 100" className="h-24 w-auto opacity-85 transition-transform duration-300 group-hover:scale-105" fill="none" aria-hidden="true">
      <circle cx="90" cy="50" r="32" stroke="#5A5A6A" strokeWidth="0.9" strokeDasharray="4 4" />
      <circle cx="90" cy="50" r="20" stroke="#B8B8C8" strokeWidth="1.1" />
      <circle cx="90" cy="50" r="4" fill="#F3F3F6" />
      <line x1="48" y1="50" x2="66" y2="50" stroke="#F3F3F6" strokeWidth="1" />
      <line x1="114" y1="50" x2="132" y2="50" stroke="#F3F3F6" strokeWidth="1" />
      <line x1="90" y1="10" x2="90" y2="26" stroke="#F3F3F6" strokeWidth="1" />
      <line x1="90" y1="74" x2="90" y2="90" stroke="#F3F3F6" strokeWidth="1" />
    </svg>
  );
}

interface ProjectDetailPageProps {
  project: ProjectTranslation;
  lang: Lang;
  onBack: () => void;
}

export function ProjectDetailPage({ project, lang, onBack }: ProjectDetailPageProps) {
  const t = COPY[lang].projects;
  const images = getProjectGalleryUrls(project);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const pointerStartXRef = useRef<number | null>(null);

  useEffect(() => {
    setActiveIndex(0);
    setLightboxOpen(false);
    setFailedUrls({});
  }, [project.slug]);

  const validImages = images.filter((u) => !failedUrls[u]);
  const hasMultiple = validImages.length > 1;
  const safeIndex = validImages.length > 0 ? Math.min(activeIndex, validImages.length - 1) : 0;

  const goPrev = () => {
    if (!hasMultiple) return;
    setActiveIndex((prev) => (prev - 1 + validImages.length) % validImages.length);
  };

  const goNext = () => {
    if (!hasMultiple) return;
    setActiveIndex((prev) => (prev + 1) % validImages.length);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxOpen) setLightboxOpen(false);
        else onBack();
      } else if (hasMultiple && e.key === 'ArrowLeft') {
        goPrev();
      } else if (hasMultiple && e.key === 'ArrowRight') {
        goNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, hasMultiple, validImages.length]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.target instanceof HTMLVideoElement) {
      pointerStartXRef.current = null;
      return;
    }
    pointerStartXRef.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (pointerStartXRef.current === null || !hasMultiple) {
      pointerStartXRef.current = null;
      return;
    }
    const dx = e.clientX - pointerStartXRef.current;
    pointerStartXRef.current = null;
    if (Math.abs(dx) > 48) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  return (
    <motion.main
      key={`detail-${project.slug}-${lang}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: EASE_OUT }}
      className="mx-auto w-full max-w-4xl px-5 pt-28 pb-24 sm:px-8"
    >
      {/* Back navigation */}
      <a
        href={buildHomePath('projects')}
        onClick={(e) => {
          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
            e.preventDefault();
            onBack();
          }
        }}
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#8F8F9E] transition-colors duration-150 hover:text-[#F3F3F6] whitespace-nowrap"
      >
        <ArrowLeft className="h-4 w-4" />
        {t.backToProjects}
      </a>

      {/* Header: title */}
      <header className="mb-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#F3F3F6] sm:text-4xl">
          {project.title}
        </h1>
      </header>

      {/* Screenshot Carousel strictly at the top (before main text) */}
      <section aria-label={`${project.title} gallery`} className="mb-12">
        {validImages.length > 0 ? (
          <div className="space-y-4">
            <div
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              className="group relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#1D1D26] bg-[#0F0F13] select-none touch-pan-y"
            >
              <AnimatePresence mode="wait">
                {isVideoAsset(validImages[safeIndex]) ? (
                  <motion.video
                    key={validImages[safeIndex]}
                    src={validImages[safeIndex]}
                    controls
                    playsInline
                    muted
                    loop
                    autoPlay
                    preload="metadata"
                    initial={{ opacity: 0.25 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.25 }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    onError={() =>
                      setFailedUrls((prev) => ({ ...prev, [validImages[safeIndex]]: true }))
                    }
                    className="h-full w-full bg-[#070709] object-contain"
                  />
                ) : (
                  <motion.img
                    key={validImages[safeIndex]}
                    src={validImages[safeIndex]}
                    alt={`${project.title} — ${t.screenshotAlt} ${safeIndex + 1}`}
                    referrerPolicy="no-referrer"
                    initial={{ opacity: 0.25 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.25 }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    onClick={() => setLightboxOpen(true)}
                    onError={() =>
                      setFailedUrls((prev) => ({ ...prev, [validImages[safeIndex]]: true }))
                    }
                    draggable={false}
                    className="h-full w-full cursor-zoom-in object-cover"
                  />
                )}
              </AnimatePresence>

              {hasMultiple && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      goPrev();
                    }}
                    aria-label={t.prevImage}
                    className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#1D1D26] bg-[#070709]/80 text-[#F3F3F6] transition-colors hover:border-[#4A4A5C] hover:bg-[#0F0F13] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      goNext();
                    }}
                    aria-label={t.nextImage}
                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#1D1D26] bg-[#070709]/80 text-[#F3F3F6] transition-colors hover:border-[#4A4A5C] hover:bg-[#0F0F13] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {hasMultiple && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2" role="tablist" aria-label={t.screenshotAlt}>
                  {validImages.map((imgUrl, idx) => (
                    <button
                      key={imgUrl}
                      type="button"
                      role="tab"
                      aria-selected={idx === safeIndex}
                      aria-label={`${t.screenshotAlt} ${idx + 1}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                        idx === safeIndex
                          ? 'w-7 bg-[#F3F3F6]'
                          : 'w-1.5 bg-[#333340] hover:bg-[#6A6A7E]'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-mono text-xs tabular-nums text-[#8F8F9E]">
                  {safeIndex + 1} {t.slideOf} {validImages.length}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="flex aspect-[16/9] w-full items-center justify-center rounded-2xl border border-[#1D1D26] bg-[#0F0F13]">
            <ProjectFallbackVisual visual={project.visual} title={project.title} />
          </div>
        )}
      </section>

      {/* Structured README-based technical breakdown */}
      <article className="space-y-10 border-t border-[#1D1D26] pt-10">
        <p className="max-w-3xl text-base leading-relaxed text-[#D8D8E2] sm:text-[17px]">
          {project.summary}
        </p>

        {project.sections.map((section) => (
          <section key={section.heading} className="space-y-4">
            <h2 className="font-display text-lg font-semibold tracking-tight text-[#F3F3F6] sm:text-xl">
              {section.heading}
            </h2>
            {section.body && (
              <p className="max-w-3xl text-[15px] leading-relaxed text-[#B6B6C4]">
                {section.body}
              </p>
            )}
            {section.bullets && (
              <ul className="max-w-3xl space-y-2.5 text-[15px] leading-relaxed text-[#B6B6C4]">
                {section.bullets.map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <span aria-hidden="true" className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-[#8F8F9E]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </article>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxOpen && validImages.length > 0 && (
          <motion.div
            key="carousel-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#070709]/95 p-5 backdrop-blur-md sm:p-10"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label={t.closeImage}
              className="fixed right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#1D1D26] bg-[#0F0F13] text-[#F3F3F6] transition-colors hover:border-[#4A4A5C] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {hasMultiple && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goPrev();
                  }}
                  aria-label={t.prevImage}
                  className="fixed left-5 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#1D1D26] bg-[#0F0F13] text-[#F3F3F6] transition-colors hover:border-[#4A4A5C] cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goNext();
                  }}
                  aria-label={t.nextImage}
                  className="fixed right-5 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#1D1D26] bg-[#0F0F13] text-[#F3F3F6] transition-colors hover:border-[#4A4A5C] cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <span className="fixed bottom-6 left-1/2 -translate-x-1/2 font-mono text-xs tabular-nums text-[#8F8F9E]">
                  {safeIndex + 1} / {validImages.length}
                </span>
              </>
            )}

            {isVideoAsset(validImages[safeIndex]) ? (
              <motion.video
                key={`lb-${validImages[safeIndex]}`}
                src={validImages[safeIndex]}
                controls
                playsInline
                autoPlay
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[85vh] max-w-[92vw] rounded-2xl border border-[#1D1D26] bg-[#0F0F13] object-contain"
              />
            ) : (
              <motion.img
                key={`lb-${validImages[safeIndex]}`}
                src={validImages[safeIndex]}
                alt={`${project.title} — ${t.screenshotAlt} ${safeIndex + 1}`}
                referrerPolicy="no-referrer"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[85vh] max-w-[92vw] rounded-2xl border border-[#1D1D26] bg-[#0F0F13] object-contain"
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.main>
  );
}
