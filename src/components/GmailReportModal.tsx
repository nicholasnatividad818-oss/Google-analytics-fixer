import React, { useState } from 'react';
import { type User } from 'firebase/auth';
import {
  Mail,
  X,
  AlertTriangle,
  Send,
  Eye,
  CheckCircle2,
  ShieldAlert,
  FileText
} from 'lucide-react';
import { generateAuditEmailHtml } from '../services/fixGeneratorService';

interface GmailReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onConfirmSend: (recipient: string, subject: string, htmlContent: string) => Promise<void>;
  isSending: boolean;
  auditScore: number;
}

export const GmailReportModal: React.FC<GmailReportModalProps> = ({
  isOpen,
  onClose,
  user,
  onConfirmSend,
  isSending,
  auditScore
}) => {
  const [recipient, setRecipient] = useState('nicholasnatividad818@gmail.com');
  const [subject, setSubject] = useState(
    'Google Analytics 4 & Tag Health Audit — instinctinkidentity.com'
  );
  const [showPreview, setShowPreview] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const htmlEmail = generateAuditEmailHtml({
    recipientName: user?.displayName || 'Nicholas Natividad',
    recipientEmail: recipient,
    storeName: 'Instinct Ink Identity',
    domain: 'instinctinkidentity.com',
    score: auditScore,
    tagsSummary: '1 Critical Dead Tag (G-031JS10NV7 404), 1 Healthy GA4 Stream (G-13079X53E8), Google Tag (GT-PZSQKD2P)',
    criticalIssues: [
      'G-031JS10NV7 returns HTTP 404 on Google CDN (causes network failures on store)',
      'Missing direct <head> gtag.js snippet in theme.liquid (relies only on sandboxed pixel)',
      'Google Consent Mode v2 default signals not declared'
    ],
    resolvedItems: []
  });

  const handleSend = async () => {
    setErrorMessage(null);
    try {
      await onConfirmSend(recipient, subject, htmlEmail);
      setSendSuccess(true);
      setTimeout(() => {
        setSendSuccess(false);
        onClose();
      }, 2500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to dispatch email via Gmail API.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Confirm &amp; Send Audit Report via Gmail
              </h3>
              <p className="text-xs text-slate-400">
                Dispatches audit summary and code fixes directly from your authorized Gmail account.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isSending}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* User Confirmation Callout (Mandatory workspace-integration confirmation) */}
          <div className="p-3.5 bg-amber-500/10 border border-amber-500/25 rounded-xl text-amber-300 space-y-1">
            <div className="font-bold flex items-center space-x-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>User Confirmation Required</span>
            </div>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              You are about to send an email through your connected Google Workspace / Gmail account (
              <strong className="text-white">{user?.email || 'nicholasnatividad818@gmail.com'}</strong>
              ). Please review the details below before confirming.
            </p>
          </div>

          {sendSuccess && (
            <div className="p-3.5 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-emerald-300 flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Email successfully sent to <strong>{recipient}</strong> via Gmail API!</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 bg-rose-500/15 border border-rose-500/30 rounded-xl text-rose-300 flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Form fields */}
          <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Recipient Email:</label>
              <input
                type="email"
                value={recipient}
                onChange={e => setRecipient(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Subject Line:</label>
              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-slate-500 text-[11px]">
                Report includes: Detected Tags, 404 Dead Tag Alert, Theme Fix, Score ({auditScore}/100)
              </span>
              <button
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className="text-cyan-400 hover:text-cyan-300 flex items-center space-x-1 font-semibold text-[11px]"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showPreview ? 'Hide HTML Preview' : 'Show HTML Preview'}</span>
              </button>
            </div>
          </div>

          {/* Preview Frame */}
          {showPreview && (
            <div className="border border-slate-800 rounded-xl p-3 bg-slate-950 max-h-56 overflow-y-auto">
              <div
                className="bg-white rounded p-4 text-slate-900"
                dangerouslySetInnerHTML={{ __html: htmlEmail }}
              />
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-end space-x-2.5">
          <button
            onClick={onClose}
            disabled={isSending}
            className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={handleSend}
            disabled={isSending || sendSuccess}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all flex items-center space-x-2 cursor-pointer disabled:opacity-50"
          >
            <Send className={`w-3.5 h-3.5 ${isSending ? 'animate-spin' : ''}`} />
            <span>{isSending ? 'Sending via Gmail API...' : 'Confirm & Send Email'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
