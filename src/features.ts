/**
 * Feature catalogue. `since` = shipped in that launcher version,
 * `planned` = on the roadmap. Keep this in sync with nova-client/docs/STATUS.md —
 * the site must never present a planned feature as available.
 */
export type IconName = 'puzzle' | 'cube' | 'flame' | 'sun' | 'image' | 'box' | 'layout' | 'gauge' | 'layers' | 'chat' | 'user' | 'bolt' | 'download';

export interface Feature {
  id: string;
  title: string;
  category: 'Oyun içi' | 'İçerik' | 'Launcher';
  icon: IconName;
  summary: string;
  points: string[];
  since?: string;
  planned?: string;
  screenshot?: string;
}

export const FEATURES: Feature[] = [
  {
    id: 'profiles', title: 'Profile System', category: 'Launcher', icon: 'layers', since: 'v0.4', screenshot: '/screens/profiles.webp',
    summary: 'Her kurulum kendi dünyasında yaşar. Modlar, ayarlar ve kayıtlar profiller arasında asla karışmaz.',
    points: ['Her profile ayrı oyun klasörü', 'Profil başına sürüm, Java, RAM ve JVM argümanları', 'Kopyalama, düzenleme, silme', 'Oyun süresi ve son oynama takibi'],
  },
  {
    id: 'performance', title: 'Performance Optimization', category: 'Launcher', icon: 'gauge', since: 'v0.4', screenshot: '/screens/home.webp',
    summary: 'Doğru Java, doğru bellek, doğrulanmış dosyalar. Oyun daha az uğraşla daha akıcı başlar.',
    points: ['Her sürüm için doğru Java otomatik seçilir', "Eksik Java, Mojang'ın resmî runtime'ından indirilir", 'Optimize edilmiş G1GC varsayılanları', 'Paralel, SHA1 doğrulamalı indirmeler'],
  },
  {
    id: 'versions', title: 'Tüm Minecraft Sürümleri', category: 'Launcher', icon: 'cube', since: 'v0.2', screenshot: '/screens/versions.webp',
    summary: "Mojang'ın resmî listesinden Release, Snapshot, Beta ve Alpha — yeni sürümler çıktığı an listede.",
    points: ['Resmî Mojang manifest', 'Çevrimdışı önbellek', 'Kurulu sürüm göstergesi', 'Eski sürümler için doğru asset ve natives düzeni'],
  },
  {
    id: 'account', title: 'Microsoft Hesabı', category: 'Launcher', icon: 'user', since: 'v0.3',
    summary: "Resmî Microsoft girişi. Şifreniz NOVA'ya hiç girilmez, oturum anahtarları Windows şifrelemesiyle korunur.",
    points: ['Device code ile güvenli giriş', 'Birden fazla hesap ve hızlı geçiş', 'Skin görüntüleme', 'DPAPI ile şifreli token saklama'],
  },
  {
    id: 'custom-mods', title: 'Custom Mods', category: 'Oyun içi', icon: 'bolt', planned: 'v0.8',
    summary: 'FPS, CPS, Keystrokes, Armor Status, Zoom ve daha fazlası — oyunun içinde, tek menüden.',
    points: ['21 yerleşik HUD modu', 'Aç/kapat, renk ve boyut ayarı', 'Toggle Sprint / Sneak', 'Yalnızca bilgi gösterir; oyun mekaniğini değiştirmez'],
  },
  {
    id: 'hud-editor', title: 'HUD Editor', category: 'Oyun içi', icon: 'layout', planned: 'v0.9',
    summary: 'HUD öğelerini sürükleyip bırakın, boyutlandırın, renklendirin ve profiller halinde kaydedin.',
    points: ['Sürükle-bırak yerleşim', 'Saydamlık ve hizalama', 'Canlı önizleme', 'Özel HUD profilleri'],
  },
  {
    id: 'modrinth', title: 'Modrinth Integration', category: 'İçerik', icon: 'puzzle', planned: 'v0.5',
    summary: "Modrinth'teki binlerce modu launcher'dan arayın, tek tıkla doğru profile kurun.",
    points: ['Sürüm ve yükleyici filtreleri', 'Otomatik bağımlılık kurulumu', 'Uyumsuzluk tespiti', 'Güncelleme ve kaldırma'],
  },
  {
    id: 'curseforge', title: 'CurseForge Integration', category: 'İçerik', icon: 'flame', planned: 'v0.5',
    summary: 'CurseForge kataloğu da aynı arayüzde. Fabric, Forge, NeoForge ve Quilt desteğiyle.',
    points: ['Resmî CurseForge API', 'Kategori ve popülerlik sıralaması', 'Dosya doğrulama', 'Modpack içe aktarma'],
  },
  {
    id: 'shaders', title: 'Shader Browser', category: 'İçerik', icon: 'sun', planned: 'v0.7',
    summary: 'Shader paketlerini önizleyin, sürümünüze uygun olanı seçin, Iris ile çalıştırın.',
    points: ['Sürüme göre filtre', 'Iris uyumluluk kontrolü', 'Profil başına shader klasörü', 'Güncelleme ve kaldırma'],
  },
  {
    id: 'resourcepacks', title: 'Resource Pack Browser', category: 'İçerik', icon: 'image', planned: 'v0.7',
    summary: 'PvP, Default, Realistic, Animated — texture paketlerini kategoriyle keşfedin.',
    points: ['Kategori ve sürüm filtresi', 'Önizleme', 'Tek tıkla kurulum', 'Paket yönetimi'],
  },
  {
    id: 'modpacks', title: 'Modpack Manager', category: 'İçerik', icon: 'box', planned: 'v0.6',
    summary: 'Kendi modpack’inizi oluşturun, paylaşın ya da Modrinth ve CurseForge paketlerini içe aktarın.',
    points: ['.mrpack ve CurseForge ZIP', 'İçe ve dışa aktarma', 'Kendi sürümü ve yükleyicisi', 'Tek tıkla güncelleme'],
  },
  {
    id: 'discord', title: 'Discord Rich Presence', category: 'Launcher', icon: 'chat', planned: 'v0.9',
    summary: "Ne oynadığınızı Discord'da gösterin; istemezseniz tek tıkla kapatın.",
    points: ['Oynanan sürüm ve süre', 'NOVA CLIENT logosu', 'Ayarlardan aç/kapat'],
  },
];
