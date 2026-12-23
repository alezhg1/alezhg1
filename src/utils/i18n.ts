export type Lang = 'ru' | 'en';

export interface ProjectTranslation {
  id: string;
  folder: 'grail' | 'pshyholohist' | 'gargantua' | 'void';
  title: string;
  summary: string;
  details: string;
  visual: 'shield' | 'neuro' | 'gargantua' | 'void';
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
    home: string;
    projects: string;
    stack: string;
    achievements: string;
    contact: string;
  };
  skipAnim: string;
  hubBio: string;
  projects: {
    title: string;
    subtitle: string;
    openProject: string;
    backToProjects: string;
    prevImage: string;
    nextImage: string;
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
      home: 'ГЛАВНАЯ',
      projects: 'ПРОЕКТЫ',
      stack: 'СТЕК',
      achievements: 'ДОСТИЖЕНИЯ',
      contact: 'КОНТАКТ',
    },
    skipAnim: 'SKIP ANIM',
    hubBio:
      'Проектирую высокопроизводительные и защищённые программные системы с нуля. Работаю на пересечении системной разработки (Linux, Rust, C++), информационной безопасности, численного моделирования и прикладного ИИ — от низкоуровневой архитектуры и криптографии до обучения нейросетей и научных визуализаций.',
    projects: {
      title: 'Проекты',
      subtitle: 'Избранные разработки, прототипы и исследовательские системы.',
      openProject: 'Открыть проект',
      backToProjects: 'К проектам',
      prevImage: 'Предыдущее изображение',
      nextImage: 'Следующее изображение',
      items: [
        {
          id: 'grail-os',
          folder: 'grail',
          title: 'Grail OS',
          summary:
            'Минималистичная защищённая рабочая среда с локальным шифрованием и строгой изоляцией сессий.',
          details:
            'Проект построен вокруг идеи нулевого визуального шума: быстрый доступ к защищённым рабочим пространствам, журналу событий и аппаратной верификации. Интерфейс полностью монохромный, рассчитан на длительную фокусированную работу без отвлекающих акцентов.',
          visual: 'shield',
        },
        {
          id: 'psycholog',
          folder: 'pshyholohist',
          title: 'ПСИХОЛОГ',
          summary:
            'Интерактивный граф связей для анализа мыслей, паттернов поведения и личной рефлексии.',
          details:
            'Вдохновлён представлением графов знаний в Obsidian. Узлы отражают повторяющиеся темы и состояния, а рёбра визуализируют смысловые переходы и частоту взаимосвязей. Включает быстрый поиск, фильтрацию по периодам и локальное хранение данных.',
          visual: 'neuro',
        },
        {
          id: 'gargantua',
          folder: 'gargantua',
          title: 'Gargantua',
          summary:
            'Интерактивная визуализация чёрной дыры с гравитационным линзированием и аккреционным диском.',
          details:
            'Исследовательский проект в области численного моделирования и процедурной графики. Подробное описание и технические детали будут дополнены вместе с материалами проекта.',
          visual: 'gargantua',
        },
        {
          id: 'void',
          folder: 'void',
          title: 'Void',
          summary:
            'Минималистичная экспериментальная система, сфокусированная на скорости, тишине и чистой архитектуре.',
          details:
            'Экспериментальный проект с акцентом на минимальный оверхед и предсказуемое поведение системы. Подробное описание и технические детали будут дополнены позже.',
          visual: 'void',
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
      home: 'HOME',
      projects: 'PROJECTS',
      stack: 'STACK',
      achievements: 'ACHIEVEMENTS',
      contact: 'CONTACT',
    },
    skipAnim: 'SKIP ANIM',
    hubBio:
      'I engineer high-performance, security-hardened software systems from the ground up. I work at the intersection of systems programming (Linux, Rust, C++), information security, numerical simulation, and applied AI — from low-level architecture and cryptography to neural network training and scientific visualization.',
    projects: {
      title: 'Projects',
      subtitle: 'Selected engineering work, prototypes, and research systems.',
      openProject: 'Open project',
      backToProjects: 'Back to projects',
      prevImage: 'Previous image',
      nextImage: 'Next image',
      items: [
        {
          id: 'grail-os',
          folder: 'grail',
          title: 'Grail OS',
          summary:
            'Minimalist security-hardened workspace with local encryption and strict session isolation.',
          details:
            'Built around zero visual noise: rapid access to isolated workspaces, audit logs, and hardware verification. The strictly monochrome interface is designed for sustained focused work without distracting accents.',
          visual: 'shield',
        },
        {
          id: 'psycholog',
          folder: 'pshyholohist',
          title: 'PSYCHOLOG',
          summary:
            'Interactive relationship graph for analyzing thoughts, behavioral patterns, and personal reflection.',
          details:
            'Inspired by knowledge graphs in Obsidian. Nodes represent recurring themes and states, while edges map semantic transitions and connection frequency. Includes fast search, period filtering, and local-first storage.',
          visual: 'neuro',
        },
        {
          id: 'gargantua',
          folder: 'gargantua',
          title: 'Gargantua',
          summary:
            'Interactive black hole visualization featuring gravitational lensing and an accretion disk.',
          details:
            'A research project exploring numerical simulation and procedural graphics. Extended write-up and technical details will be added alongside project media.',
          visual: 'gargantua',
        },
        {
          id: 'void',
          folder: 'void',
          title: 'Void',
          summary:
            'Minimalist experimental system focused on speed, quiet precision, and clean architecture.',
          details:
            'An experimental project emphasizing minimal overhead and predictable system behavior. Extended write-up and technical details will be added later.',
          visual: 'void',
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
