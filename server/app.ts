import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createServer, IncomingMessage, Server, ServerResponse } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { timingSafeEqual } from 'node:crypto';
import { CurseForgeCatalog, ModrinthCatalog, parseCatalogQuery, UpstreamError } from './catalog';
import { PublishError, ReleaseStore } from './releases';

export interface AppOptions {
  distDir: string;
  releasesDir: string;
  publishToken?: string;
  curseforgeKey?: string;
  modrinthBase?: string;
  curseforgeBase?: string;
}

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.ico': 'image/x-icon',
  '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json',
};

const CSP = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://cdn.modrinth.com https://media.forgecdn.net", "connect-src 'self'",
  "font-src 'self'", "object-src 'none'", "base-uri 'self'", "frame-ancestors 'none'", "form-action 'self'",
].join('; ');

function json(res: ServerResponse, status: number, body: unknown, cache = 'no-store') {
  const data = JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache, 'Content-Length': Buffer.byteLength(data) });
  res.end(data);
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Fixed-window rate limiter per client IP. */
function limiter(perMinute: number) {
  const hits = new Map<string, { n: number; reset: number }>();
  return (ip: string) => {
    const now = Date.now();
    const h = hits.get(ip);
    if (!h || now > h.reset) { hits.set(ip, { n: 1, reset: now + 60_000 }); if (hits.size > 10_000) hits.clear(); return true; }
    return ++h.n <= perMinute;
  };
}

export function createApp(opts: AppOptions): Server {
  const store = new ReleaseStore(opts.releasesDir);
  const modrinth = new ModrinthCatalog(opts.modrinthBase);
  const curseforge = new CurseForgeCatalog(opts.curseforgeKey, opts.curseforgeBase);
  const allowCatalog = limiter(90);
  const dist = normalize(opts.distDir + sep);

  async function sendFile(res: ServerResponse, path: string, status = 200, headers: Record<string, string> = {}) {
    const s = await stat(path);
    res.writeHead(status, { 'Content-Type': MIME[extname(path)] ?? 'application/octet-stream', 'Content-Length': s.size, ...headers });
    createReadStream(path).pipe(res);
  }

  async function serveStatic(req: IncomingMessage, res: ServerResponse, pathname: string) {
    let rel = decodeURIComponent(pathname);
    const candidates = [rel, join(rel, 'index.html'), rel.replace(/\/$/, '') + '.html'];
    for (const c of candidates) {
      const p = normalize(join(dist, c));
      if (!p.startsWith(dist)) break;
      try {
        if ((await stat(p)).isFile()) {
          const html = p.endsWith('.html');
          return sendFile(res, p, 200, { 'Cache-Control': html ? 'no-cache' : 'public, max-age=3600' });
        }
      } catch { /* try next */ }
    }
    void req;
    try { await sendFile(res, join(dist, '404.html'), 404, { 'Cache-Control': 'no-cache' }); }
    catch { res.writeHead(404).end('Not found'); }
  }

  return createServer(async (req, res) => {
    res.setHeader('Content-Security-Policy', CSP);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    const url = new URL(req.url ?? '/', 'http://localhost');
    const path = url.pathname;
    const ip = (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0].trim() || req.socket.remoteAddress || '?';
    try {
      // ---------- API ----------
      if (path === '/api/health') return json(res, 200, { ok: true });
      if (path === '/api/config' && req.method === 'GET') return json(res, 200, { curseforge: curseforge.enabled }, 'public, max-age=300');
      if (path === '/api/releases' && req.method === 'GET') return json(res, 200, await store.list(url.searchParams.get('beta') === '1'), 'public, max-age=60');
      if (path === '/api/releases/latest' && req.method === 'GET') {
        const { latest } = await store.list(url.searchParams.get('beta') === '1');
        return latest ? json(res, 200, latest, 'public, max-age=60') : json(res, 404, { code: 'NO_RELEASE', error: 'Henüz yayınlanmış bir sürüm yok.' });
      }
      const pub = path.match(/^\/api\/releases\/([^/]+)$/);
      if (pub && req.method === 'PUT') {
        const auth = req.headers.authorization ?? '';
        if (!opts.publishToken || !safeEqual(auth, `Bearer ${opts.publishToken}`)) return json(res, 401, { code: 'UNAUTHORIZED', error: 'Yetkisiz.' });
        const notesHeader = req.headers['x-release-notes'];
        const notes = typeof notesHeader === 'string' ? Buffer.from(notesHeader, 'base64').toString('utf8') : '';
        const channel = url.searchParams.get('channel') === 'beta' ? 'beta' : 'stable';
        try {
          const r = await store.publish({ version: decodeURIComponent(pub[1]), file: url.searchParams.get('file') ?? '', notes, channel, body: req });
          return json(res, 201, r);
        } catch (e) {
          if (e instanceof PublishError) return json(res, 400, { code: 'BAD_RELEASE', error: e.message });
          throw e;
        }
      }
      if (path === '/api/catalog' && req.method === 'GET') {
        if (!allowCatalog(ip)) return json(res, 429, { code: 'RATE_LIMIT', error: 'Çok fazla istek. Bir dakika sonra tekrar deneyin.' });
        const q = parseCatalogQuery(url.searchParams);
        const source = url.searchParams.get('source') === 'curseforge' ? curseforge : modrinth;
        try {
          return json(res, 200, await source.search(q), 'public, max-age=120');
        } catch (e) {
          if (e instanceof UpstreamError) return json(res, e.status, { code: 'UPSTREAM', error: e.message });
          return json(res, 502, { code: 'UPSTREAM', error: 'Katalog servisine ulaşılamadı.' });
        }
      }
      if (path.startsWith('/api/')) return json(res, 404, { code: 'NOT_FOUND', error: 'Bulunamadı.' });

      // ---------- downloads ----------
      if (path === '/download/latest') {
        const { latest } = await store.list();
        if (!latest) { res.writeHead(302, { Location: '/download' }); return res.end(); }
        res.writeHead(302, { Location: latest.url, 'Cache-Control': 'no-cache' });
        return res.end();
      }
      const dl = path.match(/^\/download\/([^/]+)$/);
      if (dl) {
        const name = decodeURIComponent(dl[1]);
        const file = await store.filePath(name);
        if (file) {
          const rel = (await store.list(true)).releases.find((r) => r.file === name)!;
          return sendFile(res, file, 200, {
            'Content-Type': 'application/octet-stream',
            'Content-Disposition': `attachment; filename="${name}"`,
            'Cache-Control': 'public, max-age=86400, immutable',
            'X-Checksum-SHA256': rel.sha256,
          });
        }
      }

      if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { code: 'METHOD', error: 'İzin verilmeyen yöntem.' });
      return serveStatic(req, res, path);
    } catch (e) {
      console.error(e);
      if (!res.headersSent) json(res, 500, { code: 'SERVER', error: 'Sunucu hatası.' });
      else res.destroy();
    }
  });
}

export async function readText(path: string) { return readFile(path, 'utf8'); }
