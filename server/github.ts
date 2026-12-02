import type { Release, ReleasesResponse } from '../src/shared/types';
import { compareSemver, SEMVER } from './releases';

/**
 * Releases from GitHub Releases (used by the Netlify deployment, where large
 * installers can't be stored). Each release's .exe asset is the download.
 * SHA-256 comes from GitHub's asset digest, or from a "SHA-256: <hex>" line
 * that `npm run publish` writes into the release notes.
 */
export async function githubReleases(repo: string, opts: { token?: string; base?: string; includeBeta?: boolean } = {}): Promise<ReleasesResponse> {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error('GITHUB_REPO "sahip/depo" biçiminde olmalı.');
  const res = await fetch(`${opts.base ?? 'https://api.github.com'}/repos/${repo}/releases?per_page=50`, {
    headers: {
      Accept: 'application/vnd.github+json', 'User-Agent': 'NovaClientWebsite',
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
    },
  });
  if (!res.ok) throw new Error(`GitHub ${res.status} hatası döndürdü.`);
  const list: any[] = await res.json();
  const releases: Release[] = [];
  for (const r of list) {
    if (r.draft) continue;
    const version = String(r.tag_name ?? '').replace(/^v/, '');
    if (!SEMVER.test(version)) continue;
    const asset = (r.assets ?? []).find((a: any) => /\.exe$/i.test(a.name));
    if (!asset) continue;
    const body = String(r.body ?? '');
    const fromDigest = typeof asset.digest === 'string' && asset.digest.startsWith('sha256:') ? asset.digest.slice(7) : undefined;
    const fromBody = body.match(/SHA-?256[:\s]+([a-f0-9]{64})/i)?.[1];
    releases.push({
      version,
      date: r.published_at ?? r.created_at,
      file: asset.name,
      size: asset.size,
      sha256: (fromDigest ?? fromBody ?? '').toLowerCase(),
      notes: body.replace(/\n*SHA-?256[:\s]+[a-f0-9]{64}\s*/i, '').trim(),
      channel: r.prerelease ? 'beta' : 'stable',
      url: asset.browser_download_url,
    });
  }
  const visible = releases.filter((r) => opts.includeBeta || r.channel === 'stable').sort((a, b) => compareSemver(b.version, a.version));
  return { latest: visible[0] ?? null, releases: visible };
}
