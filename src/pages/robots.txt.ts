/**
 * `/robots.txt`: everything may be crawled; the `noindex` pages say so
 * themselves (a page blocked here could never show its `noindex`). It names
 * the sitemap, and in a comment /llms.txt, the map for AI agents: no field
 * for it is standardised, and agents look for it at /llms.txt anyway.
 */
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) =>
  new Response(
    [
      'User-agent: *',
      'Allow: /',
      '',
      `Sitemap: ${new URL('/sitemap.xml', site)}`,
      '',
      `# The site's map for AI agents: ${new URL('/llms.txt', site)}`,
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
