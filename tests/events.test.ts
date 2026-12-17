import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EVENT_NAMES, sampleEvent, validateEvent} from '../src/services/ga4SimulatorService.ts';
import {buildReport} from '../src/services/fixGeneratorService.ts';
import {emptyAudit} from '../src/services/siteAuditService.ts';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {readFileSync} from 'node:fs';

test('every sample validates offline, never marks delivery as attempted',()=>{
  for(const name of EVENT_NAMES){
    const result=validateEvent(sampleEvent(name));
    assert.equal(result.status,'valid',JSON.stringify(result.errors));
    assert.equal(result.delivery,'not_attempted');assert.equal(result.mode,'offline');
  }
});
test('purchase quantity, net merchandise value, tax and shipping remain separate',()=>{
  const purchase={name:'purchase',params:{transaction_id:'TEST-1',currency:'USD',value:50,tax:4,shipping:6,items:[{item_id:'A',price:25,quantity:2}]}};
  assert.equal(validateEvent(purchase).status,'valid');
  for(const patch of [{value:60},{transaction_id:''},{currency:'NOPE'},{value:Infinity},{items:[]},{items:[{item_id:'A',price:25,quantity:-2}]},{items:[{item_id:'A',price:25,quantity:1.5}]},{tax:-1},{send_to:'G-test'},{debug_mode:true}]){
    assert.equal(validateEvent({...purchase,params:{...purchase.params,...patch}}).status,'invalid',JSON.stringify(patch));
  }
});
test('malformed and arbitrary events cannot pass offline validation',()=>{
  for(const input of [null,[],{}, {name:'unknown',params:{}},{name:'page_view',params:{page_location:'javascript:alert(1)'}},{name:'search',params:{search_term:'',send_to:'G-test'}},{...sampleEvent('purchase'),destination:'GA4'}]){
    assert.equal(validateEvent(input).status,'invalid');
    assert.equal(validateEvent(input).delivery,'not_attempted');
  }
});
test('report keeps provenance, limitations, disabled email and text escaping',()=>{
  const report=buildReport(emptyAudit());
  assert.equal(report.emailDispatch,'disabled');
  assert.equal(report.audit.completedAt,null);
  assert.ok(report.limitations.some(s=>s.includes('unverified')));
  const hostile=JSON.stringify({...report,untrusted:'<img src=x onerror=alert(1)>'});
  const rendered=renderToStaticMarkup(createElement('pre',null,hostile));
  assert.ok(rendered.includes('&lt;img'));assert.ok(!rendered.includes('<img'));
  const app=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf-8');
  assert.ok(!app.includes('dangerouslySetInnerHTML'));
});
test('no legacy event dispatch or mail integration in executable services',()=>{
  for(const path of ['../src/App.tsx','../src/services/ga4SimulatorService.ts','../src/services/siteAuditService.ts','../src/services/fixGeneratorService.ts','../server/diagnostics.ts','../server/api.ts','../vite.config.ts']){
    const source=readFileSync(new URL(path,import.meta.url),'utf-8');
    assert.doesNotMatch(source,/google-analytics\.com\/(?:g\/collect|mp\/collect)|gmail\.googleapis\.com|dangerouslySetInnerHTML|\/api\/ping-ga4/);
  }
});
