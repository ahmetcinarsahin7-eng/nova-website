// GET /api/releases, /api/releases/latest, /download/latest — backed by GitHub Releases.
import { githubReleases } from '../../server/github';

const CDN = { 'Cache-Control': 'public, max-age=60', 'Netlify-CDN-Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600' };

export default async (req: Request) => {
  const url = new URL(req.url);
  const repo = process.env.GITHUB_REPO;
  if (!repo) return Response.json({ code: 'NOT_CONFIGURED', error: 'GITHUB_REPO ayarlanmadı.' }, { status: 503 });
  try {
    const data = await githubReleases(repo, { token: process.env.GITHUB_TOKEN, base: process.env.GITHUB_API_BASE, includeBeta: url.searchParams.get('beta') === '1' });
    if (url.pathname === '/download/latest') {
      return data.latest
        ? new Response(null, { status: 302, headers: { Location: data.latest.url, 'Cache-Control': 'no-cache', 'Netlify-CDN-Cache-Control': 'public, s-maxage=120' } })
        : new Response(null, { status: 302, headers: { Location: '/download' } });
    }
    if (url.pathname === '/api/releases/latest') {
      return data.latest ? Response.json(data.latest, { headers: CDN }) : Response.json({ code: 'NO_RELEASE', error: 'Henüz yayınlanmış bir sürüm yok.' }, { status: 404, headers: CDN });
    }
    return Response.json(data, { headers: CDN });
  } catch (e: any) {
    return Response.json({ code: 'UPSTREAM', error: e?.message ?? 'Sürüm bilgisi alınamadı.' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
};

export const config = { path: ['/api/releases', '/api/releases/latest', '/download/latest'] };
