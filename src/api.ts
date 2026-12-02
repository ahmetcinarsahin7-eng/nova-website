import { useEffect, useState } from 'react';
import type { CatalogResponse, Release, ReleasesResponse } from './shared/types';

export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }

export async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, (body as any).error ?? `Sunucu hatası (${res.status})`);
  return body as T;
}

type State<T> = { data?: T; error?: string; loading: boolean };

/** Release list shared by every page (fetched once per page load). */
let releasesPromise: Promise<ReleasesResponse> | undefined;
export function useReleases(): State<ReleasesResponse> {
  const [s, setS] = useState<State<ReleasesResponse>>({ loading: true });
  useEffect(() => {
    releasesPromise ??= getJson<ReleasesResponse>('/api/releases');
    releasesPromise.then((data) => setS({ data, loading: false }), (e) => { releasesPromise = undefined; setS({ error: e.message, loading: false }); });
  }, []);
  return s;
}

export function useLatest(): State<Release | null> {
  const r = useReleases();
  return { data: r.data ? r.data.latest : undefined, error: r.error, loading: r.loading };
}

export function catalogUrl(p: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(p)) if (v !== undefined && v !== '') sp.set(k, String(v));
  return `/api/catalog?${sp}`;
}
export type { CatalogResponse };

export function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  const u = ['KB', 'MB', 'GB'];
  let i = -1;
  do { n /= 1024; i++; } while (n >= 1024 && i < u.length - 1);
  return `${n.toFixed(n < 10 ? 1 : 0)} ${u[i]}`;
}

export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function fmtCount(n: number): string {
  return new Intl.NumberFormat('tr-TR', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
}
