import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {
  buildRobotsTxt,
  buildSitemapXml,
  renderRouteHtml,
  SEO_ROUTES,
} from './vite-seo-pages';

const DEFAULT_SITE_URL = 'https://alezhg1.github.io/';

function normalizeSiteUrl(raw?: string): string {
  const trimmed = raw?.trim();
  if (!trimmed) return DEFAULT_SITE_URL;
  return `${trimmed.replace(/\/+$/, '')}/`;
}

export default defineConfig(({command}) => {
  const rawBase = process.env.VITE_BASE_PATH?.trim();
  const base = rawBase
    ? `${rawBase.replace(/\/+$/, '')}/`
    : command === 'build'
      ? './'
      : '/';
  const siteUrl = normalizeSiteUrl(process.env.VITE_SITE_URL);

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'seo-multi-page-generator',
        transformIndexHtml(html: string) {
          if (siteUrl === DEFAULT_SITE_URL) return html;
          return html.replaceAll(DEFAULT_SITE_URL, siteUrl);
        },
        closeBundle(error?: Error): void {
          if (error || command !== 'build') return;
          const distDir = path.resolve(__dirname, 'dist');
          const templatePath = path.join(distDir, 'index.html');
          if (!fs.existsSync(templatePath)) return;

          const templateHtml = fs.readFileSync(templatePath, 'utf8');

          // Generate a real static HTML file for every route (HTTP 200 on GitHub Pages)
          for (const route of SEO_ROUTES) {
            const relDir = route.path.replace(/^\/+|\/+$/g, '');
            const outDir = relDir ? path.join(distDir, relDir) : distDir;
            fs.mkdirSync(outDir, {recursive: true});
            const outHtml = renderRouteHtml(templateHtml, route, siteUrl, base);
            fs.writeFileSync(path.join(outDir, 'index.html'), outHtml, 'utf8');
          }

          const lastmod = new Date().toISOString().slice(0, 10);
          fs.writeFileSync(path.join(distDir, 'robots.txt'), buildRobotsTxt(siteUrl), 'utf8');
          fs.writeFileSync(
            path.join(distDir, 'sitemap.xml'),
            buildSitemapXml(siteUrl, lastmod),
            'utf8',
          );
        },
      },
      {
        name: 'project-assets-manifest',
        resolveId(id: string) {
          if (id === 'virtual:project-assets') {
            return '\0virtual:project-assets';
          }
          return null;
        },
        load(id: string) {
          if (id !== '\0virtual:project-assets') {
            return null;
          }
          const rootDir = path.resolve(__dirname, 'public/assets/project_assets');
          const mediaExtRe = /\.(png|jpe?g|webp|gif|avif|mp4|webm|mov|m4v|ogv)$/i;
          const previewRe = /^preview\.(png|jpe?g|webp|gif|avif|mp4|webm|mov|m4v|ogv)$/i;
          const numberedRe = /^(?:image|video|media)(\d+)\.(png|jpe?g|webp|gif|avif|mp4|webm|mov|m4v|ogv)$/i;
          const manifest: Record<string, {preview: string | null; images: string[]}> = {};

          if (fs.existsSync(rootDir)) {
            for (const entry of fs.readdirSync(rootDir, {withFileTypes: true})) {
              if (!entry.isDirectory()) continue;
              const folderPath = path.join(rootDir, entry.name);
              const files = fs
                .readdirSync(folderPath, {withFileTypes: true})
                .filter((f) => f.isFile() && mediaExtRe.test(f.name))
                .map((f) => f.name);

              const preview = files.find((f) => previewRe.test(f)) ?? null;
              const images = files
                .filter((f) => !previewRe.test(f))
                .sort((a, b) => {
                  const ma = a.match(numberedRe);
                  const mb = b.match(numberedRe);
                  if (ma && mb) return Number(ma[1]) - Number(mb[1]);
                  if (ma) return -1;
                  if (mb) return 1;
                  return a.localeCompare(b, undefined, {numeric: true});
                });

              manifest[entry.name] = {preview, images};
            }
          }

          return `export default ${JSON.stringify(manifest)};`;
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
