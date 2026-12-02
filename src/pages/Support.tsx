import type { ReactNode } from 'react';
import { Page, PageHero } from '../components/layout';
import { Icon, Reveal } from '../components/ui';
import { Link } from '../router';
import { requirements, site } from '../site.config';

const STEPS = [
  ['İndir', "Download sayfasından en güncel NovaClient-Setup dosyasını indir. İstersen SHA-256 değerini doğrula."],
  ['Kur', "Dosyayı çalıştır. Windows SmartScreen uyarı verirse “Ek bilgi → Yine de çalıştır” ile devam et. Kurulum klasörünü seçip bitir."],
  ['Hesabını ekle', 'Hesaplar sayfasında “Microsoft hesabı ekle”ye tıkla, ekranda çıkan kodu microsoft.com/link sayfasına gir ve onayla.'],
  ['Profil oluştur', 'Sürümler veya Profiller sayfasından bir Minecraft sürümü seçip profil oluştur. Her profilin kendi oyun klasörü olur.'],
  ['Oyna', 'Ana Sayfa’da profili seç ve OYNA’ya bas. İlk açılışta oyun dosyaları ve gerekirse Java indirilir; ilerleme İndirmeler sayfasında görünür.'],
];

const FAQ = [
  ['NOVA CLIENT ücretsiz mi?', 'Evet. Minecraft: Java Edition’a sahip bir Microsoft hesabı gerekir.'],
  ['Şifremi NOVA’ya giriyor muyum?', 'Hayır. Giriş Microsoft’un kendi sayfasında yapılır; NOVA yalnızca oturum anahtarlarını alır ve bunları Windows’un şifreleme servisiyle (DPAPI) saklar.'],
  ['Java kurmam gerekiyor mu?', 'Hayır. NOVA, sistemdeki Java’ları bulur; uygun sürüm yoksa Mojang’ın resmî Java runtime’ını indirir.'],
  ['Hangi Minecraft sürümlerini oynayabilirim?', 'Mojang’ın resmî listesindeki tüm Java Edition sürümlerini: Release, Snapshot, Beta ve Alpha.'],
  ['Modlar, shader’lar ve oyun içi modlar ne zaman geliyor?', 'Mod yükleyiciler ve Modrinth/CurseForge v0.5, Modpack Manager v0.6, Shader ve Resource Pack tarayıcıları v0.7, oyun içi NOVA modları v0.8, HUD Editor ve Discord v0.9 aşamasında. Güncel durum Features sayfasında.'],
  ['NOVA’nın oyun içi modları hile mi?', 'Hayır. FPS, CPS, Keystrokes gibi modlar yalnızca bilgi gösterir; oyun mekaniğini değiştiren bir özellik eklenmez. Yine de oynadığın sunucunun kurallarını kontrol et.'],
  ['Mevcut dünyalarımı kullanabilir miyim?', 'Evet. Dünya klasörünü .minecraft\\saves içinden profilin oyun klasöründeki saves klasörüne kopyala (Profiller → Klasörü aç).'],
  ['Verilerim nerede saklanıyor?', '%APPDATA%\\NovaClient altında: ayarlar store.json’da, oyun dosyaları minecraft klasöründe, profiller instances klasöründe.'],
];

const TROUBLE = [
  ['“Minecraft Services bu uygulama kimliğini reddetti” hatası', 'Launcher’ın kullandığı Azure uygulama kimliği henüz Mojang onaylı değil. Ayarlar → Hesap ve API bölümündeki Client ID’yi kontrol et.'],
  ['“Bu hesapta Minecraft: Java Edition bulunmuyor”', 'Giriş yaptığın Microsoft hesabının oyunu satın aldığından emin ol. Game Pass kullanıyorsan resmî Minecraft Launcher ile bir kez giriş yap.'],
  ['“Xbox profili yok” hatası', 'minecraft.net üzerinden bir kez giriş yapıp Xbox profilini oluştur, sonra tekrar dene.'],
  ['İndirme takıldı veya hata verdi', 'İndirmeler sayfasında “Tekrar dene”ye bas. Yarım kalan dosyalar kaldığı yerden devam eder; bozuk dosyalar SHA1 kontrolüyle yeniden indirilir.'],
  ['Oyun açılıp hemen kapanıyor', 'Ana Sayfa’daki Oyun günlüğü’nü aç. RAM’i düşürmeyi (4 GB önerilir), profilde özel Java seçiliyse “Otomatik”e almayı ve ekran kartı sürücülerini güncellemeyi dene.'],
  ['Antivirüs dosyayı engelliyor', 'Dosyayı yalnızca bu siteden indir ve SHA-256 değerini doğrula. Eşleşiyorsa antivirüste NOVA CLIENT için istisna ekleyebilirsin.'],
];

export function Support() {
  return (
    <Page>
      <PageHero eyebrow="Support" title={<>Nasıl <span className="text-gradient">yardımcı</span> olabiliriz?</>}
        sub="Kurulum rehberi, sık sorulan sorular ve yaygın sorunların çözümleri.">
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {[['#install', 'Kurulum'], ['#faq', 'SSS'], ['#troubleshooting', 'Sorun giderme'], ['#requirements', 'Gereksinimler'], ['#contact', 'İletişim']].map(([h, l]) => (
            <a key={h} href={h} className="rounded-xl border border-nova-500/20 px-4 py-2 text-sm text-muted hover:text-white hover:border-nova-400 transition">{l}</a>
          ))}
        </div>
      </PageHero>

      <div className="mx-auto max-w-5xl space-y-24 px-5 sm:px-8">
        <section id="install" className="scroll-mt-24">
          <h2 className="text-3xl font-bold">Kurulum rehberi</h2>
          <ol className="mt-8 space-y-4">
            {STEPS.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 50} className="card flex gap-5 p-6">
                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-grad font-bold text-white">{i + 1}</div>
                <div><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-muted leading-relaxed">{d}</p></div>
              </Reveal>
            ))}
          </ol>
          <div className="mt-6"><Link to="/download" className="btn btn-primary"><Icon.windows /> İndirme sayfasına git</Link></div>
        </section>

        <section id="faq" className="scroll-mt-24">
          <h2 className="text-3xl font-bold">Sık sorulan sorular</h2>
          <div className="mt-8 space-y-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="card group p-5 open:border-nova-500/30">
                <summary className="flex cursor-pointer list-none items-center gap-3 font-medium">{q}<Icon.chevron className="ml-auto size-4 shrink-0 text-dim transition group-open:rotate-180" /></summary>
                <p className="mt-3 text-sm text-muted leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="troubleshooting" className="scroll-mt-24">
          <h2 className="text-3xl font-bold">Sorun giderme</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {TROUBLE.map(([t, d], i) => (
              <Reveal key={t} delay={(i % 2) * 60} className="card p-6">
                <h3 className="font-semibold">{t}</h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">{d}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="requirements" className="scroll-mt-24">
          <h2 className="text-3xl font-bold">Sistem gereksinimleri</h2>
          <div className="card mt-8 overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead><tr className="text-left text-dim"><th className="p-4 font-medium" /><th className="p-4 font-medium">Minimum</th><th className="p-4 font-medium">Önerilen</th></tr></thead>
              <tbody>
                {requirements.minimum.map(([k, v], i) => (
                  <tr key={k} className="border-t border-nova-500/10"><td className="p-4 text-dim">{k}</td><td className="p-4">{v}</td><td className="p-4">{requirements.recommended[i][1]}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="contact" className="scroll-mt-24">
          <h2 className="text-3xl font-bold">Destek ve iletişim</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {site.social.discord && <ContactCard href={site.social.discord} icon={<Icon.discord className="size-6" />} title="Discord" text="Toplulukla sohbet et, hızlı yardım al." />}
            {site.social.github && <ContactCard href={`${site.social.github.replace(/\/$/, '')}/issues`} icon={<Icon.github className="size-6" />} title="Hata bildir" text="GitHub üzerinden hata raporu veya öneri gönder." />}
            {site.supportEmail && <ContactCard href={`mailto:${site.supportEmail}`} icon={<Icon.chat className="size-6" />} title="E-posta" text={site.supportEmail} />}
            <div className="card p-6">
              <Icon.bolt className="size-6 text-nova-300" />
              <h3 className="mt-4 font-semibold">Hata bildirirken</h3>
              <p className="mt-1 text-sm text-muted leading-relaxed">Ana Sayfa’daki <b>Oyun günlüğü</b>nü ve Ayarlar → Hakkında’daki sürüm bilgisini ekle. Erişim anahtarın günlükte otomatik gizlenir.</p>
            </div>
          </div>
        </section>
      </div>
    </Page>
  );
}

function ContactCard({ href, icon, title, text }: { href: string; icon: ReactNode; title: string; text: string }) {
  return (
    <a href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer" className="card p-6 transition hover:border-nova-500/40">
      <div className="text-nova-300">{icon}</div>
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted">{text}</p>
    </a>
  );
}
