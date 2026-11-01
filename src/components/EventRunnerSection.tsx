import React, { useState } from 'react';
import {
  runSimulatedGA4Event,
  INSTINCT_INK_CATALOG,
  type SimulationResult
} from '../services/ga4SimulatorService';
import {
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Send,
  ShoppingCart,
  Eye,
  CreditCard,
  Search,
  FileText,
  Activity,
  Layers,
  Sparkles,
  Terminal,
  Zap
} from 'lucide-react';

interface EventRunnerSectionProps {
  initialTagId?: string;
}

export const EventRunnerSection: React.FC<EventRunnerSectionProps> = ({
  initialTagId = 'G-13079X53E8'
}) => {
  const [selectedTag, setSelectedTag] = useState<string>(initialTagId);
  const [logs, setLogs] = useState<SimulationResult[]>([]);
  const [isRunningSequence, setIsRunningSequence] = useState(false);
  const [activeLog, setActiveLog] = useState<SimulationResult | null>(null);
  const [searchTerm, setSearchTerm] = useState('cybernetic ink hoodie');

  const handleFireEvent = async (eventName: string, customParams: Record<string, any> = {}) => {
    const res = await runSimulatedGA4Event(eventName, selectedTag, customParams);
    setLogs(prev => [res, ...prev.slice(0, 19)]);
    setActiveLog(res);

    // Also call backend proxy to simulate real network hit to GA4 collect
    fetch('/api/ping-ga4', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ measurement_id: selectedTag, name: eventName })
    }).catch(() => null);
  };

  const handleRunFullJourney = async () => {
    if (isRunningSequence) return;
    setIsRunningSequence(true);

    const steps = ['page_view', 'view_item', 'add_to_cart', 'view_cart', 'begin_checkout', 'purchase'];
    for (const step of steps) {
      await handleFireEvent(step);
      // Brief pause between steps for realistic simulation
      await new Promise(r => setTimeout(r, 650));
    }

    setIsRunningSequence(false);
  };

  return (
    <div className="space-y-6">
      {/* Control Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              <h2 className="text-lg font-bold text-white tracking-tight">
                Live Google Analytics 4 Event Dispatcher &amp; Debugger
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Dispatch live e-commerce telemetry to verify tag tracking, dataLayer schema conformance, and Google Analytics 4 DebugView synchronization for <strong>instinctinkidentity.com</strong>.
            </p>
          </div>

          {/* Tag Selector */}
          <div className="flex items-center space-x-3 bg-slate-950 p-2 rounded-xl border border-slate-800">
            <span className="text-xs font-semibold text-slate-400 pl-2">Target Tag:</span>
            <select
              value={selectedTag}
              onChange={e => setSelectedTag(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-xs font-mono font-bold rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="G-13079X53E8">G-13079X53E8 (Primary Active GA4)</option>
              <option value="G-031JS10NV7">G-031JS10NV7 (Dead 404 Tag)</option>
              <option value="GT-PZSQKD2P">GT-PZSQKD2P (Master Google Tag)</option>
            </select>
          </div>
        </div>

        {selectedTag === 'G-031JS10NV7' && (
          <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>
              <strong>Warning:</strong> You are targeting the dead tag <code className="font-mono">G-031JS10NV7</code>. Hits dispatched here will simulate the real-world 404 failure happening on the live Shopify store.
            </span>
          </div>
        )}
      </div>

      {/* Main Grid: Controls on Left, Log Stream on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Event Buttons */}
        <div className="lg:col-span-5 space-y-4">
          {/* Automated Full Journey Button */}
          <div className="bg-gradient-to-r from-cyan-950/40 via-indigo-950/40 to-slate-900 border border-cyan-800/40 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">Automated E-Commerce Journey</h3>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                6-Stage Flow
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Fires the full funnel in sequence: Page View → View Item → Add to Cart → View Cart → Begin Checkout → Purchase.
            </p>
            <button
              onClick={handleRunFullJourney}
              disabled={isRunningSequence}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs shadow-md shadow-cyan-500/20 transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              <Zap className={`w-4 h-4 ${isRunningSequence ? 'animate-spin' : ''}`} />
              <span>{isRunningSequence ? 'Running E-Commerce Flow...' : 'Run Full Customer Journey Flow'}</span>
            </button>
          </div>

          {/* Individual Event Buttons */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
              <Terminal className="w-3.5 h-3.5 text-indigo-400" />
              <span>Fire Individual Events</span>
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleFireEvent('page_view')}
                className="p-3 bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 rounded-xl text-left transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-cyan-300">page_view</span>
                  <Eye className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400" />
                </div>
                <div className="text-[10px] text-slate-400 mt-1">Homepage visit</div>
              </button>

              <button
                onClick={() => handleFireEvent('view_item')}
                className="p-3 bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 rounded-xl text-left transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-cyan-300">view_item</span>
                  <FileText className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400" />
                </div>
                <div className="text-[10px] text-slate-400 mt-1">Product catalog item</div>
              </button>

              <button
                onClick={() => handleFireEvent('add_to_cart')}
                className="p-3 bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/40 rounded-xl text-left transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-indigo-300">add_to_cart</span>
                  <ShoppingCart className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400" />
                </div>
                <div className="text-[10px] text-slate-400 mt-1">Add product to bag</div>
              </button>

              <button
                onClick={() => handleFireEvent('view_cart')}
                className="p-3 bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/40 rounded-xl text-left transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-indigo-300">view_cart</span>
                  <ShoppingCart className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400" />
                </div>
                <div className="text-[10px] text-slate-400 mt-1">Cart summary</div>
              </button>

              <button
                onClick={() => handleFireEvent('begin_checkout')}
                className="p-3 bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/40 rounded-xl text-left transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-amber-300">begin_checkout</span>
                  <CreditCard className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400" />
                </div>
                <div className="text-[10px] text-slate-400 mt-1">Initiate checkout</div>
              </button>

              <button
                onClick={() => handleFireEvent('purchase')}
                className="p-3 bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/40 rounded-xl text-left transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-300">purchase</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400" />
                </div>
                <div className="text-[10px] text-slate-400 mt-1">Order completion</div>
              </button>
            </div>

            {/* Custom Search Event */}
            <div className="pt-2">
              <span className="text-[11px] text-slate-400 font-medium block mb-1.5">
                Test Storefront Search Event:
              </span>
              <div className="flex items-center space-x-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="Search query..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <button
                  onClick={() => handleFireEvent('search', { search_term: searchTerm })}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-cyan-300 rounded-lg border border-slate-700 transition-colors"
                >
                  Fire
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Console & Payload Inspector */}
        <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <div className="flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Telemetry Stream &amp; Validation Log
                </h3>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-[11px] text-slate-500 font-mono">
                  {logs.length} Hits Recorded
                </span>
                {logs.length > 0 && (
                  <button
                    onClick={() => {
                      setLogs([]);
                      setActiveLog(null);
                    }}
                    className="text-[11px] text-slate-500 hover:text-slate-300 p-1"
                    title="Clear Log"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Log Stream List */}
            {logs.length === 0 ? (
              <div className="py-16 text-center text-slate-500">
                <Activity className="w-8 h-8 mx-auto mb-2 opacity-30 text-cyan-400" />
                <p className="text-xs">No events fired yet.</p>
                <p className="text-[11px] text-slate-600 mt-1">
                  Click &apos;Run Full Customer Journey Flow&apos; or fire an individual event to start telemetry.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {logs.map(log => {
                  const isSelected = activeLog?.id === log.id;
                  const isErr = log.status === 'error';

                  return (
                    <div
                      key={log.id}
                      onClick={() => setActiveLog(log)}
                      className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-slate-900 border-cyan-500/50 shadow-sm'
                          : 'bg-slate-900/40 hover:bg-slate-900 border-slate-800/80'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        {isErr ? (
                          <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        )}
                        <span className="font-mono font-bold text-white">{log.eventName}</span>
                        <span className="text-[10px] text-slate-500 font-mono">•</span>
                        <span className="text-[11px] font-mono text-slate-400">{log.targetTag}</span>
                      </div>

                      <div className="flex items-center space-x-2">
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                            isErr
                              ? 'bg-rose-500/20 text-rose-400'
                              : 'bg-emerald-500/10 text-emerald-400'
                          }`}
                        >
                          HTTP {log.httpStatus}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {log.durationMs}ms
                        </span>
                        <span className="text-[10px] text-slate-500">{log.timestamp}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Log Payload Inspector */}
          {activeLog && (
            <div className="mt-4 pt-4 border-t border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Payload &amp; Validation ({activeLog.eventName})
                </span>
                <span className="text-[10px] font-mono text-cyan-400">
                  debug_mode: 1 (Enabled for GA4 DebugView)
                </span>
              </div>

              {/* Validation Notes */}
              <div className="mb-2 space-y-1">
                {activeLog.validationNotes.map((note, idx) => (
                  <div
                    key={idx}
                    className={`text-[11px] px-2.5 py-1 rounded font-mono ${
                      note.startsWith('FAIL')
                        ? 'bg-rose-950/40 text-rose-300 border border-rose-900/40'
                        : 'bg-emerald-950/30 text-emerald-300 border border-emerald-900/30'
                    }`}
                  >
                    {note}
                  </div>
                ))}
              </div>

              <div className="bg-slate-900 rounded-lg p-3 max-h-48 overflow-y-auto border border-slate-800">
                <pre className="text-[11px] font-mono text-cyan-300">
                  {JSON.stringify(activeLog.payload, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
