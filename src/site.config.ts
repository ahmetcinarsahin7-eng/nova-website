/**
 * Site-wide settings. Fill in the social links and contact address you
 * actually own; empty entries are simply not shown.
 */
export const site = {
  name: 'NOVA CLIENT',
  tagline: 'A New Way to Experience Minecraft',
  description: 'NOVA CLIENT; Minecraft sürümlerini, profilleri, Microsoft hesabını ve indirmeleri tek bir modern launcher\'da toplar. Windows için ücretsiz.',
  /** Absolute public URL, used for canonical links, Open Graph and the sitemap. Set SITE_URL when building. */
  url: process.env.SITE_URL || 'https://novaclient.example',
  social: {
    discord: '',   // e.g. https://discord.gg/xxxx
    github: '',    // e.g. https://github.com/your-org/nova-client
    youtube: '',
    x: '',
    tiktok: '',
  } as Record<'discord' | 'github' | 'youtube' | 'x' | 'tiktok', string>,
  supportEmail: '', // e.g. destek@novaclient.example
};

export const requirements = {
  minimum: [
    ['İşletim sistemi', 'Windows 10 (64-bit), sürüm 1909 veya üzeri'],
    ['İşlemci', 'Intel Core i3 / AMD Ryzen 3 veya dengi'],
    ['Bellek', '4 GB RAM (oyuna 2 GB ayrılabilir)'],
    ['Ekran kartı', 'OpenGL 4.4 destekli (Intel HD 520 / GTX 750 / RX 460)'],
    ['Depolama', '1 GB boş alan + her Minecraft sürümü için ~500 MB'],
    ['İnternet', 'Kurulum, giriş ve indirmeler için gerekli'],
  ],
  recommended: [
    ['İşletim sistemi', 'Windows 11 (64-bit)'],
    ['İşlemci', 'Intel Core i5 / AMD Ryzen 5 veya üzeri'],
    ['Bellek', '8–16 GB RAM'],
    ['Ekran kartı', 'GTX 1060 / RX 580 veya üzeri (shader\'lar için)'],
    ['Depolama', 'SSD, 10 GB boş alan'],
    ['İnternet', 'Geniş bant'],
  ],
} as const;
