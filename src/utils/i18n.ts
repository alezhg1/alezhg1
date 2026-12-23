export type Lang = 'ru' | 'en';

export interface ProjectTranslation {
  id: string;
  title: string;
  year: string;
  domain: string;
  summary: string;
  details: string;
  stack: string;
  visual: 'shield' | 'neuro' | 'monolith';
}

export interface StackGroupTranslation {
  title: string;
  items: string;
}

export interface AchievementTranslation {
  year: string;
  title: string;
  context: string;
}

export interface SiteCopy {
  navAria: string;
  menu: {
    projects: string;
    stack: string;
    achievements: string;
    contact: string;
  };
  back: string;
  replayAnim: string;
  skipAnim: string;
  hubBio: string;
  projects: {
    title: string;
    subtitle: string;
    closeAria: string;
    items: ProjectTranslation[];
  };
  stack: {
    title: string;
    subtitle: string;
    groups: StackGroupTranslation[];
  };
  achievements: {
    title: string;
    subtitle: string;
    items: AchievementTranslation[];
  };
  contact: {
    title: string;
    nameLabel: string;
    name: string;
    roleLabel: string;
    role: string;
    bio: string;
    write: string;
    open: string;
    copy: string;
    copied: string;
  };
}

export const COPY: Record<Lang, SiteCopy> = {
  ru: {
    navAria: 'Основная навигация',
    menu: {
      projects: 'ПРОЕКТЫ',
      stack: 'СТЕК',
      achievements: 'ДОСТИЖЕНИЯ',
      contact: 'КОНТАКТ',
    },
    back: 'Назад',
    replayAnim: 'REPLAY ANIM',
    skipAnim: 'SKIP ANIM',
    hubBio:
      'Проектирую высокопроизводительные и защищённые программные системы с нуля. Работаю на пересечении системной разработки (Linux, Rust, C++), информационной безопасности, численного моделирования и прикладного ИИ — от низкоуровневой архитектуры и криптографии до обучения нейросетей и научных визуализаций.',
    projects: {
      title: 'Проекты',
      subtitle:
        'Избранные разработки в области защищённых интерфейсов, визуализации графов и процедурной графики.',
      closeAria: 'Закрыть',
      items: [
        {
          id: 'grail-os',
          title: 'Grail OS',
          year: '2026',
          domain: 'Безопасность и архитектура',
          summary:
            'Минималистичная контрразведывательная среда с локальным шифрованием и строгой изоляцией сессий.',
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
          summary:
            'Интерактивный граф связей для анализа мыслей, паттернов поведения и личной рефлексии.',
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
          summary:
            'Движок морфинга тысяч микро-частиц через векторное сэмплирование SVG и текстовых масок.',
          details:
            'Единый пул из 5 600 квадратных пикселей с независимым от частоты экрана расчётом физики (deltaTime), curl-турбулентностью, пружинным притяжением и батчингом отрисовки по цветовым группам для стабильных 60–144 Гц на Retina/4K дисплеях.',
          stack: 'HTML5 Canvas · TypeScript · Offscreen Sampling',
          visual: 'monolith',
        },
      ],
    },
    stack: {
      title: 'Стек технологий',
      subtitle:
        'Инструменты, с которыми я выстраиваю быстрые, чистые и предсказуемые интерфейсы и системы.',
      groups: [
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
      ],
    },
    achievements: {
      title: 'Достижения',
      subtitle: 'Ключевые этапы, релизы и исследования последних лет.',
      items: [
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
      ],
    },
    contact: {
      title: 'Контакт',
      nameLabel: 'Имя',
      name: 'Хлистунов Артём',
      roleLabel: 'Роль',
      role: 'R&D Engineer',
      bio: 'Открыт к обсуждению любых вопросов и задач, продуктовых прототипов и готовых систем.',
      write: 'Написать',
      open: 'Открыть',
      copy: 'Копировать',
      copied: 'Скопировано',
    },
  },
  en: {
    navAria: 'Primary navigation',
    menu: {
      projects: 'PROJECTS',
      stack: 'STACK',
      achievements: 'ACHIEVEMENTS',
      contact: 'CONTACT',
    },
    back: 'Back',
    replayAnim: 'REPLAY ANIM',
    skipAnim: 'SKIP ANIM',
    hubBio:
      'I engineer high-performance, security-hardened software systems from the ground up. I work at the intersection of systems programming (Linux, Rust, C++), information security, numerical simulation, and applied AI — from low-level architecture and cryptography to neural network training and scientific visualization.',
    projects: {
      title: 'Projects',
      subtitle:
        'Selected work across security-focused interfaces, graph visualization, and procedural graphics.',
      closeAria: 'Close',
      items: [
        {
          id: 'grail-os',
          title: 'Grail OS',
          year: '2026',
          domain: 'Security & Architecture',
          summary:
            'Minimalist counterintelligence workspace with local encryption and strict session isolation.',
          details:
            'Built around zero visual noise: rapid access to isolated workspaces, audit logs, and hardware verification. The strictly monochrome interface is designed for sustained focused work without distracting accents.',
          stack: 'TypeScript · Rust · React · WebCrypto',
          visual: 'shield',
        },
        {
          id: 'psycholog',
          title: 'PSYCHOLOG',
          year: '2025',
          domain: 'Knowledge Graph & Notes',
          summary:
            'Interactive relationship graph for analyzing thoughts, behavioral patterns, and personal reflection.',
          details:
            'Inspired by knowledge graphs in Obsidian. Nodes represent recurring themes and states, while edges map semantic transitions and connection frequency. Includes fast search, period filtering, and local-first storage.',
          stack: 'TypeScript · Canvas 2D · Framer Motion · Local-First',
          visual: 'neuro',
        },
        {
          id: 'sand-engine',
          title: 'Digital Sand Engine',
          year: '2026',
          domain: 'Interactive Graphics',
          summary:
            'Morphing engine for thousands of micro-particles via offscreen SVG and text-mask sampling.',
          details:
            'A unified pool of 5,600 square pixels with frame-rate-independent physics (deltaTime), curl-noise turbulence, critically damped springs, and color-bucketed batch rendering for steady 60–144 Hz on Retina/4K displays.',
          stack: 'HTML5 Canvas · TypeScript · Offscreen Sampling',
          visual: 'monolith',
        },
      ],
    },
    stack: {
      title: 'Tech Stack',
      subtitle:
        'Tools I rely on to build fast, clean, and predictable interfaces and software systems.',
      groups: [
        {
          title: 'Interface & Graphics',
          items: 'React 19 · TypeScript · HTML5 Canvas 2D · WebGL · Framer Motion · Tailwind CSS',
        },
        {
          title: 'Backend & Systems',
          items: 'Node.js · Express · Rust · Python · REST / WebSocket · SQLite / PostgreSQL',
        },
        {
          title: 'Architecture & Performance',
          items: '60–144 Hz Rendering · DevicePixelRatio · Memory Profiling · Local-First',
        },
        {
          title: 'Security & Infrastructure',
          items: 'WebCrypto API · Docker · Linux · CI/CD · Dependency Auditing',
        },
      ],
    },
    achievements: {
      title: 'Achievements',
      subtitle: 'Key milestones, releases, and research highlights from recent years.',
      items: [
        {
          year: '2026',
          title: 'Grail OS v1 Architecture Release',
          context: 'Local workspace environment · Full client-side storage isolation',
        },
        {
          year: '2025',
          title: 'PSYCHOLOG Prototype Launch',
          context: 'Interactive neurograph · Over 140 test reflection graphs',
        },
        {
          year: '2025',
          title: '1st Place at Private Systems Visualization Hackathon',
          context: 'Category: “Performance & Visual Discipline”',
        },
        {
          year: '2024',
          title: 'Series of Articles on Web Particle Physics',
          context: 'Deep dives into offscreen sampling, curl noise, and Canvas 2D batching',
        },
      ],
    },
    contact: {
      title: 'Contact',
      nameLabel: 'Name',
      name: 'Artem Khlistunov',
      roleLabel: 'Role',
      role: 'R&D Engineer',
      bio: 'Open to discussing any questions and challenges, product prototypes, and production systems.',
      write: 'Email',
      open: 'Open',
      copy: 'Copy',
      copied: 'Copied',
    },
  },
};
