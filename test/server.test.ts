import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { createServer, Server } from 'node:http';
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../server/app';
import { compareSemver } from '../server/releases';

async function listen(s: Server): Promise<string> {
  await new Promise<void>((r) => s.listen(0, '127.0.0.1', r));
  return `http://127.0.0.1:${(s.address() as any).port}`;
}

async function setup(extra: Partial<Parameters<typeof createApp>[0]> = {}) {
  const root = await mkdtemp(join(tmpdir(), 'nova-web-'));
  const dist = join(root, 'dist');
  await mkdir(join(dist, 'download'), { recursive: true });
  await writeFile(join(dist, 'index.html'), '<h1>home</h1>');
  await writeFile(join(dist, 'download', 'index.html'), '<h1>download</h1>');
  await writeFile(join(dist, '404.html'), '<h1>404</h1>');
  const app = createApp({ distDir: dist, releasesDir: join(root, 'releases'), publishToken: 'secret-token', ...extra });
  const url = await listen(app);
  return { url, close: () => new Promise<void>((r) => { app.closeAllConnections(); app.close(() => r()); }) };
}

async function publish(url: string, version: string, file: string, body: Buffer, token = 'secret-token', channel = 'stable') {
  return fetch(`${url}/api/releases/${version}?file=${file}&channel=${channel}`, {
    method: 'PUT', body: new Uint8Array(body), headers: { Authorization: `Bearer ${token}`, 'x-release-notes': Buffer.from(`Notlar ${version} — ğüş`).toString('base64') },
  });
}

test('semver ordering', () => {
  const v = ['0.4.0', '0.10.0', '0.4.1', '1.0.0-beta.2', '1.0.0', '1.0.0-beta.10'].sort(compareSemver);
  assert.deepEqual(v, ['0.4.0', '0.4.1', '0.10.0', '1.0.0-beta.2', '1.0.0-beta.10', '1.0.0']);
});

test('publish → list → download with server-computed size and SHA-256', async () => {
  const s = await setup();
  try {
    assert.equal((await fetch(`${s.url}/api/releases/latest`)).status, 404);
    const a = randomBytes(5000), b = randomBytes(7000);
    assert.equal((await publish(s.url, '0.4.0', 'NovaClient-Setup-0.4.0.exe', a)).status, 201);
    const res = await publish(s.url, '0.4.1', 'NovaClient-Setup-0.4.1.exe', b);
    assert.equal(res.status, 201);
    const created: any = await res.json();
    assert.equal(created.sha256, createHash('sha256').update(b).digest('hex'));
    assert.equal(created.size, b.length);
    assert.equal(created.notes, 'Notlar 0.4.1 — ğüş');

    const list: any = await (await fetch(`${s.url}/api/releases`)).json();
    assert.deepEqual(list.releases.map((r: any) => r.version), ['0.4.1', '0.4.0']);
    assert.equal(list.latest.version, '0.4.1');

    const latest = await fetch(`${s.url}/download/latest`, { redirect: 'manual' });
    assert.equal(latest.status, 302);
    assert.equal(latest.headers.get('location'), '/download/NovaClient-Setup-0.4.1.exe');

    const dl = await fetch(`${s.url}/download/NovaClient-Setup-0.4.0.exe`);
    assert.equal(dl.status, 200);
    assert.match(dl.headers.get('content-disposition')!, /attachment/);
    assert.equal(dl.headers.get('x-checksum-sha256'), createHash('sha256').update(a).digest('hex'));
    assert.deepEqual(Buffer.from(await dl.arrayBuffer()), a);
  } finally { await s.close(); }
});

test('publishing is protected and validated', async () => {
  const s = await setup();
  try {
    assert.equal((await publish(s.url, '1.0.0', 'a.exe', Buffer.from('x'), 'wrong')).status, 401);
    assert.equal((await publish(s.url, 'not-a-version', 'a.exe', Buffer.from('x'))).status, 400);
    assert.equal((await publish(s.url, '1.0.0', '..%2Fevil.exe', Buffer.from('x'))).status, 400);
    assert.equal((await publish(s.url, '1.0.0', 'a.sh', Buffer.from('x'))).status, 400);
    assert.equal((await publish(s.url, '1.0.0', 'a.exe', Buffer.alloc(0))).status, 400);
    assert.equal((await publish(s.url, '1.0.0', 'a.exe', Buffer.from('x'))).status, 201);
    assert.equal((await publish(s.url, '1.0.0', 'b.exe', Buffer.from('y'))).status, 400, 'duplicate version');
    // beta releases are hidden from the default list
    assert.equal((await publish(s.url, '1.1.0-beta.1', 'beta.exe', Buffer.from('z'), 'secret-token', 'beta')).status, 201);
    const stable: any = await (await fetch(`${s.url}/api/releases/latest`)).json();
    assert.equal(stable.version, '1.0.0');
    const beta: any = await (await fetch(`${s.url}/api/releases/latest?beta=1`)).json();
    assert.equal(beta.version, '1.1.0-beta.1');
    // files outside the manifest are never served
    assert.equal((await fetch(`${s.url}/download/releases.json`)).status, 404);
  } finally { await s.close(); }
});

test('publishing is disabled without a token', async () => {
  const s = await setup({ publishToken: undefined });
  try { assert.equal((await publish(s.url, '1.0.0', 'a.exe', Buffer.from('x'), '')).status, 401); }
  finally { await s.close(); }
});

test('static pages, 404 page, path traversal and security headers', async () => {
  const s = await setup();
  try {
    const home = await fetch(`${s.url}/`);
    assert.equal(await home.text(), '<h1>home</h1>');
    assert.match(home.headers.get('content-security-policy')!, /frame-ancestors 'none'/);
    assert.equal(home.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(await (await fetch(`${s.url}/download`)).text(), '<h1>download</h1>');
    const missing = await fetch(`${s.url}/nope`);
    assert.equal(missing.status, 404);
    assert.equal(await missing.text(), '<h1>404</h1>');
    assert.equal((await fetch(`${s.url}/..%2f..%2fetc%2fpasswd`)).status, 404);
  } finally { await s.close(); }
});

test('catalog proxies Modrinth and keeps the CurseForge key server-side', async () => {
  const seen: { url?: string; key?: string } = {};
  const upstream = createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.url!.startsWith('/mr/search')) {
      seen.url = req.url;
      res.end(JSON.stringify({ total_hits: 1, hits: [{ project_id: 'AANobbMI', slug: 'sodium', title: 'Sodium', author: 'jellysquid3', description: 'Fast', icon_url: 'https://cdn.modrinth.com/x.png', downloads: 1000, follows: 5, project_type: 'mod', categories: ['fabric', 'optimization'], display_categories: ['fabric', 'optimization'], versions: ['1.20.1', '1.21.1', '1.21.4', 'b1.7.3'], date_modified: '2026-01-01' }] }));
    } else if (req.url!.startsWith('/cf/mods/search')) {
      seen.key = req.headers['x-api-key'] as string;
      res.end(JSON.stringify({ pagination: { totalCount: 1 }, data: [{ id: 238222, name: 'JEI', summary: 'Items', authors: [{ name: 'mezz' }], logo: { thumbnailUrl: 'https://media.forgecdn.net/a.png' }, downloadCount: 5e8, categories: [{ name: 'API' }], latestFilesIndexes: [{ gameVersion: '1.21.1', modLoader: 6 }], dateModified: '2026-01-01', links: { websiteUrl: 'https://www.curseforge.com/minecraft/mc-mods/jei' } }] }));
    } else { res.statusCode = 404; res.end('{}'); }
  });
  const up = await listen(upstream);
  const s = await setup({ modrinthBase: `${up}/mr`, curseforgeBase: `${up}/cf`, curseforgeKey: 'CF-SECRET' });
  try {
    const mr: any = await (await fetch(`${s.url}/api/catalog?source=modrinth&kind=mod&q=sodium&loader=fabric&version=1.21.4&sort=downloads`)).json();
    assert.equal(mr.items[0].title, 'Sodium');
    assert.deepEqual(mr.items[0].loaders, ['fabric']);
    assert.deepEqual(mr.items[0].categories, ['optimization']);
    assert.equal(mr.items[0].url, 'https://modrinth.com/mod/sodium');
    const facets = JSON.parse(new URL(seen.url!, 'http://x').searchParams.get('facets')!);
    assert.deepEqual(facets, [['project_type:mod'], ['versions:1.21.4'], ['categories:fabric']]);

    const cf: any = await (await fetch(`${s.url}/api/catalog?source=curseforge&kind=mod&q=jei`)).json();
    assert.equal(cf.items[0].title, 'JEI');
    assert.deepEqual(cf.items[0].loaders, ['neoforge']);
    assert.equal(seen.key, 'CF-SECRET');
    const cfg: any = await (await fetch(`${s.url}/api/config`)).json();
    assert.equal(cfg.curseforge, true);
    assert.doesNotMatch(JSON.stringify(cf) + JSON.stringify(cfg), /CF-SECRET/);
  } finally { await s.close(); upstream.close(); }
});

test('CurseForge without a key returns a clear 503', async () => {
  const s = await setup();
  try {
    const r = await fetch(`${s.url}/api/catalog?source=curseforge&kind=mod`);
    assert.equal(r.status, 503);
    assert.match(((await r.json()) as any).error, /CURSEFORGE_API_KEY/);
  } finally { await s.close(); }
});
