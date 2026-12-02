// GET /api/config — tells the site which optional features are enabled (never returns secrets).
export default async () =>
  Response.json({ curseforge: !!process.env.CURSEFORGE_API_KEY }, { headers: { 'Cache-Control': 'public, max-age=300' } });

export const config = { path: '/api/config' };
