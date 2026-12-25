export interface SeoRouteDef {
  /** Trailing-slash path relative to site root, e.g. '/' or '/projects/gargantua/'. */
  path: string;
  priority: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  title: string;
  description: string;
  buildJsonLd: (siteUrl: string) => object;
  buildFallbackHtml: (basePrefix: string) => string;
}

const PROJECTS = [
  {
    id: 'gargantua',
    title: 'Gargantua',
    type: 'SoftwareSourceCode',
    summary:
      'Интерактивная численная симуляция вращающейся чёрной дыры в метрике Керра на WebGL 2.0 / GLSL с обратной трассировкой нулевых геодезических и релятивистским аккреционным диском.',
  },
  {
    id: 'psycholog',
    title: 'ПСИХОЛОГ',
    type: 'SoftwareApplication',
    summary:
      'Автономное локальное веб-приложение для ведения базы знаний, бесконечных досок, 3D-графа связей, календаря привычек и криптографически защищённого хранилища данных без сторонних серверов.',
  },
  {
    id: 'my-achievements',
    title: 'Мои достижения',
    type: 'WebApplication',
    summary:
      'Веб-система на Django с ролевой моделью доступа (ученики, учителя, администраторы), аналитикой прогресса по классам, кастомной админ-панелью и интеграцией с Telegram-ботом.',
  },
  {
    id: 'grail-os',
    title: 'Grail OS',
    type: 'SoftwareApplication',
    summary:
      'Минималистичная операционная система на базе ядра Linux 6.12.5 и кастомного Wayland-композитора на Rust, работающая целиком в оперативной памяти с акцентом на приватность и защиту от утечек.',
  },
  {
    id: 'apathy-mod',
    title: 'apathy_mod',
    type: 'SoftwareSourceCode',
    summary:
      'Асинхронный наблюдатель и локальный архиватор личных чатов Telegram на Python и SQLite с отслеживанием истории правок, уведомлениями об удалённых сообщениях и фильтрацией медиа.',
  },
] as const;

const BIO =
  'Проектирую высокопроизводительные и защищённые программные системы с нуля. Работаю на пересечении системной разработки (Linux, Rust, C++), информационной безопасности, численного моделирования и прикладного ИИ — от низкоуровневой архитектуры и криптографии до обучения нейросетей и научных визуализаций.';

const STACK_GROUPS = [
  {
    title: 'Programming',
    items: 'Python · C++ · C · Rust · TypeScript · JavaScript · GLSL · SQL · Bash',
  },
  {
    title: 'Machine Learning & AI',
    items:
      'PyTorch · Fine-Tuning · LoRA / SFT · RAG · Embeddings · LLM Inference · Ollama / GGUF · Computer Vision · Physics-Informed DL',
  },
  {
    title: 'Scientific Computing',
    items:
      'Numerical Simulation · Ray Tracing · DOPRI5 · Optical Neural Synthesis · Feature Engineering',
  },
  {
    title: 'Computer Graphics',
    items: 'WebGL 2.0 · Three.js · Canvas 2D · Pygame · Unreal Engine 5 · ACES / Bloom',
  },
  {
    title: 'Web Engineering',
    items: 'React 19 · Vite · Tailwind CSS · PWA · Service Workers · HTML / CSS',
  },
  {
    title: 'Data & Backend',
    items: 'Node.js · Django · SQLite (WAL) · Vector Search · REST API · IndexedDB',
  },
  {
    title: 'System & OS Engineering',
    items: 'Linux Kernel · Wayland · Smithay · Slint UI · runit · WebKitGTK',
  },
  {
    title: 'Security & Cryptography',
    items: 'AES-256-GCM · scrypt / PBKDF2 · HMAC / ECDSA · Zero-Telemetry · Anti-Bot · RBAC / CSP',
  },
  {
    title: 'Infrastructure & Robotics',
    items: 'Git · GitHub Actions · Self-Host · QEMU · Telethon · Arduino / Dobot',
  },
  {
    title: 'Математический и алгоритмический инструментарий',
    items:
      'Numerical Integration · Differential Equations · General Relativity (Kerr Metric) · Gradient Optimization · Linear Algebra · Computational Geometry · Force-Directed Graph Layout · Cryptographic Primitives',
  },
] as const;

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
] as const;

function routeHref(basePrefix: string, relPath: string): string {
  const clean = relPath.replace(/^\/+/, '');
  return clean ? `${basePrefix}${clean}` : basePrefix;
}

function buildNavHtml(basePrefix: string): string {
  return `<header>
          <p><a href="${routeHref(basePrefix, '')}" style="color:#fff;font-weight:800;text-decoration:none;letter-spacing:0.18em;">ALEZ</a></p>
          <nav aria-label="Основная навигация">
            <a href="${routeHref(basePrefix, '')}" style="color:#b2b2be;margin-right:16px;">Главная</a>
            <a href="${routeHref(basePrefix, 'projects/')}" style="color:#b2b2be;margin-right:16px;">Проекты</a>
            <a href="${routeHref(basePrefix, 'stack/')}" style="color:#b2b2be;margin-right:16px;">Стек</a>
            <a href="${routeHref(basePrefix, 'achievements/')}" style="color:#b2b2be;margin-right:16px;">Достижения</a>
            <a href="${routeHref(basePrefix, 'contact/')}" style="color:#b2b2be;">Контакт</a>
          </nav>
        </header>`;
}

function wrapFallback(basePrefix: string, bodyHtml: string): string {
  return `<!-- Static semantic HTML rendered immediately for search crawlers before React mounts -->
      <div style="background:#050507;color:#d0d0d8;font-family:Manrope,system-ui,sans-serif;max-width:960px;margin:0 auto;padding:48px 24px;line-height:1.6;">
        ${buildNavHtml(basePrefix)}
        <main>
          ${bodyHtml}
        </main>
      </div>`;
}

function personEntity(siteUrl: string) {
  return {
    '@type': 'Person',
    '@id': `${siteUrl}#person`,
    name: 'ALEZ',
    alternateName: ['alezhg1', 'Хлистунов Артём', 'Artem Khlistunov'],
    jobTitle: 'Systems & AI Engineer',
    description: BIO,
    url: siteUrl,
    image: `${siteUrl}og-image.jpg`,
    email: 'mailto:azimovroon@gmail.com',
    sameAs: ['https://github.com/alezhg1', 'https://t.me/newzellandtg'],
    knowsAbout: [
      ...PROJECTS.map((p) => p.title),
      'Системное программирование',
      'Машинное обучение',
      'Информационная безопасность',
      'Численное моделирование',
      'Криптография',
      'Linux',
      'Rust',
      'C++',
      'Python',
      'WebGL 2.0',
      'GLSL',
      'Wayland',
      'Django',
      'SQLite',
      'React',
      'TypeScript',
    ],
  };
}

function buildBreadcrumb(siteUrl: string, items: Array<{name: string; path: string}>) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${siteUrl}${item.path.replace(/^\/+/, '')}`,
    })),
  };
}

export const SEO_ROUTES: SeoRouteDef[] = [
  {
    path: '/',
    priority: '1.0',
    changefreq: 'weekly',
    title: 'ALEZ — Systems & AI Engineer | Портфолио и проекты (alezhg1)',
    description:
      'Портфолио ALEZ (alezhg1), Systems & AI Engineer: Gargantua, Grail OS, ПСИХОЛОГ, Мои достижения, apathy_mod. Системное программирование, ИИ и безопасность.',
    buildJsonLd: (siteUrl) => ({
      '@context': 'https://schema.org',
      '@graph': [
        personEntity(siteUrl),
        {
          '@type': 'ProfilePage',
          '@id': `${siteUrl}#profile`,
          url: siteUrl,
          name: 'ALEZ — Systems & AI Engineer | Портфолио и проекты (alezhg1)',
          description:
            'Портфолио ALEZ (alezhg1), Systems & AI Engineer: Gargantua, Grail OS, ПСИХОЛОГ, Мои достижения, apathy_mod. Системное программирование, ИИ и безопасность.',
          inLanguage: ['ru', 'en'],
          mainEntity: {'@id': `${siteUrl}#person`},
        },
      ],
    }),
    buildFallbackHtml: (basePrefix) =>
      wrapFallback(
        basePrefix,
        `<h1 style="color:#fff;font-size:2rem;margin-top:32px;">ALEZ — Systems &amp; AI Engineer</h1>
          <p>${BIO}</p>
          <section style="margin-top:40px;">
            <h2 style="color:#fff;">Проекты</h2>
            ${PROJECTS.map(
              (p) =>
                `<article>
                  <h3><a href="${routeHref(basePrefix, `projects/${p.id}/`)}" style="color:#fff;">${p.title}</a></h3>
                  <p>${p.summary}</p>
                </article>`,
            ).join('\n            ')}
          </section>
          <section style="margin-top:40px;">
            <h2 style="color:#fff;"><a href="${routeHref(basePrefix, 'stack/')}" style="color:#fff;">Технологический стек</a></h2>
            <ul>
              ${STACK_GROUPS.map((g) => `<li><strong>${g.title}:</strong> ${g.items}</li>`).join('\n              ')}
            </ul>
          </section>
          <section style="margin-top:40px;">
            <h2 style="color:#fff;"><a href="${routeHref(basePrefix, 'achievements/')}" style="color:#fff;">Достижения</a></h2>
            <ul>
              ${ACHIEVEMENTS.map((a) => `<li>${a.year} — ${a.title} (${a.context})</li>`).join('\n              ')}
            </ul>
          </section>
          <section style="margin-top:40px;">
            <h2 style="color:#fff;"><a href="${routeHref(basePrefix, 'contact/')}" style="color:#fff;">Контакт</a></h2>
            <p>Хлистунов Артём (ALEZ / alezhg1), R&amp;D Engineer. Email: <a href="mailto:azimovroon@gmail.com" style="color:#fff;">azimovroon@gmail.com</a>, Telegram: <a href="https://t.me/newzellandtg" style="color:#fff;">@newzellandtg</a>, GitHub: <a href="https://github.com/alezhg1" style="color:#fff;">https://github.com/alezhg1</a>.</p>
          </section>`,
      ),
  },
  {
    path: '/projects/',
    priority: '0.9',
    changefreq: 'weekly',
    title: 'Проекты — ALEZ | Systems & AI Engineer (alezhg1)',
    description:
      'Избранные проекты ALEZ (alezhg1): Gargantua, ПСИХОЛОГ, Мои достижения, Grail OS и apathy_mod. Разработка, прототипы и исследовательские системы.',
    buildJsonLd: (siteUrl) => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          url: `${siteUrl}projects/`,
          name: 'Проекты — ALEZ',
          description:
            'Избранные проекты ALEZ (alezhg1): Gargantua, ПСИХОЛОГ, Мои достижения, Grail OS и apathy_mod.',
          inLanguage: ['ru', 'en'],
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: PROJECTS.map((p, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: p.title,
              url: `${siteUrl}projects/${p.id}/`,
            })),
          },
        },
        buildBreadcrumb(siteUrl, [
          {name: 'Главная', path: '/'},
          {name: 'Проекты', path: '/projects/'},
        ]),
      ],
    }),
    buildFallbackHtml: (basePrefix) =>
      wrapFallback(
        basePrefix,
        `<h1 style="color:#fff;">ALEZ — Systems &amp; AI Engineer</h1>
          <h2 style="color:#fff;">Проекты</h2>
          <p>Избранные разработки, прототипы и исследовательские системы.</p>
          ${PROJECTS.map(
            (p) =>
              `<article style="margin-top:24px;">
                <h3><a href="${routeHref(basePrefix, `projects/${p.id}/`)}" style="color:#fff;">${p.title}</a></h3>
                <p>${p.summary}</p>
                <p><a href="${routeHref(basePrefix, `projects/${p.id}/`)}" style="color:#d0d0d8;">Открыть проект →</a></p>
              </article>`,
          ).join('\n          ')}`,
      ),
  },
  ...PROJECTS.map(
    (project): SeoRouteDef => ({
      path: `/projects/${project.id}/`,
      priority: '0.8',
      changefreq: 'monthly',
      title: `${project.title} — ALEZ | Systems & AI Engineer`,
      description: project.summary.slice(0, 160),
      buildJsonLd: (siteUrl) => ({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': project.type,
            name: project.title,
            description: project.summary,
            url: `${siteUrl}projects/${project.id}/`,
            author: {'@id': `${siteUrl}#person`},
          },
          buildBreadcrumb(siteUrl, [
            {name: 'Главная', path: '/'},
            {name: 'Проекты', path: '/projects/'},
            {name: project.title, path: `/projects/${project.id}/`},
          ]),
        ],
      }),
      buildFallbackHtml: (basePrefix) =>
        wrapFallback(
          basePrefix,
          `<p><a href="${routeHref(basePrefix, 'projects/')}" style="color:#9e9eaa;">← К проектам</a></p>
          <h1 style="color:#fff;">ALEZ — Systems &amp; AI Engineer</h1>
          <h2 style="color:#fff;">Проекты</h2>
          <article>
            <h3 style="color:#fff;font-size:1.75rem;">${project.title}</h3>
            <p>${project.summary}</p>
          </article>`,
        ),
    }),
  ),
  {
    path: '/stack/',
    priority: '0.7',
    changefreq: 'monthly',
    title: 'Технологический стек — ALEZ | Systems & AI Engineer (alezhg1)',
    description:
      'Стек технологий ALEZ (alezhg1): Python, C++, Rust, PyTorch, LoRA, WebGL 2.0, Three.js, React 19, Linux, Wayland, AES-256-GCM и численное моделирование.',
    buildJsonLd: (siteUrl) => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          url: `${siteUrl}stack/`,
          name: 'Технологический стек — ALEZ',
          description:
            'Инструменты, с которыми ALEZ выстраивает быстрые, чистые и предсказуемые интерфейсы и системы.',
          inLanguage: ['ru', 'en'],
        },
        buildBreadcrumb(siteUrl, [
          {name: 'Главная', path: '/'},
          {name: 'Стек', path: '/stack/'},
        ]),
      ],
    }),
    buildFallbackHtml: (basePrefix) =>
      wrapFallback(
        basePrefix,
        `<h1 style="color:#fff;">ALEZ — Systems &amp; AI Engineer</h1>
          <h2 style="color:#fff;">Технологический стек</h2>
          <p>Инструменты, с которыми я выстраиваю быстрые, чистые и предсказуемые интерфейсы и системы.</p>
          ${STACK_GROUPS.map(
            (g) =>
              `<section style="margin-top:20px;">
                <h3 style="color:#fff;">${g.title}</h3>
                <p>${g.items}</p>
              </section>`,
          ).join('\n          ')}`,
      ),
  },
  {
    path: '/achievements/',
    priority: '0.7',
    changefreq: 'monthly',
    title: 'Достижения — ALEZ | Systems & AI Engineer (alezhg1)',
    description:
      'Ключевые этапы, релизы и исследования ALEZ (alezhg1): Grail OS v1, ПСИХОЛОГ, победы в хакатонах и публикации о физике частиц в вебе.',
    buildJsonLd: (siteUrl) => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          url: `${siteUrl}achievements/`,
          name: 'Достижения — ALEZ',
          description: 'Ключевые этапы, релизы и исследования последних лет.',
          inLanguage: ['ru', 'en'],
        },
        buildBreadcrumb(siteUrl, [
          {name: 'Главная', path: '/'},
          {name: 'Достижения', path: '/achievements/'},
        ]),
      ],
    }),
    buildFallbackHtml: (basePrefix) =>
      wrapFallback(
        basePrefix,
        `<h1 style="color:#fff;">ALEZ — Systems &amp; AI Engineer</h1>
          <h2 style="color:#fff;">Достижения</h2>
          <p>Ключевые этапы, релизы и исследования последних лет.</p>
          <ul>
            ${ACHIEVEMENTS.map(
              (a) =>
                `<li style="margin-top:16px;"><strong>${a.year}</strong> — <h3 style="display:inline;color:#fff;font-size:1rem;">${a.title}</h3><br/>${a.context}</li>`,
            ).join('\n            ')}
          </ul>`,
      ),
  },
  {
    path: '/contact/',
    priority: '0.7',
    changefreq: 'monthly',
    title: 'Контакт — ALEZ | Хлистунов Артём (alezhg1)',
    description:
      'Контакты Хлистунова Артёма (ALEZ, alezhg1), R&D Engineer: email azimovroon@gmail.com, Telegram @newzellandtg, GitHub https://github.com/alezhg1.',
    buildJsonLd: (siteUrl) => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ContactPage',
          url: `${siteUrl}contact/`,
          name: 'Контакт — ALEZ',
          mainEntity: {'@id': `${siteUrl}#person`},
        },
        buildBreadcrumb(siteUrl, [
          {name: 'Главная', path: '/'},
          {name: 'Контакт', path: '/contact/'},
        ]),
      ],
    }),
    buildFallbackHtml: (basePrefix) =>
      wrapFallback(
        basePrefix,
        `<h1 style="color:#fff;">ALEZ — Systems &amp; AI Engineer</h1>
          <h2 style="color:#fff;">Контакт</h2>
          <p>Открыт к обсуждению любых вопросов и задач, продуктовых прототипов и готовых систем.</p>
          <ul>
            <li>Имя: Хлистунов Артём</li>
            <li>Роль: R&amp;D Engineer</li>
            <li>Email: <a href="mailto:azimovroon@gmail.com" style="color:#fff;">azimovroon@gmail.com</a></li>
            <li>Telegram: <a href="https://t.me/newzellandtg" style="color:#fff;">@newzellandtg</a></li>
            <li>GitHub: <a href="https://github.com/alezhg1" style="color:#fff;">https://github.com/alezhg1</a></li>
          </ul>`,
      ),
  },
];

function escapeAttr(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function renderRouteHtml(
  templateHtml: string,
  route: SeoRouteDef,
  siteUrl: string,
  base: string,
): string {
  const depth = route.path.split('/').filter(Boolean).length;
  const pageUrl = `${siteUrl}${route.path.replace(/^\/+/, '')}`;
  const isRelativeBase = base === './';
  const basePrefix = isRelativeBase ? (depth === 0 ? './' : '../'.repeat(depth)) : base;

  let html = templateHtml;

  // Rewrite relative asset links emitted by Vite (./assets/..., ./favicon...) for nested folders
  if (isRelativeBase && depth > 0) {
    html = html
      .replaceAll('href="./', `href="${basePrefix}`)
      .replaceAll('src="./', `src="${basePrefix}`);
  }

  // Update <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);

  // Update meta tags & canonical
  const safeDesc = escapeAttr(route.description);
  const safeTitle = escapeAttr(route.title);

  html = html
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDesc}" />`,
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${pageUrl}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${pageUrl}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`,
    );

  // Update JSON-LD
  const jsonLdStr = JSON.stringify(route.buildJsonLd(siteUrl), null, 2);
  html = html.replace(
    /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json">\n${jsonLdStr}\n    </script>`,
  );

  // Replace static fallback content inside <div id="root">...</div>
  // Note: Vite moves <script type="module"> into <head> during production builds,
  // so locate the end of #root relative to </body>.
  const rootStart = html.indexOf('<div id="root">');
  const bodyEnd = html.lastIndexOf('</body>');
  if (rootStart !== -1 && bodyEnd !== -1 && bodyEnd > rootStart) {
    const before = html.slice(0, rootStart + '<div id="root">'.length);
    const after = html.slice(bodyEnd);
    html = `${before}\n      ${route.buildFallbackHtml(basePrefix)}\n    </div>\n  ${after}`;
  }

  return html;
}

export function buildSitemapXml(siteUrl: string, lastmod: string): string {
  const entries = SEO_ROUTES.map((route) => {
    const loc = `${siteUrl}${route.path.replace(/^\/+/, '')}`;
    return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

export function buildRobotsTxt(siteUrl: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}sitemap.xml\n`;
}
