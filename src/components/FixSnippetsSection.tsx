import React, { useState } from 'react';
import {
  getThemeLiquidSnippet,
  getCustomWebPixelSnippet
} from '../services/fixGeneratorService';
import {
  Copy,
  Check,
  FileCode,
  ShieldCheck,
  ExternalLink,
  Layers,
  Sparkles,
  AlertOctagon,
  Eye,
  HelpCircle
} from 'lucide-react';

export const FixSnippetsSection: React.FC = () => {
  const [activeSnippetTab, setActiveSnippetTab] = useState<'theme' | 'shopify-admin' | 'pixel' | 'debugview'>('theme');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const themeCode = getThemeLiquidSnippet();
  const pixelCode = getCustomWebPixelSnippet();

  const handleCopy = (code: string, key: string) => {
    navigator.clipboard.writeText(code);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center space-x-2">
              <FileCode className="w-5 h-5 text-cyan-400" />
              <span>Production Code Fixes &amp; Implementation Center</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Engineered specifically for <strong>instinctinkidentity.com</strong> (Theme ID: 192814547253).
            </p>
          </div>
        </div>

        {/* Tab buttons */}
        <div className="flex flex-wrap gap-2 mt-5 border-t border-slate-800 pt-4">
          <button
            onClick={() => setActiveSnippetTab('theme')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeSnippetTab === 'theme'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            1. theme.liquid &lt;head&gt; (Consent Mode v2 + GA4)
          </button>

          <button
            onClick={() => setActiveSnippetTab('shopify-admin')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeSnippetTab === 'shopify-admin'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            2. Dead Tag Removal (Shopify Admin)
          </button>

          <button
            onClick={() => setActiveSnippetTab('pixel')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeSnippetTab === 'pixel'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-sm'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            3. Shopify Customer Events Pixel (Alternative)
          </button>

          <button
            onClick={() => setActiveSnippetTab('debugview')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeSnippetTab === 'debugview'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            4. Real-time Verification Checklist
          </button>
        </div>
      </div>

      {/* Tab 1: theme.liquid */}
      {activeSnippetTab === 'theme' && (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <span>Add to Shopify theme.liquid before &lt;/head&gt;</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Initializes Consent Mode v2 default state, loads <code className="text-cyan-400">G-13079X53E8</code>, <code className="text-cyan-400">GT-PZSQKD2P</code>, and <code className="text-cyan-400">AW-18404891844</code> while stripping the broken tag.
              </p>
            </div>

            <button
              onClick={() => handleCopy(themeCode, 'theme')}
              className="px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-sm transition-colors cursor-pointer self-start sm:self-auto"
            >
              {copiedKey === 'theme' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white" />
                  <span>Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Code Snippet</span>
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800 overflow-x-auto">
            <pre className="text-xs font-mono text-cyan-300 leading-relaxed whitespace-pre">
              {themeCode}
            </pre>
          </div>

          <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800/80 text-xs text-slate-300 space-y-2">
            <h4 className="font-bold text-white flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>How to Apply in Shopify Admin:</span>
            </h4>
            <ol className="list-decimal list-inside space-y-1 text-slate-400 pl-1">
              <li>Log in to <strong className="text-slate-200">Shopify Admin</strong> &gt; <strong className="text-slate-200">Online Store</strong> &gt; <strong className="text-slate-200">Themes</strong>.</li>
              <li>Click the three dots (<strong className="text-slate-200">…</strong>) on your current live theme &gt; <strong className="text-slate-200">Edit code</strong>.</li>
              <li>Open <code className="text-cyan-300 font-mono">layout/theme.liquid</code> from the left sidebar.</li>
              <li>Paste the snippet above directly underneath the opening <code className="text-cyan-300 font-mono">&lt;head&gt;</code> tag.</li>
              <li>Click <strong className="text-slate-200">Save</strong>.</li>
            </ol>
          </div>
        </div>
      )}

      {/* Tab 2: Shopify Admin Dead Tag Removal */}
      {activeSnippetTab === 'shopify-admin' && (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="border-b border-slate-800/80 pb-3">
            <div className="flex items-center space-x-2">
              <AlertOctagon className="w-5 h-5 text-rose-400" />
              <h3 className="text-sm font-bold text-white">
                How to Remove the Dead Tag (G-031JS10NV7) from Shopify App
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Shopify currently injects <code className="text-rose-400 font-mono">G-031JS10NV7</code> via the <em>Google &amp; YouTube channel</em> web pixel. Follow these steps to purge it:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold text-xs">
                1
              </div>
              <h4 className="font-bold text-white">Open Sales Channel</h4>
              <p className="text-slate-400 leading-relaxed">
                In Shopify Admin, go to <strong>Sales Channels</strong> on the left navigation and click <strong>Google &amp; YouTube</strong>.
              </p>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold text-xs">
                2
              </div>
              <h4 className="font-bold text-white">Open GA4 Settings</h4>
              <p className="text-slate-400 leading-relaxed">
                Click <strong>Settings</strong> at the top right, scroll down to the <strong>Google Analytics 4</strong> property section.
              </p>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold text-xs">
                3
              </div>
              <h4 className="font-bold text-white">Select Only Valid Stream</h4>
              <p className="text-slate-400 leading-relaxed">
                Disconnect or uncheck <code className="text-rose-400 font-mono">G-031JS10NV7</code>. Ensure only <code className="text-emerald-400 font-mono">G-13079X53E8</code> is connected.
              </p>
            </div>
          </div>

          <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-300">
            <strong>Note on Secondary Merchant Center:</strong> In the same settings panel, verify if you intended to have two Merchant Center accounts (<code className="font-mono">MC-455RFXYQ8X</code> and <code className="font-mono">MC-356LQK06YM</code>). Disconnecting the unused account prevents duplicate shopping catalog indexing.
          </div>
        </div>
      )}

      {/* Tab 3: Custom Pixel */}
      {activeSnippetTab === 'pixel' && (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                Shopify Customer Events Custom Pixel Script
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                If you prefer Shopify&apos;s sandboxed Web Pixel architecture without third-party app conflicts.
              </p>
            </div>

            <button
              onClick={() => handleCopy(pixelCode, 'pixel')}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-sm transition-colors cursor-pointer self-start sm:self-auto"
            >
              {copiedKey === 'pixel' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white" />
                  <span>Copied Pixel Code!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Pixel Code</span>
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800 overflow-x-auto">
            <pre className="text-xs font-mono text-indigo-300 leading-relaxed whitespace-pre">
              {pixelCode}
            </pre>
          </div>

          <div className="text-xs text-slate-400 bg-slate-900/50 p-3 rounded-xl border border-slate-800">
            <strong>Where to paste:</strong> Shopify Admin &gt; Settings &gt; Customer Events &gt; Add custom pixel &gt; Name it &quot;GA4 Canonical Pixel&quot; &gt; Paste code and click <strong>Connect</strong>.
          </div>
        </div>
      )}

      {/* Tab 4: Verification */}
      {activeSnippetTab === 'debugview' && (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="border-b border-slate-800/80 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Eye className="w-5 h-5 text-emerald-400" />
              <span>Real-Time GA4 DebugView &amp; Google Tag Assistant Verification</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Verify that live traffic and events are properly hitting your Google Analytics 4 property.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 space-y-1.5">
              <div className="font-bold text-emerald-400 flex items-center space-x-1.5">
                <Check className="w-4 h-4" />
                <span>Step 1: Open Google Tag Assistant</span>
              </div>
              <p className="text-slate-300">
                Go to <a href="https://tagassistant.google.com" target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline">tagassistant.google.com</a> and enter <code className="text-slate-200">https://instinctinkidentity.com/</code>.
              </p>
              <p className="text-slate-400 text-[11px]">
                Tag Assistant will open your store in a debug session. Confirm that <strong className="text-slate-200">G-13079X53E8</strong> and <strong className="text-slate-200">GT-PZSQKD2P</strong> show green badges, and <strong className="text-rose-400">G-031JS10NV7</strong> is no longer listed.
              </p>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 space-y-1.5">
              <div className="font-bold text-emerald-400 flex items-center space-x-1.5">
                <Check className="w-4 h-4" />
                <span>Step 2: Check GA4 DebugView</span>
              </div>
              <p className="text-slate-300">
                In Google Analytics 4 (<a href="https://analytics.google.com" target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline">analytics.google.com</a>), navigate to <strong className="text-slate-200">Admin</strong> &gt; <strong className="text-slate-200">DebugView</strong> (under Property display).
              </p>
              <p className="text-slate-400 text-[11px]">
                Events dispatched from this suite or from your store will appear second-by-second in the timeline with item parameters and currency.
              </p>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 space-y-1.5">
              <div className="font-bold text-emerald-400 flex items-center space-x-1.5">
                <Check className="w-4 h-4" />
                <span>Step 3: Test Live Conversion in GA4 Runner</span>
              </div>
              <p className="text-slate-300">
                Use the <strong className="text-cyan-400">&quot;Run GA4 Live&quot;</strong> tab in this applet to fire a sample purchase event and confirm transaction deduplication and revenue tracking.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
