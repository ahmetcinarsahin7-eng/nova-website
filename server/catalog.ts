import type { CatalogItem, CatalogKind, CatalogResponse } from '../src/shared/types';

export interface CatalogQuery {
  q: string;
  kind: CatalogKind;
  gameVersion?: string;
  loader?: string;
  sort: 'relevance' | 'downloads' | 'newest' | 'updated';
  offset: number;
  limit: number;
}

export class UpstreamError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

const UA = 'NovaClientWebsite/1.0 (nova-client website)';

/** Small TTL cache so popular searches don't hit the upstream APIs repeatedly. */
class Cache<T> {
  private map = new Map<string, { at: number; value: T }>();
  constructor(private ttlMs: number, private max = 500) {}
  get(k: string): T | undefined {
    const e = this.map.get(k);
    if (!e) return undefined;
    if (Date.now() - e.at > this.ttlMs) { this.map.delete(k); return undefined; }
    return e.value;
  }
  set(k: string, value: T) {
    if (this.map.size >= this.max) this.map.delete(this.map.keys().next().value!);
    this.map.set(k, { at: Date.now(), value });
  }
}

// ---------- Modrinth ----------

const MODRINTH_TYPE: Record<CatalogKind, string> = { mod: 'mod', shader: 'shader', resourcepack: 'resourcepack', modpack: 'modpack' };
const MODRINTH_SORT = { relevance: 'relevance', downloads: 'downloads', newest: 'newest', updated: 'updated' } as const;

export class ModrinthCatalog {
  private cache = new Cache<CatalogResponse>(5 * 60_000);
  constructor(private base = 'https://api.modrinth.com/v2') {}

  async search(q: CatalogQuery): Promise<CatalogResponse> {
    const facets: string[][] = [[`project_type:${MODRINTH_TYPE[q.kind]}`]];
    if (q.gameVersion) facets.push([`versions:${q.gameVersion}`]);
    if (q.loader && (q.kind === 'mod' || q.kind === 'modpack')) facets.push([`categories:${q.loader}`]);
    const params = new URLSearchParams({
      query: q.q, facets: JSON.stringify(facets), index: MODRINTH_SORT[q.sort], offset: String(q.offset), limit: String(q.limit),
    });
    const url = `${this.base}/search?${params}`;
    const hit = this.cache.get(url);
    if (hit) return hit;
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
    if (!res.ok) throw new UpstreamError(502, `Modrinth ${res.status} hatası döndürdü.`);
    const data: any = await res.json();
    const items: CatalogItem[] = (data.hits ?? []).map((h: any) => ({
      id: h.project_id, source: 'modrinth', title: h.title, author: h.author, summary: h.description ?? '',
      iconUrl: h.icon_url || undefined, downloads: h.downloads ?? 0, follows: h.follows,
      categories: (h.display_categories ?? h.categories ?? []).filter((c: string) => !LOADERS.has(c)),
      gameVersions: latestVersions(h.versions ?? []), loaders: (h.categories ?? []).filter((c: string) => LOADERS.has(c)),
      updated: h.date_modified, url: `https://modrinth.com/${h.project_type}/${h.slug}`,
    }));
    const out = { items, total: data.total_hits ?? items.length, offset: q.offset, limit: q.limit };
    this.cache.set(url, out);
    return out;
  }
}

const LOADERS = new Set(['fabric', 'forge', 'neoforge', 'quilt', 'iris', 'optifine', 'canvas', 'vanilla', 'minecraft', 'liteloader', 'rift', 'modloader']);

function latestVersions(vs: string[]): string[] {
  return vs.filter((v) => /^\d+\.\d+(\.\d+)?$/.test(v)).slice(-4).reverse();
}

// ---------- CurseForge ----------

const CF_GAME_MINECRAFT = 432;
const CF_CLASS: Record<CatalogKind, number> = { mod: 6, modpack: 4471, resourcepack: 12, shader: 6552 };
const CF_LOADER: Record<string, number> = { forge: 1, fabric: 4, quilt: 5, neoforge: 6 };
const CF_SORT = { relevance: 1, downloads: 6, newest: 11, updated: 3 } as const; // Featured, TotalDownloads, ReleasedDate, LastUpdated

export class CurseForgeCatalog {
  private cache = new Cache<CatalogResponse>(5 * 60_000);
  /** The key is read from the server environment and never sent to browsers. */
  constructor(private apiKey: string | undefined, private base = 'https://api.curseforge.com/v1') {}

  get enabled() { return !!this.apiKey; }

  async search(q: CatalogQuery): Promise<CatalogResponse> {
    if (!this.apiKey) throw new UpstreamError(503, 'CurseForge kataloğu bu sunucuda yapılandırılmadı (CURSEFORGE_API_KEY).');
    const params = new URLSearchParams({
      gameId: String(CF_GAME_MINECRAFT), classId: String(CF_CLASS[q.kind]), searchFilter: q.q,
      sortField: String(CF_SORT[q.sort]), sortOrder: 'desc', index: String(q.offset), pageSize: String(q.limit),
    });
    if (q.gameVersion) params.set('gameVersion', q.gameVersion);
    if (q.loader && CF_LOADER[q.loader] && (q.kind === 'mod' || q.kind === 'modpack')) params.set('modLoaderType', String(CF_LOADER[q.loader]));
    const url = `${this.base}/mods/search?${params}`;
    const hit = this.cache.get(url);
    if (hit) return hit;
    const res = await fetch(url, { headers: { 'x-api-key': this.apiKey, Accept: 'application/json', 'User-Agent': UA } });
    if (!res.ok) throw new UpstreamError(502, `CurseForge ${res.status} hatası döndürdü.`);
    const data: any = await res.json();
    const items: CatalogItem[] = (data.data ?? []).map((m: any) => {
      const files: any[] = m.latestFilesIndexes ?? [];
      return {
        id: String(m.id), source: 'curseforge', title: m.name, author: m.authors?.[0]?.name ?? '', summary: m.summary ?? '',
        iconUrl: m.logo?.thumbnailUrl || undefined, downloads: Math.round(m.downloadCount ?? 0),
        categories: (m.categories ?? []).map((c: any) => c.name).slice(0, 4),
        gameVersions: [...new Set(files.map((f) => f.gameVersion as string))].slice(0, 4),
        loaders: [...new Set(files.map((f) => ({ 1: 'forge', 4: 'fabric', 5: 'quilt', 6: 'neoforge' } as Record<number, string>)[f.modLoader]).filter(Boolean) as string[])],
        updated: m.dateModified, url: m.links?.websiteUrl ?? `https://www.curseforge.com/minecraft`,
      };
    });
    const total = Math.min(data.pagination?.totalCount ?? items.length, 10_000 - q.limit); // CF caps index+pageSize at 10k
    const out = { items, total, offset: q.offset, limit: q.limit };
    this.cache.set(url, out);
    return out;
  }
}

export function parseCatalogQuery(sp: URLSearchParams): CatalogQuery {
  const kind = (['mod', 'shader', 'resourcepack', 'modpack'] as const).find((k) => k === sp.get('kind')) ?? 'mod';
  const sort = (['relevance', 'downloads', 'newest', 'updated'] as const).find((k) => k === sp.get('sort')) ?? 'relevance';
  const gv = sp.get('version') ?? '';
  const loader = sp.get('loader') ?? '';
  return {
    q: (sp.get('q') ?? '').slice(0, 100),
    kind,
    gameVersion: /^\d+\.\d+(\.\d+)?$/.test(gv) ? gv : undefined,
    loader: ['fabric', 'forge', 'neoforge', 'quilt'].includes(loader) ? loader : undefined,
    sort,
    offset: Math.max(0, Math.min(9900, parseInt(sp.get('offset') ?? '0', 10) || 0)),
    limit: Math.max(1, Math.min(48, parseInt(sp.get('limit') ?? '24', 10) || 24)),
  };
}
