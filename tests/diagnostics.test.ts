import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {scanTags} from '../server/diagnostics.ts';
import {createApi} from '../server/api.ts';
import {emptyAudit, EXPECTED_TAGS, fetchLiveAudit, parseAudit} from '../src/services/siteAuditService.ts';

const statuses = [200,404,503,302];
async function fixture() {
  let n=0;
  return scanTags(async (url, init) => {
    const target = new URL(String(url));
    assert.equal(target.origin,'https://www.googletagmanager.com');
    assert.equal(target.pathname,'/gtag/js');
    assert.equal(target.searchParams.get('id'),EXPECTED_TAGS[n].id);
    assert.deepEqual([...target.searchParams.keys()],['id']);
    assert.equal(init?.method,'HEAD');
    assert.equal(init?.redirect,'manual');
    assert.equal(init?.body,undefined);
    return new Response(null,{status:statuses[n++]});
  });
}
test('initial diagnostics are unknown, not verified successes', () => {
  const result=emptyAudit();
  assert.equal(result.completedAt,null);
  assert.equal(result.observations.filter(o=>o.status==='not_checked').length,4);
  assert.equal(result.observations.filter(o=>o.status==='not_applicable').length,2);
  assert.ok(result.observations.every(o=>o.httpStatus===null));
});
test('only fixed CDN HEAD requests, preserving HTTP failures and redirects as observations', async () => {
  const result=await fixture();
  assert.deepEqual(result.observations.slice(0,4).map(o=>o.httpStatus),statuses);
  assert.ok(result.observations.slice(0,4).every(o=>o.status==='responded'));
  assert.ok(result.observations.slice(4).every(o=>o.status==='not_applicable'&&o.observedAt===null));
  assert.deepEqual(parseAudit(result),result);
});
test('network failure and timeout remain unknown', async () => {
  const result=await scanTags(async () => {throw new DOMException('timeout','TimeoutError');});
  assert.ok(result.observations.slice(0,4).every(o=>o.status==='unknown'&&o.httpStatus===null&&o.reason.includes('timed out')));
  const failure=await scanTags(async()=>{throw new Error('offline');});
  assert.ok(failure.observations.slice(0,4).every(o=>o.status==='unknown'&&o.reason.includes('failed')));
  assert.deepEqual(parseAudit(result),result);
});
test('reject fake, incomplete, duplicate and inconsistent observations', async () => {
  const good=await fixture();
  assert.throws(()=>parseAudit(emptyAudit()));
  assert.throws(()=>parseAudit({...good,mode:'live'}));
  assert.throws(()=>parseAudit({...good,observations:[]}));
  assert.throws(()=>parseAudit({...good,observations:[good.observations[0],...good.observations.slice(0,5)]}));
  assert.throws(()=>parseAudit({...good,observations:[{...good.observations[0],status:'healthy'},...good.observations.slice(1)]}));
  assert.throws(()=>parseAudit({...good,observations:[{...good.observations[0],source:null},...good.observations.slice(1)]}));
});
test('client rejects missing API, HTML fallback, fake JSON and network failure', async () => {
  const good=await fixture();
  assert.deepEqual(await fetchLiveAudit(undefined,async(url,init)=>{
    assert.equal(url,'/api/scan');assert.equal(init?.method,'GET');assert.equal(new Headers(init?.headers).get('x-diagnostics-request'),'1');
    return Response.json(good);
  }),good);
  await assert.rejects(fetchLiveAudit(undefined,async()=>new Response('not found',{status:404})),/404/);
  await assert.rejects(fetchLiveAudit(undefined,async()=>new Response('<html>SPA</html>',{headers:{'content-type':'text/html'}})),/non-JSON/);
  await assert.rejects(fetchLiveAudit(undefined,async()=>Response.json({status:'success'})),/Invalid audit/);
  await assert.rejects(fetchLiveAudit(undefined,async()=>{throw new Error('network');}),/network/);
});
test('local API denies unconfirmed, external-origin, unknown, legacy and query requests; limits scans', async t => {
  let scans=0;
  const api=createApi(async()=>{scans++;return fixture();},60000);
  const server=createServer((req,res)=>{void api(req,res);});
  server.listen(0,'127.0.0.1');await once(server,'listening');
  t.after(()=>{server.closeAllConnections();server.close();});
  const address=server.address();assert.ok(address&&typeof address!=='string');
  const base='http://127.0.0.1:'+address.port;
  const header={'X-Diagnostics-Request':'1'};
  assert.equal((await fetch(base+'/api/scan')).status,403);
  assert.equal((await fetch(base+'/api/scan',{headers:{...header,Origin:'https://external.invalid'}})).status,403);
  assert.equal((await fetch(base+'/api/scan',{headers:{...header,'Sec-Fetch-Site':'cross-site'}})).status,403);
  assert.equal((await fetch(base+'/api/scan?url=https://external.invalid',{headers:header})).status,400);
  assert.equal((await fetch(base+'/api/scan',{method:'POST',headers:header})).status,405);
  assert.equal((await fetch(base+'/api/ping-ga4',{method:'POST',body:'{}'})).status,405);
  assert.equal((await fetch(base+'/api/ping-ga4')).status,404);
  assert.equal((await fetch(base+'/api/unknown')).status,404);
  assert.equal(scans,0);
  const health=await fetch(base+'/healthz');
  assert.deepEqual(await health.json(),{status:'ok',mode:'local-read-only',eventDispatch:false,emailDispatch:false});
  const response=await fetch(base+'/api/scan',{headers:{...header,Origin:base,'Sec-Fetch-Site':'same-origin'}});
  assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
  assert.equal(parseAudit(await response.json()).mode,'read_only');
  assert.equal((await fetch(base+'/api/scan',{headers:header})).status,429);
  assert.equal(scans,1);
});
test('API scan errors are generic, not fabricated results', async t=>{
  const server=createServer((req,res)=>{void api(req,res);});
  const api=createApi(async()=>{throw new Error('private detail');});
  server.listen(0,'127.0.0.1');await once(server,'listening');
  t.after(()=>{server.closeAllConnections();server.close();});
  const a=server.address();assert.ok(a&&typeof a!=='string');
  const response=await fetch('http://127.0.0.1:'+a.port+'/api/scan',{headers:{'X-Diagnostics-Request':'1'}});
  assert.equal(response.status,503);assert.deepEqual(await response.json(),{error:'scan_unavailable'});
});
