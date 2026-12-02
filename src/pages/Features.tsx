import { useState } from 'react';
import { Page, PageHero } from '../components/layout';
import { Icon, Reveal, Screenshot, Status } from '../components/ui';
import { Feature, FEATURES } from '../features';
import { DownloadButton } from './Home';

const CATS = ['Tümü', 'Launcher', 'İçerik', 'Oyun içi'] as const;

/** Illustration for features that are not built yet (no fake screenshots). */
function PlannedVisual({ f }: { f: Feature }) {
  const I = Icon[f.icon];
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-nova-500/20 bg-ink-2">
      <div className="absolute inset-0 dots opacity-60" />
      <div className="absolute left-1/2 top-1/2 size-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-nova-600/25 blur-3xl" />
      <div className="absolute inset-0 grid place-items-center">
        <div className="relative">
          <div className="absolute inset-[-28px] rounded-full border border-nova-400/25 animate-orbit [border-top-color:rgb(192_132_252/.8)]" />
          <div className="absolute inset-[-56px] rounded-full border border-nova-400/10" />
          <div className="grid size-24 place-items-center rounded-3xl bg-grad text-white shadow-[0_20px_60px_-15px_rgba(168,85,247,.9)]"><I className="size-11" /></div>
        </div>
      </div>
      <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2">
        {f.points.slice(0, 3).map((p) => <span key={p} className="chip bg-white/5 text-muted border border-white/5">{p}</span>)}
      </div>
    </div>
  );
}

export function Features() {
  const [cat, setCat] = useState<(typeof CATS)[number]>('Tümü');
  const list = FEATURES.filter((f) => cat === 'Tümü' || f.category === cat);
  return (
    <Page>
      <PageHero eyebrow="Features" title={<>NOVA CLIENT <span className="text-gradient">özellikleri</span></>}
        sub="Her özelliğin yanında durumu yazar: yeşil olanlar bugün launcher'da, mor olanlar yol haritasında.">
        <div className="mt-8 inline-flex flex-wrap justify-center gap-1 rounded-2xl border border-nova-500/15 bg-ink-2 p-1.5" role="tablist">
          {CATS.map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)}
              className={`rounded-xl px-4 py-2 text-sm font-medium transition ${cat === c ? 'bg-panel-2 text-white shadow-[0_0_0_1px_rgba(168,85,247,.35)]' : 'text-muted hover:text-white'}`}>{c}</button>
          ))}
        </div>
      </PageHero>

      <div className="mx-auto max-w-7xl space-y-24 px-5 sm:px-8">
        {list.map((f, i) => {
          const I = Icon[f.icon];
          return (
            <Reveal as="section" key={f.id} className={`grid items-center gap-10 lg:grid-cols-2 ${i % 2 ? 'lg:[&>*:first-child]:order-2' : ''}`}>
              <div id={f.id} className="scroll-mt-24">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="grid size-11 place-items-center rounded-xl bg-nova-500/15 text-nova-300"><I className="size-5" /></div>
                  <span className="text-xs uppercase tracking-[.18em] text-dim font-semibold">{f.category}</span>
                  <Status since={f.since} planned={f.planned} />
                </div>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">{f.title}</h2>
                <p className="mt-4 text-lg text-muted leading-relaxed">{f.summary}</p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {f.points.map((p) => <li key={p} className="flex gap-2.5 text-sm"><Icon.check className="size-5 shrink-0 text-nova-400" />{p}</li>)}
                </ul>
              </div>
              {f.screenshot ? <Screenshot src={f.screenshot} alt={`${f.title} ekran görüntüsü`} /> : <PlannedVisual f={f} />}
            </Reveal>
          );
        })}
      </div>

      <section className="mx-auto max-w-3xl px-5 pt-28 text-center sm:px-8">
        <Reveal>
          <h2 className="text-3xl font-bold">Bugün başla, yeni özellikler otomatik gelsin</h2>
          <p className="mt-3 text-muted">Her yeni sürüm bu sitede yayınlanır ve sürüm geçmişinde listelenir.</p>
          <div className="mt-8 flex justify-center"><DownloadButton /></div>
        </Reveal>
      </section>
    </Page>
  );
}
