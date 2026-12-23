import { COPY, type Lang } from './i18n';
import type { PortfolioSection } from '../components/PortfolioViews';

const BASE_TITLES: Record<Lang, string> = {
  ru: 'ALEZ — Systems & AI Engineer | Портфолио и проекты (alezhg1)',
  en: 'ALEZ — Systems & AI Engineer | Portfolio & Projects (alezhg1)',
};

const BASE_DESCRIPTIONS: Record<Lang, string> = {
  ru: 'Портфолио ALEZ (alezhg1), Systems & AI Engineer: Gargantua, Grail OS, ПСИХОЛОГ, Мои достижения, apathy_mod. Системное программирование, ИИ и безопасность.',
  en: 'Portfolio of ALEZ (alezhg1), Systems & AI Engineer: Gargantua, Grail OS, PSYCHOLOG, My Achievements, apathy_mod. Systems engineering, AI, and security.',
};

const SECTION_SET = new Set<PortfolioSection>(['projects', 'stack', 'achievements', 'contact']);

function stripKnownRouteSuffix(pathname: string): string {
  const clean = pathname.replace(/\/index\.html$/i, '');
  const parts = clean.split('/').filter(Boolean);

  if (parts.length >= 2 && parts[parts.length - 2] === 'projects') {
    const candidate = parts[parts.length - 1];
    if (COPY.ru.projects.items.some((p) => p.id === candidate)) {
      const rootParts = parts.slice(0, -2);
      return rootParts.length ? `/${rootParts.join('/')}/` : '/';
    }
  }
  if (parts.length >= 1 && SECTION_SET.has(parts[parts.length - 1] as PortfolioSection)) {
    const rootParts = parts.slice(0, -1);
    return rootParts.length ? `/${rootParts.join('/')}/` : '/';
  }
  return clean.endsWith('/') ? clean : `${clean}/`;
}

/**
 * Resolves the root path prefix of the deployed app (e.g. "/" in dev,
 * "/alezhg1/" on GitHub Pages project sites, or safely derived from pathname
 * when built with relative "./" base).
 */
export function getAppBasePath(): string {
  const envBase = import.meta.env.BASE_URL;
  if (envBase && envBase.startsWith('/')) {
    return envBase.endsWith('/') ? envBase : `${envBase}/`;
  }
  if (typeof window === 'undefined') return '/';
  return stripKnownRouteSuffix(window.location.pathname);
}

export function buildRoutePath(
  section: PortfolioSection | null,
  projectId?: string | null,
): string {
  const base = getAppBasePath();
  if (!section) return base;
  if (section === 'projects' && projectId) {
    return `${base}projects/${projectId}/`;
  }
  return `${base}${section}/`;
}

export function parseLocationRoute(): {
  section: PortfolioSection | null;
  projectId: string | null;
} {
  if (typeof window === 'undefined') return { section: null, projectId: null };

  // Support legacy hash URLs (#projects, #projects/gargantua, etc.) gracefully
  const hashRaw = window.location.hash.replace(/^#\/?/, '').trim();
  if (hashRaw) {
    const [seg, sub] = hashRaw.split('/');
    if (seg === 'home') return { section: null, projectId: null };
    if (seg === 'projects') {
      if (sub && COPY.ru.projects.items.some((p) => p.id === sub)) {
        return { section: 'projects', projectId: sub };
      }
      return { section: 'projects', projectId: null };
    }
    if (SECTION_SET.has(seg as PortfolioSection)) {
      return { section: seg as PortfolioSection, projectId: null };
    }
  }

  const base = getAppBasePath();
  let rel = window.location.pathname;
  if (base !== '/' && rel.startsWith(base)) {
    rel = rel.slice(base.length);
  }
  rel = rel.replace(/^\/+|\/index\.html$/gi, '').replace(/\/+$/g, '');

  if (!rel) return { section: null, projectId: null };

  const [seg, sub] = rel.split('/');
  if (seg === 'projects') {
    if (sub && COPY.ru.projects.items.some((p) => p.id === sub)) {
      return { section: 'projects', projectId: sub };
    }
    return { section: 'projects', projectId: null };
  }
  if (SECTION_SET.has(seg as PortfolioSection)) {
    return { section: seg as PortfolioSection, projectId: null };
  }
  return { section: null, projectId: null };
}

function setMetaContent(selector: string, content: string): void {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) el.setAttribute('content', content);
}

function setLinkHref(selector: string, href: string): void {
  const el = document.querySelector<HTMLLinkElement>(selector);
  if (el) el.setAttribute('href', href);
}

export function updateDocumentSeo(
  lang: Lang,
  section: PortfolioSection | null,
  projectId: string | null,
): void {
  if (typeof document === 'undefined') return;

  const t = COPY[lang];
  let title = BASE_TITLES[lang];
  let description = BASE_DESCRIPTIONS[lang];

  if (section === 'projects' && projectId) {
    const project = t.projects.items.find((p) => p.id === projectId);
    if (project) {
      title = `${project.title} — ALEZ | Systems & AI Engineer`;
      description = project.summary.slice(0, 160);
    }
  } else if (section === 'projects') {
    title = `${t.projects.title} — ALEZ | Systems & AI Engineer`;
    description = t.projects.subtitle;
  } else if (section === 'stack') {
    title = `${t.stack.title} — ALEZ | Systems & AI Engineer`;
    description = t.stack.subtitle;
  } else if (section === 'achievements') {
    title = `${t.achievements.title} — ALEZ | Systems & AI Engineer`;
    description = t.achievements.subtitle;
  } else if (section === 'contact') {
    title = `${t.contact.title} — ALEZ | Systems & AI Engineer`;
    description = t.contact.bio;
  }

  document.title = title;
  document.documentElement.lang = lang;

  setMetaContent('meta[name="description"]', description);
  setMetaContent('meta[property="og:title"]', title);
  setMetaContent('meta[property="og:description"]', description);
  setMetaContent('meta[name="twitter:title"]', title);
  setMetaContent('meta[name="twitter:description"]', description);

  const canonicalUrl = `${window.location.origin}${buildRoutePath(section, projectId)}`;
  setMetaContent('meta[property="og:url"]', canonicalUrl);
  setLinkHref('link[rel="canonical"]', canonicalUrl);
}
