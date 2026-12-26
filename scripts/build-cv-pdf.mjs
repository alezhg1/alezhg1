import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/usr/local/share/bun-global/node_modules/playwright-core');

const ROOT = process.cwd();
const MD_PATH = path.join(ROOT, 'CV_ALEZ.md');
const OUT_PDF = path.join(ROOT, 'public', 'CV_ALEZ.pdf');

function escapeHtml(str) {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderInline(raw) {
  // Preserve inline code spans first
  const codeTokens = [];
  let text = raw.replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeTokens.length;
    codeTokens.push(`<code>${escapeHtml(code)}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });

  text = escapeHtml(text);

  // Markdown links [label](url)
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const isInternal = url.startsWith('#');
    const attrs = isInternal ? '' : ' target="_blank" rel="noopener noreferrer"';
    return `<a href="${url}"${attrs}>${label}</a>`;
  });

  // Bare URLs (not already inside href="..." or anchor text)
  text = text.replace(/(^|[\s(>])(https?:\/\/[^\s<)]+)/g, (_, prefix, url) => {
    const clean = url.replace(/[.,;:]$/, '');
    const trail = url.slice(clean.length);
    return `${prefix}<a href="${clean}" target="_blank" rel="noopener noreferrer">${clean}</a>${trail}`;
  });

  // Bold & italic
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  // Restore inline code tokens
  text = text.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeTokens[Number(i)]);
  return text;
}

function parseStackBadges(rawLine) {
  const tags = rawLine
    .split(/\s*·\s*/)
    .map((t) => t.trim().replace(/^`|`$/g, ''))
    .filter(Boolean);
  return `<div class="stack-row">${tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}</div>`;
}

function parseSections(md) {
  // Split top-level horizontal rules separating Title Page, TOC, and Body
  const parts = md.split(/\n---\n/).map((p) => p.trim()).filter(Boolean);
  const titleBlock = parts[0] ?? '';
  const tocBlock = parts[1] ?? '';
  const bodyBlocks = parts.slice(2);
  return { titleBlock, tocBlock, bodyBlocks };
}

function renderTitlePage(block) {
  const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
  const h1 = (lines.find((l) => l.startsWith('# ')) ?? '# ALEZ').replace(/^#\s+/, '');
  const [brand, fullName] = h1.split(/\s*[—–-]\s*/).map((s) => s.trim());
  const roleLine = (lines.find((l) => l.startsWith('**') && l.endsWith('**')) ?? '')
    .replace(/^\*\*|\*\*$/g, '');
  const summaryLines = lines.filter(
    (l) => !l.startsWith('#') && !l.startsWith('**') && !l.startsWith('- '),
  );
  const contactLines = lines.filter((l) => l.startsWith('- ')).map((l) => l.slice(2).trim());

  const contactsHtml = contactLines
    .map((item) => {
      const m = item.match(/^\*\*([^:]+):\*\*\s*(.+)$/);
      if (!m) return `<div class="contact-item"><span>${renderInline(item)}</span></div>`;
      return `
        <div class="contact-item">
          <span class="contact-label">${escapeHtml(m[1])}</span>
          <span class="contact-value">${renderInline(m[2])}</span>
        </div>`;
    })
    .join('\n');

  return `
  <section class="page title-page">
    <div class="title-top-rule"></div>
    <div class="title-center">
      <div class="eyebrow">CURRICULUM VITAE · ENGINEERING PORTFOLIO</div>
      <h1 class="brand">${escapeHtml(brand || 'ALEZ')}</h1>
      ${fullName ? `<div class="fullname">${escapeHtml(fullName)}</div>` : ''}
      <div class="role">${escapeHtml(roleLine)}</div>
      <div class="title-divider"></div>
      <p class="title-summary">${renderInline(summaryLines.join(' '))}</p>
    </div>
    <div class="title-footer">
      <div class="contact-grid">
        ${contactsHtml}
      </div>
    </div>
  </section>`;
}

function renderTocPage(block) {
  const lines = block.split('\n');
  const items = [];
  for (const raw of lines) {
    const topMatch = raw.match(/^(\d+)\.\s+\[([^\]]+)\]\((#[^)]+)\)/);
    if (topMatch) {
      items.push({ level: 1, num: topMatch[1], title: topMatch[2], href: topMatch[3] });
      continue;
    }
    const subMatch = raw.match(/^\s+-\s+\[([^\]]+)\]\((#[^)]+)\)/);
    if (subMatch) {
      const parts = subMatch[1].match(/^(\d+\.\d+\.)\s*(.+)$/);
      items.push({
        level: 2,
        num: parts ? parts[1] : '·',
        title: parts ? parts[2] : subMatch[1],
        href: subMatch[2],
      });
    }
  }

  const tocHtml = items
    .map((item) => {
      if (item.level === 1) {
        return `
        <a class="toc-item toc-l1" href="${item.href}">
          <span class="toc-num">0${item.num}</span>
          <span class="toc-text">${escapeHtml(item.title)}</span>
          <span class="toc-dots"></span>
          <span class="toc-arrow">→</span>
        </a>`;
      }
      return `
        <a class="toc-item toc-l2" href="${item.href}">
          <span class="toc-num">${escapeHtml(item.num)}</span>
          <span class="toc-text">${escapeHtml(item.title)}</span>
          <span class="toc-dots"></span>
          <span class="toc-arrow">→</span>
        </a>`;
    })
    .join('\n');

  return `
  <section class="page toc-page">
    <div class="section-kicker">НАВИГАЦИЯ</div>
    <h2 class="toc-heading">Оглавление</h2>
    <p class="toc-note">Все пункты оглавления кликабельны и ведут к соответствующим разделам и карточкам проектов внутри документа.</p>
    <nav class="toc-list" aria-label="Оглавление">
      ${tocHtml}
    </nav>
    <div class="toc-meta">
      <div><strong>Документ:</strong> CV и техническое портфолио (A4, вертикальная вёрстка)</div>
      <div><strong>Источник данных:</strong> README и проектная документация репозиториев</div>
    </div>
  </section>`;
}

function renderBodyMarkdown(blocks) {
  const joined = blocks.join('\n\n');
  const lines = joined.split('\n');
  const out = [];
  let pendingId = null;
  let inList = false;
  let inSubList = false;
  let inProjectCard = false;
  let inStackGrid = false;
  let currentSec = '';
  let stackCategoryTitle = null;
  let stackCategoryLines = [];

  const closeList = () => {
    if (inSubList) {
      out.push('</ul>');
      inSubList = false;
    }
    if (inList) {
      out.push('</ul>');
      inList = false;
    }
  };

  const closeProjectCard = () => {
    closeList();
    if (inProjectCard) {
      out.push('</article>');
      inProjectCard = false;
    }
  };

  const flushStackCategory = () => {
    if (!stackCategoryTitle) return;
    const raw = stackCategoryLines.join(' ').trim();
    const isMath = /Математический/i.test(stackCategoryTitle);
    const itemsHtml = isMath
      ? `<p class="math-line">${raw.split(/\s*·\s*/).map((s) => escapeHtml(s.trim())).filter(Boolean).join(' · ')}</p>`
      : parseStackBadges(raw);
    const cls = isMath ? 'stack-cat stack-cat-wide' : 'stack-cat';
    out.push(`<div class="${cls}"><h4>${escapeHtml(stackCategoryTitle)}</h4>${itemsHtml}</div>`);
    stackCategoryTitle = null;
    stackCategoryLines = [];
  };

  const closeStackGrid = () => {
    flushStackCategory();
    if (inStackGrid) {
      out.push('</div>');
      inStackGrid = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      continue;
    }

    const anchorMatch = trimmed.match(/^<a\s+id="([^"]+)"><\/a>$/);
    if (anchorMatch) {
      pendingId = anchorMatch[1];
      continue;
    }

    if (trimmed.startsWith('## ')) {
      closeProjectCard();
      closeStackGrid();
      closeList();
      const title = trimmed.slice(3).trim();
      const idAttr = pendingId ? ` id="${pendingId}"` : '';
      const numMatch = title.match(/^(\d+)\.\s*(.+)$/);
      currentSec = pendingId || title;
      pendingId = null;

      if (currentSec === 'sec-achievements') {
        out.push(`<div class="page-break"></div>`);
      } else if (currentSec === 'sec-projects' || currentSec === 'sec-stack') {
        out.push(`<div class="section-spacer"></div>`);
      }

      if (numMatch) {
        out.push(
          `<h2${idAttr} class="section-h2"><span class="sec-index">0${numMatch[1]}</span><span>${escapeHtml(numMatch[2])}</span></h2>`,
        );
      } else {
        out.push(`<h2${idAttr} class="section-h2">${escapeHtml(title)}</h2>`);
      }

      if (currentSec === 'sec-stack') {
        out.push('<div class="stack-grid">');
        inStackGrid = true;
      }
      continue;
    }

    if (trimmed.startsWith('### ')) {
      const title = trimmed.slice(4).trim();
      if (currentSec === 'sec-stack') {
        flushStackCategory();
        stackCategoryTitle = title;
        pendingId = null;
        continue;
      }
      closeProjectCard();
      const idAttr = pendingId ? ` id="${pendingId}"` : '';
      pendingId = null;
      const numMatch = title.match(/^(\d+\.\d+\.)\s*(.+)$/);
      out.push(`<article${idAttr} class="project-card">`);
      if (numMatch) {
        out.push(
          `<div class="project-head"><span class="project-num">${escapeHtml(numMatch[1])}</span><h3>${escapeHtml(numMatch[2])}</h3></div>`,
        );
      } else {
        out.push(`<div class="project-head"><h3>${escapeHtml(title)}</h3></div>`);
      }
      inProjectCard = true;
      continue;
    }

    if (inStackGrid && stackCategoryTitle) {
      stackCategoryLines.push(trimmed);
      continue;
    }

    // Nested bullet inside project card
    if (raw.startsWith('  - ')) {
      const content = raw.slice(4).trim();
      if (!inSubList) {
        out.push('<ul class="proj-bullets">');
        inSubList = true;
      }
      out.push(`<li>${renderInline(content)}</li>`);
      continue;
    }

    // Top-level bullet
    if (trimmed.startsWith('- ')) {
      if (inSubList) {
        out.push('</ul>');
        inSubList = false;
      }
      const content = trimmed.slice(2).trim();

      // Special styled fields inside a project card
      if (inProjectCard) {
        const stackMatch = content.match(/^\*\*Технологический стек:\*\*\s*(.+)$/);
        if (stackMatch) {
          closeList();
          out.push(`<div class="proj-field"><div class="proj-label">Технологический стек</div>${parseStackBadges(stackMatch[1])}</div>`);
          continue;
        }
        const purposeMatch = content.match(/^\*\*Назначение и суть системы:\*\*\s*(.+)$/);
        if (purposeMatch) {
          closeList();
          out.push(`<div class="proj-field"><div class="proj-label">Назначение и суть системы</div><p>${renderInline(purposeMatch[1])}</p></div>`);
          continue;
        }
        const archMatch = content.match(/^\*\*Архитектура и ключевые инженерные решения:\*\*$/);
        if (archMatch) {
          closeList();
          out.push(`<div class="proj-label proj-label-arch">Архитектура и ключевые инженерные решения</div>`);
          continue;
        }
        const linkMatch = content.match(/^\*\*Ссылка на проект:\*\*\s*(.+)$/);
        if (linkMatch) {
          closeList();
          out.push(`<div class="proj-link-row"><span class="proj-label-inline">Ссылка:</span> ${renderInline(linkMatch[1])}</div>`);
          continue;
        }
      }

      if (!inList) {
        const ulClass =
          currentSec === 'sec-achievements'
            ? 'class="achievements-list"'
            : currentSec === 'sec-profile'
              ? 'class="profile-list"'
              : 'class="clean-list"';
        out.push(`<ul ${ulClass}>`);
        inList = true;
      }
      out.push(`<li>${renderInline(content)}</li>`);
      continue;
    }

    closeList();
    out.push(`<p class="body-p">${renderInline(trimmed)}</p>`);
  }

  closeProjectCard();
  closeStackGrid();
  closeList();
  return out.join('\n');
}

function buildHtml(md) {
  const { titleBlock, tocBlock, bodyBlocks } = parseSections(md);
  const titleHtml = renderTitlePage(titleBlock);
  const tocHtml = renderTocPage(tocBlock);
  const bodyHtml = renderBodyMarkdown(bodyBlocks);

  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <title>ALEZ — Хлистунов Артём · CV</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 13.5mm 16mm 14.5mm 16mm;
      @bottom-left {
        content: "ALEZ · Хлистунов Артём — R&D Engineer CV · 2026";
        font-family: "Noto Sans", "DejaVu Sans", sans-serif;
        font-size: 7pt;
        color: #7A7E8A;
      }
      @bottom-right {
        content: "Стр. " counter(page) " из " counter(pages);
        font-family: "JetBrains Mono", "DejaVu Sans Mono", monospace;
        font-size: 7pt;
        color: #7A7E8A;
      }
    }

    @page :first {
      margin: 18mm 20mm;
      @bottom-left { content: none; }
      @bottom-right { content: none; }
    }

    * {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      padding: 0;
      background: #FFFFFF;
      color: #111114;
      font-family: "Noto Sans", "DejaVu Sans", "Liberation Sans", sans-serif;
      font-size: 8.4pt;
      line-height: 1.44;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    a {
      color: #111114;
      text-decoration: none;
      border-bottom: 1px solid #C9CDD6;
    }

    a:hover {
      border-bottom-color: #111114;
    }

    code {
      font-family: "JetBrains Mono", "DejaVu Sans Mono", monospace;
      font-size: 7.05pt;
      background: #F4F5F8;
      border: 1px solid #E2E4E9;
      border-radius: 3px;
      padding: 0.2px 3px;
      color: #18181D;
    }

    /* Page 1: Title Page */
    .title-page {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 259mm;
      page-break-after: always;
      break-after: page;
    }

    .title-top-rule {
      width: 100%;
      height: 2px;
      background: #111114;
    }

    .title-center {
      margin: auto 0;
      padding: 0 2mm;
    }

    .eyebrow {
      font-family: "JetBrains Mono", "DejaVu Sans Mono", monospace;
      font-size: 8pt;
      letter-spacing: 0.16em;
      color: #6B7080;
      margin-bottom: 10mm;
    }

    .brand {
      font-size: 52pt;
      font-weight: 800;
      letter-spacing: 0.12em;
      line-height: 1;
      margin: 0;
      color: #111114;
    }

    .fullname {
      font-size: 16pt;
      font-weight: 600;
      color: #353740;
      margin-top: 4mm;
      letter-spacing: 0.01em;
    }

    .role {
      font-family: "JetBrains Mono", "DejaVu Sans Mono", monospace;
      font-size: 10.5pt;
      font-weight: 500;
      color: #4A4D58;
      margin-top: 6mm;
      letter-spacing: 0.02em;
    }

    .title-divider {
      width: 28mm;
      height: 1.5px;
      background: #111114;
      margin: 9mm 0;
    }

    .title-summary {
      max-width: 145mm;
      font-size: 10.8pt;
      line-height: 1.65;
      color: #2B2D35;
      margin: 0;
    }

    .title-footer {
      border-top: 1px solid #E2E4E9;
      padding-top: 6mm;
    }

    .contact-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3.5mm 10mm;
    }

    .contact-item {
      display: flex;
      flex-direction: column;
      gap: 0.8mm;
    }

    .contact-label {
      font-family: "JetBrains Mono", "DejaVu Sans Mono", monospace;
      font-size: 7pt;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #7A7E8A;
    }

    .contact-value {
      font-family: "JetBrains Mono", "DejaVu Sans Mono", monospace;
      font-size: 8.8pt;
      font-weight: 500;
      color: #111114;
    }

    .contact-value a {
      border-bottom: 1px solid #D1D4DC;
    }

    /* Page 2: TOC */
    .toc-page {
      display: flex;
      flex-direction: column;
      min-height: 259mm;
      page-break-after: always;
      break-after: page;
      padding-top: 8mm;
    }

    .section-kicker {
      font-family: "JetBrains Mono", "DejaVu Sans Mono", monospace;
      font-size: 7.5pt;
      letter-spacing: 0.15em;
      color: #7A7E8A;
      margin-bottom: 2.5mm;
    }

    .toc-heading {
      font-size: 22pt;
      font-weight: 700;
      letter-spacing: -0.02em;
      margin: 0 0 3mm 0;
      color: #111114;
      border-bottom: 1.5px solid #111114;
      padding-bottom: 4mm;
    }

    .toc-note {
      font-size: 8.5pt;
      color: #636775;
      margin: 0 0 8mm 0;
    }

    .toc-list {
      display: flex;
      flex-direction: column;
      gap: 0;
    }

    .toc-item {
      display: flex;
      align-items: baseline;
      gap: 3mm;
      border-bottom: none;
      color: #111114;
    }

    .toc-l1 {
      font-size: 10.6pt;
      font-weight: 700;
      padding: 3.4mm 0 2.6mm 0;
      border-bottom: 1px solid #E2E4E9;
    }

    .toc-l2 {
      font-size: 9.4pt;
      font-weight: 500;
      padding: 2mm 0 2mm 9mm;
      color: #2A2C34;
    }

    .toc-num {
      font-family: "JetBrains Mono", "DejaVu Sans Mono", monospace;
      font-size: 8.2pt;
      color: #7A7E8A;
      min-width: 8mm;
    }

    .toc-text {
      white-space: nowrap;
    }

    .toc-dots {
      flex: 1;
      border-bottom: 1px dotted #CFD3DC;
      transform: translateY(-2.5px);
    }

    .toc-arrow {
      font-family: "JetBrains Mono", "DejaVu Sans Mono", monospace;
      font-size: 8pt;
      color: #7A7E8A;
    }

    .toc-meta {
      margin-top: auto;
      border-top: 1px solid #E2E4E9;
      padding-top: 4mm;
      font-size: 7.8pt;
      color: #6E7280;
      line-height: 1.65;
    }

    /* Main Content */
    .body-content {
      display: block;
    }

    .section-spacer {
      height: 4.5mm;
    }

    .page-break {
      page-break-before: always;
      break-before: page;
    }

    .section-h2 {
      display: flex;
      align-items: baseline;
      gap: 3mm;
      font-size: 13pt;
      font-weight: 700;
      letter-spacing: -0.015em;
      color: #111114;
      margin: 0 0 2.8mm 0;
      padding-bottom: 1.6mm;
      border-bottom: 1.5px solid #111114;
      break-after: avoid;
      page-break-after: avoid;
    }

    .sec-index {
      font-family: "JetBrains Mono", "DejaVu Sans Mono", monospace;
      font-size: 8.8pt;
      font-weight: 600;
      color: #6B7080;
    }

    .body-p {
      margin: 0 0 2.2mm 0;
      color: #25272F;
      font-size: 8.2pt;
      line-height: 1.46;
    }

    .profile-list, .clean-list {
      margin: 0 0 2.5mm 0;
      padding-left: 4.2mm;
    }

    .profile-list li, .clean-list li {
      margin-bottom: 1.6mm;
      color: #22242C;
      font-size: 8pt;
      line-height: 1.44;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    /* Project Cards */
    .project-card {
      border: 1px solid #E2E4E9;
      border-left: 2.5px solid #111114;
      border-radius: 4px;
      padding: 2.7mm 4mm 2.4mm 4mm;
      margin: 0 0 2.9mm 0;
      background: #FFFFFF;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .project-head {
      display: flex;
      align-items: baseline;
      gap: 2.2mm;
      margin-bottom: 1.4mm;
      padding-bottom: 1.1mm;
      border-bottom: 1px solid #ECEEF2;
      break-after: avoid;
      page-break-after: avoid;
    }

    .project-num {
      font-family: "JetBrains Mono", "DejaVu Sans Mono", monospace;
      font-size: 8pt;
      font-weight: 600;
      color: #6B7080;
    }

    .project-head h3 {
      margin: 0;
      font-size: 10.2pt;
      font-weight: 700;
      color: #111114;
      letter-spacing: -0.01em;
    }

    .proj-field {
      margin-bottom: 1.4mm;
    }

    .proj-field p {
      margin: 0;
      font-size: 7.75pt;
      line-height: 1.37;
      color: #24262E;
    }

    .proj-label {
      font-family: "JetBrains Mono", "DejaVu Sans Mono", monospace;
      font-size: 6.2pt;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.09em;
      color: #6E7280;
      margin-bottom: 0.7mm;
    }

    .proj-label-arch {
      margin-top: 0.6mm;
    }

    .stack-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.95mm;
    }

    .tag {
      display: inline-block;
      font-family: "JetBrains Mono", "DejaVu Sans Mono", monospace;
      font-size: 6.4pt;
      font-weight: 500;
      color: #1B1C22;
      background: #F4F5F8;
      border: 1px solid #DFE2E8;
      border-radius: 3px;
      padding: 0.35mm 1.45mm;
      line-height: 1.18;
      white-space: nowrap;
    }

    .proj-bullets {
      margin: 0 0 1.2mm 0;
      padding-left: 3.8mm;
    }

    .proj-bullets li {
      margin-bottom: 0.85mm;
      font-size: 7.35pt;
      line-height: 1.33;
      color: #24262E;
    }

    .proj-bullets li:last-child {
      margin-bottom: 0;
    }

    .proj-link-row {
      margin-top: 1.2mm;
      padding-top: 1.05mm;
      border-top: 1px solid #ECEEF2;
      font-family: "JetBrains Mono", "DejaVu Sans Mono", monospace;
      font-size: 6.8pt;
      color: #464A56;
    }

    .proj-label-inline {
      text-transform: uppercase;
      letter-spacing: 0.08em;
      font-size: 6.3pt;
      color: #7A7E8A;
      margin-right: 1.5mm;
    }

    /* Achievements */
    .achievements-list {
      list-style: none;
      margin: 0 0 2mm 0;
      padding: 0;
    }

    .achievements-list li {
      border-left: 2px solid #C9CDD6;
      padding: 1.2mm 0 1.2mm 3.6mm;
      margin-bottom: 2mm;
      font-size: 8.15pt;
      line-height: 1.44;
      color: #24262E;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    /* Stack Grid */
    .stack-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2.5mm;
      margin-top: 1.5mm;
    }

    .stack-cat {
      border: 1px solid #E2E4E9;
      border-radius: 4px;
      padding: 2.5mm 3.2mm;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .stack-cat-wide {
      grid-column: 1 / -1;
      background: #FAFBFD;
    }

    .stack-cat h4 {
      margin: 0 0 1.5mm 0;
      font-family: "JetBrains Mono", "DejaVu Sans Mono", monospace;
      font-size: 6.7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: #555966;
    }

    .math-line {
      margin: 0;
      font-family: "JetBrains Mono", "DejaVu Sans Mono", monospace;
      font-size: 7.3pt;
      line-height: 1.5;
      color: #1B1C22;
    }
  </style>
</head>
<body>
  ${titleHtml}
  ${tocHtml}
  <main class="body-content">
    ${bodyHtml}
  </main>
</body>
</html>`;
}

async function main() {
  const md = fs.readFileSync(MD_PATH, 'utf8');
  const html = buildHtml(md);

  const tmpHtml = path.join(ROOT, '.cv_build_tmp.html');
  fs.writeFileSync(tmpHtml, html, 'utf8');

  const execPath = '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell';
  const browser = await chromium.launch({
    headless: true,
    executablePath: fs.existsSync(execPath) ? execPath : undefined,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  try {
    const page = await browser.newPage();
    await page.goto(`file://${tmpHtml}`, { waitUntil: 'networkidle' });
    await page.emulateMedia({ media: 'print' });

    fs.mkdirSync(path.dirname(OUT_PDF), { recursive: true });
    await page.pdf({
      path: OUT_PDF,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    });

    const stat = fs.statSync(OUT_PDF);
    console.log(`Generated ${OUT_PDF} (${stat.size} bytes)`);
  } finally {
    await browser.close();
    if (fs.existsSync(tmpHtml)) fs.unlinkSync(tmpHtml);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
