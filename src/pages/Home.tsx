import { useLatest, fmtBytes, fmtDate } from '../api';
import { Page } from '../components/layout';
import { Icon, Logo, Reveal, Screenshot, SectionHead, Status } from '../components/ui';
import { FEATURES } from '../features';
import { Link } from '../router';
import { site } from '../site.config';

export function DownloadButton({ className = '' }: { className?: string }) {
  const { data: latest } = useLatest();
  // /download/latest always redirects to the newest published build.
  if (latest) return <a href="/download/latest" className={`btn btn-primary h-14 px-7 text-base ${className}`}><Icon.windows /> Download for Windows</a>;
  return <Link to="/download" className={`btn btn-primary h-14 px-7 text-base ${className}`}><Icon.windows /> Download for Windows</Link>;
}

export function Home() {
  const { data: latest, loading } = useLatest();
  const highlights = ['profiles', 'performance', 'custom-mods', 'modrinth', 'hud-editor', 'shaders'].map((id) => FEATURES.find((f) => f.id === id)!);
  return (
    <Page>
      {/* ---------- hero ---------- */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-[-260px] h-[620px] w-[1100px] -translate-x-1/2 rounded-full bg-nova-600/30 blur-[140px] animate-glow" />
          <div className="absolute right-[-200px] top-[380px] h-[420px] w-[520px] rounded-full bg-nova-800/30 blur-[120px]" />
          <div className="absolute inset-0 dots [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        </div>
        <div className="mx-auto max-w-7xl px-5 pt-14 pb-10 text-center sm:px-8 sm:pt-20">
          <div className="relative mx-auto size-36 sm:size-44">
            <div className="absolute inset-0 rounded-[40px] bg-nova-500/40 blur-3xl animate-glow" />
            <Logo size={176} intro className="relative size-36 sm:size-44 animate-float drop-shadow-[0_20px_50px_rgba(168,85,247,.55)]" />
          </div>
          <div className="intro-text">
            <div className="eyebrow mt-8">NOVA CLIENT{latest && <> · v{latest.version}</>}</div>
            <h1 className="mx-auto mt-4 max-w-4xl text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl leading-[1.04]">
              A New Way to <span className="text-gradient">Experience Minecraft</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted leading-relaxed">
              Sürümler, profiller, Microsoft hesabı ve indirmeler tek bir modern launcher'da. Modlar, shader'lar ve oyun içi NOVA modları yolda.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <DownloadButton />
              <Link to="/features" className="btn btn-ghost h-14 px-7 text-base">Özellikleri keşfet <Icon.arrow className="size-4" /></Link>
            </div>
          </div>
          <div className="mt-4 text-xs text-dim h-4">
            {latest ? <>Windows 10/11 · 64-bit · {fmtBytes(latest.size)} · {fmtDate(latest.date)}</> : !loading && <>Windows 10/11 · 64-bit</>}
          </div>

          <Reveal className="relative mx-auto mt-16 max-w-6xl">
            <div className="absolute -inset-x-10 -top-10 bottom-0 -z-10 rounded-[3rem] bg-nova-600/20 blur-3xl" />
            <Screenshot src="/screens/home.webp" alt="NOVA CLIENT launcher ana sayfası" className="[transform:perspective(2000px)_rotateX(6deg)]" />
          </Reveal>
        </div>
      </section>

      {/* ---------- quick facts ---------- */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-nova-500/15 bg-nova-500/15 md:grid-cols-4">
          {[
            ['Tüm sürümler', "Release'ten Alpha'ya, resmî Mojang listesi"],
            ['Otomatik Java', 'Her sürüme doğru Java, gerekirse indirilir'],
            ['Doğrulanmış indirme', 'Her dosya SHA1 ile kontrol edilir'],
            ['Güvenli giriş', 'Resmî Microsoft hesabı, şifreli oturum'],
          ].map(([k, v]) => (
            <div key={k} className="bg-ink-2 p-6"><div className="font-semibold">{k}</div><div className="mt-1 text-sm text-muted">{v}</div></div>
          ))}
        </Reveal>
      </section>

      {/* ---------- features ---------- */}
      <section className="mx-auto max-w-7xl px-5 pt-28 sm:px-8">
        <SectionHead eyebrow="Öne çıkanlar" title={<>İhtiyacın olan her şey, <span className="text-gradient">tek yerde</span></>}
          sub="Bugün kullanabildiklerin ve sırada olanlar. Her özelliğin durumu açıkça belirtilir." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {highlights.map((f, i) => {
            const I = Icon[f.icon];
            return (
              <Reveal key={f.id} delay={i * 60} className="card group p-6 transition hover:border-nova-500/40 hover:-translate-y-1 duration-300">
                <div className="flex items-start justify-between gap-3">
                  <div className="grid size-12 place-items-center rounded-xl bg-grad text-white shadow-[0_10px_30px_-10px_rgba(168,85,247,.8)]"><I className="size-6" /></div>
                  <Status since={f.since} planned={f.planned} />
                </div>
                <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">{f.summary}</p>
              </Reveal>
            );
          })}
        </div>
        <div className="mt-10 text-center"><Link to="/features" className="btn btn-ghost">Tüm özellikler <Icon.arrow className="size-4" /></Link></div>
      </section>

      {/* ---------- screenshots ---------- */}
      <section className="mx-auto max-w-7xl px-5 pt-28 sm:px-8">
        <SectionHead eyebrow="Ekran görüntüleri" title="Launcher'ı yakından gör" sub="Gerçek NOVA CLIENT arayüzü: koyu, sade ve hızlı." />
        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal><Screenshot src="/screens/profiles.webp" alt="Profiller sayfası" /><figcaption className="mt-3 text-sm text-muted text-center">Profiller — her biri ayrı oyun klasöründe</figcaption></Reveal>
          <Reveal delay={100}><Screenshot src="/screens/versions.webp" alt="Sürümler sayfası" /><figcaption className="mt-3 text-sm text-muted text-center">Sürümler — resmî Mojang listesi</figcaption></Reveal>
        </div>
      </section>

      {/* ---------- latest release ---------- */}
      <section className="mx-auto max-w-5xl px-5 pt-28 sm:px-8">
        <Reveal className="card relative overflow-hidden p-8 sm:p-12">
          <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-nova-600/30 blur-3xl" />
          <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <div className="eyebrow">Son sürüm</div>
              {latest ? (
                <>
                  <h2 className="mt-3 text-3xl font-bold">NOVA CLIENT v{latest.version}</h2>
                  <p className="mt-2 text-muted">{fmtDate(latest.date)} · {fmtBytes(latest.size)} · Windows 10/11</p>
                  {latest.notes && <p className="mt-4 text-sm text-muted whitespace-pre-line line-clamp-4">{latest.notes}</p>}
                </>
              ) : (
                <>
                  <h2 className="mt-3 text-3xl font-bold">{loading ? 'Yükleniyor…' : 'İlk sürüm yakında'}</h2>
                  {!loading && <p className="mt-2 text-muted">Henüz yayınlanmış bir kurulum dosyası yok. Yayınlandığında burada görünecek.</p>}
                </>
              )}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row md:flex-col">
              <DownloadButton />
              <Link to="/download#history" className="btn btn-ghost">Sürüm geçmişi</Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="mx-auto max-w-4xl px-5 pt-28 text-center sm:px-8">
        <Reveal>
          <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Hazır mısın?</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted">{site.tagline}. Ücretsiz, Windows için.</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <DownloadButton />
            <Link to="/support" className="btn btn-ghost h-14 px-7">Kurulum rehberi</Link>
          </div>
        </Reveal>
      </section>
    </Page>
  );
}
