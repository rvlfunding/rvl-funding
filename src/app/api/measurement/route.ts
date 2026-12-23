import sitemap from '../../sitemap';

// Only a public web-stream ID and public routes, never an API key.
export const dynamic = 'force-dynamic';
export function GET() {
  const id = process.env.RVL_GA4_ID?.trim();
  const paths = sitemap().map(item => new URL(item.url).pathname);
  paths.push('/privacy', '/zh/privacy', '/retirement-plans-2026.html', '/financial-checklist.html');
  return Response.json({
    id: id && /^G-[A-Z0-9]{6,16}$/.test(id) ? id : null,
    paths,
  }, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
