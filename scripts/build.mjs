// Production build: client bundle (hashed), Tailwind CSS (hashed), prerendered HTML for every route,
// sitemap.xml, robots.txt and the web manifest. Output: dist/
import { build } from 'esbuild';
import { compile } from 'tailwindcss';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const SITE_URL = (process.env.SITE_URL || process.env.URL || 'https://novaclient.example').replace(/\/$/, '');
const define = { 'process.env.SITE_URL': JSON.stringify(SITE_URL), 'process.env.NODE_ENV': '"production"' };
const t0 = Date.now();

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/assets', { recursive: true });
cpSync('public', 'dist', { recursive: true });

// 1) client bundle
const client = await build({
  entryPoints: { app: 'src/entry-client.tsx' }, bundle: true, minify: true, format: 'esm', target: ['chrome110', 'firefox115', 'safari16'],
  outdir: 'dist/assets', entryNames: '[name]-[hash]', jsx: 'automatic', define, metafile: true, legalComments: 'none', logLevel: 'warning',
});
const js = '/' + Object.keys(client.metafile.outputs).find((f) => f.endsWith('.js')).replace(/^dist\//, '');

// 2) Tailwind v4: scan sources for class candidates and compile
const files = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : /\.(tsx?|html)$/.test(f) ? [p] : []; });
const candidates = new Set();
for (const f of files('src')) for (const tok of readFileSync(f, 'utf8').split(/[\s"'`{}()<>,;]+/)) if (tok && tok.length < 120) candidates.add(tok);
const twDir = dirname(require.resolve('tailwindcss/package.json'));
const compiler = await compile(readFileSync('src/styles.css', 'utf8'), {
  base: process.cwd(),
  loadStylesheet: async (id, base) => {
    const p = id === 'tailwindcss' ? join(twDir, 'index.css') : id.startsWith('tailwindcss/') ? join(twDir, id.slice(12)) : join(base, id);
    return { path: p, base: dirname(p), content: readFileSync(p.endsWith('.css') ? p : p + '.css', 'utf8') };
  },
});
const cssRaw = compiler.build([...candidates]);
const cssMin = (await build({ stdin: { contents: cssRaw, loader: 'css' }, minify: true, write: false, target: ['chrome110', 'safari16'], logLevel: 'warning' })).outputFiles[0].text;
const cssName = `assets/app-${createHash('sha256').update(cssMin).digest('hex').slice(0, 8).toUpperCase()}.css`;
writeFileSync(join('dist', cssName), cssMin);
const css = '/' + cssName;

// 3) prerender every route with React on the server
mkdirSync('.build', { recursive: true });
await build({ entryPoints: ['src/entry-server.tsx'], bundle: true, platform: 'node', format: 'esm', outfile: '.build/ssr.mjs', jsx: 'automatic', define, logLevel: 'warning',
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" } });
const { renderPage } = await import(pathToFileURL(join(process.cwd(), '.build/ssr.mjs')).href + `?t=${Date.now()}`);
const routes = ['/', '/features', '/resources', '/download', '/support'];
for (const r of routes) {
  const out = r === '/' ? 'dist/index.html' : `dist${r}/index.html`;
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, renderPage(r, { js, css }));
}
writeFileSync('dist/404.html', renderPage('/404', { js, css }));
rmSync('.build', { recursive: true, force: true });

// 4) SEO files
const today = new Date().toISOString().slice(0, 10);
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((r) => `  <url><loc>${SITE_URL}${r}</loc><lastmod>${today}</lastmod><priority>${r === '/' ? '1.0' : r === '/download' ? '0.9' : '0.7'}</priority></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
writeFileSync('dist/site.webmanifest', JSON.stringify({ name: 'NOVA CLIENT', short_name: 'NOVA', start_url: '/', display: 'standalone', background_color: '#07040d', theme_color: '#07040d', icons: [{ src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/logo.svg', sizes: 'any', type: 'image/svg+xml' }] }, null, 2));

const kb = (p) => (statSync(join('dist', p)).size / 1024).toFixed(1) + ' KB';
console.log(`✓ build ${Date.now() - t0} ms  ·  ${js} ${kb(js)}  ·  ${css} ${kb(css)}  ·  ${routes.length} sayfa + 404 prerender`);
