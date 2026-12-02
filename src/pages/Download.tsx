import { fmtBytes, fmtDate, useReleases } from '../api';
import { Page, PageHero } from '../components/layout';
import { CopyButton, Icon, Reveal } from '../components/ui';
import { requirements } from '../site.config';

export function Download() {
  const { data, error, loading } = useReleases();
  const latest = data?.latest;
  return (
    <Page>
      <PageHero eyebrow="Download" title={<>NOVA CLIENT'ı <span className="text-gradient">indir</span></>}
        sub="Windows 10 ve 11 için. Her dosyanın SHA-256 değeri sunucu tarafından hesaplanır; indirdiğin dosyayı doğrulayabilirsin." />

      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <Reveal className="card relative overflow-hidden p-6 sm:p-10">
          <div className="pointer-events-none absolute -right-20 -top-28 size-80 rounded-full bg-nova-600/30 blur-3xl" />
          {loading && <div className="h-40 animate-pulse rounded-xl bg-white/5" />}
          {error && <div className="rounded-xl border border-red-400/30 bg-red-400/5 p-4 text-sm text-red-200">Sürüm bilgisi alınamadı: {error}</div>}
          {!loading && !error && !latest && (
            <div className="relative text-center py-6">
              <Icon.windows className="mx-auto size-10 text-nova-300" />
              <h2 className="mt-4 text-2xl font-bold">İlk sürüm henüz yayınlanmadı</h2>
              <p className="mt-2 text-muted">Kurulum dosyası yayınlandığında indirme bağlantısı burada görünecek.</p>
            </div>
          )}
          {latest && (
            <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <div className="flex items-center gap-3">
                  <div className="grid size-12 place-items-center rounded-xl bg-grad"><Icon.windows className="size-6 text-white" /></div>
                  <div>
                    <h2 className="text-2xl font-bold">NOVA CLIENT v{latest.version}</h2>
                    <div className="text-sm text-muted">Windows 10/11 · 64-bit kurulum dosyası</div>
                  </div>
                </div>
                <dl className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                  <div><dt className="text-dim">Yayın tarihi</dt><dd className="mt-1 font-medium">{fmtDate(latest.date)}</dd></div>
                  <div><dt className="text-dim">Dosya boyutu</dt><dd className="mt-1 font-medium">{fmtBytes(latest.size)}</dd></div>
                  <div className="col-span-2 sm:col-span-1"><dt className="text-dim">Dosya</dt><dd className="mt-1 font-medium break-all">{latest.file}</dd></div>
                </dl>
                <div className="mt-5">
                  <div className="flex items-center gap-2 text-sm text-dim"><Icon.shield className="size-4 text-emerald-300" /> SHA-256 <CopyButton text={latest.sha256} /></div>
                  <code className="mt-2 block break-all rounded-lg bg-ink-2 px-3 py-2 font-mono text-xs text-nova-200">{latest.sha256}</code>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <a href={latest.url} className="btn btn-primary h-14 px-8 text-base"><Icon.download /> İndir ({fmtBytes(latest.size)})</a>
                <a href="#verify" className="text-center text-xs text-muted hover:text-white">Dosyayı nasıl doğrularım?</a>
              </div>
            </div>
          )}
          {latest?.notes && <div className="relative mt-8 border-t border-nova-500/15 pt-6"><h3 className="text-sm font-semibold">Bu sürümde</h3><p className="mt-2 whitespace-pre-line text-sm text-muted">{latest.notes}</p></div>}
        </Reveal>

        {/* requirements */}
        <section id="requirements" className="scroll-mt-24 pt-20">
          <h2 className="text-2xl font-bold">Sistem gereksinimleri</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {([['Minimum', requirements.minimum], ['Önerilen', requirements.recommended]] as const).map(([title, rows]) => (
              <Reveal key={title} className="card p-6">
                <h3 className="eyebrow">{title}</h3>
                <dl className="mt-4 divide-y divide-nova-500/10">
                  {rows.map(([k, v]) => <div key={k} className="grid grid-cols-[130px_1fr] gap-3 py-2.5 text-sm"><dt className="text-dim">{k}</dt><dd>{v}</dd></div>)}
                </dl>
              </Reveal>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted">Java kurmanıza gerek yok: NOVA, her Minecraft sürümünün istediği Java'yı Mojang'ın resmî runtime'ından otomatik indirir.</p>
        </section>

        {/* history */}
        <section id="history" className="scroll-mt-24 pt-20">
          <h2 className="text-2xl font-bold">Sürüm geçmişi</h2>
          <p className="mt-2 text-muted">Eski sürümleri de buradan indirebilirsin.</p>
          <div className="mt-6 space-y-3">
            {data?.releases.length === 0 && <div className="card p-6 text-sm text-muted">Henüz sürüm yok.</div>}
            {data?.releases.map((r, i) => (
              <details key={r.version} className="card group p-5 open:border-nova-500/30" open={i === 0}>
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3">
                  <span className="font-semibold">v{r.version}</span>
                  {i === 0 && <span className="chip bg-nova-500/15 text-nova-300">Güncel</span>}
                  <span className="text-sm text-dim">{fmtDate(r.date)} · {fmtBytes(r.size)}</span>
                  <a href={r.url} onClick={(e) => e.stopPropagation()} className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-nova-500/30 px-3 py-1.5 text-sm hover:border-nova-400"><Icon.download className="size-4" /> İndir</a>
                  <Icon.chevron className="size-4 text-dim transition group-open:rotate-180" />
                </summary>
                <div className="mt-4 border-t border-nova-500/10 pt-4">
                  {r.notes && <p className="whitespace-pre-line text-sm text-muted">{r.notes}</p>}
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-dim">SHA-256 <code className="break-all font-mono text-nova-200">{r.sha256}</code> <CopyButton text={r.sha256} /></div>
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* verify */}
        <section id="verify" className="scroll-mt-24 pt-20">
          <h2 className="text-2xl font-bold">SHA-256 ile dosya doğrulama</h2>
          <div className="card mt-6 p-6 text-sm text-muted leading-relaxed">
            <p>İndirdiğin dosyanın değiştirilmediğinden emin olmak için PowerShell'de şu komutu çalıştır ve çıkan değeri yukarıdaki SHA-256 ile karşılaştır:</p>
            <div className="mt-3 flex items-center gap-2">
              <code className="block flex-1 overflow-x-auto rounded-lg bg-ink-2 px-3 py-2.5 font-mono text-xs text-nova-200">Get-FileHash "$env:USERPROFILE\Downloads\{latest?.file ?? 'NovaClient-Setup.exe'}" -Algorithm SHA256</code>
              <CopyButton text={`Get-FileHash "$env:USERPROFILE\\Downloads\\${latest?.file ?? 'NovaClient-Setup.exe'}" -Algorithm SHA256`} />
            </div>
            <p className="mt-3">Değerler eşleşmiyorsa dosyayı çalıştırma ve yeniden indir.</p>
          </div>
        </section>
      </div>
    </Page>
  );
}
