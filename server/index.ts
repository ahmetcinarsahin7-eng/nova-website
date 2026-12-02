import { join } from 'node:path';
import { createApp } from './app';

const port = Number(process.env.PORT ?? 8080);
const host = process.env.HOST ?? '0.0.0.0';

const server = createApp({
  distDir: process.env.DIST_DIR ?? join(process.cwd(), 'dist'),
  releasesDir: process.env.RELEASES_DIR ?? join(process.cwd(), 'releases'),
  publishToken: process.env.PUBLISH_TOKEN,
  curseforgeKey: process.env.CURSEFORGE_API_KEY,
  modrinthBase: process.env.MODRINTH_API_BASE,     // optional override (testing / mirrors)
  curseforgeBase: process.env.CURSEFORGE_API_BASE,
});

server.listen(port, host, () => {
  console.log(`NOVA CLIENT web: http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`);
  if (!process.env.PUBLISH_TOKEN) console.log('  ! PUBLISH_TOKEN ayarlı değil: sürüm yayınlama kapalı.');
  if (!process.env.CURSEFORGE_API_KEY) console.log('  ! CURSEFORGE_API_KEY ayarlı değil: CurseForge kataloğu kapalı.');
});

for (const sig of ['SIGINT', 'SIGTERM'] as const) process.on(sig, () => server.close(() => process.exit(0)));
