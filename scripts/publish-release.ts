/**
 * Upload a launcher build to a running NOVA website.
 *   PUBLISH_TOKEN=… npm run publish-release -- --url https://novaclient.example --version 0.5.0 \
 *     --file ../nova-client/release/NovaClient-Setup-0.5.0.exe --notes "Modrinth desteği" [--channel beta]
 * The server computes size and SHA-256 itself; this script only streams the file.
 */
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { basename } from 'node:path';
import { Readable } from 'node:stream';

const args = new Map<string, string>();
for (let i = 2; i < process.argv.length; i += 2) args.set(process.argv[i].replace(/^--/, ''), process.argv[i + 1] ?? '');

const url = args.get('url') ?? process.env.NOVA_SITE_URL;
const token = process.env.PUBLISH_TOKEN;
const version = args.get('version');
const file = args.get('file');
if (!url || !token || !version || !file) {
  console.error('Kullanım: PUBLISH_TOKEN=… publish-release --url <site> --version <x.y.z> --file <exe> [--notes <metin> | --notes-file <dosya>] [--channel beta]');
  process.exit(1);
}
const notes = args.get('notes-file') ? await readFile(args.get('notes-file')!, 'utf8') : args.get('notes') ?? '';
const size = (await stat(file)).size;
const res = await fetch(`${url.replace(/\/$/, '')}/api/releases/${encodeURIComponent(version)}?file=${encodeURIComponent(basename(file))}&channel=${args.get('channel') === 'beta' ? 'beta' : 'stable'}`, {
  method: 'PUT',
  headers: { Authorization: `Bearer ${token}`, 'Content-Length': String(size), 'x-release-notes': Buffer.from(notes).toString('base64') },
  body: Readable.toWeb(createReadStream(file)) as any,
  duplex: 'half',
} as RequestInit);
const body = await res.json();
if (!res.ok) { console.error(`Yayınlanamadı (${res.status}):`, body.error ?? body); process.exit(1); }
console.log(`Yayınlandı: ${body.version}  ${body.url}\nSHA-256: ${body.sha256}\nBoyut: ${body.size} bayt`);
