import {createServer} from 'node:http';
import {readFile, stat} from 'node:fs/promises';
import {resolve, extname, relative, isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createApi, isLocalRequest} from './api.ts';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const mime: Record<string,string> = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.woff2':'font/woff2'};
const api = createApi();
const port = Number(process.env.PORT ?? '4173');
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT.');
await stat(resolve(dist, 'index.html'));
const server = createServer((req,res) => {
  res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; font-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Cache-Control','no-store');
  if (!isLocalRequest(req)) {res.writeHead(403);res.end('Local access only');return;}
  void api(req,res,() => {
    void (async () => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {res.writeHead(405);res.end();return;}
      const pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
      const file = pathname === '/' ? resolve(dist,'index.html') : resolve(dist,'.'+pathname);
      const rel = relative(dist,file);
      if (rel.startsWith('..') || isAbsolute(rel) || !mime[extname(file)]) {res.writeHead(404);res.end();return;}
      const bytes = await readFile(file);
      res.writeHead(200,{'Content-Type':mime[extname(file)]});
      res.end(req.method === 'HEAD' ? undefined : bytes);
    })().catch(() => {if (!res.headersSent) res.writeHead(404);res.end();});
  }).catch(() => {if (!res.headersSent) res.writeHead(500);res.end();});
});
server.requestTimeout = 10000;
server.headersTimeout = 5000;
server.maxHeadersCount = 50;
server.listen(port,'127.0.0.1', () => console.log(`Local diagnostics: http://127.0.0.1:${port}`));
