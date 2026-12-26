export type Lang = 'ru' | 'en';

export interface ProjectDetailSection {
  heading: string;
  body?: string;
  bullets?: string[];
}

export interface ProjectTranslation {
  id: string;
  slug: string;
  folder: string;
  fallbackFolders?: string[];
  title: string;
  summary: string;
  keyStack: string;
  stackTags: string[];
  visual: 'gargantua' | 'neuro' | 'achievements' | 'shield' | 'apathy';
  sections: ProjectDetailSection[];
}

export interface StackCategory {
  id: string;
  title: string;
  items: string[];
}

export interface AchievementItem {
  title: string;
  context: string;
}

export interface SiteCopy {
  navAria: string;
  menu: {
    projects: string;
    achievements: string;
    stack: string;
    contact: string;
    backToPortfolio: string;
  };
  skipAnim: string;
  hero: {
    meta: string;
    title: string;
    bio: string;
    viewProjects: string;
    writeTelegram: string;
    github: string;
  };
  projects: {
    title: string;
    subtitle: string;
    openShort: string;
    backToProjects: string;
    prevImage: string;
    nextImage: string;
    closeImage: string;
    slideOf: string;
    previewAlt: string;
    screenshotAlt: string;
    items: ProjectTranslation[];
  };
  achievements: {
    title: string;
    subtitle: string;
    items: AchievementItem[];
  };
  stack: {
    title: string;
    subtitle: string;
    categories: StackCategory[];
    mathTitle: string;
    mathItems: string[];
  };
  contact: {
    title: string;
    subtitle: string;
    nameLabel: string;
    name: string;
    roleLabel: string;
    role: string;
    write: string;
    open: string;
    copy: string;
    copied: string;
  };
  footer: {
    copyright: string;
  };
}

export const COPY: Record<Lang, SiteCopy> = {
  ru: {
    navAria: 'Основная навигация',
    menu: {
      projects: 'Проекты',
      achievements: 'Достижения',
      stack: 'Стек',
      contact: 'Контакт',
      backToPortfolio: 'Назад к портфолио',
    },
    skipAnim: 'Skip',
    hero: {
      meta: 'R&D инженер · 17 лет · Москва',
      title: 'Хлистунов Артём',
      bio: 'Занимаюсь проектированием защищённых программных систем, численным моделированием физических процессов и прикладным машинным обучением. Работаю на стыке системного программирования (Linux, Rust, C++), информационной безопасности, математики и ИИ — от сборки кастомных ОС и криптографических архитектур до релятивистских шейдерных симуляций, локального дообучения языковых моделей и автономных веб-приложений.',
      viewProjects: 'Смотреть проекты',
      writeTelegram: 'Написать в Telegram',
      github: 'GitHub',
    },
    projects: {
      title: 'Проекты',
      subtitle: 'Избранные инженерные системы, прототипы и исследовательские разработки.',
      openShort: 'Открыть',
      backToProjects: 'Все проекты',
      prevImage: 'Предыдущий скриншот',
      nextImage: 'Следующий скриншот',
      closeImage: 'Закрыть просмотр',
      slideOf: 'из',
      previewAlt: 'превью проекта',
      screenshotAlt: 'скриншот проекта',
      items: [
        {
          id: 'gargantua',
          slug: 'gargantua',
          folder: 'gargantua',
          title: 'Gargantua',
          summary:
            'Интерактивная численная симуляция вращающейся чёрной дыры в метрике Керра на WebGL 2.0 / GLSL с обратной трассировкой нулевых геодезических и релятивистским аккреционным диском.',
          keyStack: 'WebGL 2.0 · GLSL · DOPRI5',
          stackTags: ['WebGL 2.0', 'GLSL', 'TypeScript', 'DOPRI5', 'Kerr Metric', 'ACES / Bloom'],
          visual: 'gargantua',
          sections: [
            {
              heading: 'Обзор',
              body: 'Интерактивная физически обоснованная визуализация вращающейся чёрной дыры в метрике Керра, работающая напрямую в браузере на GPU без предрасчитанных видео и запечённых спрайтов. Для каждого пикселя выполняется обратная трассировка световых лучей в искривлённом пространстве-времени с учётом эффекта увлечения систем отсчёта (frame-dragging).',
            },
            {
              heading: 'Численное ядро и рендеринг',
              bullets: [
                'Интегрирование уравнений нулевых геодезических в координатах Бойера — Линдквиста с адаптивным контролем шага по методу DOPRI5 (Dormand–Prince).',
                'Асимметрия тени горизонта событий, фотонное кольцо и многократное гравитационное линзирование звёздного фона при изменении параметра спина a.',
                'Релятивистский аккреционный диск с доплеровским усилением яркости (relativistic beaming), гравитационным красным смещением и процедурной турбулентностью плазмы.',
                'HDR-конвейер постобработки с ACES Filmic тонемаппингом и многоуровневым Bloom в WebGL 2.0.',
              ],
            },
            {
              heading: 'Возможности',
              bullets: [
                'Свободное вращение камеры вокруг горизонта событий и управление параметрами чёрной дыры в реальном времени.',
                'Масштабирование разрешения и автоматический подбор бюджета шагов для стабильной частоты кадров.',
                'Работает полностью на стороне клиента без внешних API и серверного рендеринга.',
              ],
            },
          ],
        },
        {
          id: 'grail-os',
          slug: 'grail-os',
          folder: 'grail',
          title: 'Grail OS',
          summary:
            'Минималистичная операционная система на базе ядра Linux 6.12.5 и кастомного Wayland-композитора на Rust, работающая целиком в оперативной памяти (~47 МБ в простое) с акцентом на приватность.',
          keyStack: 'Linux Kernel · Rust · Wayland · C',
          stackTags: ['Linux 6.12.5', 'Rust', 'Smithay', 'Wayland', 'C', 'Slint UI', 'runit', 'QEMU'],
          visual: 'shield',
          sections: [
            {
              heading: 'Архитектура',
              body: 'Grail OS проектируется как сверхлёгкая и изолированная рабочая среда, загружающаяся и функционирующая целиком в оперативной памяти. Система исключает неконтролируемую запись пользовательских следов на диск и сводит поверхность атаки к минимуму за счёт отказа от лишних фоновых демонов.',
            },
            {
              heading: 'Ключевые компоненты',
              bullets: [
                'Кастомно собранное ядро Linux 6.12.5 с отключёнными неиспользуемыми подсистемами и ускоренной загрузкой.',
                'Собственный Wayland-композитор на Rust с использованием Smithay и нативным интерфейсом на Slint UI.',
                'Минимальная система инициализации на базе runit с потреблением около 47 МБ ОЗУ в состоянии простоя.',
                'Сборка и автоматизированное тестирование образов в QEMU с проверкой сетевой изоляции.',
              ],
            },
            {
              heading: 'Приватность и защита',
              bullets: [
                'Отсутствие телеметрии, скрытых сервисов и персистентных журналов по умолчанию.',
                'Полное очищение сессионных данных из оперативной памяти при выключении питания.',
                'Встроенный изолированный веб-контейнер на WebKitGTK с жёсткими ограничениями окружения.',
              ],
            },
          ],
        },
        {
          id: 'psycholog',
          slug: 'psycholog',
          folder: 'pshyholohist',
          title: 'ПСИХОЛОГ',
          summary:
            'Автономное локальное веб-приложение для ведения базы знаний, бесконечных досок, 3D-графа связей, календаря привычек и криптографически защищённого хранилища данных без сторонних серверов.',
          keyStack: 'React · Node.js · SQLite · AES-256',
          stackTags: ['React 19', 'TypeScript', 'Node.js', 'SQLite (WAL)', 'Three.js', 'AES-256-GCM', 'scrypt'],
          visual: 'neuro',
          sections: [
            {
              heading: 'Концепция Local-First',
              body: 'ПСИХОЛОГ объединяет структурированные заметки, бесконечные визуальные доски, 3D-граф связей и трекер привычек в одном локальном пространстве. Все пользовательские записи хранятся на устройстве и не покидают его без явного экспорта.',
            },
            {
              heading: 'Подсистемы',
              bullets: [
                'Локальная база знаний и мгновенный семантический / текстовый поиск поверх SQLite в режиме WAL.',
                'Интерактивный 3D-граф связей и туманность заметок на Three.js с силовой укладкой и плавной камерой.',
                'Бесконечные доски для карточек, схем и визуального мышления с сохранением состояния в реальном времени.',
                'Календарь привычек и журналы прогресса без внешних облачных подписок.',
              ],
            },
            {
              heading: 'Криптография и защита данных',
              bullets: [
                'Шифрование чувствительных разделов по стандарту AES-256-GCM с выводом ключей через scrypt / PBKDF2.',
                'Проверка целостности и нулевая телеметрия: никаких сторонних трекеров и скрытых запросов.',
                'Резервное копирование в зашифрованный локальный архив с восстановлением без зависимости от сервера.',
              ],
            },
          ],
        },
        {
          id: 'my-achievements',
          slug: 'my-achievements',
          folder: 'my_achievements',
          title: 'Мои достижения',
          summary:
            'Веб-система на Django с ролевой моделью доступа (ученики, учителя, администраторы), аналитикой прогресса по классам, кастомной админ-панелью и интеграцией с Telegram-ботом.',
          keyStack: 'Python · Django · Telegram Bot',
          stackTags: ['Python', 'Django', 'SQLite', 'RBAC', 'REST API', 'Telegram Bot'],
          visual: 'achievements',
          sections: [
            {
              heading: 'Назначение системы',
              body: 'Веб-платформа для системного учёта учебных достижений, конкурсных результатов и портфолио учащихся. Заменяет разрозненные таблицы единым защищённым реестром с прозрачным разграничением прав.',
            },
            {
              heading: 'Ролевая модель и аналитика',
              bullets: [
                'Три независимых контура доступа (RBAC): ученики, преподаватели и администраторы с жёсткой валидацией прав на уровне представлений и API.',
                'Сводная аналитика прогресса по классам, направлениям и временным периодам.',
                'Кастомная панель администрирования для модерации заявок, экспорта отчётов и управления справочниками.',
                'Интеграция с Telegram-ботом для оперативных уведомлений о статусе подтверждения и новых событиях.',
              ],
            },
            {
              heading: 'Безопасность и эксплуатация',
              bullets: [
                'Защита форм, заголовки CSP, разграничение пользовательских загрузок и аудит ключевых действий.',
                'Адаптивный интерфейс для комфортной работы как с рабочих станций, так и со смартфонов.',
              ],
            },
          ],
        },
        {
          id: 'apathy-mod',
          slug: 'apathy-mod',
          folder: 'apathy_mod',
          fallbackFolders: ['void'],
          title: 'apathy_mod',
          summary:
            'Асинхронный наблюдатель и локальный архиватор личных чатов Telegram на Python и SQLite с отслеживанием истории правок, уведомлениями об удалённых сообщениях и фильтрацией медиа.',
          keyStack: 'Python · Telethon · aiosqlite',
          stackTags: ['Python', 'Telethon', 'aiosqlite', 'SQLite (WAL)', 'Asyncio'],
          visual: 'apathy',
          sections: [
            {
              heading: 'Обзор',
              body: 'Лёгкий асинхронный инструмент для локального архивирования личной переписки Telegram в реальном времени. Работает поверх MTProto-клиента Telethon без передачи истории на сторонние серверы.',
            },
            {
              heading: 'Ключевые возможности',
              bullets: [
                'Отслеживание всех редакций сообщений с сохранением полной хронологии изменений в SQLite.',
                'Мгновенные уведомления об удалённых сообщениях с восстановлением исходного текста и метаданных из локальной базы.',
                'Гибкая фильтрация медиафайлов по типу, размеру и списку чатов для экономии дискового пространства.',
                'Неблокирующая запись через aiosqlite в режиме WAL для устойчивой работы под постоянным потоком событий.',
              ],
            },
            {
              heading: 'Надёжность',
              bullets: [
                'Устойчивость к разрывам соединения с автоматическим переподключением и обработкой flood-wait ограничений.',
                'Компактная схема хранения и локальный доступ ко всей истории в одном файле базы данных.',
              ],
            },
          ],
        },
      ],
    },
    achievements: {
      title: 'Достижения и конференции',
      subtitle: 'Победы на хакатонах и научные выступления.',
      items: [
        {
          title: 'Победитель хакатона «Nuclear IT HACK 2026»',
          context: 'нейросинтез многоплоскостной дифракционной оптики (Physics-Informed DL).',
        },
        {
          title: 'Двукратный победитель хакатона «Цифровая эра транспорта»',
          context: 'разработка и защита прикладных программных систем.',
        },
        {
          title: 'Призёр 81-х Дней науки МИСИС',
          context: 'численное моделирование гравитационного линзирования чёрной дыры.',
        },
        {
          title: 'Участник конференции молодых учёных ИКИ РАН',
          context: 'доклад по трассировке нулевых геодезических в метрике Керра.',
        },
      ],
    },
    stack: {
      title: 'Технологический стек',
      subtitle: 'Технологии и математический аппарат',
      categories: [
        {
          id: 'programming',
          title: 'Programming',
          items: ['Python', 'C++', 'C', 'Rust', 'TypeScript', 'JavaScript', 'GLSL', 'SQL', 'Bash'],
        },
        {
          id: 'scientific',
          title: 'Scientific Computing',
          items: [
            'Physics-Informed DL',
            'Numerical Simulation',
            'Ray Tracing',
            'DOPRI5',
            'Optical Synthesis',
          ],
        },
        {
          id: 'ml-ai',
          title: 'Machine Learning & AI',
          items: [
            'PyTorch',
            'Fine-Tuning',
            'LoRA / SFT',
            'RAG',
            'Embeddings',
            'LLM Inference',
            'Ollama / GGUF',
            'Computer Vision',
          ],
        },
        {
          id: 'graphics',
          title: 'Computer Graphics',
          items: ['WebGL 2.0', 'Three.js', 'Canvas 2D', 'Pygame', 'ACES / Bloom'],
        },
        {
          id: 'web',
          title: 'Web Engineering',
          items: ['React 19', 'Vite', 'Tailwind CSS', 'PWA', 'Service Workers', 'HTML', 'CSS'],
        },
        {
          id: 'data-backend',
          title: 'Data & Backend',
          items: ['Node.js', 'Django', 'SQLite (WAL)', 'Vector Search', 'REST API', 'IndexedDB'],
        },
        {
          id: 'systems-os',
          title: 'System & OS Engineering',
          items: ['Linux Kernel', 'Wayland', 'Smithay', 'Slint UI', 'runit', 'WebKitGTK'],
        },
        {
          id: 'security',
          title: 'Security & Cryptography',
          items: [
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
          items: ['Git', 'GitHub Actions', 'Self-Host', 'QEMU', 'Telethon', 'Arduino / Dobot'],
        },
      ],
      mathTitle: 'Математический инструментарий',
      mathItems: [
        'Численное интегрирование',
        'Дифференциальные уравнения',
        'Общая теория относительности (метрика Керра)',
        'Градиентная оптимизация',
        'Линейная алгебра',
        'Вычислительная геометрия',
        'Силовая укладка графов',
        'Криптографические примитивы',
      ],
    },
    contact: {
      title: 'Контакт',
      subtitle:
        'Открыт к обсуждению любых вопросов и задач, продуктовых прототипов и готовых систем',
      nameLabel: 'Имя',
      name: 'Хлистунов Артём',
      roleLabel: 'Роль',
      role: 'R&D Engineer',
      write: 'Написать',
      open: 'Открыть',
      copy: 'Копировать',
      copied: 'Скопировано',
    },
    footer: {
      copyright: '© 2026 ALEZ · Хлистунов Артём',
    },
  },
  en: {
    navAria: 'Primary navigation',
    menu: {
      projects: 'Projects',
      achievements: 'Achievements',
      stack: 'Stack',
      contact: 'Contact',
      backToPortfolio: 'Back to portfolio',
    },
    skipAnim: 'Skip',
    hero: {
      meta: 'R&D Engineer · 17 · Moscow',
      title: 'Artem Khlistunov',
      bio: 'I design security-hardened software systems, run numerical simulations of physical processes, and build applied machine learning tools. Working at the intersection of systems programming (Linux, Rust, C++), information security, mathematics, and AI — from custom operating systems and cryptographic architectures to relativistic shader simulations, local LLM fine-tuning, and offline-first web applications.',
      viewProjects: 'View projects',
      writeTelegram: 'Message on Telegram',
      github: 'GitHub',
    },
    projects: {
      title: 'Projects',
      subtitle: 'Selected engineering systems, prototypes, and research work.',
      openShort: 'Open',
      backToProjects: 'All projects',
      prevImage: 'Previous screenshot',
      nextImage: 'Next screenshot',
      closeImage: 'Close viewer',
      slideOf: 'of',
      previewAlt: 'project preview',
      screenshotAlt: 'project screenshot',
      items: [
        {
          id: 'gargantua',
          slug: 'gargantua',
          folder: 'gargantua',
          title: 'Gargantua',
          summary:
            'Interactive numerical simulation of a rotating Kerr black hole in WebGL 2.0 / GLSL with backward null-geodesic ray tracing and a relativistic accretion disk.',
          keyStack: 'WebGL 2.0 · GLSL · DOPRI5',
          stackTags: ['WebGL 2.0', 'GLSL', 'TypeScript', 'DOPRI5', 'Kerr Metric', 'ACES / Bloom'],
          visual: 'gargantua',
          sections: [
            {
              heading: 'Overview',
              body: 'A real-time physics-based visualization of a rotating Kerr black hole running directly on the GPU in the browser without pre-rendered video. Every pixel traces null geodesics backward through curved spacetime, accounting for frame-dragging effects.',
            },
            {
              heading: 'Numerical Core & Rendering',
              bullets: [
                'Integration of null geodesic equations in Boyer–Lindquist coordinates using adaptive DOPRI5 step control.',
                'Event-horizon shadow asymmetry, photon ring, and multi-order gravitational lensing controlled by spin parameter a.',
                'Relativistic accretion disk featuring Doppler beaming, gravitational redshift, and procedural plasma turbulence.',
                'HDR post-processing pipeline with ACES Filmic tone mapping and multi-pass Bloom in WebGL 2.0.',
              ],
            },
            {
              heading: 'Capabilities',
              bullets: [
                'Smooth free-orbit camera navigation around the horizon with live physics parameters.',
                'Adaptive resolution scaling and step budgets for steady interactive framerates.',
                'Runs 100% client-side with zero external APIs or server rendering.',
              ],
            },
          ],
        },
        {
          id: 'grail-os',
          slug: 'grail-os',
          folder: 'grail',
          title: 'Grail OS',
          summary:
            'Minimalist operating system based on Linux kernel 6.12.5 and a custom Wayland compositor in Rust, running entirely in RAM (~47 MB idle) with a strong privacy focus.',
          keyStack: 'Linux Kernel · Rust · Wayland · C',
          stackTags: ['Linux 6.12.5', 'Rust', 'Smithay', 'Wayland', 'C', 'Slint UI', 'runit', 'QEMU'],
          visual: 'shield',
          sections: [
            {
              heading: 'Architecture',
              body: 'Grail OS is engineered as a lightweight, isolated environment that boots and runs completely in RAM, avoiding persistent disk traces and shrinking the attack surface by stripping unnecessary background daemons.',
            },
            {
              heading: 'Core Components',
              bullets: [
                'Custom Linux 6.12.5 kernel build with unused subsystems disabled for rapid boot.',
                'Bespoke Wayland compositor written in Rust using Smithay with a native Slint UI shell.',
                'Minimal runit init system idling around 47 MB of RAM.',
                'Automated image builds and isolation checks inside QEMU.',
              ],
            },
            {
              heading: 'Privacy & Hardening',
              bullets: [
                'Zero telemetry, hidden services, or persistent logs by default.',
                'Session state lives strictly in volatile memory and vanishes on power-off.',
                'Sandboxed WebKitGTK runtime for isolated browsing tasks.',
              ],
            },
          ],
        },
        {
          id: 'psycholog',
          slug: 'psycholog',
          folder: 'pshyholohist',
          title: 'PSYCHOLOG',
          summary:
            'Offline-first local web application featuring a knowledge base, infinite canvases, a 3D relationship graph, a habit calendar, and a cryptographically protected vault without third-party servers.',
          keyStack: 'React · Node.js · SQLite · AES-256',
          stackTags: ['React 19', 'TypeScript', 'Node.js', 'SQLite (WAL)', 'Three.js', 'AES-256-GCM', 'scrypt'],
          visual: 'neuro',
          sections: [
            {
              heading: 'Local-First Design',
              body: 'Unifies structured notes, infinite visual boards, a 3D connection graph, and a habit tracker inside one private local workspace. Data stays strictly on the user device.',
            },
            {
              heading: 'Subsystems',
              bullets: [
                'Local knowledge base with instant search powered by SQLite in WAL mode.',
                'Interactive 3D graph and note nebula built with Three.js and force-directed layout.',
                'Infinite visual boards for diagrams, cards, and spatial thinking.',
                'Habit calendar and progress tracking without cloud lock-in.',
              ],
            },
            {
              heading: 'Cryptography & Security',
              bullets: [
                'AES-256-GCM encryption for sensitive vaults with scrypt / PBKDF2 key derivation.',
                'Integrity verification and strict zero-telemetry architecture.',
                'Self-contained encrypted local archive backups.',
              ],
            },
          ],
        },
        {
          id: 'my-achievements',
          slug: 'my-achievements',
          folder: 'my_achievements',
          title: 'My Achievements',
          summary:
            'Django web platform with role-based access control (students, teachers, administrators), class-level progress analytics, a custom admin panel, and Telegram bot integration.',
          keyStack: 'Python · Django · Telegram Bot',
          stackTags: ['Python', 'Django', 'SQLite', 'RBAC', 'REST API', 'Telegram Bot'],
          visual: 'achievements',
          sections: [
            {
              heading: 'Purpose',
              body: 'Centralized web platform for recording student achievements, competition awards, and portfolios, replacing scattered spreadsheets with a structured, access-controlled system.',
            },
            {
              heading: 'RBAC & Analytics',
              bullets: [
                'Three role tiers (students, teachers, administrators) enforced at both view and API layers.',
                'Class-level progress dashboards and comparative reporting.',
                'Custom admin interface for moderating submissions and exporting records.',
                'Telegram bot integration for instant verification notifications.',
              ],
            },
            {
              heading: 'Security & UX',
              bullets: [
                'Strict CSP headers, validated uploads, and audit trails for sensitive actions.',
                'Responsive interface tailored for both desktop administration and mobile access.',
              ],
            },
          ],
        },
        {
          id: 'apathy-mod',
          slug: 'apathy-mod',
          folder: 'apathy_mod',
          fallbackFolders: ['void'],
          title: 'apathy_mod',
          summary:
            'Asynchronous watcher and local archiver for private Telegram chats in Python and SQLite with edit-history tracking, deleted-message alerts, and media filtering.',
          keyStack: 'Python · Telethon · aiosqlite',
          stackTags: ['Python', 'Telethon', 'aiosqlite', 'SQLite (WAL)', 'Asyncio'],
          visual: 'apathy',
          sections: [
            {
              heading: 'Overview',
              body: 'Lightweight asynchronous utility for locally archiving private Telegram messages in real time over MTProto via Telethon, with zero third-party cloud relays.',
            },
            {
              heading: 'Features',
              bullets: [
                'Captures complete message edit history inside a local SQLite database.',
                'Sends instant alerts for deleted messages alongside recovered text and metadata.',
                'Configurable media filtering by MIME type, size limit, and chat allow/deny lists.',
                'Non-blocking writes powered by aiosqlite in WAL mode.',
              ],
            },
            {
              heading: 'Reliability',
              bullets: [
                'Graceful reconnection logic and flood-wait handling for continuous uptime.',
                'Compact single-file database layout for effortless local inspection and backup.',
              ],
            },
          ],
        },
      ],
    },
    achievements: {
      title: 'Achievements & Conferences',
      subtitle: 'Hackathon wins and research presentations.',
      items: [
        {
          title: 'Winner — Nuclear IT HACK 2026',
          context: 'neural synthesis of multi-plane diffractive optics (Physics-Informed DL).',
        },
        {
          title: 'Two-time Winner — Digital Era of Transport',
          context: 'design and defense of applied software engineering systems.',
        },
        {
          title: 'Prize Winner — 81st MISIS Science Days',
          context: 'numerical simulation of black-hole gravitational lensing.',
        },
        {
          title: 'Participant — IKI RAS Young Scientists Conference',
          context: 'talk on null-geodesic ray tracing in the Kerr metric.',
        },
      ],
    },
    stack: {
      title: 'Tech Stack',
      subtitle: 'Technologies & mathematical toolkit',
      categories: [
        {
          id: 'programming',
          title: 'Programming',
          items: ['Python', 'C++', 'C', 'Rust', 'TypeScript', 'JavaScript', 'GLSL', 'SQL', 'Bash'],
        },
        {
          id: 'scientific',
          title: 'Scientific Computing',
          items: [
            'Physics-Informed DL',
            'Numerical Simulation',
            'Ray Tracing',
            'DOPRI5',
            'Optical Synthesis',
          ],
        },
        {
          id: 'ml-ai',
          title: 'Machine Learning & AI',
          items: [
            'PyTorch',
            'Fine-Tuning',
            'LoRA / SFT',
            'RAG',
            'Embeddings',
            'LLM Inference',
            'Ollama / GGUF',
            'Computer Vision',
          ],
        },
        {
          id: 'graphics',
          title: 'Computer Graphics',
          items: ['WebGL 2.0', 'Three.js', 'Canvas 2D', 'Pygame', 'ACES / Bloom'],
        },
        {
          id: 'web',
          title: 'Web Engineering',
          items: ['React 19', 'Vite', 'Tailwind CSS', 'PWA', 'Service Workers', 'HTML', 'CSS'],
        },
        {
          id: 'data-backend',
          title: 'Data & Backend',
          items: ['Node.js', 'Django', 'SQLite (WAL)', 'Vector Search', 'REST API', 'IndexedDB'],
        },
        {
          id: 'systems-os',
          title: 'System & OS Engineering',
          items: ['Linux Kernel', 'Wayland', 'Smithay', 'Slint UI', 'runit', 'WebKitGTK'],
        },
        {
          id: 'security',
          title: 'Security & Cryptography',
          items: [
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
          items: ['Git', 'GitHub Actions', 'Self-Host', 'QEMU', 'Telethon', 'Arduino / Dobot'],
        },
      ],
      mathTitle: 'Mathematical Toolkit',
      mathItems: [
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
    contact: {
      title: 'Contact',
      subtitle: 'Open to discussing engineering challenges, product prototypes, and production systems',
      nameLabel: 'Name',
      name: 'Artem Khlistunov',
      roleLabel: 'Role',
      role: 'R&D Engineer',
      write: 'Email',
      open: 'Open',
      copy: 'Copy',
      copied: 'Copied',
    },
    footer: {
      copyright: '© 2026 ALEZ · Artem Khlistunov',
    },
  },
};
