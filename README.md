# NOVA CLIENT — Resmi Web Sitesi

Tanıtım, indirme ve destek sitesi + launcher sürümlerini dağıtan küçük bir Node sunucusu.
React + TypeScript + Tailwind CSS v4, her sayfa SEO için önceden HTML'e render edilir (prerender).

## Netlify'da yayınlama (önerilen)

Sayfalar Netlify'da, mod araması Netlify Functions'ta çalışır. Kurulum dosyaları (.exe) **GitHub Releases**'te durur, çünkü Netlify büyük dosyalar için uygun değil (fonksiyonlarda 6 MB sınırı var, 10 MB üstü dosyalar CDN'de iyi desteklenmiyor). Site, sürüm bilgisini ve indirme bağlantısını GitHub'dan otomatik okur.

1. **GitHub'da iki depo açın:** `nova-website` (bu klasör) ve `nova-client` (launcher). Launcher deposu herkese açık olmalı; böylece indirme bağlantıları herkes için çalışır.
2. **Netlify → Add new site → Import an existing project →** GitHub'dan `nova-website`'ı seçin. Build ayarları `netlify.toml`'dan otomatik gelir (`npm run build`, yayın klasörü `dist`).
3. **Site configuration → Environment variables** bölümüne ekleyin:
   - `GITHUB_REPO` = `kullaniciadiniz/nova-client`
   - `GITHUB_TOKEN` = isteğe bağlı. Yalnızca okuma izinli bir token GitHub istek sınırını yükseltir.
   - `CURSEFORGE_API_KEY` = isteğe bağlı. Boş bırakılırsa yalnızca Modrinth çalışır.
   - `SITE_URL` = kendi alan adınızı bağladıysanız o adres (yoksa Netlify adresi otomatik kullanılır)
4. **Deploy**'a basın. Site `https://<isim>.netlify.app` adresinde açılır. İsterseniz *Domain management* bölümünden kendi alan adınızı bağlayın.

**Yeni sürüm yayınlamak** için launcher klasöründe:

```powershell
npm run dist
$env:GITHUB_REPO="kullaniciadiniz/nova-client"; $env:GITHUB_TOKEN="<Contents: Read and write izinli token>"
npm run publish
```

Betik GitHub'da bir sürüm oluşturur, .exe dosyasını ve SHA-256 değerini yükler. Site en geç birkaç dakika içinde yeni sürümü gösterir; Download butonu da onu indirir. Netlify'ı yeniden deploy etmeye gerek yoktur.

Kendi sunucunuzda (VPS/Docker) çalıştırmak isterseniz aşağıdaki "Yayına alma" bölümüne bakın; o modda dosyalar sunucunun kendisinde durur.

## Sayfalar

| Yol | İçerik |
|---|---|
| `/` | Giriş animasyonu, "A New Way to Experience Minecraft", indirme butonu, öne çıkan özellikler, ekran görüntüleri, son sürüm |
| `/features` | 12 özellik, kategoriye göre filtre; her özelliğin durumu (kullanılabilir / planlandı) açıkça yazılır |
| `/resources` | Modrinth ve CurseForge'da mod, shader, resource pack, modpack arama; sürüm, yükleyici, sıralama filtreleri |
| `/download` | Güncel sürüm, tarih, boyut, SHA-256, sistem gereksinimleri, sürüm geçmişi ve eski sürümler |
| `/support` | Kurulum rehberi, SSS, sorun giderme, gereksinimler, iletişim |

## Çalıştırma

```bash
npm install
npm run build          # dist/ üretir (SITE_URL=https://alanadiniz.com npm run build)
npm start              # http://localhost:8080
npm test               # sunucu ve Netlify fonksiyon testleri (9)
```

Ortam değişkenleri için `.env.example`'a bakın. Hiçbir API anahtarı tarayıcıya gönderilmez: CurseForge anahtarı yalnızca sunucuda tutulur, istekler `/api/catalog` üzerinden geçer.

## Sunucu API'si

| Uç nokta | Açıklama |
|---|---|
| `GET /api/releases` | Tüm kararlı sürümler (`?beta=1` ile beta dahil) |
| `GET /api/releases/latest` | En yeni sürüm — launcher'ın otomatik güncellemesi de bunu kullanır |
| `PUT /api/releases/:version?file=…&channel=stable\|beta` | Yeni sürüm yükler. `Authorization: Bearer $PUBLISH_TOKEN`, notlar `x-release-notes` başlığında (base64) |
| `GET /download/latest` | Her zaman en yeni kurulum dosyasına yönlendirir |
| `GET /download/<dosya>` | Kurulum dosyası (`X-Checksum-SHA256` başlığıyla) |
| `GET /api/catalog?source=modrinth\|curseforge&kind=mod\|shader\|resourcepack\|modpack&q=&version=&loader=&sort=&offset=` | Katalog araması (5 dk önbellek, IP başına dakikada 90 istek) |

Boyut ve SHA-256 değerleri yükleme sırasında **sunucu tarafından** hesaplanır; sitede görünen değer her zaman sunulan dosyayla aynıdır.

## Yeni sürüm yayınlama

Launcher deposunda (`nova-client`):

```powershell
npm run dist                                  # release\NovaClient-Setup-<sürüm>.exe
$env:NOVA_SITE_URL="https://alanadiniz.com"; $env:PUBLISH_TOKEN="…"
npm run publish                               # sürüm package.json'dan, notlar CHANGELOG.md'den okunur
```

veya bu depodan elle:

```bash
PUBLISH_TOKEN=… npm run publish-release -- --url https://alanadiniz.com --version 0.5.0 \
  --file ../nova-client/release/NovaClient-Setup-0.5.0.exe --notes "Modrinth desteği"
```

Yayınlanan sürüm anında sitede, indirme butonunda ve sürüm geçmişinde görünür.

## Yayına alma

**Docker:**
```bash
docker build --build-arg SITE_URL=https://alanadiniz.com -t nova-web .
docker run -d --name nova-web -p 8080:8080 -v nova-data:/data \
  -e PUBLISH_TOKEN=… -e CURSEFORGE_API_KEY=… nova-web
```

**Önüne HTTPS** (Caddy örneği, sertifikayı kendisi alır):
```
alanadiniz.com {
  reverse_proxy localhost:8080
}
```

`RELEASES_DIR` kalıcı bir diskte olmalı; kurulum dosyaları ve `releases.json` orada durur.

## Özelleştirme

- `src/site.config.ts` — sosyal medya bağlantıları (Discord, GitHub, YouTube, X, TikTok), destek e-postası, sistem gereksinimleri. Boş bırakılan bağlantılar gösterilmez.
- `src/features.ts` — özellik listesi ve durumları. Launcher'da yeni bir özellik tamamlandığında `planned` yerine `since` yazın.
- `public/screens/` — launcher ekran görüntüleri.

## Not: Vite yerine esbuild

Bu ortamda paket kurulumu kapalı olduğu için Vite kurulamadı; build, launcher'la aynı araç olan **esbuild** + **Tailwind CSS v4** ile yapıldı ve test edildi (`scripts/build.mjs`). Ayrıca her sayfa prerender edildiği için arama motorları içeriği JavaScript çalıştırmadan görür.
