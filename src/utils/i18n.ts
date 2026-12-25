export type Lang = 'ru' | 'en';

export interface ProjectTranslation {
  id: string;
  folder: string;
  title: string;
  summary: string;
  details: string;
  visual: 'gargantua' | 'neuro' | 'achievements' | 'shield' | 'apathy';
}

export interface StackGroupTranslation {
  id: string;
  title: string;
  items: string;
  itemsList: string[];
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
    closeImage: string;
    previewAlt: string;
    screenshotAlt: string;
    items: ProjectTranslation[];
  };
  stack: {
    title: string;
    subtitle: string;
    overview: string;
    resetView: string;
    hideDock: string;
    showDock: string;
    hint: string;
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
      closeImage: 'Закрыть',
      previewAlt: 'превью проекта',
      screenshotAlt: 'скриншот проекта',
      items: [
        {
          id: 'gargantua',
          folder: 'gargantua',
          title: 'Gargantua',
          summary:
            'Интерактивная численная симуляция вращающейся чёрной дыры в метрике Керра на WebGL 2.0 / GLSL с обратной трассировкой нулевых геодезических и релятивистским аккреционным диском.',
          details:
            'Интерактивная численная симуляция вращающейся чёрной дыры в метрике Керра на WebGL 2.0 / GLSL с обратной трассировкой нулевых геодезических и релятивистским аккреционным диском.',
          visual: 'gargantua',
        },
        {
          id: 'psycholog',
          folder: 'pshyholohist',
          title: 'ПСИХОЛОГ',
          summary:
            'Автономное локальное веб-приложение для ведения базы знаний, бесконечных досок, 3D-графа связей, календаря привычек и криптографически защищённого хранилища данных без сторонних серверов.',
          details:
            'Автономное локальное веб-приложение для ведения базы знаний, бесконечных досок, 3D-графа связей, календаря привычек и криптографически защищённого хранилища данных без сторонних серверов.',
          visual: 'neuro',
        },
        {
          id: 'my-achievements',
          folder: 'my_achievements',
          title: 'Мои достижения',
          summary:
            'Веб-система на Django с ролевой моделью доступа (ученики, учителя, администраторы), аналитикой прогресса по классам, кастомной админ-панелью и интеграцией с Telegram-ботом.',
          details:
            'Веб-система на Django с ролевой моделью доступа (ученики, учителя, администраторы), аналитикой прогресса по классам, кастомной админ-панелью и интеграцией с Telegram-ботом.',
          visual: 'achievements',
        },
        {
          id: 'grail-os',
          folder: 'grail',
          title: 'Grail OS',
          summary:
            'Минималистичная операционная система на базе ядра Linux 6.12.5 и кастомного Wayland-композитора на Rust, работающая целиком в оперативной памяти с акцентом на приватность и защиту от утечек.',
          details:
            'Минималистичная операционная система на базе ядра Linux 6.12.5 и кастомного Wayland-композитора на Rust, работающая целиком в оперативной памяти с акцентом на приватность и защиту от утечек.',
          visual: 'shield',
        },
        {
          id: 'apathy-mod',
          folder: 'apathy_mod',
          title: 'apathy_mod',
          summary:
            'Асинхронный наблюдатель и локальный архиватор личных чатов Telegram на Python и SQLite с отслеживанием истории правок, уведомлениями об удалённых сообщениях и фильтрацией медиа.',
          details:
            'Асинхронный наблюдатель и локальный архиватор личных чатов Telegram на Python и SQLite с отслеживанием истории правок, уведомлениями об удалённых сообщениях и фильтрацией медиа.',
          visual: 'apathy',
        },
      ],
    },
    stack: {
      title: 'Стек технологий',
      subtitle:
        '10 инженерных направлений в интерактивном 3D-пространстве. Перетаскивайте для вращения, кликайте по созвездиям.',
      overview: 'Обзор',
      resetView: 'Сброс',
      hideDock: 'Скрыть панель',
      showDock: 'Показать панель',
      hint: 'Перетаскивание — вращение · Колесо — зум · Клик по узлу — фокус · H — скрыть панель',
      groups: [
        {
          id: 'programming',
          title: 'Programming',
          items: 'Python · C++ · C · Rust · TypeScript · JavaScript · GLSL · SQL · Bash',
          itemsList: [
            'Python',
            'C++',
            'C',
            'Rust',
            'TypeScript',
            'JavaScript',
            'GLSL',
            'SQL',
            'Bash',
          ],
        },
        {
          id: 'ml-ai',
          title: 'Machine Learning & AI',
          items:
            'PyTorch · Fine-Tuning · LoRA / SFT · RAG · Embeddings · LLM Inference · Ollama / GGUF · Computer Vision · Physics-Informed DL',
          itemsList: [
            'PyTorch',
            'Fine-Tuning',
            'LoRA / SFT',
            'RAG',
            'Embeddings',
            'LLM Inference',
            'Ollama / GGUF',
            'Computer Vision',
            'Physics-Informed DL',
          ],
        },
        {
          id: 'scientific',
          title: 'Scientific Computing',
          items:
            'Numerical Simulation · Ray Tracing · DOPRI5 · Optical Neural Synthesis · Feature Engineering',
          itemsList: [
            'Numerical Simulation',
            'Ray Tracing',
            'DOPRI5',
            'Optical Neural Synthesis',
            'Feature Engineering',
          ],
        },
        {
          id: 'graphics',
          title: 'Computer Graphics',
          items: 'WebGL 2.0 · Three.js · Canvas 2D · Pygame · Unreal Engine 5 · ACES / Bloom',
          itemsList: [
            'WebGL 2.0',
            'Three.js',
            'Canvas 2D',
            'Pygame',
            'Unreal Engine 5',
            'ACES / Bloom',
          ],
        },
        {
          id: 'web',
          title: 'Web Engineering',
          items: 'React 19 · Vite · Tailwind CSS · PWA · Service Workers · HTML / CSS',
          itemsList: ['React 19', 'Vite', 'Tailwind CSS', 'PWA', 'Service Workers', 'HTML / CSS'],
        },
        {
          id: 'data-backend',
          title: 'Data & Backend',
          items: 'Node.js · Django · SQLite (WAL) · Vector Search · REST API · IndexedDB',
          itemsList: ['Node.js', 'Django', 'SQLite (WAL)', 'Vector Search', 'REST API', 'IndexedDB'],
        },
        {
          id: 'systems-os',
          title: 'System & OS Engineering',
          items: 'Linux Kernel · Wayland · Smithay · Slint UI · runit · WebKitGTK',
          itemsList: ['Linux Kernel', 'Wayland', 'Smithay', 'Slint UI', 'runit', 'WebKitGTK'],
        },
        {
          id: 'security',
          title: 'Security & Cryptography',
          items: 'AES-256-GCM · scrypt / PBKDF2 · HMAC / ECDSA · Zero-Telemetry · Anti-Bot · RBAC / CSP',
          itemsList: [
            'AES-256-GCM',
            'scrypt / PBKDF2',
            'HMAC / ECDSA',
            'Zero-Telemetry',
            'Anti-Bot',
            'RBAC / CSP',
          ],
        },
        {
          id: 'infra-robotics',
          title: 'Infrastructure & Robotics',
          items: 'Git · GitHub Actions · Self-Host · QEMU · Telethon · Arduino / Dobot',
          itemsList: ['Git', 'GitHub Actions', 'Self-Host', 'QEMU', 'Telethon', 'Arduino / Dobot'],
        },
        {
          id: 'math-algo',
          title: 'Математический и алгоритмический инструментарий',
          items:
            'Numerical Integration · Differential Equations · General Relativity (Kerr Metric) · Gradient Optimization · Linear Algebra · Computational Geometry · Force-Directed Graph Layout · Cryptographic Primitives',
          itemsList: [
            'Numerical Integration',
            'Differential Equations',
            'General Relativity (Kerr Metric)',
            'Gradient Optimization',
            'Linear Algebra',
            'Computational Geometry',
            'Force-Directed Graph Layout',
            'Cryptographic Primitives',
          ],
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
      closeImage: 'Close',
      previewAlt: 'project preview',
      screenshotAlt: 'project screenshot',
      items: [
        {
          id: 'gargantua',
          folder: 'gargantua',
          title: 'Gargantua',
          summary:
            'Interactive numerical simulation of a rotating Kerr black hole in WebGL 2.0 / GLSL with backward null-geodesic ray tracing and a relativistic accretion disk.',
          details:
            'Interactive numerical simulation of a rotating Kerr black hole in WebGL 2.0 / GLSL with backward null-geodesic ray tracing and a relativistic accretion disk.',
          visual: 'gargantua',
        },
        {
          id: 'psycholog',
          folder: 'pshyholohist',
          title: 'PSYCHOLOG',
          summary:
            'Offline-first local web application featuring a knowledge base, infinite canvases, a 3D relationship graph, a habit calendar, and a cryptographically protected vault without third-party servers.',
          details:
            'Offline-first local web application featuring a knowledge base, infinite canvases, a 3D relationship graph, a habit calendar, and a cryptographically protected vault without third-party servers.',
          visual: 'neuro',
        },
        {
          id: 'my-achievements',
          folder: 'my_achievements',
          title: 'My Achievements',
          summary:
            'Django web platform with role-based access control (students, teachers, administrators), class-level progress analytics, a custom admin panel, and Telegram bot integration.',
          details:
            'Django web platform with role-based access control (students, teachers, administrators), class-level progress analytics, a custom admin panel, and Telegram bot integration.',
          visual: 'achievements',
        },
        {
          id: 'grail-os',
          folder: 'grail',
          title: 'Grail OS',
          summary:
            'Minimalist operating system built on Linux kernel 6.12.5 and a custom Wayland compositor in Rust, running entirely in RAM with a focus on privacy and leak prevention.',
          details:
            'Minimalist operating system built on Linux kernel 6.12.5 and a custom Wayland compositor in Rust, running entirely in RAM with a focus on privacy and leak prevention.',
          visual: 'shield',
        },
        {
          id: 'apathy-mod',
          folder: 'apathy_mod',
          title: 'apathy_mod',
          summary:
            'Asynchronous watcher and local archiver for private Telegram chats in Python and SQLite with edit-history tracking, deleted-message alerts, and media filtering.',
          details:
            'Asynchronous watcher and local archiver for private Telegram chats in Python and SQLite with edit-history tracking, deleted-message alerts, and media filtering.',
          visual: 'apathy',
        },
      ],
    },
    stack: {
      title: 'Tech Stack',
      subtitle:
        '10 engineering domains mapped in interactive 3D space. Drag to orbit, click any constellation to inspect.',
      overview: 'Overview',
      resetView: 'Reset',
      hideDock: 'Hide controls',
      showDock: 'Show controls',
      hint: 'Drag to orbit · Scroll to zoom · Click node to focus · H to toggle dock',
      groups: [
        {
          id: 'programming',
          title: 'Programming',
          items: 'Python · C++ · C · Rust · TypeScript · JavaScript · GLSL · SQL · Bash',
          itemsList: [
            'Python',
            'C++',
            'C',
            'Rust',
            'TypeScript',
            'JavaScript',
            'GLSL',
            'SQL',
            'Bash',
          ],
        },
        {
          id: 'ml-ai',
          title: 'Machine Learning & AI',
          items:
            'PyTorch · Fine-Tuning · LoRA / SFT · RAG · Embeddings · LLM Inference · Ollama / GGUF · Computer Vision · Physics-Informed DL',
          itemsList: [
            'PyTorch',
            'Fine-Tuning',
            'LoRA / SFT',
            'RAG',
            'Embeddings',
            'LLM Inference',
            'Ollama / GGUF',
            'Computer Vision',
            'Physics-Informed DL',
          ],
        },
        {
          id: 'scientific',
          title: 'Scientific Computing',
          items:
            'Numerical Simulation · Ray Tracing · DOPRI5 · Optical Neural Synthesis · Feature Engineering',
          itemsList: [
            'Numerical Simulation',
            'Ray Tracing',
            'DOPRI5',
            'Optical Neural Synthesis',
            'Feature Engineering',
          ],
        },
        {
          id: 'graphics',
          title: 'Computer Graphics',
          items: 'WebGL 2.0 · Three.js · Canvas 2D · Pygame · Unreal Engine 5 · ACES / Bloom',
          itemsList: [
            'WebGL 2.0',
            'Three.js',
            'Canvas 2D',
            'Pygame',
            'Unreal Engine 5',
            'ACES / Bloom',
          ],
        },
        {
          id: 'web',
          title: 'Web Engineering',
          items: 'React 19 · Vite · Tailwind CSS · PWA · Service Workers · HTML / CSS',
          itemsList: ['React 19', 'Vite', 'Tailwind CSS', 'PWA', 'Service Workers', 'HTML / CSS'],
        },
        {
          id: 'data-backend',
          title: 'Data & Backend',
          items: 'Node.js · Django · SQLite (WAL) · Vector Search · REST API · IndexedDB',
          itemsList: ['Node.js', 'Django', 'SQLite (WAL)', 'Vector Search', 'REST API', 'IndexedDB'],
        },
        {
          id: 'systems-os',
          title: 'System & OS Engineering',
          items: 'Linux Kernel · Wayland · Smithay · Slint UI · runit · WebKitGTK',
          itemsList: ['Linux Kernel', 'Wayland', 'Smithay', 'Slint UI', 'runit', 'WebKitGTK'],
        },
        {
          id: 'security',
          title: 'Security & Cryptography',
          items: 'AES-256-GCM · scrypt / PBKDF2 · HMAC / ECDSA · Zero-Telemetry · Anti-Bot · RBAC / CSP',
          itemsList: [
            'AES-256-GCM',
            'scrypt / PBKDF2',
            'HMAC / ECDSA',
            'Zero-Telemetry',
            'Anti-Bot',
            'RBAC / CSP',
          ],
        },
        {
          id: 'infra-robotics',
          title: 'Infrastructure & Robotics',
          items: 'Git · GitHub Actions · Self-Host · QEMU · Telethon · Arduino / Dobot',
          itemsList: ['Git', 'GitHub Actions', 'Self-Host', 'QEMU', 'Telethon', 'Arduino / Dobot'],
        },
        {
          id: 'math-algo',
          title: 'Mathematical & Algorithmic Toolkit',
          items:
            'Numerical Integration · Differential Equations · General Relativity (Kerr Metric) · Gradient Optimization · Linear Algebra · Computational Geometry · Force-Directed Graph Layout · Cryptographic Primitives',
          itemsList: [
            'Numerical Integration',
            'Differential Equations',
            'General Relativity (Kerr Metric)',
            'Gradient Optimization',
            'Linear Algebra',
            'Computational Geometry',
            'Force-Directed Graph Layout',
            'Cryptographic Primitives',
          ],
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
