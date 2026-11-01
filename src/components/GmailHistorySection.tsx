import React, { useEffect, useState } from 'react';
import { type User } from 'firebase/auth';
import {
  fetchRecentAuditEmails,
  type SentEmailRecord
} from '../services/gmailAuthService';
import {
  Mail,
  Send,
  Clock,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  Inbox,
  User as UserIcon
} from 'lucide-react';

interface GmailHistorySectionProps {
  user: User | null;
  onOpenSendModal: () => void;
}

export const GmailHistorySection: React.FC<GmailHistorySectionProps> = ({
  user,
  onOpenSendModal
}) => {
  const [emails, setEmails] = useState<SentEmailRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadEmails = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const records = await fetchRecentAuditEmails();
      setEmails(records);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadEmails();
  }, [user]);

  return (
    <div className="space-y-6">
      {/* Account Status Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base font-bold text-white tracking-tight">
                  Gmail Workspace Integration
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Authorized
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Connected account: <strong className="text-slate-200">{user?.email || 'nicholasnatividad818@gmail.com'}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onOpenSendModal}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all flex items-center space-x-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Compose &amp; Send Audit Report</span>
            </button>

            <button
              onClick={loadEmails}
              disabled={isLoading}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
              title="Refresh sent history"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Sent History List */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
            <Inbox className="w-4 h-4 text-cyan-400" />
            <span>Recent Gmail Audit Dispatches</span>
          </h3>
          <span className="text-[11px] text-slate-500">
            Messages matching subject &quot;Instinct Ink Identity&quot;
          </span>
        </div>

        {emails.length === 0 ? (
          <div className="py-12 text-center text-slate-500">
            <Mail className="w-8 h-8 mx-auto mb-2 opacity-30 text-indigo-400" />
            <p className="text-xs">No dispatched reports found in recent Gmail threads.</p>
            <p className="text-[11px] text-slate-600 mt-1">
              Click &quot;Compose &amp; Send Audit Report&quot; above to dispatch the first report to nicholasnatividad818@gmail.com.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {emails.map(email => (
              <div
                key={email.id}
                className="p-4 bg-slate-900/60 hover:bg-slate-900 border border-slate-800 rounded-xl transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="font-semibold text-xs text-white">{email.subject}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-[11px] text-slate-500">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(email.sentAt).toLocaleString()}</span>
                  </div>
                </div>

                <div className="text-xs text-slate-400 mt-1">
                  Recipient: <span className="text-slate-300 font-mono">{email.to}</span>
                </div>

                {email.snippet && (
                  <p className="text-[11px] text-slate-400 mt-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/60 line-clamp-2">
                    {email.snippet}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
