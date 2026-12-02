import { useEffect } from 'react';
import { Footer, Navbar, Page } from './components/layout';
import { Logo } from './components/ui';
import { Download } from './pages/Download';
import { Features } from './pages/Features';
import { Home } from './pages/Home';
import { Resources } from './pages/Resources';
import { Support } from './pages/Support';
import { Link, matchRoute, Route, useRouter } from './router';
import { site } from './site.config';

/** Per-route SEO metadata, used by the prerenderer and on client navigation. */
export const META: Record<Route, { title: string; description: string }> = {
  '/': { title: `${site.name} — ${site.tagline}`, description: site.description },
  '/features': { title: `Özellikler — ${site.name}`, description: 'Profil sistemi, otomatik Java, tüm Minecraft sürümleri, Microsoft hesabı; yolda: Modrinth, CurseForge, shader, resource pack, modpack, HUD Editor ve oyun içi modlar.' },
  '/resources': { title: `Mod, Shader ve Resource Pack Keşfet — ${site.name}`, description: 'Modrinth ve CurseForge kataloglarında mod, shader, resource pack ve modpack ara; sürüme ve yükleyiciye göre filtrele.' },
  '/download': { title: `İndir — ${site.name} for Windows`, description: 'NOVA CLIENT Windows kurulum dosyası: güncel sürüm, dosya boyutu, SHA-256 doğrulaması, sistem gereksinimleri ve sürüm geçmişi.' },
  '/support': { title: `Destek — ${site.name}`, description: 'NOVA CLIENT kurulum rehberi, sık sorulan sorular, sorun giderme ve sistem gereksinimleri.' },
  '404': { title: `Sayfa bulunamadı — ${site.name}`, description: site.description },
};

function NotFound() {
  return (
    <Page>
      <section className="mx-auto flex max-w-xl flex-col items-center px-5 py-32 text-center">
        <Logo size={96} />
        <h1 className="mt-8 text-5xl font-extrabold">404</h1>
        <p className="mt-3 text-muted">Aradığın sayfa bulunamadı.</p>
        <Link to="/" className="btn btn-primary mt-8">Ana sayfaya dön</Link>
      </section>
    </Page>
  );
}

export function App() {
  const { path } = useRouter();
  const route = matchRoute(path);
  useEffect(() => {
    document.title = META[route].title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', META[route].description);
  }, [route]);
  const view = route === '/' ? <Home /> : route === '/features' ? <Features /> : route === '/resources' ? <Resources />
    : route === '/download' ? <Download /> : route === '/support' ? <Support /> : <NotFound />;
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-panel focus:px-4 focus:py-2">İçeriğe geç</a>
      <Navbar />
      <div key={route}>{view}</div>
      <Footer />
    </>
  );
}
