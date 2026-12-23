import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Mail, X } from 'lucide-react';
import grailShieldUrl from '../assets/grail-shield.svg';
import { LiquidGlassButton } from './LiquidGlassButton';

export type PortfolioSection = 'projects' | 'stack' | 'achievements' | 'contact';

interface ProjectItem {
  id: string;
  title: string;
  year: string;
  domain: string;
  summary: string;
  details: string;
  stack: string;
  visual: 'shield' | 'neuro' | 'monolith';
}

const PROJECTS: ProjectItem[] = [
  {
    id: 'grail-os',
    title: 'Grail OS',
    year: '2026',
    domain: 'Безопасность и архитектура',
    summary: 'Минималистичная контрразведывательная среда с локальным шифрованием и строгой изоляцией сессий.',
    details:
      'Проект построен вокруг идеи нулевого визуального шума: быстрый доступ к защищённым рабочим пространствам, журналу событий и аппаратной верификации. Интерфейс полностью монохромный, рассчитан на длительную фокусированную работу без отвлекающих акцентов.',
    stack: 'TypeScript · Rust · React · WebCrypto',
    visual: 'shield',
  },
  {
    id: 'psycholog',
    title: 'ПСИХОЛОГ',
    year: '2025',
    domain: 'Граф сознания и заметки',
    summary: 'Интерактивный граф связей для анализа мыслей, паттернов поведения и личной рефлексии.',
    details:
      'Вдохновлён представлением графов знаний в Obsidian. Узлы отражают повторяющиеся темы и состояния, а рёбра визуализируют смысловые переходы и частоту взаимосвязей. Включает быстрый поиск, фильтрацию по периодам и локальное хранение данных.',
    stack: 'TypeScript · Canvas 2D · Framer Motion · Local-First',
    visual: 'neuro',
  },
  {
    id: 'sand-engine',
    title: 'Digital Sand Engine',
    year: '2026',
    domain: 'Интерактивная графика',
    summary: 'Движок морфинга тысяч микро-частиц через векторное сэмплирование SVG и текстовых масок.',
    details:
      'Единый пул из 5 600 квадратных пикселей с независимым от частоты экрана расчётом физики (deltaTime), curl-турбулентностью, пружинным притяжением и батчингом отрисовки по цветовым группам для стабильных 60–144 Гц на Retina/4K дисплеях.',
    stack: 'HTML5 Canvas · TypeScript · Offscreen Sampling',
    visual: 'monolith',
  },
];

const STACK_GROUPS = [
  {
    title: 'Интерфейс и графика',
    items: 'React 19 · TypeScript · HTML5 Canvas 2D · WebGL · Framer Motion · Tailwind CSS',
  },
  {
    title: 'Бэкенд и системы',
    items: 'Node.js · Express · Rust · Python · REST / WebSocket · SQLite / PostgreSQL',
  },
  {
    title: 'Архитектура и оптимизация',
    items: 'Рендер под 60–144 Гц · DevicePixelRatio · Профилирование памяти · Local-First',
  },
  {
    title: 'Безопасность и инфраструктура',
    items: 'WebCrypto API · Docker · Linux · CI/CD · Аудит зависимостей',
  },
];

const ACHIEVEMENTS = [
  {
    year: '2026',
    title: 'Релиз архитектуры Grail OS v1',
    context: 'Локальная рабочая среда · Полная изоляция клиентского хранилища',
  },
  {
    year: '2025',
    title: 'Запуск прототипа ПСИХОЛОГ',
    context: 'Интерактивный нейрограф · Более 140 тестовых графов рефлексии',
  },
  {
    year: '2025',
    title: 'Победа в закрытом хакатоне системной визуализации',
    context: 'Номинация «Производительность и визуальная строгость»',
  },
  {
    year: '2024',
    title: 'Серия публикаций о физике частиц в вебе',
    context: 'Разбор offscreen-сэмплирования, curl-шума и батчинга в Canvas 2D',
  },
];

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
    <svg viewBox="0 0 200 106" className="h-28 w-full max-w-[220px] opacity-95" fill="none" aria-hidden="true">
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

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

interface PortfolioViewsProps {
  section: PortfolioSection;
}

export function PortfolioViews({ section }: PortfolioViewsProps) {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [copiedKey, setCopiedKey] = useState<'email' | 'telegram' | 'github' | null>(null);

  const email = 'azimovroon@gmail.com';
  const telegramHandle = '@newzelland';
  const telegramUrl = 'https://t.me/newzelland';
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
          key={section}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.32, ease: EASE_OUT }}
          className="w-full flex-1"
        >
          {section === 'projects' && (
            <div className="w-full">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, ease: EASE_OUT }}
              >
                <h1 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
                  Проекты
                </h1>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#9e9eaa]">
                  Избранные разработки в области защищённых интерфейсов, визуализации графов и процедурной графики.
                </p>
              </motion.div>

              <div className="mt-12 grid w-full gap-6 md:grid-cols-3">
                {PROJECTS.map((project, idx) => (
                  <motion.button
                    key={project.id}
                    type="button"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.44, delay: 0.06 + idx * 0.07, ease: EASE_OUT }}
                    onClick={() => setSelectedProject(project)}
                    className="group flex flex-col justify-between rounded-2xl border border-[#1f1f26] bg-[#0a0a0d]/85 p-6 text-left backdrop-blur-sm transition-all duration-200 hover:border-[#4b4b59] hover:bg-[#0f0f14] cursor-pointer"
                  >
                    <div>
                      <div className="flex h-40 items-center justify-center border-b border-[#18181f] pb-6">
                        {project.visual === 'shield' && (
                          <img
                            src={grailShieldUrl}
                            alt="Grail OS"
                            className="h-32 w-auto opacity-90 transition-transform duration-300 group-hover:scale-105"
                          />
                        )}
                        {project.visual === 'neuro' && (
                          <div className="transition-transform duration-300 group-hover:scale-105">
                            <NeuroMiniSvg />
                          </div>
                        )}
                        {project.visual === 'monolith' && (
                          <span className="font-display text-lg font-bold tracking-[0.16em] text-white/90 pl-[0.16em] transition-opacity group-hover:opacity-100">
                            5600px
                          </span>
                        )}
                      </div>

                      <div className="mt-5 flex items-baseline justify-between gap-3">
                        <h2 className="font-display text-base font-bold text-white">{project.title}</h2>
                        <span className="font-sans text-xs tabular-nums text-[#7b7b88]">
                          {project.year}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#8e8e9a]">{project.domain}</p>
                      <p className="mt-4 text-sm leading-relaxed text-[#c6c6d0]">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#18181f] pt-4 text-xs text-[#8e8e9a]">
                      <span className="truncate">{project.stack}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#d0d0d8] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {section === 'stack' && (
            <div className="w-full">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, ease: EASE_OUT }}
              >
                <h1 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
                  Стек технологий
                </h1>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#9e9eaa]">
                  Инструменты, с которыми я выстраиваю быстрые, чистые и предсказуемые интерфейсы и системы.
                </p>
              </motion.div>

              <div className="mt-12 w-full divide-y divide-[#1b1b22] border-y border-[#1b1b22]">
                {STACK_GROUPS.map((group, idx) => (
                  <motion.div
                    key={group.title}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.05 + idx * 0.06, ease: EASE_OUT }}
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
                transition={{ duration: 0.38, ease: EASE_OUT }}
              >
                <h1 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
                  Достижения
                </h1>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#9e9eaa]">
                  Ключевые этапы, релизы и исследования последних лет.
                </p>
              </motion.div>

              <div className="mt-12 w-full divide-y divide-[#1b1b22] border-y border-[#1b1b22]">
                {ACHIEVEMENTS.map((item, idx) => (
                  <motion.div
                    key={`${item.year}-${item.title}`}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.05 + idx * 0.06, ease: EASE_OUT }}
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
                transition={{ duration: 0.4, ease: EASE_OUT }}
              >
                <h1 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
                  Хлистунов Артём
                </h1>
                <p className="mt-2 font-display text-xs font-medium tracking-[0.14em] text-[#b2b2be] uppercase">
                  R&amp;D Engineer
                </p>
                <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[#9e9eaa]">
                  Открыт к обсуждению любых вопросов и задач, продуктовых прототипов и готовых систем.
                </p>
              </motion.div>

              <div className="mt-12 w-full divide-y divide-[#1b1b22] border-y border-[#1b1b22]">
                {[
                  {
                    key: 'email' as const,
                    label: 'Email',
                    display: email,
                    href: `mailto:${email}`,
                    external: false,
                    copyValue: email,
                    actionLabel: 'Написать',
                  },
                  {
                    key: 'telegram' as const,
                    label: 'Telegram',
                    display: telegramHandle,
                    href: telegramUrl,
                    external: true,
                    copyValue: telegramHandle,
                    actionLabel: 'Открыть',
                  },
                  {
                    key: 'github' as const,
                    label: 'GitHub',
                    display: githubUrl,
                    href: githubUrl,
                    external: true,
                    copyValue: githubUrl,
                    actionLabel: 'Открыть',
                  },
                ].map((item, idx) => (
                  <motion.div
                    key={item.key}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.06 + idx * 0.06, ease: EASE_OUT }}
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
                            Скопировано
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Копировать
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

      {/* Smooth project detail overlay */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-6 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ duration: 0.28, ease: EASE_OUT }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl rounded-2xl border border-[#2a2a33] bg-[#0d0d0f] p-8"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Закрыть"
                className="absolute right-5 top-5 rounded-full p-1.5 text-[#8e8e9a] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="font-sans text-xs tabular-nums text-[#8e8e9a]">
                {selectedProject.year} · {selectedProject.domain}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-white">
                {selectedProject.title}
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-[#d0d0d8]">
                {selectedProject.details}
              </p>
              <p className="mt-6 border-t border-[#1e1e26] pt-4 font-sans text-xs text-[#9e9eaa]">
                {selectedProject.stack}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
