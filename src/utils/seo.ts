import { COPY, type Lang } from './i18n';

const BASE_TITLES: Record<Lang, string> = {
  ru: 'ALEZ — R&D инженер | Портфолио и проекты (alezhg1)',
  en: 'ALEZ — R&D Engineer | Portfolio & Projects (alezhg1)',
};

const BASE_DESCRIPTIONS: Record<Lang, string> = {
  ru: 'Портфолио Хлистунова Артёма (ALEZ / alezhg1), R&D инженер: Gargantua, Grail OS, ПСИХОЛОГ, Мои достижения, apathy_mod. Системное программирование, ИИ и безопасность.',
  en: 'Portfolio of Artem Khlistunov (ALEZ / alezhg1), R&D Engineer: Gargantua, Grail OS, PSYCHOLOG, My Achievements, apathy_mod. Systems engineering, AI, and security.',
};

const KNOWN_ANCHORS = new Set(['home', 'projects', 'achievements', 'stack', 'contact']);

function stripProjectRouteSuffix(pathname: string): string {
  const clean = pathname.replace(/\/index\.html$/i, '');
  const parts = clean.split('/').filter(Boolean);

  if (parts.length >= 2 && parts[parts.length - 2] === 'projects') {
    const candidate = parts[parts.length - 1];
    if (COPY.ru.projects.items.some((p) => p.slug === candidate)) {
      const rootParts = parts.slice(0, -2);
      return rootParts.length ? `/${rootParts.join('/')}/` : '/';
    }
  }
  if (parts.length >= 1 && parts[parts.length - 1] === 'projects') {
    const rootParts = parts.slice(0, -1);
    return rootParts.length ? `/${rootParts.join('/')}/` : '/';
  }
  return clean.endsWith('/') ? clean : `${clean}/`;
}

/**
 * Resolves the root path prefix using import.meta.env.BASE_URL
 * (handles GitHub Pages project paths like /alezhg1/ as well as relative ./ builds).
 */
export function getAppBasePath(): string {
  const envBase = import.meta.env.BASE_URL;
  if (envBase && envBase.startsWith('/')) {
    return envBase.endsWith('/') ? envBase : `${envBase}/`;
  }
  if (typeof window === 'undefined') return '/';
  return stripProjectRouteSuffix(window.location.pathname);
}

export function buildHomePath(anchor?: string): string {
  const base = getAppBasePath();
  if (!anchor || anchor === 'home') return base;
  return `${base}#${anchor}`;
}

export function buildProjectPath(slug: string): string {
  return `${getAppBasePath()}projects/${slug}/`;
}

export function parseLocationRoute(): {
  projectSlug: string | null;
  anchor: string | null;
} {
  if (typeof window === 'undefined') return { projectSlug: null, anchor: null };

  const hashRaw = window.location.hash.replace(/^#\/?/, '').trim();
  if (hashRaw.startsWith('projects/')) {
    const slug = hashRaw.slice('projects/'.length).replace(/\/+$/, '');
    if (COPY.ru.projects.items.some((p) => p.slug === slug)) {
      return { projectSlug: slug, anchor: null };
    }
  }

  const base = getAppBasePath();
  let rel = window.location.pathname;
  if (base !== '/' && rel.startsWith(base)) {
    rel = rel.slice(base.length);
  }
  rel = rel.replace(/^\/+|\/index\.html$/gi, '').replace(/\/+$/g, '');

  if (rel) {
    const [seg, sub] = rel.split('/');
    if (seg === 'projects' && sub && COPY.ru.projects.items.some((p) => p.slug === sub)) {
      return { projectSlug: sub, anchor: null };
    }
    if (KNOWN_ANCHORS.has(seg)) {
      return { projectSlug: null, anchor: seg };
    }
  }

  if (hashRaw && KNOWN_ANCHORS.has(hashRaw)) {
    return { projectSlug: null, anchor: hashRaw };
  }

  return { projectSlug: null, anchor: null };
}

function setMetaContent(selector: string, content: string): void {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) el.setAttribute('content', content);
}

function setLinkHref(selector: string, href: string): void {
  const el = document.querySelector<HTMLLinkElement>(selector);
  if (el) el.setAttribute('href', href);
}

export function updateDocumentSeo(lang: Lang, projectSlug: string | null): void {
  if (typeof document === 'undefined') return;

  const t = COPY[lang];
  let title = BASE_TITLES[lang];
  let description = BASE_DESCRIPTIONS[lang];

  if (projectSlug) {
    const project = t.projects.items.find((p) => p.slug === projectSlug);
    if (project) {
      title = `${project.title} — ALEZ | R&D инженер`;
      description = project.summary.slice(0, 160);
    }
  }

  document.title = title;
  document.documentElement.lang = lang;

  setMetaContent('meta[name="description"]', description);
  setMetaContent('meta[property="og:title"]', title);
  setMetaContent('meta[property="og:description"]', description);
  setMetaContent('meta[name="twitter:title"]', title);
  setMetaContent('meta[name="twitter:description"]', description);

  const canonicalUrl = `${window.location.origin}${
    projectSlug ? buildProjectPath(projectSlug) : getAppBasePath()
  }`;
  setMetaContent('meta[property="og:url"]', canonicalUrl);
  setLinkHref('link[rel="canonical"]', canonicalUrl);
}
