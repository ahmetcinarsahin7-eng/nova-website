import { renderToString } from 'react-dom/server';
import { App, META } from './App';
import { matchRoute, Router } from './router';
import { site } from './site.config';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Prerender one route into a complete, crawlable HTML document. */
export function renderPage(path: string, assets: { js: string; css: string }): string {
  const route = matchRoute(path);
  const meta = META[route];
  const body = renderToString(<Router initialPath={path}><App /></Router>);
  const canonical = route === '404' ? '' : `${site.url}${route === '/' ? '/' : route}`;
  const ld = route === '/' ? `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: site.name, operatingSystem: 'Windows 10, Windows 11',
    applicationCategory: 'GameApplication', description: site.description, url: site.url, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  }).replace(/</g, '\\u003c')}</script>` : '';
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
${canonical ? `<link rel="canonical" href="${canonical}">` : '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="#07040d">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
${canonical ? `<meta property="og:url" content="${canonical}">` : ''}
<meta property="og:image" content="${site.url}/og-image.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="${assets.css}" as="style">
<link rel="stylesheet" href="${assets.css}">
${ld}
</head>
<body>
<div id="root">${body}</div>
<script src="${assets.js}" defer></script>
</body>
</html>
`;
}
