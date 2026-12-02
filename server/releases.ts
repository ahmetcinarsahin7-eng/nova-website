import { createHash } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { Release, ReleasesResponse } from '../src/shared/types';

interface Manifest { releases: Omit<Release, 'url'>[] }

export const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const SAFE_FILE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.(exe|zip|msi|blockmap|yml)$/;

export function compareSemver(a: string, b: string): number {
  const [ma, pa] = a.split('-'), [mb, pb] = b.split('-');
  const na = ma.split('.').map(Number), nb = mb.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (na[i] !== nb[i]) return na[i] - nb[i];
  if (pa && !pb) return -1;
  if (!pa && pb) return 1;
  return (pa ?? '').localeCompare(pb ?? '', undefined, { numeric: true });
}

export function isSafeFileName(name: string): boolean {
  return SAFE_FILE.test(name) && !name.includes('..');
}

/**
 * Release files live in one directory next to releases.json. Every entry's
 * size and SHA-256 are computed by the server while the file is written, so
 * what the site shows always matches the bytes it serves.
 */
export class ReleaseStore {
  private manifestPath: string;
  private lock: Promise<unknown> = Promise.resolve();

  constructor(readonly dir: string) {
    this.manifestPath = join(dir, 'releases.json');
  }

  private async read(): Promise<Manifest> {
    try {
      return JSON.parse(await readFile(this.manifestPath, 'utf8')) as Manifest;
    } catch (e: any) {
      if (e.code === 'ENOENT') return { releases: [] };
      throw e;
    }
  }

  async list(includeBeta = false): Promise<ReleasesResponse> {
    const m = await this.read();
    const releases = m.releases
      .filter((r) => includeBeta || r.channel === 'stable')
      .sort((a, b) => compareSemver(b.version, a.version))
      .map((r) => ({ ...r, url: `/download/${encodeURIComponent(r.file)}` }));
    return { latest: releases[0] ?? null, releases };
  }

  async filePath(name: string): Promise<string | undefined> {
    if (!isSafeFileName(name)) return undefined;
    const m = await this.read();
    if (!m.releases.some((r) => r.file === name)) return undefined;
    const p = join(this.dir, name);
    try { await stat(p); return p; } catch { return undefined; }
  }

  /** Stream a new release file in, hashing as it is written. */
  async publish(input: { version: string; file: string; notes: string; channel: 'stable' | 'beta'; body: Readable; date?: string }): Promise<Release> {
    if (!SEMVER.test(input.version)) throw new PublishError('Geçersiz sürüm numarası (ör. 1.2.3).');
    if (!isSafeFileName(input.file)) throw new PublishError('Geçersiz dosya adı.');
    await mkdir(this.dir, { recursive: true });
    const tmp = join(this.dir, `.upload-${process.pid}-${Date.now()}`);
    const hash = createHash('sha256');
    let size = 0;
    try {
      await pipeline(input.body, new Transform({ transform(c, _e, cb) { hash.update(c); size += c.length; cb(null, c); } }), createWriteStream(tmp));
      if (size === 0) throw new PublishError('Dosya boş.');
    } catch (e) {
      await rm(tmp, { force: true });
      throw e;
    }
    const entry = {
      version: input.version, date: input.date ?? new Date().toISOString(), file: input.file,
      size, sha256: hash.digest('hex'), notes: input.notes.slice(0, 20000), channel: input.channel,
    };
    // Serialize manifest updates.
    const run = this.lock.then(async () => {
      const m = await this.read();
      if (m.releases.some((r) => r.version === entry.version)) throw new PublishError(`${entry.version} zaten yayınlanmış.`);
      await rename(tmp, join(this.dir, entry.file));
      m.releases.push(entry);
      const t = this.manifestPath + '.tmp';
      await writeFile(t, JSON.stringify(m, null, 2));
      await rename(t, this.manifestPath);
    });
    this.lock = run.catch(() => {});
    try { await run; } catch (e) { await rm(tmp, { force: true }); throw e; }
    return { ...entry, url: `/download/${encodeURIComponent(entry.file)}` };
  }
}

export class PublishError extends Error {}
