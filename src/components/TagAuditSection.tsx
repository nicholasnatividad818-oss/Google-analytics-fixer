import React, { useState } from 'react';
import {
  type DetectedTag,
  type TagIssue,
  type SiteAuditResult
} from '../services/siteAuditService';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ShieldAlert,
  ArrowRight,
  ExternalLink,
  Flame,
  Zap,
  Tag,
  Code2,
  Terminal,
  Activity,
  Layers,
  Sparkles
} from 'lucide-react';

interface TagAuditSectionProps {
  audit: SiteAuditResult;
  onNavigateToFixes: () => void;
  onNavigateToRunner: (tagId: string) => void;
}

export const TagAuditSection: React.FC<TagAuditSectionProps> = ({
  audit,
  onNavigateToFixes,
  onNavigateToRunner
}) => {
  const [resolvedIssues, setResolvedIssues] = useState<Record<string, boolean>>({});
  const [selectedTag, setSelectedTag] = useState<DetectedTag | null>(audit.tags[0]);

  const toggleIssueResolved = (id: string) => {
    setResolvedIssues(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const resolvedCount = Object.values(resolvedIssues).filter(Boolean).length;
  const dynamicScore = Math.min(
    100,
    audit.overallScore + resolvedCount * Math.round((100 - audit.overallScore) / audit.issues.length)
  );

  return (
    <div className="space-y-8">
      {/* Top Hero / Health Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Score & Executive Status */}
        <div className="lg:col-span-5 bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-xl flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs uppercase font-bold tracking-widest text-slate-400 flex items-center space-x-1.5">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                <span>Google Tag Health Index</span>
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                instinctinkidentity.com
              </span>
            </div>

            <div className="flex items-baseline space-x-4 my-2">
              <div className="text-5xl sm:text-6xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-rose-400 to-cyan-400">
                {dynamicScore}
              </div>
              <div className="text-slate-500 text-lg font-medium">/ 100</div>
              <div className="ml-auto">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    dynamicScore >= 90
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      : dynamicScore >= 70
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                  }`}
                >
                  {dynamicScore >= 90 ? 'Healthy' : dynamicScore >= 70 ? 'Needs Fix' : 'Critical Errors'}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Google Tag Audit discovered <strong>1 Critical Dead Tag</strong> (<code className="text-rose-400">G-031JS10NV7</code> returning 404), a missing direct <code className="text-slate-300">&lt;head&gt;</code> script in Shopify theme, and uninitialized Google Consent Mode v2.
            </p>
          </div>

          <div className="pt-6 border-t border-slate-800/80 mt-6 grid grid-cols-3 gap-2 text-center">
            <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/60">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Detected Tags</span>
              <span className="text-base font-bold text-white font-mono">{audit.tags.length}</span>
            </div>
            <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/60">
              <span className="text-[10px] text-rose-400 uppercase tracking-wider block">Dead / 404 Tags</span>
              <span className="text-base font-bold text-rose-400 font-mono">1</span>
            </div>
            <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/60">
              <span className="text-[10px] text-cyan-400 uppercase tracking-wider block">Resolved</span>
              <span className="text-base font-bold text-cyan-400 font-mono">
                {resolvedCount} / {audit.issues.length}
              </span>
            </div>
          </div>
        </div>

        {/* Architecture & Store Verification */}
        <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
                <Layers className="w-4 h-4 text-indigo-400" />
                <span>Shopify Tag Architecture Breakdown</span>
              </h3>
              <span className="text-xs text-indigo-400 font-mono">chwap7-xu.myshopify.com</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 flex items-start space-x-3">
                <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-200">Direct theme.liquid &lt;head&gt;</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">
                    Not present. Google Tag Assistant cannot directly connect in browser.
                  </div>
                </div>
              </div>

              <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 flex items-start space-x-3">
                <XCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-200">Google Consent Mode v2</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">
                    Missing default consent signals. Google Ads conversion modeling disabled.
                  </div>
                </div>
              </div>

              <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 flex items-start space-x-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-200">Primary GA4 Stream Active</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">
                    <span className="font-mono text-emerald-400">G-13079X53E8</span> is responding with 200 OK on Google CDN.
                  </div>
                </div>
              </div>

              <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-rose-300">Conflicting Dead Stream</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">
                    <span className="font-mono text-rose-400">G-031JS10NV7</span> fires on every event and returns 404.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-400 flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Full fix bundle prepared with instant copy snippets</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={onNavigateToFixes}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center space-x-1.5 transition-colors shadow-sm"
              >
                <span>View Copy-Paste Fixes</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Detected Tag Inventory Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight flex items-center space-x-2">
              <Tag className="w-4 h-4 text-cyan-400" />
              <span>Detected Tag Inventory & Live Google CDN Status</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Real-time HTTP health check results from Google&apos;s Tag Manager CDN (<code className="text-slate-300">googletagmanager.com/gtag/js</code>)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {audit.tags.map(tag => {
            const isDead = tag.status === 'error';
            const isWarning = tag.status === 'warning';
            const isHealthy = tag.status === 'healthy';

            return (
              <div
                key={tag.id}
                onClick={() => setSelectedTag(tag)}
                className={`cursor-pointer rounded-xl p-5 border transition-all relative ${
                  selectedTag?.id === tag.id
                    ? 'ring-2 ring-cyan-500/50 bg-slate-900 border-cyan-500/40 shadow-lg'
                    : 'bg-slate-900/60 hover:bg-slate-900/90 border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        isHealthy
                          ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50'
                          : isDead
                          ? 'bg-rose-500 shadow-sm shadow-rose-500/50 animate-pulse'
                          : 'bg-amber-400'
                      }`}
                    ></span>
                    <span className="font-mono text-sm font-bold text-white tracking-tight">
                      {tag.id}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider ${
                      isHealthy
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : isDead
                        ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}
                  >
                    {tag.statusCode} {isDead ? 'NOT FOUND' : isHealthy ? 'OK' : 'LINK'}
                  </span>
                </div>

                <div className="mt-2.5">
                  <h4 className="text-xs font-semibold text-slate-200">{tag.name}</h4>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {tag.details}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">
                    {tag.eventsMapped.length > 1
                      ? `${tag.eventsMapped.length} Events Bound`
                      : tag.eventsMapped[0] || 'Tag Linked'}
                  </span>
                  {tag.type === 'GA4' && (
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        onNavigateToRunner(tag.id);
                      }}
                      className="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center space-x-1"
                    >
                      <span>Simulate</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Tag Details Drawer/Modal */}
        {selectedTag && (
          <div className="mt-4 bg-slate-900/90 border border-slate-800 rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <span className="font-mono text-base font-bold text-cyan-400">{selectedTag.id}</span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs font-semibold text-slate-200">{selectedTag.name}</span>
              </div>
              {selectedTag.cdnUrl && (
                <a
                  href={selectedTag.cdnUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-cyan-400 hover:underline flex items-center space-x-1 font-mono"
                >
                  <span>Test Google CDN Link</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-500 font-semibold uppercase text-[10px] block mb-1">
                  Analysis & Status
                </span>
                <p className="text-slate-300 leading-relaxed bg-slate-950/50 p-3 rounded-lg border border-slate-800/60">
                  {selectedTag.details}
                </p>
              </div>

              <div>
                <span className="text-slate-500 font-semibold uppercase text-[10px] block mb-1">
                  Mapped E-commerce Events
                </span>
                <div className="bg-slate-950/50 p-2.5 rounded-lg border border-slate-800/60 flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                  {selectedTag.eventsMapped.map((ev, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[11px]"
                    >
                      {ev}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Critical Issues & Guided Action Checklist */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>Diagnostic Findings & Action Checklist</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Review and resolve each architectural fault found in instinctinkidentity.com&apos;s setup
            </p>
          </div>
          <div className="text-xs text-slate-400">
            Check off items as you apply them in Shopify
          </div>
        </div>

        <div className="space-y-3">
          {audit.issues.map(issue => {
            const isResolved = resolvedIssues[issue.id];
            const isCritical = issue.severity === 'critical';
            const isHigh = issue.severity === 'high';

            return (
              <div
                key={issue.id}
                className={`rounded-xl border p-5 transition-all ${
                  isResolved
                    ? 'bg-slate-900/30 border-slate-800/60 opacity-60'
                    : isCritical
                    ? 'bg-gradient-to-r from-rose-950/20 to-slate-900 border-rose-900/40'
                    : isHigh
                    ? 'bg-gradient-to-r from-amber-950/15 to-slate-900 border-amber-900/30'
                    : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start space-x-3">
                    <button
                      onClick={() => toggleIssueResolved(issue.id)}
                      className={`mt-1 w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                        isResolved
                          ? 'bg-emerald-500 border-emerald-500 text-slate-950'
                          : 'border-slate-600 hover:border-cyan-400 bg-slate-950'
                      }`}
                    >
                      {isResolved && <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                            isCritical
                              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                              : isHigh
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {issue.severity}
                        </span>
                        <h4
                          className={`text-sm font-bold ${
                            isResolved ? 'line-through text-slate-400' : 'text-slate-100'
                          }`}
                        >
                          {issue.title}
                        </h4>
                      </div>

                      <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                        {issue.description}
                      </p>

                      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-slate-950/50 p-3 rounded-lg border border-slate-800/70">
                        <div>
                          <span className="text-rose-400 font-bold block mb-0.5">Impact:</span>
                          <span className="text-slate-400">{issue.impact}</span>
                        </div>
                        <div>
                          <span className="text-cyan-400 font-bold block mb-0.5">Required Action:</span>
                          <span className="text-slate-300">{issue.fixAction}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
