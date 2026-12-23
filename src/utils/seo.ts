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

function setMetaContent(selector: string, content: string): void {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) el.setAttribute('content', content);
}

function setLinkHref(selector: string, href: string): void {
  const el = document.querySelector<HTMLLinkElement>(selector);
  if (el) el.setAttribute('href', href);
}

function getBaseCanonicalUrl(): string {
  if (typeof window === 'undefined') return 'https://alezhg1.github.io/';
  return `${window.location.origin}${window.location.pathname}`;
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
  let hash = '';

  if (section === 'projects' && projectId) {
    const project = t.projects.items.find((p) => p.id === projectId);
    if (project) {
      title = `${project.title} — ALEZ | Systems & AI Engineer`;
      description = project.summary;
      hash = `#projects/${project.id}`;
    }
  } else if (section === 'projects') {
    title = `${t.projects.title} — ALEZ | Systems & AI Engineer`;
    description = t.projects.subtitle;
    hash = '#projects';
  } else if (section === 'stack') {
    title = `${t.stack.title} — ALEZ | Systems & AI Engineer`;
    description = t.stack.subtitle;
    hash = '#stack';
  } else if (section === 'achievements') {
    title = `${t.achievements.title} — ALEZ | Systems & AI Engineer`;
    description = t.achievements.subtitle;
    hash = '#achievements';
  } else if (section === 'contact') {
    title = `${t.contact.title} — ALEZ | Systems & AI Engineer`;
    description = t.contact.bio;
    hash = '#contact';
  }

  document.title = title;
  document.documentElement.lang = lang;

  setMetaContent('meta[name="description"]', description);
  setMetaContent('meta[property="og:title"]', title);
  setMetaContent('meta[property="og:description"]', description);
  setMetaContent('meta[name="twitter:title"]', title);
  setMetaContent('meta[name="twitter:description"]', description);

  const canonicalUrl = `${getBaseCanonicalUrl()}${hash}`;
  setMetaContent('meta[property="og:url"]', canonicalUrl);
  setLinkHref('link[rel="canonical"]', getBaseCanonicalUrl());
}

export function parseLocationHash(): {
  section: PortfolioSection | null;
  projectId: string | null;
} {
  if (typeof window === 'undefined') return { section: null, projectId: null };
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw || raw === 'home') return { section: null, projectId: null };

  const [seg, sub] = raw.split('/');
  if (seg === 'projects') {
    if (sub) {
      const exists = COPY.ru.projects.items.some((p) => p.id === sub);
      return { section: 'projects', projectId: exists ? sub : null };
    }
    return { section: 'projects', projectId: null };
  }
  if (seg === 'stack' || seg === 'achievements' || seg === 'contact') {
    return { section: seg, projectId: null };
  }
  return { section: null, projectId: null };
}
