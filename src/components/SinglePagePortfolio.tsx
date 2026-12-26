import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { COPY, type Lang, type ProjectTranslation } from '../utils/i18n';
import { buildProjectPath } from '../utils/seo';
import { HeroShaderEmblem } from './HeroShaderEmblem';
import { getProjectPreviewUrl, ProjectFallbackVisual } from './ProjectDetailPage';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

interface SinglePagePortfolioProps {
  lang: Lang;
  onOpenProject: (slug: string) => void;
}

const CONTACT_EMAIL = 'azimovroon@gmail.com';
const CONTACT_TELEGRAM_HANDLE = '@newzellandtg';
const CONTACT_TELEGRAM_URL = 'https://t.me/newzellandtg';
const CONTACT_GITHUB_URL = 'https://github.com/alezhg1';

function ProjectCard({
  project,
  spanClass,
  openShort,
  previewAlt,
  onOpenProject,
}: {
  project: ProjectTranslation;
  spanClass: string;
  openShort: string;
  previewAlt: string;
  onOpenProject: (slug: string) => void;
}) {
  const previewUrl = getProjectPreviewUrl(project);
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <a
      href={buildProjectPath(project.slug)}
      onClick={(e) => {
        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
          e.preventDefault();
          onOpenProject(project.slug);
        }
      }}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-[#1D1D26] bg-[#0F0F13] text-left transition-colors duration-200 hover:border-[#3A3A4A] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F3F3F6]/50 ${spanClass}`}
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[#1D1D26] bg-[#09090C]">
        {previewUrl && !imgFailed ? (
          <img
            src={previewUrl}
            alt={`${project.title} — ${previewAlt}`}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-6">
            <ProjectFallbackVisual visual={project.visual} title={project.title} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-lg font-semibold tracking-tight text-[#F3F3F6]">
          {project.title}
        </h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-[#8F8F9E]">
          {project.summary}
        </p>
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#1D1D26] pt-4 text-xs">
          <span className="truncate font-mono text-[11.5px] text-[#8F8F9E]">
            {project.keyStack}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[#F3F3F6] whitespace-nowrap transition-transform duration-200 group-hover:translate-x-0.5">
            {openShort}
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </a>
  );
}

export function SinglePagePortfolio({ lang, onOpenProject }: SinglePagePortfolioProps) {
  const t = COPY[lang];
  const [copiedKey, setCopiedKey] = useState<'email' | 'telegram' | 'github' | null>(null);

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

  const scrollToProjects = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
      window.history.replaceState(null, '', '#projects');
    }
  };

  return (
    <motion.main
      key={`single-page-${lang}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45, ease: EASE_OUT }}
      className="relative z-10 w-full bg-[#070709] text-[#F3F3F6]"
    >
      {/* Section 1: Hero (#home) */}
      <section
        id="home"
        className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center gap-12 px-5 pt-28 pb-20 sm:px-8 lg:grid-cols-[1.18fr_0.82fr] lg:gap-10 lg:pt-24 lg:pb-16"
      >
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#8F8F9E]">{t.hero.meta}</p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-[#F3F3F6] [text-wrap:balance] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
            {t.hero.title}
          </h1>
          <p className="mt-6 text-[15px] leading-[1.7] text-[#B8B8C6] sm:text-base">
            {t.hero.bio}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#projects" onClick={scrollToProjects} className="site-btn-primary">
              {t.hero.viewProjects}
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={CONTACT_TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="site-btn-secondary"
            >
              {t.hero.writeTelegram}
              <ArrowUpRight className="h-4 w-4 text-[#8F8F9E]" />
            </a>
            <a
              href={CONTACT_GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="site-btn-secondary"
            >
              {t.hero.github}
              <ArrowUpRight className="h-4 w-4 text-[#8F8F9E]" />
            </a>
          </div>
        </div>

        <div className="flex items-center justify-center lg:justify-end">
          <HeroShaderEmblem />
        </div>
      </section>

      {/* Section 2: Projects (#projects) */}
      <section
        id="projects"
        className="mx-auto w-full max-w-6xl border-t border-[#1D1D26] px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#F3F3F6] sm:text-3xl">
            {t.projects.title}
          </h2>
          <p className="text-sm text-[#8F8F9E]">{t.projects.subtitle}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
          {t.projects.items.map((project, idx) => (
            <ProjectCard
              key={project.id}
              project={project}
              spanClass={
                idx < 2
                  ? 'lg:col-span-3'
                  : idx === 4
                    ? 'md:col-span-2 lg:col-span-2'
                    : 'lg:col-span-2'
              }
              openShort={t.projects.openShort}
              previewAlt={t.projects.previewAlt}
              onOpenProject={onOpenProject}
            />
          ))}
        </div>
      </section>

      {/* Section 3: Achievements & Conferences (#achievements) */}
      <section
        id="achievements"
        className="mx-auto w-full max-w-6xl border-t border-[#1D1D26] px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#F3F3F6] sm:text-3xl">
            {t.achievements.title}
          </h2>
          <p className="text-sm text-[#8F8F9E]">{t.achievements.subtitle}</p>
        </div>

        <ul className="mt-10 divide-y divide-[#1D1D26] border-y border-[#1D1D26]">
          {t.achievements.items.map((item) => (
            <li
              key={item.title}
              className="flex flex-col gap-1.5 py-6 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8"
            >
              <h3 className="text-[15.5px] font-semibold text-[#F3F3F6] sm:text-base">
                {item.title}
              </h3>
              <p className="text-sm text-[#8F8F9E] sm:max-w-md sm:text-right">{item.context}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Section 4: Tech Stack (#stack) — 3x3 Grid inside single unified card */}
      <section
        id="stack"
        className="mx-auto w-full max-w-6xl border-t border-[#1D1D26] px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#F3F3F6] sm:text-3xl">
            {t.stack.title}
          </h2>
          <p className="text-sm text-[#8F8F9E]">{t.stack.subtitle}</p>
        </div>

        <div className="mt-10 rounded-[16px] border border-[#1D1D26] bg-[#0F0F13] p-6 sm:p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {t.stack.categories.map((cat, idx) => {
              const isLastRowLg = idx >= 6;
              return (
                <div
                  key={cat.id}
                  className={`py-5 ${idx >= 3 ? 'lg:border-t lg:border-[#1D1D26]' : ''} ${
                    idx > 0 ? 'border-t border-[#1D1D26] lg:border-t-0' : ''
                  } ${idx >= 2 ? 'sm:border-t sm:border-[#1D1D26] lg:border-t-0' : ''} ${
                    idx % 3 !== 0 ? 'lg:pl-7' : ''
                  } ${idx % 3 !== 2 ? 'lg:pr-7' : ''} ${isLastRowLg ? 'lg:pb-6' : ''}`}
                >
                  <h3 className="text-xs font-medium tracking-[0.02em] text-[#8F8F9E]">
                    {cat.title}
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-x-3.5 gap-y-2">
                    {cat.items.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-[13px] font-medium text-[#F3F3F6]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-2 border-t border-[#1D1D26] pt-6">
            <h3 className="text-xs font-medium tracking-[0.02em] text-[#8F8F9E]">
              {t.stack.mathTitle}
            </h3>
            <p className="mt-3 font-mono text-[13px] leading-relaxed text-[#D8D8E2]">
              {t.stack.mathItems.join(' · ')}
            </p>
          </div>
        </div>
      </section>

      {/* Section 5: Contact (#contact) — strict 5-row table with action buttons */}
      <section
        id="contact"
        className="mx-auto w-full max-w-6xl border-t border-[#1D1D26] px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#F3F3F6] sm:text-3xl">
            {t.contact.title}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#8F8F9E]">{t.contact.subtitle}</p>
        </div>

        <div className="mt-10 divide-y divide-[#1D1D26] border-y border-[#1D1D26]">
          {/* Row 1: Name */}
          <div className="grid grid-cols-1 gap-1.5 py-5 sm:grid-cols-[160px_1fr_auto] sm:items-center sm:gap-6">
            <span className="text-sm text-[#8F8F9E]">{t.contact.nameLabel}</span>
            <span className="text-[15px] font-medium text-[#F3F3F6]">{t.contact.name}</span>
            <span className="hidden sm:block" />
          </div>

          {/* Row 2: Role */}
          <div className="grid grid-cols-1 gap-1.5 py-5 sm:grid-cols-[160px_1fr_auto] sm:items-center sm:gap-6">
            <span className="text-sm text-[#8F8F9E]">{t.contact.roleLabel}</span>
            <span className="text-[15px] font-medium text-[#F3F3F6]">{t.contact.role}</span>
            <span className="hidden sm:block" />
          </div>

          {/* Row 3: Email */}
          <div className="grid grid-cols-1 gap-3 py-5 sm:grid-cols-[160px_1fr_auto] sm:items-center sm:gap-6">
            <span className="text-sm text-[#8F8F9E]">Email</span>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="w-fit break-all font-mono text-sm font-medium text-[#F3F3F6] transition-colors hover:text-white hover:underline hover:underline-offset-4"
            >
              {CONTACT_EMAIL}
            </a>
            <div className="flex flex-wrap items-center gap-2">
              <a href={`mailto:${CONTACT_EMAIL}`} className="site-btn-compact">
                <Mail className="h-3.5 w-3.5" />
                {t.contact.write}
              </a>
              <button
                type="button"
                onClick={() => handleCopy('email', CONTACT_EMAIL)}
                className="site-btn-compact"
              >
                {copiedKey === 'email' ? (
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
              </button>
            </div>
          </div>

          {/* Row 4: Telegram */}
          <div className="grid grid-cols-1 gap-3 py-5 sm:grid-cols-[160px_1fr_auto] sm:items-center sm:gap-6">
            <span className="text-sm text-[#8F8F9E]">Telegram</span>
            <a
              href={CONTACT_TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-fit font-mono text-sm font-medium text-[#F3F3F6] transition-colors hover:text-white hover:underline hover:underline-offset-4"
            >
              {CONTACT_TELEGRAM_HANDLE}
            </a>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={CONTACT_TELEGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="site-btn-compact"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
                {t.contact.open}
              </a>
              <button
                type="button"
                onClick={() => handleCopy('telegram', CONTACT_TELEGRAM_HANDLE)}
                className="site-btn-compact"
              >
                {copiedKey === 'telegram' ? (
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
              </button>
            </div>
          </div>

          {/* Row 5: GitHub */}
          <div className="grid grid-cols-1 gap-3 py-5 sm:grid-cols-[160px_1fr_auto] sm:items-center sm:gap-6">
            <span className="text-sm text-[#8F8F9E]">GitHub</span>
            <a
              href={CONTACT_GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-fit break-all font-mono text-sm font-medium text-[#F3F3F6] transition-colors hover:text-white hover:underline hover:underline-offset-4"
            >
              {CONTACT_GITHUB_URL}
            </a>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={CONTACT_GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="site-btn-compact"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
                {t.contact.open}
              </a>
              <button
                type="button"
                onClick={() => handleCopy('github', CONTACT_GITHUB_URL)}
                className="site-btn-compact"
              >
                {copiedKey === 'github' ? (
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
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet minimal footer */}
      <footer className="mx-auto flex w-full max-w-6xl items-center justify-between border-t border-[#1D1D26] px-5 py-8 text-xs text-[#8F8F9E] sm:px-8">
        <span>{t.footer.copyright}</span>
        <a
          href="#home"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="transition-colors hover:text-[#F3F3F6]"
        >
          ALEZ ↑
        </a>
      </footer>
    </motion.main>
  );
}
