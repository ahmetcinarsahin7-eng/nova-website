import { useEffect, useMemo, useState } from 'react';
import { catalogUrl, fmtCount, getJson } from '../api';
import { Page, PageHero } from '../components/layout';
import { Icon } from '../components/ui';
import { useRouter } from '../router';
import type { CatalogItem, CatalogKind, CatalogResponse, CatalogSource } from '../shared/types';

const KINDS: { id: CatalogKind; label: string }[] = [
  { id: 'mod', label: 'Modlar' }, { id: 'shader', label: "Shader'lar" }, { id: 'resourcepack', label: 'Resource Pack' }, { id: 'modpack', label: "Modpack'ler" },
];
const SORTS = [['relevance', 'İlgili'], ['downloads', 'En çok indirilen'], ['updated', 'Son güncellenen'], ['newest', 'En yeni']] as const;
const VERSIONS = ['', '1.21.4', '1.21.1', '1.20.6', '1.20.4', '1.20.1', '1.19.4', '1.18.2', '1.16.5', '1.12.2', '1.8.9'];
const LOADERS = ['', 'fabric', 'neoforge', 'forge', 'quilt'];
const PAGE = 24;

function useDebounced<T>(v: T, ms: number): T {
  const [d, setD] = useState(v);
  useEffect(() => { const t = setTimeout(() => setD(v), ms); return () => clearTimeout(t); }, [v, ms]);
  return d;
}

export function Resources() {
  const { search } = useRouter();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const [kind, setKind] = useState<CatalogKind>('mod');
  const [source, setSource] = useState<CatalogSource>('modrinth');
  const [q, setQ] = useState('');
  const [version, setVersion] = useState('');
  const [loader, setLoader] = useState('');
  const [sort, setSort] = useState<(typeof SORTS)[number][0]>('relevance');
  const [offset, setOffset] = useState(0);
  const [data, setData] = useState<CatalogResponse>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [cfEnabled, setCfEnabled] = useState<boolean | null>(null);
  const dq = useDebounced(q, 350);

  const apply = (sp: URLSearchParams) => {
    const k = KINDS.find((x) => x.id === sp.get('kind'))?.id;
    if (k) setKind(k);
    if (sp.get('source') === 'curseforge') setSource('curseforge');
    if (sp.get('q')) setQ(sp.get('q')!);
  };
  // Read the query string on first load (before the URL-sync effect below rewrites it)…
  useEffect(() => apply(new URLSearchParams(location.search)), []); // eslint-disable-line react-hooks/exhaustive-deps
  // …and on in-site navigation such as footer links.
  useEffect(() => apply(params), [params]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { getJson<{ curseforge: boolean }>('/api/config').then((c) => setCfEnabled(c.curseforge), () => setCfEnabled(false)); }, []);
  useEffect(() => { setOffset(0); }, [kind, source, dq, version, loader, sort]);
  useEffect(() => {
    // Keep the URL shareable.
    const sp = new URLSearchParams();
    if (kind !== 'mod') sp.set('kind', kind);
    if (source !== 'modrinth') sp.set('source', source);
    if (dq) sp.set('q', dq);
    const next = `${location.pathname}${sp.toString() ? '?' + sp : ''}`;
    if (next !== location.pathname + location.search) history.replaceState(null, '', next);
  }, [kind, source, dq]);
  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true); setError(undefined);
    getJson<CatalogResponse>(catalogUrl({ source, kind, q: dq, version, loader: kind === 'mod' || kind === 'modpack' ? loader : '', sort, offset, limit: PAGE }), ctrl.signal)
      .then((d) => { setData(d); setLoading(false); })
      .catch((e) => { if (!ctrl.signal.aborted) { setError(e.message); setData(undefined); setLoading(false); } });
    return () => ctrl.abort();
  }, [source, kind, dq, version, loader, sort, offset]);

  const pages = data ? Math.ceil(data.total / PAGE) : 0;
  const page = Math.floor(offset / PAGE) + 1;

  return (
    <Page>
      <PageHero eyebrow="Resources" title={<>Mod, shader ve <span className="text-gradient">daha fazlası</span></>}
        sub="Modrinth ve CurseForge kataloglarını keşfet. Launcher'daki tarayıcı da aynı altyapıyı kullanacak (v0.5)." />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="card sticky top-20 z-20 p-3 sm:p-4 backdrop-blur-xl">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="flex gap-1 overflow-x-auto rounded-xl bg-ink-2 p-1" role="tablist" aria-label="İçerik türü">
              {KINDS.map((k) => (
                <button key={k.id} role="tab" aria-selected={kind === k.id} onClick={() => setKind(k.id)}
                  className={`shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium transition ${kind === k.id ? 'bg-panel-2 text-white shadow-[0_0_0_1px_rgba(168,85,247,.35)]' : 'text-muted hover:text-white'}`}>{k.label}</button>
              ))}
            </div>
            <div className="relative flex-1">
              <Icon.search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-dim" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ara… (ör. sodium, complementary)" aria-label="Ara"
                className="h-11 w-full rounded-xl border border-nova-500/15 bg-ink-2 pl-9 pr-3 text-sm outline-none focus:border-nova-500" />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl bg-ink-2 p-1">
              {(['modrinth', 'curseforge'] as const).map((s) => (
                <button key={s} onClick={() => setSource(s)} aria-pressed={source === s}
                  className={`rounded-lg px-3 py-1.5 text-sm transition ${source === s ? 'bg-panel-2 text-white' : 'text-muted hover:text-white'}`}>{s === 'modrinth' ? 'Modrinth' : 'CurseForge'}</button>
              ))}
            </div>
            <Select label="Sürüm" value={version} onChange={setVersion} options={VERSIONS.map((v) => [v, v || 'Tüm sürümler'])} />
            {(kind === 'mod' || kind === 'modpack') && <Select label="Yükleyici" value={loader} onChange={setLoader} options={LOADERS.map((l) => [l, l ? l[0].toUpperCase() + l.slice(1) : 'Tüm yükleyiciler'])} />}
            <Select label="Sıralama" value={sort} onChange={(v) => setSort(v as typeof sort)} options={SORTS.map(([a, b]) => [a, b])} />
            {data && <span className="ml-auto text-xs text-dim">{fmtCount(data.total)} sonuç</span>}
          </div>
        </div>

        {source === 'curseforge' && cfEnabled === false && (
          <div className="mt-6 rounded-xl border border-amber-400/30 bg-amber-400/5 p-4 text-sm text-amber-200">CurseForge kataloğu bu sunucuda henüz etkin değil. Modrinth sonuçlarını kullanabilirsin.</div>
        )}
        {error && !(source === 'curseforge' && cfEnabled === false) && <div className="mt-6 rounded-xl border border-red-400/30 bg-red-400/5 p-4 text-sm text-red-200">{error}</div>}

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {loading && !data && Array.from({ length: 9 }).map((_, i) => <div key={i} className="card h-40 animate-pulse" />)}
          {data?.items.map((it) => <ItemCard key={`${it.source}-${it.id}`} it={it} />)}
        </div>
        {data && data.items.length === 0 && !loading && <div className="py-20 text-center text-muted">Sonuç bulunamadı.</div>}

        {pages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3">
            <button className="btn btn-ghost h-10" disabled={offset === 0 || loading} onClick={() => { setOffset(Math.max(0, offset - PAGE)); scrollTo({ top: 300, behavior: 'smooth' }); }}>Önceki</button>
            <span className="text-sm text-muted">Sayfa {page} / {fmtCount(pages)}</span>
            <button className="btn btn-ghost h-10" disabled={page >= pages || loading} onClick={() => { setOffset(offset + PAGE); scrollTo({ top: 300, behavior: 'smooth' }); }}>Sonraki</button>
          </div>
        )}
        <p className="mt-10 text-center text-xs text-dim">Veriler Modrinth ve CurseForge API'lerinden gelir. NOVA CLIENT bu platformlarla bağlantılı değildir.</p>
      </div>
    </Page>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange(v: string): void; options: (readonly [string, string])[] }) {
  return (
    <label className="relative">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="h-9 appearance-none rounded-xl border border-nova-500/15 bg-ink-2 pl-3 pr-8 text-sm text-white outline-none focus:border-nova-500">
        {options.map(([v, l]) => <option key={v} value={v} className="bg-panel">{l}</option>)}
      </select>
      <Icon.chevron className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-dim" />
    </label>
  );
}

function ItemCard({ it }: { it: CatalogItem }) {
  return (
    <a href={it.url} target="_blank" rel="noopener noreferrer" className="card group flex flex-col gap-3 p-5 transition hover:border-nova-500/40 hover:-translate-y-0.5">
      <div className="flex gap-4">
        {it.iconUrl
          ? <img src={it.iconUrl} alt="" loading="lazy" width={56} height={56} className="size-14 shrink-0 rounded-xl bg-ink-2 object-cover" />
          : <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-nova-500/15 text-nova-300"><Icon.cube className="size-6" /></div>}
        <div className="min-w-0">
          <div className="flex items-center gap-1.5"><h3 className="truncate font-semibold group-hover:text-nova-200">{it.title}</h3><Icon.external className="size-3.5 shrink-0 text-dim opacity-0 group-hover:opacity-100" /></div>
          <div className="truncate text-xs text-dim">{it.author && <>by {it.author} · </>}{it.source === 'modrinth' ? 'Modrinth' : 'CurseForge'}</div>
        </div>
      </div>
      <p className="line-clamp-2 text-sm text-muted">{it.summary}</p>
      <div className="mt-auto flex flex-wrap items-center gap-1.5 text-xs">
        <span className="chip bg-white/5 text-muted"><Icon.download className="size-3" /> {fmtCount(it.downloads)}</span>
        {it.loaders.slice(0, 3).map((l) => <span key={l} className="chip bg-nova-500/15 text-nova-300 capitalize">{l}</span>)}
        {it.gameVersions[0] && <span className="chip bg-white/5 text-muted">{it.gameVersions[0]}</span>}
      </div>
    </a>
  );
}
