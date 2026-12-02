import { ReactNode, useEffect, useState } from 'react';
import { Link, useRouter } from '../router';
import { site } from '../site.config';
import { Icon, Logo } from './ui';

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/features', label: 'Features' },
  { to: '/resources', label: 'Resources' },
  { to: '/download', label: 'Download' },
  { to: '/support', label: 'Support' },
];

export function Navbar() {
  const { path } = useRouter();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(scrollY > 8);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  useEffect(() => setOpen(false), [path]);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled || open ? 'bg-ink/80 backdrop-blur-xl border-b border-nova-500/15' : 'border-b border-transparent'}`}>
      <nav className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 sm:px-8" aria-label="Ana menü">
        <Link to="/" className="flex items-center gap-2.5 shrink-0" aria-label="NOVA CLIENT ana sayfa">
          <Logo size={34} />
          <span className="font-extrabold tracking-[.16em] text-[15px]"><span className="text-gradient">NOVA</span> CLIENT</span>
        </Link>
        <ul className="hidden md:flex items-center gap-1 mx-auto">
          {NAV.map((n) => (
            <li key={n.to}>
              <Link to={n.to} aria-current={path === n.to ? 'page' : undefined}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${path === n.to ? 'text-white bg-nova-500/15' : 'text-muted hover:text-white'}`}>{n.label}</Link>
            </li>
          ))}
        </ul>
        <Link to="/download" className="btn btn-primary hidden md:inline-flex h-10 px-4 text-sm"><Icon.download className="size-4" /> Download</Link>
        <button className="md:hidden ml-auto rounded-lg p-2 text-muted hover:text-white" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="Menüyü aç">
          {open ? <Icon.x className="size-6" /> : <Icon.menu className="size-6" />}
        </button>
      </nav>
      {open && (
        <div className="md:hidden border-t border-nova-500/15 px-5 pb-5">
          <ul className="flex flex-col py-2">
            {NAV.map((n) => <li key={n.to}><Link to={n.to} className={`block rounded-lg px-3 py-3 text-base ${path === n.to ? 'text-white bg-nova-500/15' : 'text-muted'}`}>{n.label}</Link></li>)}
          </ul>
          <Link to="/download" className="btn btn-primary w-full"><Icon.windows /> Download for Windows</Link>
        </div>
      )}
    </header>
  );
}

const SOCIAL_ICON = { discord: Icon.discord, github: Icon.github, youtube: Icon.youtube, x: Icon.x_, tiktok: Icon.tiktok };
const SOCIAL_NAME = { discord: 'Discord', github: 'GitHub', youtube: 'YouTube', x: 'X', tiktok: 'TikTok' };

export function Footer() {
  const socials = (Object.entries(site.social) as [keyof typeof SOCIAL_ICON, string][]).filter(([, url]) => url);
  return (
    <footer className="relative border-t border-nova-500/15 mt-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link to="/" className="flex items-center gap-2.5"><Logo size={38} /><span className="font-extrabold tracking-[.16em]"><span className="text-gradient">NOVA</span> CLIENT</span></Link>
          <p className="mt-4 max-w-xs text-sm text-muted leading-relaxed">{site.tagline}. Minecraft: Java Edition için modern launcher.</p>
          {socials.length > 0 && (
            <div className="mt-5 flex gap-2">
              {socials.map(([k, url]) => {
                const I = SOCIAL_ICON[k];
                return <a key={k} href={url} target="_blank" rel="noopener noreferrer" aria-label={SOCIAL_NAME[k]} className="grid size-10 place-items-center rounded-xl border border-nova-500/20 text-muted hover:text-white hover:border-nova-400 transition"><I /></a>;
              })}
            </div>
          )}
        </div>
        <FooterCol title="Ürün" links={[['/features', 'Özellikler'], ['/download', 'İndir'], ['/download#history', 'Sürüm geçmişi']]} />
        <FooterCol title="Keşfet" links={[['/resources', 'Modlar'], ['/resources?kind=shader', "Shader'lar"], ['/resources?kind=resourcepack', 'Resource Pack'], ['/resources?kind=modpack', "Modpack'ler"]]} />
        <FooterCol title="Destek" links={[['/support', 'Kurulum rehberi'], ['/support#faq', 'SSS'], ['/support#troubleshooting', 'Sorun giderme'], ['/support#requirements', 'Sistem gereksinimleri']]} />
      </div>
      <div className="border-t border-nova-500/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-dim sm:flex-row sm:px-8">
          <span>© {new Date().getFullYear()} NOVA CLIENT</span>
          <span className="sm:ml-auto">NOVA CLIENT, Mojang Studios veya Microsoft ile bağlantılı değildir. Minecraft, Mojang AB'nin ticari markasıdır.</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <div className="text-sm font-semibold mb-4">{title}</div>
      <ul className="space-y-2.5">{links.map(([to, l]) => <li key={to}><Link to={to} className="text-sm text-muted hover:text-white transition">{l}</Link></li>)}</ul>
    </div>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return <main id="main" className="pt-16">{children}</main>;
}

export function PageHero({ eyebrow, title, sub, children }: { eyebrow: string; title: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-220px] h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-nova-600/25 blur-[120px]" />
        <div className="absolute inset-0 dots [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      </div>
      <div className="mx-auto max-w-4xl px-5 pt-16 pb-12 text-center sm:px-8 sm:pt-24">
        <div className="eyebrow mb-4">{eyebrow}</div>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
        {sub && <p className="mx-auto mt-5 max-w-2xl text-lg text-muted leading-relaxed">{sub}</p>}
        {children}
      </div>
    </section>
  );
}
