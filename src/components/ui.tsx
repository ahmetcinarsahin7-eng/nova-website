import { ReactNode, useEffect, useRef, useState } from 'react';

/** NOVA star logo — same artwork as the launcher icon (nova-client/assets/logo.svg). */
export function Logo({ size = 40, intro = false, className = '' }: { size?: number; intro?: boolean; className?: string }) {
  const id = intro ? 'li' : 'ls';
  return (
    <svg viewBox="0 0 256 256" width={size} height={size} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}bg`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1a0b2e" /><stop offset="1" stopColor="#07040d" /></linearGradient>
        <linearGradient id={`${id}st`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e9d5ff" /><stop offset=".45" stopColor="#a855f7" /><stop offset="1" stopColor="#6d28d9" /></linearGradient>
        <radialGradient id={`${id}gl`} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#a855f7" stopOpacity=".55" /><stop offset="1" stopColor="#a855f7" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x="8" y="8" width="240" height="240" rx="56" fill={`url(#${id}bg)`} />
      <rect x="8.5" y="8.5" width="239" height="239" rx="55.5" fill="none" stroke="#7c3aed" strokeOpacity=".45" />
      <circle cx="128" cy="128" r="96" fill={`url(#${id}gl)`} />
      <ellipse className={intro ? 'intro-ring' : ''} cx="128" cy="128" rx="86" ry="30" fill="none" stroke="#c084fc" strokeOpacity=".55" strokeWidth="5" transform="rotate(-28 128 128)" />
      <g className={intro ? 'intro-star' : ''}>
        <path d="M128 36 L146 110 L220 128 L146 146 L128 220 L110 146 L36 128 L110 110 Z" fill={`url(#${id}st)`} />
        <path d="M128 84 L136 120 L172 128 L136 136 L128 172 L120 136 L84 128 L120 120 Z" fill="#f5f3ff" />
      </g>
      <circle cx="196" cy="84" r="7" fill="#e9d5ff" />
    </svg>
  );
}

/** Fades children in when they scroll into view. */
export function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }: { children: ReactNode; className?: string; delay?: number; as?: 'div' | 'section' | 'li' }) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    if (!('IntersectionObserver' in window)) { setShown(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setShown(true); io.disconnect(); }
    }, { rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref as any} className={`reveal ${shown ? 'in' : ''} ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>{children}</Tag>;
}

export function SectionHead({ eyebrow, title, sub, center = true }: { eyebrow?: string; title: ReactNode; sub?: ReactNode; center?: boolean }) {
  return (
    <Reveal className={`max-w-2xl ${center ? 'mx-auto text-center' : ''} mb-12`}>
      {eyebrow && <div className="eyebrow mb-3">{eyebrow}</div>}
      <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">{title}</h2>
      {sub && <p className="mt-4 text-muted text-lg leading-relaxed">{sub}</p>}
    </Reveal>
  );
}

export function Status({ since, planned }: { since?: string; planned?: string }) {
  if (since) return <span className="chip bg-emerald-400/10 text-emerald-300">● {since} ile kullanılabilir</span>;
  return <span className="chip bg-nova-500/15 text-nova-300">◌ Planlandı · {planned}</span>;
}

const P = (d: ReactNode) => ({ className = 'size-5' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">{d}</svg>
);

export const Icon = {
  windows: ({ className = 'size-5' }: { className?: string }) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M3 5.5 10.5 4.4v7.1H3V5.5Zm8.5-1.2L21 3v8.5h-9.5V4.3ZM3 12.5h7.5v7.1L3 18.5v-6Zm8.5 0H21V21l-9.5-1.3v-7.2Z" /></svg>
  ),
  download: P(<><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></>),
  arrow: P(<><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>),
  menu: P(<><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>),
  x: P(<><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>),
  check: P(<path d="m5 12 5 5L20 7" />),
  copy: P(<><rect x="8" y="8" width="13" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>),
  shield: P(<><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></>),
  search: P(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>),
  external: P(<><path d="M14 4h6v6" /><path d="M10 14 20 4" /><path d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5" /></>),
  chevron: P(<path d="m6 9 6 6 6-6" />),
  puzzle: P(<path d="M10 4a2 2 0 1 1 4 0v2h4v4h-2a2 2 0 1 0 0 4h2v4h-4v-2a2 2 0 1 0-4 0v2H6v-4h2a2 2 0 1 0 0-4H6V6h4V4Z" />),
  cube: P(<><path d="m12 2.5 8.5 4.75v9.5L12 21.5l-8.5-4.75v-9.5L12 2.5Z" /><path d="M12 12v9.5" /><path d="m20.5 7.25-8.5 4.75-8.5-4.75" /></>),
  flame: P(<path d="M12 3c1 3.5 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5Z" />),
  sun: P(<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>),
  image: P(<><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></>),
  box: P(<><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V4h8v3" /><path d="M3 12h18" /></>),
  layout: P(<><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /><path d="M9 21V9" /></>),
  gauge: P(<><path d="M12 14 16 9" /><path d="M3.5 18a9 9 0 1 1 17 0" /></>),
  layers: P(<><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" /></>),
  chat: P(<path d="M4 5h16v11H8l-4 4V5Z" />),
  user: P(<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
  bolt: P(<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />),
  github: ({ className = 'size-5' }: { className?: string }) => <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 3 .8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .6 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2Z" /></svg>,
  discord: ({ className = 'size-5' }: { className?: string }) => <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M19.6 5.3A16.6 16.6 0 0 0 15.5 4l-.5 1a15.4 15.4 0 0 0-6 0L8.5 4a16.6 16.6 0 0 0-4.1 1.3C1.8 9.2 1.1 13 1.4 16.7A16.7 16.7 0 0 0 6.5 19.3l1.1-1.7a10.8 10.8 0 0 1-1.7-.8l.4-.3a11.9 11.9 0 0 0 11.4 0l.4.3c-.5.3-1.1.6-1.7.8l1.1 1.7a16.6 16.6 0 0 0 5.1-2.6c.4-4.3-.6-8-3-11.4ZM8.8 14.5c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm6.4 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z" /></svg>,
  youtube: ({ className = 'size-5' }: { className?: string }) => <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12 31 31 0 0 0 2 15.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-3.8 31 31 0 0 0-.4-3.8ZM10 15V9l5.2 3L10 15Z" /></svg>,
  x_: ({ className = 'size-5' }: { className?: string }) => <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L2 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z" /></svg>,
  tiktok: ({ className = 'size-5' }: { className?: string }) => <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M16.5 3a4.8 4.8 0 0 0 4 4.4v3.2a8 8 0 0 1-4-1.2v6.3A6.3 6.3 0 1 1 10.2 9.4v3.3a3 3 0 1 0 3 3V3h3.3Z" /></svg>,
};

export function Screenshot({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return (
    <figure className={`relative rounded-2xl border border-nova-500/25 bg-panel p-1.5 shadow-[0_40px_120px_-40px_rgba(168,85,247,.6)] ${className}`}>
      <div className="flex items-center gap-1.5 px-3 py-2">
        <span className="size-2.5 rounded-full bg-white/10" /><span className="size-2.5 rounded-full bg-white/10" /><span className="size-2.5 rounded-full bg-white/10" />
        <span className="ml-3 text-[11px] tracking-[.2em] text-dim font-semibold">NOVA CLIENT</span>
      </div>
      <img src={src} alt={alt} loading="lazy" decoding="async" width={1360} height={860} className="w-full h-auto rounded-xl" />
    </figure>
  );
}

export function CopyButton({ text, label = 'Kopyala' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="inline-flex items-center gap-1.5 rounded-lg border border-nova-500/30 px-2.5 py-1 text-xs text-muted hover:text-white hover:border-nova-400 transition"
      onClick={() => { void navigator.clipboard?.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); }}>
      {done ? <Icon.check className="size-3.5" /> : <Icon.copy className="size-3.5" />}{done ? 'Kopyalandı' : label}
    </button>
  );
}
