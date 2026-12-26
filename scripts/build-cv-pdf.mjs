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
  const codeTokens = [];
  let text = raw.replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeTokens.length;
    codeTokens.push(`<code>${escapeHtml(code)}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });

  text = escapeHtml(text);

  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const isInternal = url.startsWith('#');
    const attrs = isInternal ? '' : ' target="_blank" rel="noopener noreferrer"';
    return `<a href="${url}"${attrs}>${label}</a>`;
  });

  text = text.replace(/(^|[\s(>])(https?:\/\/[^\s<)]+)/g, (_, prefix, url) => {
    const clean = url.replace(/[.,;:]$/, '');
    const trail = url.slice(clean.length);
    return `${prefix}<a href="${clean}" target="_blank" rel="noopener noreferrer">${clean}</a>${trail}`;
  });

  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  text = text.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeTokens[Number(i)]);
  return text;
}

function parseSections(md) {
  const parts = md.split(/\n---\n/).map((p) => p.trim()).filter(Boolean);
  return {
    titleBlock: parts[0] ?? '',
    tocBlock: parts[1] ?? '',
    bodyBlocks: parts.slice(2),
  };
}

function renderTitlePage(block) {
  const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
  const h1 = (lines.find((l) => l.startsWith('# ')) ?? '# ALEZ').replace(/^#\s+/, '').trim();
  const roleLine = (lines.find((l) => l.startsWith('**') && l.endsWith('**')) ?? '')
    .replace(/^\*\*|\*\*$/g, '')
    .trim();
  const summaryLines = lines.filter(
    (l) => !l.startsWith('#') && !l.startsWith('**') && !l.startsWith('- '),
  );
  const contactLines = lines.filter((l) => l.startsWith('- ')).map((l) => l.slice(2).trim());

  const contactsHtml = contactLines
    .map((item) => {
      const m = item.match(/^\*\*([^:]+):\*\*\s*(.+)$/);
      if (!m) return `<div class="contact-row"><span>${renderInline(item)}</span></div>`;
      return `
        <div class="contact-row">
          <span class="contact-label">${escapeHtml(m[1])}</span>
          <span class="contact-value">${renderInline(m[2])}</span>
        </div>`;
    })
    .join('\n');

  return `
  <section class="title-page">
    <div class="title-top-rule"></div>
    <div class="title-body">
      <div class="title-kicker">ПОРТФОЛИО</div>
      <h1 class="brand">${escapeHtml(h1)}</h1>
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
      items.push({ level: 1, num: `${topMatch[1]}.`, title: topMatch[2], href: topMatch[3] });
      continue;
    }
    const subMatch = raw.match(/^\s+-\s+\[([^\]]+)\]\((#[^)]+)\)/);
    if (subMatch) {
      const parts = subMatch[1].match(/^(\d+\.\d+\.)\s*(.+)$/);
      items.push({
        level: 2,
        num: parts ? parts[1] : '',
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
          <span class="toc-num">${escapeHtml(item.num)}</span>
          <span class="toc-text">${escapeHtml(item.title)}</span>
          <span class="toc-dots"></span>
        </a>`;
      }
      return `
        <a class="toc-item toc-l2" href="${item.href}">
          <span class="toc-num">${escapeHtml(item.num)}</span>
          <span class="toc-text">${escapeHtml(item.title)}</span>
          <span class="toc-dots"></span>
        </a>`;
    })
    .join('\n');

  return `
  <section class="toc-page">
    <h2 class="toc-heading">Оглавление</h2>
    <nav class="toc-list" aria-label="Оглавление">
      ${tocHtml}
    </nav>
  </section>`;
}

function renderBodyMarkdown(blocks) {
  const joined = blocks.join('\n\n');
  const lines = joined.split('\n');
  const out = [];
  let pendingId = null;
  let inList = false;
  let inSubList = false;
  let inProject = false;
  let inMetaTable = false;
  let inStackTable = false;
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

  const closeMetaTable = () => {
    if (inMetaTable) {
      out.push('</tbody></table>');
      inMetaTable = false;
    }
  };

  const closeProject = () => {
    closeList();
    closeMetaTable();
    if (inProject) {
      out.push('</section>');
      inProject = false;
    }
  };

  const flushStackRow = () => {
    if (!stackCategoryTitle) return;
    const raw = stackCategoryLines.join(' ').trim();
    const isMath = /Математический/i.test(stackCategoryTitle);
    const rowCls = isMath ? 'stack-row stack-row-math' : 'stack-row';
    out.push(
      `<tr class="${rowCls}"><th>${escapeHtml(stackCategoryTitle)}</th><td>${escapeHtml(raw)}</td></tr>`,
    );
    stackCategoryTitle = null;
    stackCategoryLines = [];
  };

  const closeStackTable = () => {
    flushStackRow();
    if (inStackTable) {
      out.push('</tbody></table>');
      inStackTable = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed) continue;

    const anchorMatch = trimmed.match(/^<a\s+id="([^"]+)"><\/a>$/);
    if (anchorMatch) {
      pendingId = anchorMatch[1];
      continue;
    }

    if (trimmed.startsWith('## ')) {
      closeProject();
      closeStackTable();
      closeList();
      const title = trimmed.slice(3).trim();
      const idAttr = pendingId ? ` id="${pendingId}"` : '';
      currentSec = pendingId || title;
      pendingId = null;

      if (currentSec === 'sec-achievements') {
        out.push('<div class="page-break"></div>');
      } else if (currentSec === 'sec-projects' || currentSec === 'sec-stack') {
        out.push('<div class="section-spacer"></div>');
      }

      out.push(`<h2${idAttr} class="section-h2">${escapeHtml(title)}</h2>`);

      if (currentSec === 'sec-stack') {
        out.push('<table class="stack-table"><tbody>');
        inStackTable = true;
      }
      continue;
    }

    if (trimmed.startsWith('### ')) {
      const title = trimmed.slice(4).trim();
      if (currentSec === 'sec-stack') {
        flushStackRow();
        stackCategoryTitle = title;
        pendingId = null;
        continue;
      }
      closeProject();
      const idAttr = pendingId ? ` id="${pendingId}"` : '';
      pendingId = null;
      out.push(`<section${idAttr} class="project-block">`);
      out.push(`<h3 class="project-title">${escapeHtml(title)}</h3>`);
      inProject = true;
      continue;
    }

    if (inStackTable && stackCategoryTitle) {
      stackCategoryLines.push(trimmed);
      continue;
    }

    // Nested bullet inside project block
    if (raw.startsWith('  - ')) {
      closeMetaTable();
      const content = raw.slice(4).trim();
      if (!inSubList) {
        out.push('<ul class="proj-list">');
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

      if (inProject) {
        const kvMatch = content.match(/^\*\*(Назначение|Технологии|Ссылка):\*\*\s*(.+)$/);
        if (kvMatch) {
          closeList();
          if (!inMetaTable) {
            out.push('<table class="meta-table"><tbody>');
            inMetaTable = true;
          }
          const isLink = kvMatch[1] === 'Ссылка';
          const tdCls = isLink ? ' class="meta-link"' : kvMatch[1] === 'Технологии' ? ' class="meta-tech"' : '';
          out.push(
            `<tr><th>${escapeHtml(kvMatch[1])}</th><td${tdCls}>${renderInline(kvMatch[2])}</td></tr>`,
          );
          continue;
        }
        if (/^\*\*Архитектура и ключевые инженерные решения:\*\*$/.test(content)) {
          closeList();
          closeMetaTable();
          out.push('<div class="proj-subhead">Архитектура и ключевые инженерные решения</div>');
          continue;
        }
      }

      closeMetaTable();
      if (!inList) {
        const ulCls =
          currentSec === 'sec-achievements'
            ? 'class="achievements-list"'
            : currentSec === 'sec-profile'
              ? 'class="formal-list"'
              : 'class="formal-list"';
        out.push(`<ul ${ulCls}>`);
        inList = true;
      }
      out.push(`<li>${renderInline(content)}</li>`);
      continue;
    }

    closeList();
    closeMetaTable();
    out.push(`<p class="body-p">${renderInline(trimmed)}</p>`);
  }

  closeProject();
  closeStackTable();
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
  <title>ALEZ — Портфолио</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Unbounded:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
    rel="stylesheet"
  />
  <style>
    @page {
      size: A4 portrait;
      margin: 15mm 18mm 18mm 18mm;
      @bottom-center {
        content: counter(page);
        font-family: "Manrope", "Noto Sans", "DejaVu Sans", sans-serif;
        font-size: 8.5pt;
        color: #6B7080;
      }
    }

    @page :first {
      margin: 20mm 22mm;
      @bottom-center {
        content: none;
      }
    }

    * {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      padding: 0;
      background: #FFFFFF;
      color: #141519;
      font-family: "Manrope", "Noto Sans", "DejaVu Sans", sans-serif;
      font-size: 8.6pt;
      line-height: 1.48;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    a {
      color: #141519;
      text-decoration: none;
      border-bottom: 1px solid #C8CCD4;
    }

    code {
      font-family: "JetBrains Mono", "DejaVu Sans Mono", monospace;
      font-size: 7.45pt;
      color: #1C1E24;
      background: #F5F6F8;
      padding: 0.4px 2.5px;
      border-radius: 2px;
    }

    /* ================= Page 1: Title Page ================= */
    .title-page {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 256mm;
      page-break-after: always;
      break-after: page;
    }

    .title-top-rule {
      width: 100%;
      height: 1.5px;
      background: #141519;
    }

    .title-body {
      margin: auto 0;
    }

    .title-kicker {
      font-family: "Unbounded", "Manrope", sans-serif;
      font-size: 8.5pt;
      font-weight: 500;
      letter-spacing: 0.16em;
      color: #5C606C;
      margin-bottom: 10mm;
    }

    .brand {
      font-family: "Unbounded", "Manrope", sans-serif;
      font-size: 46pt;
      font-weight: 800;
      letter-spacing: 0.14em;
      line-height: 1;
      margin: 0;
      color: #141519;
    }

    .role {
      font-family: "Unbounded", "Manrope", sans-serif;
      font-size: 11pt;
      font-weight: 500;
      color: #3D404A;
      margin-top: 6mm;
      letter-spacing: 0.03em;
    }

    .title-divider {
      width: 24mm;
      height: 1.25px;
      background: #141519;
      margin: 9mm 0;
    }

    .title-summary {
      max-width: 156mm;
      font-size: 10pt;
      line-height: 1.7;
      color: #24262E;
      margin: 0;
      text-align: left;
    }

    .title-footer {
      border-top: 1px solid #D8DCE3;
      padding-top: 6mm;
    }

    .contact-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4mm 12mm;
    }

    .contact-row {
      display: flex;
      flex-direction: column;
      gap: 1.2mm;
    }

    .contact-label {
      font-family: "Unbounded", "Manrope", sans-serif;
      font-size: 6.4pt;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: #6B7080;
    }

    .contact-value {
      font-size: 9pt;
      font-weight: 500;
      color: #141519;
    }

    .contact-value a {
      border-bottom: 1px solid #CDD1DA;
    }

    /* ================= Page 2: TOC ================= */
    .toc-page {
      min-height: 256mm;
      page-break-after: always;
      break-after: page;
      padding-top: 6mm;
    }

    .toc-heading {
      font-family: "Unbounded", "Manrope", sans-serif;
      font-size: 17pt;
      font-weight: 700;
      letter-spacing: 0.01em;
      margin: 0 0 8mm 0;
      padding-bottom: 3.5mm;
      color: #141519;
      border-bottom: 1.25px solid #141519;
    }

    .toc-list {
      display: flex;
      flex-direction: column;
    }

    .toc-item {
      display: flex;
      align-items: baseline;
      gap: 3mm;
      border-bottom: none;
      color: #141519;
    }

    .toc-l1 {
      font-size: 10.2pt;
      font-weight: 700;
      padding: 3.6mm 0 2.6mm 0;
      border-bottom: 1px solid #E3E6EC;
    }

    .toc-l2 {
      font-size: 9.2pt;
      font-weight: 500;
      padding: 2.2mm 0 2.2mm 8mm;
      color: #2A2D35;
    }

    .toc-num {
      font-family: "Unbounded", "Manrope", sans-serif;
      font-size: 7.4pt;
      font-weight: 500;
      color: #5C606C;
      min-width: 9mm;
    }

    .toc-text {
      white-space: nowrap;
    }

    .toc-dots {
      flex: 1;
      border-bottom: 1px dotted #CED2DB;
      transform: translateY(-2.5px);
    }

    /* ================= Formal Content ================= */
    .section-spacer {
      height: 5.5mm;
    }

    .page-break {
      page-break-before: always;
      break-before: page;
    }

    .section-h2 {
      font-family: "Unbounded", "Manrope", sans-serif;
      font-size: 11.8pt;
      font-weight: 700;
      letter-spacing: 0.01em;
      color: #141519;
      margin: 0 0 3.5mm 0;
      padding-bottom: 2mm;
      border-bottom: 1.25px solid #141519;
      break-after: avoid;
      page-break-after: avoid;
    }

    .body-p {
      margin: 0 0 2.6mm 0;
      color: #23252C;
      font-size: 8.4pt;
      line-height: 1.5;
      text-align: justify;
    }

    .formal-list {
      margin: 0 0 2.6mm 0;
      padding-left: 4.5mm;
    }

    .formal-list li {
      margin-bottom: 1.6mm;
      color: #23252C;
      font-size: 8.15pt;
      line-height: 1.46;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    /* Formal Project Entries (NO cards, NO thick side bars, NO pill clouds) */
    .project-block {
      padding: 0 0 2.6mm 0;
      margin: 0 0 3mm 0;
      border-bottom: 1px solid #DCDEE5;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .project-block:last-of-type {
      border-bottom: none;
      margin-bottom: 0;
    }

    .project-title {
      font-family: "Unbounded", "Manrope", sans-serif;
      font-size: 9.5pt;
      font-weight: 700;
      letter-spacing: 0.01em;
      color: #141519;
      margin: 0 0 1.4mm 0;
      break-after: avoid;
      page-break-after: avoid;
    }

    .meta-table {
      width: 100%;
      border-collapse: collapse;
      margin: 0 0 1.6mm 0;
      font-size: 7.75pt;
      line-height: 1.37;
    }

    .meta-table tr {
      border-top: 0.75px solid #ECEDF1;
    }

    .meta-table tr:last-child {
      border-bottom: 0.75px solid #ECEDF1;
    }

    .meta-table th {
      width: 26mm;
      text-align: left;
      vertical-align: top;
      padding: 1mm 3mm 1mm 0;
      font-family: "Unbounded", "Manrope", sans-serif;
      font-size: 6.1pt;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #636773;
      white-space: nowrap;
    }

    .meta-table td {
      padding: 0.95mm 0;
      vertical-align: top;
      color: #202229;
    }

    .meta-tech {
      font-weight: 500;
      color: #1B1D23;
    }

    .meta-link {
      font-size: 7.45pt;
    }

    .proj-subhead {
      font-size: 7.65pt;
      font-weight: 700;
      color: #1C1E24;
      margin: 1.3mm 0 0.9mm 0;
      break-after: avoid;
      page-break-after: avoid;
    }

    .proj-list {
      margin: 0;
      padding-left: 0;
      list-style: none;
    }

    .proj-list li {
      position: relative;
      padding-left: 3.8mm;
      margin-bottom: 0.8mm;
      font-size: 7.45pt;
      line-height: 1.33;
      color: #23252C;
      text-align: left;
    }

    .proj-list li::before {
      content: "—";
      position: absolute;
      left: 0;
      top: 0;
      color: #6B7080;
    }

    .proj-list li:last-child {
      margin-bottom: 0;
    }

    /* Achievements */
    .achievements-list {
      list-style: none;
      margin: 0 0 3mm 0;
      padding: 0;
    }

    .achievements-list li {
      padding: 2.3mm 0;
      border-bottom: 0.75px solid #E4E6EC;
      font-size: 8.3pt;
      line-height: 1.48;
      color: #202229;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .achievements-list li:last-child {
      border-bottom: 0.75px solid #E4E6EC;
    }

    /* Formal Stack Table */
    .stack-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 1mm;
    }

    .stack-table tr {
      border-bottom: 0.75px solid #E4E6EC;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .stack-table th {
      width: 56mm;
      text-align: left;
      vertical-align: top;
      padding: 2.6mm 4mm 2.6mm 0;
      font-family: "Unbounded", "Manrope", sans-serif;
      font-size: 6.4pt;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #4D515C;
      line-height: 1.45;
    }

    .stack-table td {
      vertical-align: top;
      padding: 2.5mm 0;
      font-size: 8.2pt;
      line-height: 1.5;
      color: #181A20;
    }

    .stack-row-math th {
      padding-top: 3.4mm;
      color: #141519;
    }

    .stack-row-math td {
      padding-top: 3.3mm;
      font-weight: 500;
    }
  </style>
</head>
<body>
  ${titleHtml}
  ${tocHtml}
  <main>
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
    await page.evaluate(() => document.fonts.ready);
    await page.emulateMedia({ media: 'print' });

    const loadedFonts = await page.evaluate(() =>
      [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight}`),
    );
    console.log('Loaded fonts:', [...new Set(loadedFonts)].join(', '));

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
