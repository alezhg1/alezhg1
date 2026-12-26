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

const BIO =
  'Занимаюсь проектированием защищённых программных систем, численным моделированием физических процессов и прикладным машинным обучением. Работаю на стыке системного программирования (Linux, Rust, C++), информационной безопасности, математики и ИИ — от сборки кастомных ОС и криптографических архитектур до релятивистских шейдерных симуляций, локального дообучения языковых моделей и автономных веб-приложений.';

const PROJECTS = [
  {
    id: 'gargantua',
    title: 'Gargantua',
    type: 'SoftwareSourceCode',
    keyStack: 'WebGL 2.0 · GLSL · DOPRI5',
    summary:
      'Интерактивная численная симуляция вращающейся чёрной дыры в метрике Керра на WebGL 2.0 / GLSL с обратной трассировкой нулевых геодезических и релятивистским аккреционным диском.',
  },
  {
    id: 'grail-os',
    title: 'Grail OS',
    type: 'SoftwareApplication',
    keyStack: 'Linux Kernel · Rust · Wayland · C',
    summary:
      'Минималистичная операционная система на базе ядра Linux 6.12.5 и кастомного Wayland-композитора на Rust, работающая целиком в оперативной памяти (~47 МБ в простое) с акцентом на приватность.',
  },
  {
    id: 'psycholog',
    title: 'ПСИХОЛОГ',
    type: 'SoftwareApplication',
    keyStack: 'React · Node.js · SQLite · AES-256',
    summary:
      'Автономное локальное веб-приложение для ведения базы знаний, бесконечных досок, 3D-графа связей, календаря привычек и криптографически защищённого хранилища данных без сторонних серверов.',
  },
  {
    id: 'my-achievements',
    title: 'Мои достижения',
    type: 'WebApplication',
    keyStack: 'Python · Django · Telegram Bot',
    summary:
      'Веб-система на Django с ролевой моделью доступа (ученики, учителя, администраторы), аналитикой прогресса по классам, кастомной админ-панелью и интеграцией с Telegram-ботом.',
  },
  {
    id: 'apathy-mod',
    title: 'apathy_mod',
    type: 'SoftwareSourceCode',
    keyStack: 'Python · Telethon · aiosqlite',
    summary:
      'Асинхронный наблюдатель и локальный архиватор личных чатов Telegram на Python и SQLite с отслеживанием истории правок, уведомлениями об удалённых сообщениях и фильтрацией медиа.',
  },
] as const;

const ACHIEVEMENTS = [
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
] as const;

const STACK_CATEGORIES = [
  {
    title: 'Programming',
    items: 'Python · C++ · C · Rust · TypeScript · JavaScript · GLSL · SQL · Bash',
  },
  {
    title: 'Scientific Computing',
    items: 'Physics-Informed DL · Numerical Simulation · Ray Tracing · DOPRI5 · Optical Synthesis',
  },
  {
    title: 'Machine Learning & AI',
    items:
      'PyTorch · Fine-Tuning · LoRA / SFT · RAG · Embeddings · LLM Inference · Ollama / GGUF · Computer Vision',
  },
  {
    title: 'Computer Graphics',
    items: 'WebGL 2.0 · Three.js · Canvas 2D · Pygame · ACES / Bloom',
  },
  {
    title: 'Web Engineering',
    items: 'React 19 · Vite · Tailwind CSS · PWA · Service Workers · HTML · CSS',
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
] as const;

const MATH_TOOLKIT =
  'Numerical Integration · Differential Equations · General Relativity (Kerr Metric) · Gradient Optimization · Linear Algebra · Computational Geometry · Force-Directed Graph Layout · Cryptographic Primitives';

function routeHref(basePrefix: string, relPath: string): string {
  const clean = relPath.replace(/^\/+/, '');
  return clean ? `${basePrefix}${clean}` : basePrefix;
}

function wrapFallback(basePrefix: string, bodyHtml: string, isProjectPage = false): string {
  const nav = isProjectPage
    ? `<nav aria-label="Основная навигация"><a href="${routeHref(basePrefix, '#projects')}" style="color:#8F8F9E;">← Назад к портфолио</a></nav>`
    : `<nav aria-label="Основная навигация">
            <a href="#projects" style="color:#8F8F9E;margin-right:16px;">Проекты</a>
            <a href="#achievements" style="color:#8F8F9E;margin-right:16px;">Достижения</a>
            <a href="#stack" style="color:#8F8F9E;margin-right:16px;">Стек</a>
            <a href="#contact" style="color:#8F8F9E;">Контакт</a>
          </nav>`;

  return `<!-- Static semantic HTML rendered immediately for search crawlers before React mounts -->
      <div style="background:#070709;color:#F3F3F6;font-family:Manrope,system-ui,sans-serif;max-width:960px;margin:0 auto;padding:48px 24px;line-height:1.6;">
        <header style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1D1D26;padding-bottom:16px;">
          <a href="${routeHref(basePrefix, '')}" style="color:#F3F3F6;font-weight:800;text-decoration:none;letter-spacing:0.18em;">ALEZ</a>
          ${nav}
        </header>
        <main style="margin-top:32px;">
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
    jobTitle: 'R&D Engineer',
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

function buildBreadcrumb(siteUrl: string, items: Array<{ name: string; path: string }>) {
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
    title: 'ALEZ — R&D инженер | Портфолио и проекты (alezhg1)',
    description:
      'Портфолио Хлистунова Артёма (ALEZ / alezhg1), R&D инженер: Gargantua, Grail OS, ПСИХОЛОГ, Мои достижения, apathy_mod. Системное программирование, ИИ и безопасность.',
    buildJsonLd: (siteUrl) => ({
      '@context': 'https://schema.org',
      '@graph': [
        personEntity(siteUrl),
        {
          '@type': 'ProfilePage',
          '@id': `${siteUrl}#profile`,
          url: siteUrl,
          name: 'ALEZ — R&D инженер | Портфолио и проекты (alezhg1)',
          description:
            'Портфолио Хлистунова Артёма (ALEZ / alezhg1), R&D инженер: Gargantua, Grail OS, ПСИХОЛОГ, Мои достижения, apathy_mod.',
          inLanguage: ['ru', 'en'],
          mainEntity: { '@id': `${siteUrl}#person` },
          hasPart: PROJECTS.map((p) => ({
            '@type': p.type,
            name: p.title,
            description: p.summary,
            url: `${siteUrl}projects/${p.id}/`,
          })),
        },
      ],
    }),
    buildFallbackHtml: (basePrefix) =>
      wrapFallback(
        basePrefix,
        `<section id="home">
            <p style="color:#8F8F9E;">Хлистунов Артём · 17 лет · Москва</p>
            <h1 style="color:#F3F3F6;font-size:2.2rem;">R&amp;D инженер</h1>
            <p>${BIO}</p>
          </section>
          <section id="projects" style="margin-top:40px;border-top:1px solid #1D1D26;padding-top:24px;">
            <h2 style="color:#F3F3F6;">Проекты</h2>
            ${PROJECTS.map(
              (p) =>
                `<article style="margin-top:16px;padding:16px;border:1px solid #1D1D26;border-radius:12px;background:#0F0F13;">
                  <h3><a href="${routeHref(basePrefix, `projects/${p.id}/`)}" style="color:#F3F3F6;text-decoration:none;">${p.title}</a></h3>
                  <p style="color:#8F8F9E;">${p.summary}</p>
                  <p style="font-size:0.85rem;color:#8F8F9E;">${p.keyStack} — <a href="${routeHref(basePrefix, `projects/${p.id}/`)}" style="color:#F3F3F6;">Открыть →</a></p>
                </article>`,
            ).join('\n            ')}
          </section>
          <section id="achievements" style="margin-top:40px;border-top:1px solid #1D1D26;padding-top:24px;">
            <h2 style="color:#F3F3F6;">Достижения и конференции</h2>
            <ul>
              ${ACHIEVEMENTS.map((a) => `<li><strong>${a.title}</strong> — ${a.context}</li>`).join('\n              ')}
            </ul>
          </section>
          <section id="stack" style="margin-top:40px;border-top:1px solid #1D1D26;padding-top:24px;">
            <h2 style="color:#F3F3F6;">Технологический стек</h2>
            <ul>
              ${STACK_CATEGORIES.map((c) => `<li><strong>${c.title}:</strong> ${c.items}</li>`).join('\n              ')}
            </ul>
            <p><strong>Математический инструментарий:</strong> ${MATH_TOOLKIT}</p>
          </section>
          <section id="contact" style="margin-top:40px;border-top:1px solid #1D1D26;padding-top:24px;">
            <h2 style="color:#F3F3F6;">Контакт</h2>
            <p>Открыт к обсуждению любых вопросов и задач, продуктовых прототипов и готовых систем.</p>
            <ul>
              <li>Имя: Хлистунов Артём</li>
              <li>Роль: R&amp;D Engineer</li>
              <li>Email: <a href="mailto:azimovroon@gmail.com" style="color:#F3F3F6;">azimovroon@gmail.com</a></li>
              <li>Telegram: <a href="https://t.me/newzellandtg" style="color:#F3F3F6;">@newzellandtg</a></li>
              <li>GitHub: <a href="https://github.com/alezhg1" style="color:#F3F3F6;">https://github.com/alezhg1</a></li>
            </ul>
          </section>`,
      ),
  },
  ...PROJECTS.map(
    (project): SeoRouteDef => ({
      path: `/projects/${project.id}/`,
      priority: '0.85',
      changefreq: 'monthly',
      title: `${project.title} — ALEZ | R&D инженер`,
      description: project.summary.slice(0, 160),
      buildJsonLd: (siteUrl) => ({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': project.type,
            name: project.title,
            description: project.summary,
            url: `${siteUrl}projects/${project.id}/`,
            author: { '@id': `${siteUrl}#person` },
          },
          buildBreadcrumb(siteUrl, [
            { name: 'Главная', path: '/' },
            { name: project.title, path: `/projects/${project.id}/` },
          ]),
        ],
      }),
      buildFallbackHtml: (basePrefix) =>
        wrapFallback(
          basePrefix,
          `<p><a href="${routeHref(basePrefix, '#projects')}" style="color:#8F8F9E;">← Все проекты</a></p>
          <article style="margin-top:20px;">
            <h1 style="color:#F3F3F6;font-size:2rem;">${project.title}</h1>
            <p style="color:#8F8F9E;">${project.keyStack}</p>
            <p style="margin-top:16px;">${project.summary}</p>
          </article>`,
          true,
        ),
    }),
  ),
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

  if (isRelativeBase && depth > 0) {
    html = html
      .replaceAll('href="./', `href="${basePrefix}`)
      .replaceAll('src="./', `src="${basePrefix}`);
  }

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);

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

  const jsonLdStr = JSON.stringify(route.buildJsonLd(siteUrl), null, 2);
  html = html.replace(
    /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json">\n${jsonLdStr}\n    </script>`,
  );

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
