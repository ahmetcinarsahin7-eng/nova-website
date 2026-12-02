// GET /api/catalog — Modrinth / CurseForge search. The CurseForge key stays in Netlify env vars.
import { CurseForgeCatalog, ModrinthCatalog, parseCatalogQuery, UpstreamError } from '../../server/catalog';

const modrinth = new ModrinthCatalog(process.env.MODRINTH_API_BASE);
const curseforge = new CurseForgeCatalog(process.env.CURSEFORGE_API_KEY, process.env.CURSEFORGE_API_BASE);

export default async (req: Request) => {
  const sp = new URL(req.url).searchParams;
  const source = sp.get('source') === 'curseforge' ? curseforge : modrinth;
  try {
    const data = await source.search(parseCatalogQuery(sp));
    return Response.json(data, { headers: { 'Cache-Control': 'public, max-age=120', 'Netlify-CDN-Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } });
  } catch (e) {
    const status = e instanceof UpstreamError ? e.status : 502;
    const error = e instanceof UpstreamError ? e.message : 'Katalog servisine ulaşılamadı.';
    return Response.json({ code: 'UPSTREAM', error }, { status, headers: { 'Cache-Control': 'no-store' } });
  }
};

export const config = { path: '/api/catalog' };
