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
  remoteImages?: string[];
  title: string;
  summary: string;
  keyStack: string;
  stackTags: string[];
  visual: 'gargantua' | 'neuro' | 'achievements' | 'shield' | 'void';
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
      title: 'ALEZ',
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
            'Интерактивная численная визуализация вращающейся чёрной дыры в метрике Керра (blackhole.html) на WebGL 2.0 / GLSL ES 3.00 без внешних библиотек с обратной трассировкой нулевых геодезических методом DOPRI5.',
          keyStack: 'WebGL 2.0 · GLSL · DOPRI5',
          stackTags: ['WebGL 2.0', 'GLSL ES 3.00', 'DOPRI5', 'Kerr Metric', 'ACES / Bloom'],
          visual: 'gargantua',
          sections: [
            {
              heading: 'Назначение и физическая модель',
              body: 'Вся симуляция целиком помещается в один самодостаточный файл blackhole.html без Three.js и сторонних библиотек. Пространство-время описывается вакуумной метрикой Керра в координатах Бойера — Линдквиста (G = c = 1, M = 0.5, rₛ = 1) с безразмерным спином a* = a/M в диапазоне −0.95…0.95 (по умолчанию 0.70), увлечением систем отсчёта (frame dragging) и радиусом горизонта событий r₊ = M + √(M² − a²).',
            },
            {
              heading: 'Численное интегрирование DOPRI5',
              bullets: [
                'Полные трёхмерные нулевые геодезические решаются в гамильтоновой формулировке с сохраняющимися энергией E = −pₜ и моментом L = p_φ.',
                'Адаптивная вложенная схема Дорманда — Принса 4(5)-го порядка (7 стадий) с покомпонентным контролем ошибки и лимитами 1200 / 1800 / 2200 (по умолчанию) / 2400 шагов.',
                'Дополнительное дробление шага вблизи горизонта событий (HORIZON_EPSILON = 0.002) и тонкого экваториального диска H(R) = 0.08 + 0.012R.',
                'Режим «Диагностика лучей» строит логарифмическую карту дрейфа нулевого гамильтониана ε_H (от зелёного к красному; пурпурный — выход на лимит шагов).',
              ],
            },
            {
              heading: 'Аккреционный диск и релятивистские эффекты',
              bullets: [
                'Внутренний край диска вычисляется по формуле Бардина — Пресса — Тьюколски для радиуса ISCO (прямая и обратная орбиты газа), внешний радиус фиксирован на R = 30.',
                'Эффективная температура строится по профилю тонкого диска с нулевым моментом (нормировка 13 357 K при 10⁸ M☉ и 10⁻⁴ L_Edd); масса и темп аккреции задаются ползунками.',
                'Полный фактор красного смещения g = ν_obs / ν_emit учитывает гравитационное смещение, эффект Доплера и frame dragging; интенсивность масштабируется по закону Лиувилля I_obs = g⁴·I_emit.',
                'Объёмный перенос излучения с испусканием и поглощением, 3D-турбулентностью, облачными структурами, 4 вращающимися горячими сгустками, спектром абсолютно чёрного тела и палитрой «M87* Огонь».',
              ],
            },
            {
              heading: 'Рендеринг, управление и экспорт',
              bullets: [
                'Двухпроходный пайплайн WebGL 2.0 с парой ping-pong буферов RGBA16F для прогрессивного накопления и субпиксельного дрожания.',
                'Постобработка: трёхмасштабный Bloom (2 / 8 / 24 px), экспозиция 1.12, ACES тонмаппинг, сплит-тонирование теней/светов, гамма 1/2.2, виньетка и лёгкое зерно.',
                'Камера FOV 40° с вращением перетаскиванием и зумом (дистанция 5…160); профили качества от Авто до 4K 2160p и GPU-таймер через EXT_disjoint_timer_query_webgl2.',
                'Экспорт PNG (kerr-black-hole.png) и запись видео 30 fps через MediaRecorder (WebM VP9/VP8 или MP4, 16…80 Мбит/с).',
              ],
            },
          ],
        },
        {
          id: 'grail-os',
          slug: 'grail-os',
          folder: 'grail',
          remoteImages: [
            'https://github.com/user-attachments/assets/f6285c03-5f80-456c-829e-e6b3dde066e3',
            'https://github.com/user-attachments/assets/230ba5c5-ba60-4857-8164-c31cf9173ce4',
            'https://github.com/user-attachments/assets/b8807f44-aeb7-4ada-9176-38932bffd00c',
            'https://github.com/user-attachments/assets/076f3f0c-e9f1-4784-8e58-5f1c4de3ce74',
          ],
          title: 'Grail OS',
          summary:
            'Экспериментальная x86_64 операционная система на кастомном ядре Linux 6.12.5 с Wayland-композитором на Rust/Smithay и оболочкой на Slint UI, работающая полностью в оперативной памяти (~47 МБ в простое).',
          keyStack: 'Linux 6.12.5 · Rust · Smithay · Slint UI',
          stackTags: ['Linux 6.12.5', 'Rust', 'Smithay', 'Wayland', 'C', 'Slint UI', 'WebKit2GTK', 'runit'],
          visual: 'shield',
          sections: [
            {
              heading: 'Архитектура и потребление ресурсов',
              body: 'Grail OS отказывается от systemd, Xorg, D-Bus и PulseAudio/PipeWire в пользу плоского дерева процессов в RAM (initramfs/tmpfs) со строгим тёмным интерфейсом (#0D0D0F) и нулевой телеметрией. Замеры на реальном x86_64 железе (8 ГБ ОЗУ, 1280×800 EFI framebuffer): ~47 МБ в простое (композитор + оболочка), ~293 МБ в активной сессии (с терминалом, файловым менеджером, Wi-Fi и браузером) и ~284 МБ размер загрузочного UEFI ISO-образа.',
            },
            {
              heading: 'Загрузка и инициализация (GRUB2 + runit)',
              bullets: [
                'Загрузчик GRUB2 EFI (x86_64-efi) загружает bzImage и единый xz-сжатый initramfs прямо в оперативную память.',
                'Трёхступенчатая инициализация на runit (PID 1: /etc/runit/1, 2, 3) без тяжелых системных служб.',
                'На первом этапе выполняется modalias-зондирование (wl.ko, snd-hda-intel, i2c-hid, e1000) и сразу после старта удаляются /lib/modules и /lib/firmware из tmpfs — освобождается ~60–90 МБ ОЗУ.',
              ],
            },
            {
              heading: 'Композитор и оболочка (gos-compositor & grail-os-ui)',
              bullets: [
                'Собственный Wayland-композитор gos-compositor на Rust/Smithay с двойной буферизацией поверх UEFI-фреймбуфера (/dev/fb0, SIMPLEDRM/EFI_FB, Pixman BGRX8888).',
                'Поддержка xdg-shell (toplevel/popup), wl_data_device (буфер обмена), wl_seat (libinput), поднятия окон и перетаскивания/изменения размера.',
                'Скомпилированная оболочка grail-os-ui на Rust и Slint UI: верхняя панель (управление питанием через sync/reboot, часы, статус сети), центр управления и Wi-Fi через wpa_supplicant/wpa_cli + udhcpc, встроенный PTY-терминал, файловый менеджер и автоскрывающийcя Dock.',
              ],
            },
            {
              heading: 'Эфемерный браузер и периметр безопасности',
              bullets: [
                'gos-browser на C/GTK3 и WebKit2GTK 4.1 (GStreamer H.264/AAC, WebRTC) запускается с webkit_web_context_new_ephemeral() — cookies, кэш и хранилище живут только в ОЗУ.',
                'Блокировка трекеров и рекламы через WebKitUserContentFilter, document-start заглушки (ym, ga, gtag, fbq), защита от canvas/WebGL-фингерпринтинга и нормализация User-Agent.',
                'Полноэкранная блокировка ввода (lockdown overlay), рандомизация MAC-адреса, мгновенный network kill-switch и очистка EXIF/XMP-метаданных перед передачей файлов.',
              ],
            },
            {
              heading: 'Совместимость и Live USB',
              bullets: [
                'Протестировано на физическом Apple MacBook Pro 11,1 (Late 2013 Retina: Broadcom BCM4360, Intel HDA, тачпад bcm5974) и в QEMU (OVMF, e1000, intel-hda).',
                'Загружается в режиме UEFI с USB-накопителя, записанного в поблочном режиме (dd / Rufus DD Image).',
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
          id: 'void',
          slug: 'void',
          folder: 'void',
          remoteImages: [
            'https://github.com/user-attachments/assets/5de43077-3f02-46b3-8143-b3d7cab1d1de',
          ],
          title: 'VOID',
          summary:
            'Консольный движок цифровой криминалистики и OSINT-анализа отдельного файла: объединяет ExifTool, Exiv2, MediaInfo, Binwalk, strings и собственные эвристики, формируя сводку, JSON и автономное HTML-досье с геолокацией.',
          keyStack: 'Python · ExifTool · Binwalk · MediaInfo',
          stackTags: ['Python 3.9+', 'ExifTool', 'Exiv2', 'MediaInfo', 'Binwalk', 'OSINT', 'MIT'],
          visual: 'void',
          sections: [
            {
              heading: 'Назначение и архитектура',
              body: 'VOID (void.py + html_generator.py, лицензия MIT) предназначен для комплексного исследования одного файла на Linux, macOS и WSL2. Оркестратор VoidHunter фиксирует потоковый SHA-256 (блоками по 4 КиБ), определяет MIME через libmagic, последовательно запускает внешние движки без оболочки (таймаут 15 с на вызов) и формирует структурированный JSON и одностраничный HTML-отчёт.',
            },
            {
              heading: 'Движки анализа',
              bullets: [
                'ExifTool (-json -a -G -ee -b) — полный сгруппированный дамп тегов EXIF/XMP/MakerNotes/QuickTime и извлечение встроенного thumbnail.',
                'Exiv2 (-p a) — дополнительный перекрёстный срез метаданных (первые 10 строк).',
                'MediaInfo (--Output=JSON) — структура медиаконтейнеров, кодеков и потоков.',
                'Binwalk и binwalk -e --dd=.* — сигнатурный анализ и автоматическое извлечение встроенных данных в каталог <file>.extracted/.',
                'strings (-n 8) — поиск строк длиной от 8 символов, содержащих http или user (до 10 совпадений).',
                'Pillow и pillow-heif — декодирование изображений (включая HEIC/HEIF), генерация Base64 JPEG-превью до 800 px для HTML-досье.',
              ],
            },
            {
              heading: 'Эвристики и извлекаемые артефакты',
              bullets: [
                'Геолокация: преобразование GPS DMS в десятичные градусы, обратное геокодирование через Nominatim OSM (zoom 18), ссылка Google Maps и интерактивная карта Leaflet 1.9.4 в HTML.',
                'Android-форензика: идентификаторы WhatsApp/Telegram в имени файла, телефонные номера в UserComment/ImageDescription, производитель и серийный номер Samsung в MakerNotes, пути /storage/emulated/ и /sdcard/, сторонние камеры (GCam, OpenCamera, Footej, Manual Camera).',
                'Сетевой след macOS (xattr): чтение бинарного plist com.apple.metadata:kMDItemWhereFroms (URL загрузки), com.apple.quarantine (агент) и прочих com.apple.* атрибутов.',
                'Стеганография и история: поиск хвостовых байтов PNG после IEND, нестандартного окончания JPEG (не FF D9), сигнатур Binwalk и пар Action/SoftwareAgent из истории XMP.',
              ],
            },
            {
              heading: 'Выходные данные и OPSEC',
              bullets: [
                'Формирует консольную сводку (stdout), нормализованный void_report.json, тёмный одностраничный void_report.html, thumb_extracted.jpg и <file>.extracted/.',
                'Поддерживает работу без сети (Nominatim и CDN-карта безопасно деградируют, координаты не покидают машину).',
                'Рекомендуется запускать анализ недоверенных образцов в изолированной ВМ или одноразовом контейнере и просматривать сырой JSON либо изолированный HTML-отчёт.',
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
      nameLabel: 'Ник',
      name: 'ALEZ',
      roleLabel: 'Роль',
      role: 'R&D Engineer',
      write: 'Написать',
      open: 'Открыть',
      copy: 'Копировать',
      copied: 'Скопировано',
    },
    footer: {
      copyright: '© 2026 ALEZ',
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
      title: 'ALEZ',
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
            'Interactive numerical simulation of a rotating Kerr black hole (blackhole.html) in raw WebGL 2.0 / GLSL ES 3.00 with zero external dependencies and adaptive DOPRI5 null-geodesic ray tracing.',
          keyStack: 'WebGL 2.0 · GLSL · DOPRI5',
          stackTags: ['WebGL 2.0', 'GLSL ES 3.00', 'DOPRI5', 'Kerr Metric', 'ACES / Bloom'],
          visual: 'gargantua',
          sections: [
            {
              heading: 'Physical Model & Scope',
              body: 'Self-contained inside a single blackhole.html file with no Three.js or external libraries. Spacetime uses the vacuum Kerr metric in Boyer–Lindquist coordinates (G = c = 1, M = 0.5, rₛ = 1), spin a* = a/M across −0.95…0.95 (default 0.70), frame dragging (ω₀), and event horizon r₊ = M + √(M² − a²).',
            },
            {
              heading: 'Adaptive DOPRI5 Integrator',
              bullets: [
                'Full 3D null geodesics solved in canonical Hamiltonian form conserving energy E = −pₜ and angular momentum L = p_φ.',
                '7-stage embedded Dormand–Prince 4(5) adaptive scheme with per-component error scaling and selectable budgets of 1200 / 1800 / 2200 (default) / 2400 steps.',
                'Automatic step refinement near the horizon (HORIZON_EPSILON = 0.002) and thin equatorial disk H(R) = 0.08 + 0.012R.',
                'Ray diagnostics mode maps logarithmic Hamiltonian constraint drift ε_H (green → red; magenta when hitting step cap).',
              ],
            },
            {
              heading: 'Accretion Disk & Relativistic Effects',
              bullets: [
                'Inner radius derived from the Bardeen–Press–Teukolsky ISCO formula for prograde or retrograde orbits; outer radius fixed at R = 30.',
                'Zero-torque thin-disk temperature profile (normalized to 13,357 K at 10⁸ M☉ and 10⁻⁴ L_Edd) with live mass and accretion controls.',
                'Full redshift factor g = ν_obs / ν_emit combines gravitational redshift, Doppler shift, and frame dragging with Liouville beaming I_obs = g⁴·I_emit.',
                'Volumetric emission/absorption radiative transfer with 3D turbulence, cloud filaments, 4 golden-angle rotating hotspots, blackbody approximation, and "M87* Fire" palette.',
              ],
            },
            {
              heading: 'Rendering, Controls & Export',
              bullets: [
                'Two-pass WebGL 2.0 pipeline using ping-pong RGBA16F buffers for progressive accumulation and subpixel jitter.',
                '3-scale Bloom (2 / 8 / 24 px), exposure 1.12, ACES tone mapping, split toning, gamma 1/2.2, vignette, and subtle grain.',
                '40° FOV orbit camera (distance 5…160), render quality presets from Auto to 4K 2160p, and optional GPU timer via EXT_disjoint_timer_query_webgl2.',
                'PNG snapshots (kerr-black-hole.png) and 30 fps MediaRecorder video capture (WebM VP9/VP8 or MP4, 16–80 Mbps).',
              ],
            },
          ],
        },
        {
          id: 'grail-os',
          slug: 'grail-os',
          folder: 'grail',
          remoteImages: [
            'https://github.com/user-attachments/assets/f6285c03-5f80-456c-829e-e6b3dde066e3',
            'https://github.com/user-attachments/assets/230ba5c5-ba60-4857-8164-c31cf9173ce4',
            'https://github.com/user-attachments/assets/b8807f44-aeb7-4ada-9176-38932bffd00c',
            'https://github.com/user-attachments/assets/076f3f0c-e9f1-4784-8e58-5f1c4de3ce74',
          ],
          title: 'Grail OS',
          summary:
            'Experimental low-overhead x86_64 OS built on custom Linux 6.12.5, a native Rust/Smithay Wayland compositor, and a compiled Slint UI shell running entirely in RAM (~47 MB idle).',
          keyStack: 'Linux 6.12.5 · Rust · Smithay · Slint UI',
          stackTags: ['Linux 6.12.5', 'Rust', 'Smithay', 'Wayland', 'C', 'Slint UI', 'WebKit2GTK', 'runit'],
          visual: 'shield',
          sections: [
            {
              heading: 'Architecture & Resource Footprint',
              body: 'Eliminates systemd, Xorg, D-Bus, and PulseAudio/PipeWire in favor of a flat RAM-resident process tree (initramfs/tmpfs) with a dark UI (#0D0D0F) and zero telemetry. Measured on physical x86_64 hardware (8 GB RAM, 1280×800 EFI framebuffer): ~47 MB idle (compositor + shell), ~293 MB active session (shell + terminal + file manager + Wi-Fi + browser), and ~284 MB bootable UEFI ISO.',
            },
            {
              heading: 'Boot & Init (GRUB2 + runit)',
              bullets: [
                'GRUB2 EFI (x86_64-efi) loads bzImage and a single xz-compressed initramfs archive straight into RAM.',
                'Deterministic three-stage runit init sequence (PID 1: /etc/runit/1, 2, 3).',
                'Stage 1 performs modalias probing (wl.ko, snd-hda-intel, i2c-hid, e1000) and purges /lib/modules and /lib/firmware from tmpfs to reclaim ~60–90 MB RAM.',
              ],
            },
            {
              heading: 'Compositor & Shell (gos-compositor & grail-os-ui)',
              bullets: [
                'Custom Rust/Smithay Wayland compositor rendering double-buffered Pixman BGRX8888 frames directly to /dev/fb0 (SIMPLEDRM/EFI_FB).',
                'Implements xdg-shell (toplevel/popup), wl_data_device clipboard, wl_seat via libinput, window raising, and interactive move/resize grabs.',
                'Compiled Rust/Slint desktop environment: TopBar (sync/reboot power actions, clock, network), Wi-Fi Control Center (wpa_supplicant/wpa_cli + udhcpc), embedded PTY terminal, file manager, and auto-hiding Dock.',
              ],
            },
            {
              heading: 'Ephemeral Browser & Perimeter Controls',
              bullets: [
                'gos-browser (C/GTK3 + WebKit2GTK 4.1 + GStreamer H.264/AAC & WebRTC) uses webkit_web_context_new_ephemeral() so cookies, cache, and storage remain strictly in RAM.',
                'WebKitUserContentFilter blocks trackers/ads, document-start stubs neutralize analytics globals (ym, ga, gtag, fbq), plus canvas/WebGL fingerprint mitigation and normalized User-Agent.',
                'Full-screen lockdown overlay, wireless MAC randomization, instant network kill-switch, and EXIF/XMP/document metadata stripping.',
              ],
            },
            {
              heading: 'Hardware & Live USB',
              bullets: [
                'Tested on Apple MacBook Pro 11,1 (Late 2013 Retina: Broadcom BCM4360, Intel HDA, bcm5974) and QEMU (OVMF, e1000, intel-hda).',
                'Boots in UEFI mode from USB written in raw block mode (dd or Rufus DD Image).',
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
          id: 'void',
          slug: 'void',
          folder: 'void',
          remoteImages: [
            'https://github.com/user-attachments/assets/5de43077-3f02-46b3-8143-b3d7cab1d1de',
          ],
          title: 'VOID',
          summary:
            'CLI digital forensics and single-file OSINT extraction engine combining ExifTool, Exiv2, MediaInfo, Binwalk, strings, and custom heuristics to emit JSON and a standalone HTML dossier with geolocation.',
          keyStack: 'Python · ExifTool · Binwalk · MediaInfo',
          stackTags: ['Python 3.9+', 'ExifTool', 'Exiv2', 'MediaInfo', 'Binwalk', 'OSINT', 'MIT'],
          visual: 'void',
          sections: [
            {
              heading: 'Purpose & Pipeline',
              body: 'VOID (void.py + html_generator.py, MIT License) inspects a single target file on Linux, macOS, or WSL2. VoidHunter streams SHA-256 (4 KiB chunks), identifies MIME via libmagic, orchestrates external tools without a shell (15 s timeout each), and produces normalized JSON plus a single-page HTML dossier.',
            },
            {
              heading: 'Integrated Engines',
              bullets: [
                'ExifTool (-json -a -G -ee -b) — full grouped EXIF/XMP/MakerNotes/QuickTime dump and embedded thumbnail extraction.',
                'Exiv2 (-p a) — cross-check metadata slice (first 10 lines).',
                'MediaInfo (--Output=JSON) — container, codec, and stream parameters.',
                'Binwalk and binwalk -e --dd=.* — signature scanning and extraction into <file>.extracted/.',
                'strings (-n 8) — captures up to 10 lines matching http or user.',
                'Pillow + pillow-heif — HEIC/HEIF decoding and resized Base64 JPEG preview (up to 800 px) inside HTML reports.',
              ],
            },
            {
              heading: 'Forensics & Heuristics',
              bullets: [
                'Geolocation: DMS-to-decimal GPS conversion, Nominatim OSM reverse geocoding (zoom 18), Google Maps link, and interactive Leaflet 1.9.4 map.',
                'Android artifacts: WhatsApp/Telegram filename IDs, phone regex in UserComment/ImageDescription, device maker & Samsung serial from MakerNotes, /storage/emulated/ and /sdcard/ paths, and camera apps (GCam, OpenCamera, Footej, Manual Camera).',
                'macOS xattr network trace: binary plist kMDItemWhereFroms (download URL), com.apple.quarantine (agent), and remaining com.apple.* attributes.',
                'Steganography & editing history: PNG trailing bytes after IEND, anomalous JPEG EOF (non-FF D9), Binwalk hits, and XMP History Action/SoftwareAgent pairs.',
              ],
            },
            {
              heading: 'Outputs & OPSEC',
              bullets: [
                'Emits console summary (stdout), normalized void_report.json, dark single-page void_report.html, thumb_extracted.jpg, and <file>.extracted/.',
                'Gracefully degrades offline (disable network to prevent Nominatim or CDN requests from exposing coordinates).',
                'Always inspect untrusted samples inside an isolated VM or disposable container.',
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
      nameLabel: 'Handle',
      name: 'ALEZ',
      roleLabel: 'Role',
      role: 'R&D Engineer',
      write: 'Email',
      open: 'Open',
      copy: 'Copy',
      copied: 'Copied',
    },
    footer: {
      copyright: '© 2026 ALEZ',
    },
  },
};
