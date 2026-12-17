import type {IncomingMessage, ServerResponse} from 'node:http';
import {scanTags} from './diagnostics.ts';

export function isLocalRequest(req: IncomingMessage): boolean {
  const host = req.headers.host ?? '';
  const address = req.socket.remoteAddress;
  // Do not trust forwarded headers. Only literal loopback hostnames and peers.
  if (!/^(127\.0\.0\.1|localhost|\[::1\])(?::\d{1,5})?$/.test(host)) return false;
  if (address !== '127.0.0.1' && address !== '::1' && address !== '::ffff:127.0.0.1') return false;
  return !req.headers.origin || req.headers.origin === `http://${host}`;
}
function json(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  res.end(JSON.stringify(body));
}
export function createApi(scan = scanTags, cooldownMs = 3000) {
  let busy = false;
  let lastFinished = -Infinity;
  return async (req: IncomingMessage, res: ServerResponse, next: () => void = () => json(res,404,{error:'not_found'})) => {
    const path = (req.url ?? '').split('?')[0];
    if (!path.startsWith('/api/') && path !== '/healthz') return next();
    if (!isLocalRequest(req)) return json(res,403,{error:'local_only'});
    if (req.method !== 'GET') return json(res,405,{error:'method_not_allowed'});
    if (req.url !== path) return json(res,400,{error:'query_not_allowed'});
    if (path === '/healthz') return json(res,200,{status:'ok',mode:'local-read-only',eventDispatch:false,emailDispatch:false});
    if (path !== '/api/scan') return json(res,404,{error:'not_found'});
    // Custom header blocks ordinary cross-site requests. No CORS grants; no forwarded host trust.
    if (req.headers['x-diagnostics-request'] !== '1' ||
        (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')) return json(res,403,{error:'same_origin_required'});
    if (busy || Date.now() - lastFinished < cooldownMs) return json(res,429,{error:'scan_rate_limited'});
    busy = true;
    try { json(res,200,await scan()); }
    catch { json(res,503,{error:'scan_unavailable'}); }
    finally { busy = false; lastFinished = Date.now(); }
  };
}
