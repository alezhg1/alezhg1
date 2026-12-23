import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Mail,
} from 'lucide-react';
import projectAssets from 'virtual:project-assets';
import grailShieldUrl from '../assets/grail-shield.svg';
import { COPY, type Lang, type ProjectTranslation } from '../utils/i18n';
import { LiquidGlassButton } from './LiquidGlassButton';

export type PortfolioSection = 'projects' | 'stack' | 'achievements' | 'contact';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

function buildAssetUrl(folder: string, filename: string): string {
  return `${import.meta.env.BASE_URL}assets/project_assets/${folder}/${filename}`;
}

function getProjectPreviewUrl(folder: string): string | null {
  const filename = projectAssets[folder]?.preview ?? null;
  return filename ? buildAssetUrl(folder, filename) : null;
}

function getProjectGalleryUrls(folder: string): string[] {
  const entry = projectAssets[folder];
  if (!entry) return [];
  if (entry.images.length > 0) {
    return entry.images.map((name) => buildAssetUrl(folder, name));
  }
  return entry.preview ? [buildAssetUrl(folder, entry.preview)] : [];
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
    <svg viewBox="0 0 200 106" className="h-32 w-full max-w-[260px] opacity-90" fill="none" aria-hidden="true">
      <ellipse cx="100" cy="54" rx="58" ry="44" transform="rotate(-6 100 54)" stroke="#626270" strokeWidth="0.6" />
      <ellipse cx="100" cy="54" rx="46" ry="34" transform="rotate(24 100 54)" stroke="#555562" strokeWidth="0.55" />
      <ellipse cx="100" cy="54" rx="70" ry="20" transform="rotate(-22 100 54)" stroke="#50505C" strokeWidth="0.5" />
      <ellipse cx="100" cy="54" rx="34" ry="24" transform="rotate(42 100 54)" stroke="#707080" strokeWidth="0.55" />
      <g stroke="#707080" strokeWidth="0.5" opacity="0.72">
        <line x1="14" y1="86" x2="86" y2="58" />
        <line x1="14" y1="86" x2="38" y2="54" />
        <line x1="38" y1="54" x2="84" y2="42" />
        <line x1="44" y1="24" x2="80" y2="32" />
        <line x1="68" y1="8" x2="94" y2="38" />
        <line x1="110" y1="12" x2="94" y2="38" />
        <line x1="110" y1="12" x2="114" y2="32" />
        <line x1="146" y1="10" x2="118" y2="49" />
        <line x1="186" y1="38" x2="128" y2="52" />
        <line x1="186" y1="38" x2="174" y2="52" />
        <line x1="174" y1="52" x2="128" y2="52" />
        <line x1="128" y1="88" x2="100" y2="56" />
        <line x1="128" y1="88" x2="112" y2="56" />
        <line x1="128" y1="88" x2="114" y2="67" />
        <line x1="128" y1="88" x2="102" y2="72" />
        <line x1="88" y1="96" x2="93" y2="66" />
      </g>
      {outerNodes.map(([x, y, r], idx) => (
        <circle key={`o-${idx}`} cx={x} cy={y} r={r} fill="#D8D8E2" />
      ))}
      {coreNodes.map(([x, y, r, ring], idx) => (
        <g key={`c-${idx}`}>
          {ring && <circle cx={x} cy={y} r={r * 1.55} stroke="#D0D0D8" strokeWidth="0.55" opacity="0.7" />}
          <circle cx={x} cy={y} r={r} fill="#FFFFFF" />
        </g>
      ))}
    </svg>
  );
}

function ProjectFallbackVisual({ visual }: { visual: ProjectTranslation['visual'] }) {
  if (visual === 'shield') {
    return (
      <img
        src={grailShieldUrl}
        alt="Grail OS"
        className="h-32 w-auto opacity-85 transition-transform duration-300 group-hover:scale-105"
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
        <ellipse cx="110" cy="55" rx="78" ry="12" transform="rotate(-10 110 55)" stroke="#8E8E9A" strokeWidth="0.9" />
        <ellipse cx="110" cy="55" rx="56" ry="8" transform="rotate(-10 110 55)" stroke="#D0D0D8" strokeWidth="1" />
        <circle cx="110" cy="55" r="24" fill="#050507" stroke="#FFFFFF" strokeWidth="1.2" />
        <path d="M84 55 A26 28 0 0 1 136 55" stroke="#D0D0D8" strokeWidth="0.8" opacity="0.65" />
      </svg>
    );
  }
  if (visual === 'achievements') {
    return (
      <svg viewBox="0 0 180 100" className="h-24 w-auto opacity-85 transition-transform duration-300 group-hover:scale-105" fill="none" aria-hidden="true">
        <line x1="28" y1="80" x2="152" y2="80" stroke="#4A4A55" strokeWidth="0.9" />
        <rect x="42" y="56" width="16" height="24" rx="2" stroke="#8E8E9A" strokeWidth="1" />
        <rect x="70" y="42" width="16" height="38" rx="2" stroke="#B2B2BE" strokeWidth="1" />
        <rect x="98" y="30" width="16" height="50" rx="2" stroke="#D0D0D8" strokeWidth="1" />
        <rect x="126" y="18" width="16" height="62" rx="2" stroke="#FFFFFF" strokeWidth="1.1" />
        <path d="M50 48 L78 34 L106 23 L134 11" stroke="#FFFFFF" strokeWidth="0.9" strokeOpacity="0.55" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 100" className="h-24 w-auto opacity-85 transition-transform duration-300 group-hover:scale-105" fill="none" aria-hidden="true">
      <rect x="34" y="24" width="112" height="52" rx="10" stroke="#4A4A55" strokeWidth="0.9" />
      <line x1="50" y1="42" x2="108" y2="42" stroke="#D0D0D8" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="50" y1="54" x2="128" y2="54" stroke="#8E8E9A" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="128" cy="42" r="3" fill="#FFFFFF" />
      <path d="M56 76 L56 84 L68 76" stroke="#4A4A55" strokeWidth="0.9" />
    </svg>
  );
}

interface ProjectDetailViewProps {
  project: ProjectTranslation;
  lang: Lang;
  onClose: () => void;
}

function ProjectDetailView({ project, lang, onClose }: ProjectDetailViewProps) {
  const t = COPY[lang].projects;
  const images = getProjectGalleryUrls(project.folder);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    setIndex(0);
    setDirection(1);
  }, [project.id]);

  const hasMultiple = images.length > 1;

  const goPrev = () => {
    if (!hasMultiple) return;
    setDirection(-1);
    setIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goNext = () => {
    if (!hasMultiple) return;
    setDirection(1);
    setIndex((prev) => (prev + 1) % images.length);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (hasMultiple && e.key === 'ArrowLeft') goPrev();
      if (hasMultiple && e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasMultiple, images.length]);

  return (
    <motion.div
      key={`project-detail-${project.id}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.34, ease: EASE_OUT }}
      className="w-full"
    >
      <button
        type="button"
        onClick={onClose}
        className="mb-8 inline-flex items-center gap-2 font-display text-[11px] font-medium tracking-[0.08em] text-[#9e9eaa] transition-colors duration-200 hover:text-white cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {t.backToProjects}
      </button>

      {/* Image carousel strictly above all description content */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-[#1f1f26] bg-[#0a0a0d]">
        <div className="relative aspect-[16/9] w-full max-h-[68vh] overflow-hidden">
          {images.length > 0 ? (
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.img
                key={images[index]}
                src={images[index]}
                alt={`${project.title} — ${index + 1}`}
                custom={direction}
                initial={{ opacity: 0, x: direction * 28 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -direction * 28 }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
                className="h-full w-full object-cover"
              />
            </AnimatePresence>
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <ProjectFallbackVisual visual={project.visual} />
            </div>
          )}

          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label={t.prevImage}
                className="glass-btn absolute left-4 top-1/2 h-10 w-10 -translate-y-1/2 !p-0"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label={t.nextImage}
                className="glass-btn absolute right-4 top-1/2 h-10 w-10 -translate-y-1/2 !p-0"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        {hasMultiple && (
          <div className="flex items-center justify-between border-t border-[#18181f] px-5 py-3">
            <div className="flex items-center gap-2">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  aria-label={`${i + 1} / ${images.length}`}
                  onClick={() => {
                    setDirection(i >= index ? 1 : -1);
                    setIndex(i);
                  }}
                  className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                    i === index ? 'w-6 bg-white' : 'w-1.5 bg-white/25 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>
            <span className="font-display text-[10px] tabular-nums tracking-[0.12em] text-[#8e8e9a]">
              {index + 1} / {images.length}
            </span>
          </div>
        )}
      </div>

      {/* Title & Description directly below the carousel */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.08, ease: EASE_OUT }}
        className="mt-10 max-w-3xl"
      >
        <h1 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
          {project.title}
        </h1>
        <p className="mt-5 text-[15.5px] leading-relaxed text-[#c6c6d0]">
          {project.details}
        </p>
      </motion.div>
    </motion.div>
  );
}

interface PortfolioViewsProps {
  section: PortfolioSection;
  lang: Lang;
}

export function PortfolioViews({ section, lang }: PortfolioViewsProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<'email' | 'telegram' | 'github' | null>(null);

  const t = COPY[lang];
  const selectedProject: ProjectTranslation | null = selectedProjectId
    ? t.projects.items.find((p) => p.id === selectedProjectId) ?? null
    : null;

  useEffect(() => {
    setSelectedProjectId(null);
  }, [section]);

  const email = 'azimovroon@gmail.com';
  const telegramHandle = '@newzellandtg';
  const telegramUrl = 'https://t.me/newzellandtg';
  const githubUrl = 'https://github.com/alezhg1';

  const handleCopy = async (key: 'email' | 'telegram' | 'github', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <motion.div
      key="portfolio-shell"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.42, ease: EASE_OUT }}
      className="relative z-20 flex min-h-screen w-full flex-col px-6 pb-24 pt-32 md:px-10 md:pt-28 lg:px-14"
    >
      <AnimatePresence mode="wait">
        <motion.main
          key={`${section}-${lang}-${selectedProjectId ?? 'list'}`}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.28, ease: EASE_OUT }}
          className="w-full flex-1"
        >
          {section === 'projects' &&
            (selectedProject ? (
              <ProjectDetailView
                project={selectedProject}
                lang={lang}
                onClose={() => setSelectedProjectId(null)}
              />
            ) : (
              <div className="w-full">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.36, ease: EASE_OUT }}
                >
                  <h1 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
                    {t.projects.title}
                  </h1>
                  <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#9e9eaa]">
                    {t.projects.subtitle}
                  </p>
                </motion.div>

                <div className="mt-12 grid w-full gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {t.projects.items.map((project, idx) => {
                    const previewUrl = getProjectPreviewUrl(project.folder);
                    return (
                      <motion.article
                        key={project.id}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.42, delay: 0.05 + idx * 0.06, ease: EASE_OUT }}
                        onClick={() => setSelectedProjectId(project.id)}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-[#1f1f26] bg-[#0a0a0d]/85 text-left backdrop-blur-sm transition-colors duration-200 hover:border-[#4b4b59] hover:bg-[#0f0f14] cursor-pointer"
                      >
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#07070a]">
                          {previewUrl ? (
                            <img
                              src={previewUrl}
                              alt={project.title}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <ProjectFallbackVisual visual={project.visual} />
                            </div>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col items-start p-6">
                          <h2 className="font-display text-lg font-bold text-white">
                            {project.title}
                          </h2>
                          <p className="mt-3 text-sm leading-relaxed text-[#c6c6d0]">
                            {project.summary}
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedProjectId(project.id);
                            }}
                            className="glass-btn mt-5 inline-flex h-9 items-center gap-2 px-4 text-[10px]"
                          >
                            {t.projects.openProject}
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </button>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              </div>
            ))}

          {section === 'stack' && (
            <div className="w-full">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, ease: EASE_OUT }}
              >
                <h1 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
                  {t.stack.title}
                </h1>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#9e9eaa]">
                  {t.stack.subtitle}
                </p>
              </motion.div>

              <div className="mt-12 w-full divide-y divide-[#1b1b22] border-y border-[#1b1b22]">
                {t.stack.groups.map((group, idx) => (
                  <motion.div
                    key={group.title}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.38, delay: 0.04 + idx * 0.05, ease: EASE_OUT }}
                    className="grid gap-3 py-7 md:grid-cols-[320px_1fr] md:items-baseline"
                  >
                    <h2 className="font-display text-xs font-semibold text-white">{group.title}</h2>
                    <p className="font-sans text-sm leading-relaxed text-[#b2b2be]">
                      {group.items}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {section === 'achievements' && (
            <div className="w-full">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, ease: EASE_OUT }}
              >
                <h1 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
                  {t.achievements.title}
                </h1>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#9e9eaa]">
                  {t.achievements.subtitle}
                </p>
              </motion.div>

              <div className="mt-12 w-full divide-y divide-[#1b1b22] border-y border-[#1b1b22]">
                {t.achievements.items.map((item, idx) => (
                  <motion.div
                    key={`${item.year}-${item.title}`}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.38, delay: 0.04 + idx * 0.05, ease: EASE_OUT }}
                    className="grid gap-2 py-7 md:grid-cols-[120px_1fr] md:items-baseline"
                  >
                    <span className="font-display text-xs font-semibold tabular-nums text-[#8e8e9a]">
                      {item.year}
                    </span>
                    <div>
                      <h2 className="text-base font-medium text-white">{item.title}</h2>
                      <p className="mt-1.5 text-sm text-[#9e9eaa]">{item.context}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {section === 'contact' && (
            <div className="w-full">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, ease: EASE_OUT }}
              >
                <h1 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
                  {t.contact.title}
                </h1>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#9e9eaa]">
                  {t.contact.bio}
                </p>
              </motion.div>

              <div className="mt-12 w-full divide-y divide-[#1b1b22] border-y border-[#1b1b22]">
                {[
                  { label: t.contact.nameLabel, value: t.contact.name },
                  { label: t.contact.roleLabel, value: t.contact.role },
                ].map((info, idx) => (
                  <motion.div
                    key={info.label}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.38, delay: 0.04 + idx * 0.05, ease: EASE_OUT }}
                    className="py-7 md:grid md:grid-cols-[160px_1fr] md:items-baseline md:gap-4"
                  >
                    <span className="block font-display text-xs font-semibold text-[#8e8e9a]">
                      {info.label}
                    </span>
                    <span className="mt-1.5 block font-display text-sm font-semibold text-white md:mt-0 md:text-base">
                      {info.value}
                    </span>
                  </motion.div>
                ))}

                {[
                  {
                    key: 'email' as const,
                    label: 'Email',
                    display: email,
                    href: `mailto:${email}`,
                    external: false,
                    copyValue: email,
                    actionLabel: t.contact.write,
                  },
                  {
                    key: 'telegram' as const,
                    label: 'Telegram',
                    display: telegramHandle,
                    href: telegramUrl,
                    external: true,
                    copyValue: telegramHandle,
                    actionLabel: t.contact.open,
                  },
                  {
                    key: 'github' as const,
                    label: 'GitHub',
                    display: githubUrl,
                    href: githubUrl,
                    external: true,
                    copyValue: githubUrl,
                    actionLabel: t.contact.open,
                  },
                ].map((item, idx) => (
                  <motion.div
                    key={item.key}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.38, delay: 0.14 + idx * 0.05, ease: EASE_OUT }}
                    className="flex flex-col gap-4 py-7 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="min-w-0 md:grid md:flex-1 md:grid-cols-[160px_1fr] md:items-baseline md:gap-4">
                      <span className="block font-display text-xs font-semibold text-[#8e8e9a]">
                        {item.label}
                      </span>
                      <a
                        href={item.href}
                        target={item.external ? '_blank' : undefined}
                        rel={item.external ? 'noopener noreferrer' : undefined}
                        className="mt-1.5 inline-flex w-fit max-w-full items-center gap-2 break-all font-display text-sm font-semibold text-white transition-colors duration-200 hover:text-[#d0d0d8] hover:underline hover:underline-offset-4 md:mt-0 md:text-base"
                      >
                        {item.display}
                      </a>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <a
                        href={item.href}
                        target={item.external ? '_blank' : undefined}
                        rel={item.external ? 'noopener noreferrer' : undefined}
                        className="glass-btn h-9 px-4 text-[10px]"
                      >
                        {item.key === 'email' ? (
                          <Mail className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        )}
                        {item.actionLabel}
                      </a>
                      <LiquidGlassButton
                        compact
                        onClick={() => handleCopy(item.key, item.copyValue)}
                      >
                        {copiedKey === item.key ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            {t.contact.copied}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            {t.contact.copy}
                          </>
                        )}
                      </LiquidGlassButton>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </motion.main>
      </AnimatePresence>
    </motion.div>
  );
}
