import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ url }) => {
  const origin = url.origin;
  const publicPaths = [
    '/',
    '/about',
    '/vision-mission',
    '/programme',
    '/schedule',
    '/sessions',
    '/speakers',
    '/workshops',
    '/exhibition',
    '/zones',
    '/schools',
    '/news',
    '/gallery',
    '/register',
    '/contact',
    '/registration-status',
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publicPaths.map((p) => `  <url><loc>${origin}${p}</loc></url>`).join('\n')}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
