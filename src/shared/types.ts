// Shapes returned by the NOVA website backend (server/) and used by the site and the launcher updater.

export interface Release {
  version: string;        // semver, e.g. "0.4.0"
  date: string;           // ISO publish date
  file: string;           // file name inside the releases directory
  size: number;           // bytes
  sha256: string;         // hex
  notes: string;          // markdown-ish plain text
  channel: 'stable' | 'beta';
  url: string;            // absolute path on this site, e.g. /download/NovaClient-Setup-0.4.0.exe
}

export interface ReleasesResponse {
  latest: Release | null;
  releases: Release[];
}

export type CatalogSource = 'modrinth' | 'curseforge';
export type CatalogKind = 'mod' | 'shader' | 'resourcepack' | 'modpack';

export interface CatalogItem {
  id: string;
  source: CatalogSource;
  title: string;
  author: string;
  summary: string;
  iconUrl?: string;
  downloads: number;
  follows?: number;
  categories: string[];
  gameVersions: string[];
  loaders: string[];
  updated: string;
  url: string; // project page on the source site
}

export interface CatalogResponse {
  items: CatalogItem[];
  total: number;
  offset: number;
  limit: number;
}

export interface ApiErrorBody {
  error: string;
  code: string;
}
