// Local only (script/site-server): serves the built site and the API on one origin, as production does, where the
// ingress routes /api/* to the API (D86). Listens on HOST:PORT, sends /api/* to DEVTAB_API_DEV_URL and everything else
// to the site's own server on SITE_PORT. Never used in production.
import { request as httpRequest, createServer } from 'node:http';

const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 4321);
const site = new URL(`http://127.0.0.1:${process.env.SITE_PORT}`);
const api = new URL(process.env.DEVTAB_API_DEV_URL || 'http://127.0.0.1:8080');

createServer((incoming, outgoing) => {
  const target = incoming.url?.startsWith('/api/') ? api : site;
  const forwarded = httpRequest(
    {
      hostname: target.hostname,
      port: target.port,
      method: incoming.method,
      path: incoming.url,
      headers: { ...incoming.headers, 'x-forwarded-for': incoming.socket.remoteAddress ?? '' },
    },
    answer => {
      outgoing.writeHead(answer.statusCode ?? 502, answer.headers);
      answer.pipe(outgoing);
    },
  );
  forwarded.on('error', () => {
    if (!outgoing.headersSent) outgoing.writeHead(502, { 'content-type': 'text/plain' });
    outgoing.end('upstream unavailable');
  });
  incoming.pipe(forwarded);
}).listen(port, host, () => console.log(`site and /api on http://${host}:${port} (/api → ${api.origin})`));
