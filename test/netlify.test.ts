import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';

const SHA_A = 'a'.repeat(64), SHA_B = 'b'.repeat(64);

test('Netlify functions read releases from GitHub and redirect /download/latest', async () => {
  let auth: string | undefined;
  const gh = createServer((req, res) => {
    auth = req.headers.authorization;
    res.setHeader('Content-Type', 'application/json');
    if (req.url !== '/repos/me/nova-client/releases?per_page=50') { res.statusCode = 404; res.end('{}'); return; }
    res.end(JSON.stringify([
      { tag_name: 'v0.5.0-beta.1', prerelease: true, draft: false, published_at: '2026-12-10T00:00:00Z', body: 'beta', assets: [{ name: 'NovaClient-Setup-0.5.0-beta.1.exe', size: 3, browser_download_url: 'https://github.com/me/nova-client/releases/download/v0.5.0-beta.1/x.exe' }] },
      { tag_name: 'v0.4.1', prerelease: false, draft: false, published_at: '2026-12-02T00:00:00Z', body: `- Dil seçeneği\n\nSHA-256: ${SHA_B}`, assets: [{ name: 'NovaClient-Setup-0.4.1.exe', size: 90_000_000, browser_download_url: 'https://github.com/me/nova-client/releases/download/v0.4.1/NovaClient-Setup-0.4.1.exe' }, { name: 'latest.yml', size: 1, browser_download_url: 'x' }] },
      { tag_name: 'v0.4.0', prerelease: false, draft: false, published_at: '2026-12-01T00:00:00Z', body: 'ilk', assets: [{ name: 'NovaClient-Setup-0.4.0.exe', size: 80_000_000, digest: `sha256:${SHA_A}`, browser_download_url: 'https://github.com/me/nova-client/releases/download/v0.4.0/NovaClient-Setup-0.4.0.exe' }] },
      { tag_name: 'v0.6.0', prerelease: false, draft: true, assets: [{ name: 'draft.exe', size: 1, browser_download_url: 'x' }] },
      { tag_name: 'nightly', prerelease: false, draft: false, assets: [{ name: 'n.exe', size: 1, browser_download_url: 'x' }] },
    ]));
  });
  await new Promise<void>((r) => gh.listen(0, '127.0.0.1', r));
  process.env.GITHUB_API_BASE = `http://127.0.0.1:${(gh.address() as any).port}`;
  process.env.GITHUB_REPO = 'me/nova-client';
  process.env.GITHUB_TOKEN = 'gh-token';
  try {
    const { default: releases } = await import('../netlify/functions/releases.mts');
    const list: any = await (await releases(new Request('https://site/api/releases'))).json();
    assert.deepEqual(list.releases.map((r: any) => r.version), ['0.4.1', '0.4.0'], 'drafts, betas and non-semver tags hidden');
    assert.equal(list.latest.sha256, SHA_B, 'sha from release notes');
    assert.equal(list.latest.notes, '- Dil seçeneği', 'sha line stripped from notes');
    assert.equal(list.releases[1].sha256, SHA_A, 'sha from GitHub asset digest');
    assert.equal(auth, 'Bearer gh-token');

    const beta: any = await (await releases(new Request('https://site/api/releases/latest?beta=1'))).json();
    assert.equal(beta.version, '0.5.0-beta.1');

    const dl = await releases(new Request('https://site/download/latest'));
    assert.equal(dl.status, 302);
    assert.equal(dl.headers.get('location'), 'https://github.com/me/nova-client/releases/download/v0.4.1/NovaClient-Setup-0.4.1.exe');
    assert.match(dl.headers.get('netlify-cdn-cache-control')!, /s-maxage/);

    const { default: cfg } = await import('../netlify/functions/config.mts');
    delete process.env.CURSEFORGE_API_KEY;
    assert.deepEqual(await (await cfg()).json(), { curseforge: false });
  } finally {
    gh.close();
  }
});

test('releases function explains a missing GITHUB_REPO', async () => {
  const saved = process.env.GITHUB_REPO;
  delete process.env.GITHUB_REPO;
  const { default: releases } = await import('../netlify/functions/releases.mts');
  const r = await releases(new Request('https://site/api/releases'));
  assert.equal(r.status, 503);
  process.env.GITHUB_REPO = saved;
});
