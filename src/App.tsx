import {useRef, useState} from 'react';
import {emptyAudit, EXPECTED_TAGS, fetchLiveAudit, LIMITATIONS} from './services/siteAuditService.ts';
import {EVENT_NAMES, sampleEvent, validateEvent, type EventName, type ValidationResult} from './services/ga4SimulatorService.ts';
import {buildReport, REVIEW_STEPS} from './services/fixGeneratorService.ts';

type Tab = 'audit' | 'validator' | 'fixes' | 'report';
const TABS: {id:Tab;label:string}[] = [{id:'audit',label:'Tag diagnostic'},{id:'validator',label:'Event validator'},{id:'fixes',label:'Fix review'},{id:'report',label:'Reports'}];
const displayTime = (value: string | null) => value ? new Date(value).toLocaleString() : 'Not checked';

export default function App() {
  const [tab,setTab] = useState<Tab>('audit');
  const [audit,setAudit] = useState(emptyAudit);
  const [scanning,setScanning] = useState(false);
  const [scanError,setScanError] = useState('');
  const scanLock = useRef(false);
  const [eventName,setEventName] = useState<EventName>('purchase');
  const [eventText,setEventText] = useState(() => JSON.stringify(sampleEvent('purchase'),null,2));
  const [validation,setValidation] = useState<ValidationResult|null>(null);
  const [inputError,setInputError] = useState('');
  const [reportNotice,setReportNotice] = useState('');
  const checked = audit.observations.filter(item => item.status === 'responded').length;
  const unknown = audit.observations.filter(item => item.status === 'unknown' || item.status === 'not_checked').length;

  async function scan() {
    if (scanLock.current) return;
    scanLock.current=true;setScanning(true);setScanError('');
    // Clear old evidence while refreshing; a failed refresh never displays stale success.
    setAudit(emptyAudit());
    try {setAudit(await fetchLiveAudit(AbortSignal.timeout(12000)));}
    catch (error) {setScanError(error instanceof Error ? error.message : 'Scan unavailable.');}
    finally {scanLock.current=false;setScanning(false);}
  }
  function selectEvent(name: EventName) {
    setEventName(name);setEventText(JSON.stringify(sampleEvent(name),null,2));setValidation(null);setInputError('');
  }
  function validate() {
    setValidation(null);setInputError('');
    if (eventText.length > 100000) {setInputError('Input exceeds 100,000 characters.');return;}
    try {setValidation(validateEvent(JSON.parse(eventText)));}
    catch {setInputError('Invalid JSON. Check syntax and try again.');}
  }
  function downloadReport() {
    try {
      const url = URL.createObjectURL(new Blob([JSON.stringify(buildReport(audit),null,2)],{type:'application/json'}));
      const anchor = document.createElement('a');
      anchor.href=url;anchor.download='analytics-diagnostic-report.json';anchor.click();
      setTimeout(() => URL.revokeObjectURL(url),1000);
      setReportNotice('Report download requested. No email was sent.');
    } catch {setReportNotice('Download unavailable. You can copy the report text instead.');}
  }
  return <main className="shell">
    <header className="masthead">
      <div><p className="eyebrow">NRN / INSTINCT INK IDENTITY</p><h1>Analytics diagnostics</h1><p className="muted">instinctinkidentity.com</p></div>
      <div className="status-pill"><span className="status-dot"/> Local · Read-only</div>
    </header>
    <nav aria-label="Diagnostics sections" className="nav">
      {TABS.map(item=><button key={item.id} className={tab===item.id?'active':''} aria-current={tab===item.id?'page':undefined} onClick={()=>setTab(item.id)}>{item.label}</button>)}
    </nav>
    <aside className="notice"><strong>Production safety</strong><span>No analytics events, Shopify writes, account sign-ins or email sends are available in this release.</span></aside>
    {tab==='audit' && <section aria-labelledby="audit-title">
      <div className="section-heading"><div><h2 id="audit-title">Tag evidence</h2><p className="muted">Expected identifiers are not detected installations. Check only Google’s tag CDN.</p></div><button className="primary" onClick={scan} disabled={scanning}>{scanning?'Checking…':'Run read-only CDN check'}</button></div>
      <div className="metrics">
        <article><span>HTTP responses observed</span><strong>{checked} / 4</strong></article>
        <article><span>CDN checks unknown / pending</span><strong>{unknown}</strong></article>
        <article><span>GA4 delivery</span><strong>Unverified</strong></article>
        <article><span>Last completed attempt</span><strong className="date">{displayTime(audit.completedAt)}</strong></article>
      </div>
      <div aria-live="polite">{scanning&&<p className="muted">Checking fixed CDN endpoints. No data is sent to Analytics collection endpoints.</p>}{scanError&&<p role="alert" className="error">{scanError} All results remain unverified.</p>}</div>
      <div className="panel table-wrap"><table><thead><tr><th scope="col">Expected identifier</th><th scope="col">CDN observation</th><th scope="col">Observed at</th><th scope="col">Account / installation</th></tr></thead><tbody>
        {EXPECTED_TAGS.map(tag=>{const observed=audit.observations.find(item=>item.id===tag.id)!;return <tr key={tag.id}><td><code>{tag.id}</code><small>{tag.label}</small></td><td><strong className={observed.status==='responded'?'observed':'muted'}>{observed.status==='responded'?`HTTP ${observed.httpStatus} observed`:observed.status==='not_applicable'?'Not applicable':observed.status==='unknown'?'Unknown':'Not checked'}</strong><small>{observed.reason}</small></td><td>{displayTime(observed.observedAt)}</td><td>Unverified</td></tr>})}
      </tbody></table></div>
      <div className="panel caveats"><h3>Evidence limitations</h3><ul>{LIMITATIONS.map(item=><li key={item}>{item}</li>)}</ul></div>
    </section>}
    {tab==='validator' && <section aria-labelledby="validator-title">
      <h2 id="validator-title">Offline event validator</h2><p className="muted">Validate structure and merchandise value against local rules. This is not Google’s validation server and never sends a hit.</p>
      <div className="panel field"><label htmlFor="event-name">Sample event</label><select id="event-name" value={eventName} onChange={e=>selectEvent(e.target.value as EventName)}>{EVENT_NAMES.map(name=><option key={name}>{name}</option>)}</select>
      <label htmlFor="payload">Event JSON</label><textarea id="payload" value={eventText} onChange={e=>{setEventText(e.target.value);setValidation(null);setInputError('');}} rows={15} spellCheck={false} maxLength={100000}/>
      <div className="actions"><button className="primary" onClick={validate}>Validate locally</button><button onClick={()=>selectEvent(eventName)}>Reset sample</button></div>
      {inputError&&<p role="alert" className="error">{inputError}</p>}
      {validation&&<div role="status" className={validation.status==='valid'?'result':'error'}><strong>{validation.status==='valid'?'Passed local checks':'Local validation failed'}</strong><p>Delivery: Not attempted. Deduplication and Google acceptance are unverified.</p>{validation.errors.length>0&&<ul>{validation.errors.map((e,i)=><li key={i}>{e}</li>)}</ul>}</div>}
      </div>
    </section>}
    {tab==='fixes'&&<section aria-labelledby="fix-title"><h2 id="fix-title">Review before applying fixes</h2><p className="muted">No copy-paste production scripts are provided until live configuration and consent have been verified.</p><div className="steps">{REVIEW_STEPS.map((step,i)=><article className="panel" key={step.title}><p className="eyebrow">Review {i+1}</p><h3>{step.title}</h3><p>{step.description}</p><a href={step.reference} rel="noopener noreferrer" target="_blank">Official documentation ↗</a></article>)}</div></section>}
    {tab==='report'&&<section aria-labelledby="report-title"><div className="section-heading"><div><h2 id="report-title">Evidence report</h2><p className="muted">The report contains exactly the current observations, their limitations and review steps. Gmail is disabled.</p></div><button className="primary" onClick={downloadReport} disabled={scanning}>Download JSON</button></div><p role="status">{reportNotice}</p><div className="panel"><h3>Report preview (plain text)</h3><pre>{JSON.stringify({...buildReport(audit),generatedAt:'Set at export'},null,2)}</pre></div></section>}
    <footer>Foundation release · No overall health score without verified evidence.</footer>
  </main>;
}
