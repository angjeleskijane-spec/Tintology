// Post-build step (runs after `vite build`).
//
// The site is a client-rendered SPA, so without this every route is served the same
// dist/index.html and crawlers / link previews see the homepage title on all pages.
// This writes one static HTML file per route (dist/<route>.html) with that page's
// <title>, description, canonical and Open Graph / Twitter tags, and generates
// dist/sitemap.xml from the same list. The React app still boots the same way.
//
// Serving: Cloudflare Pages serves /wrap from wrap.html; the Express server does the
// same via express.static({ extensions: ['html'] }).

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { PAGES, SITE_URL, type PageSeo } from '../src/seo/pages.ts';

const distDir = path.resolve(import.meta.dirname, '..', 'dist');
const template = readFileSync(path.join(distDir, 'index.html'), 'utf8');

const escapeAttr = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeText = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const pageUrl = (page: PageSeo) => (page.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${page.path}`);

// Each pattern must match exactly once in the template, otherwise the build fails:
// a silently skipped tag would ship wrong metadata.
function replaceOnce(html: string, pattern: RegExp, replacement: string, label: string): string {
  const matches = html.match(new RegExp(pattern.source, 'g'));
  if (!matches || matches.length !== 1) {
    throw new Error(`prerender-seo: expected exactly one ${label} in dist/index.html, found ${matches?.length ?? 0}`);
  }
  return html.replace(pattern, replacement);
}

function renderPage(page: PageSeo): string {
  const url = pageUrl(page);
  const title = escapeText(page.title);
  const titleAttr = escapeAttr(page.title);
  const desc = escapeAttr(page.description);
  let html = template;
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`, '<title>');
  html = replaceOnce(html, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${desc}" />`, 'meta description');
  html = replaceOnce(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`, 'canonical');
  html = replaceOnce(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${titleAttr}" />`, 'og:title');
  html = replaceOnce(html, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${desc}" />`, 'og:description');
  html = replaceOnce(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`, 'og:url');
  html = replaceOnce(html, /<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${titleAttr}" />`, 'twitter:title');
  html = replaceOnce(html, /<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${desc}" />`, 'twitter:description');
  return html;
}

for (const page of PAGES) {
  const file = page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`;
  writeFileSync(path.join(distDir, file), renderPage(page));
  console.log(`prerender-seo: dist/${file}  ←  ${page.title}`);
}

const lastmod = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(
  (page) => `  <url>
    <loc>${pageUrl(page)}</loc>
    <lastmod>${lastmod}</lastmod>
    <priority>${page.priority.toFixed(1)}</priority>
  </url>`,
).join('\n')}
</urlset>
`;
writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap);
console.log(`prerender-seo: dist/sitemap.xml (${PAGES.length} URLs)`);
