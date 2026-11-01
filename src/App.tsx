/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { type User } from 'firebase/auth';
import {
  initAuth,
  googleSignIn,
  logout,
  sendEmailViaGmail
} from './services/gmailAuthService';
import {
  fetchLiveAudit,
  type SiteAuditResult
} from './services/siteAuditService';
import { Navbar } from './components/Navbar';
import { TagAuditSection } from './components/TagAuditSection';
import { EventRunnerSection } from './components/EventRunnerSection';
import { FixSnippetsSection } from './components/FixSnippetsSection';
import { GmailReportModal } from './components/GmailReportModal';
import { GmailHistorySection } from './components/GmailHistorySection';
import {
  Activity,
  PlayCircle,
  FileCode,
  Mail,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Flame,
  Layers,
  Sparkles
} from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<'audit' | 'runner' | 'fixes' | 'reports'>('audit');
  const [auditData, setAuditData] = useState<SiteAuditResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [runnerInitialTag, setRunnerInitialTag] = useState('G-13079X53E8');

  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Initialize Firebase Auth listener on app load
  useEffect(() => {
    const unsubscribe = initAuth(
      (authedUser, accessToken) => {
        setUser(authedUser);
        setToken(accessToken);
        setNeedsAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
      }
    );

    // Initial site audit
    loadAudit();

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadAudit = async () => {
    setIsScanning(true);
    try {
      // First try backend scan if available
      const scanRes = await fetch('/api/scan').catch(() => null);
      if (scanRes && scanRes.ok) {
        const liveStatus = await scanRes.json();
        const baseAudit = await fetchLiveAudit();
        if (liveStatus?.tags) {
          baseAudit.tags = baseAudit.tags.map(t => {
            if (liveStatus.tags[t.id]) {
              return {
                ...t,
                statusCode: liveStatus.tags[t.id].status,
                status: liveStatus.tags[t.id].healthy ? 'healthy' : 'error'
              };
            }
            return t;
          });
        }
        setAuditData(baseAudit);
      } else {
        const audit = await fetchLiveAudit();
        setAuditData(audit);
      }
    } catch {
      const fallback = await fetchLiveAudit();
      setAuditData(fallback);
    } finally {
      setIsScanning(false);
    }
  };

  const handleLoginSuccess = (authedUser: User, accessToken: string) => {
    setUser(authedUser);
    setToken(accessToken);
    setNeedsAuth(false);
    showToast(`Signed in as ${authedUser.email}`);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    showToast('Signed out of Google Workspace.');
  };

  const handleSendEmailReport = async (
    recipient: string,
    subject: string,
    htmlContent: string
  ) => {
    if (!user) {
      // Prompt user to sign in first
      setIsLoggingIn(true);
      try {
        const res = await googleSignIn();
        if (res) {
          handleLoginSuccess(res.user, res.accessToken);
        } else {
          throw new Error('Sign-in cancelled or failed');
        }
      } catch (e: any) {
        setIsLoggingIn(false);
        throw new Error(`Google sign-in required: ${e.message}`);
      } finally {
        setIsLoggingIn(false);
      }
    }

    setIsSendingEmail(true);
    try {
      await sendEmailViaGmail(recipient, subject, htmlContent);
      showToast(`Report sent to ${recipient} via Gmail!`);
    } finally {
      setIsSendingEmail(false);
    }
  };

  const navigateToRunnerWithTag = (tagId: string) => {
    setRunnerInitialTag(tagId);
    setActiveTab('runner');
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-cyan-500/50 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center space-x-2 text-xs font-semibold animate-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation Bar */}
      <Navbar
        user={user}
        needsAuth={needsAuth}
        isLoggingIn={isLoggingIn}
        onLoginSuccess={handleLoginSuccess}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onTriggerScan={loadAudit}
        isScanning={isScanning}
        onOpenEmailModal={() => setIsEmailModalOpen(true)}
      />

      {/* Brand Hero Sub-Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-b border-slate-800/80 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            <div className="text-xs">
              <span className="text-slate-400">Target Store: </span>
              <span className="font-bold text-white">Instinct Ink Identity</span>
              <span className="text-slate-500 font-mono ml-2">(instinctinkidentity.com)</span>
            </div>
          </div>

          <div className="flex items-center space-x-4 text-xs font-mono">
            <div className="flex items-center space-x-1.5 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span>Active GA4: G-13079X53E8</span>
            </div>
            <div className="flex items-center space-x-1.5 text-rose-400">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
              <span>Dead 404: G-031JS10NV7</span>
            </div>
            <div className="hidden sm:flex items-center space-x-1.5 text-cyan-400">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
              <span>Container: GT-PZSQKD2P</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'audit' && auditData && (
          <TagAuditSection
            audit={auditData}
            onNavigateToFixes={() => setActiveTab('fixes')}
            onNavigateToRunner={navigateToRunnerWithTag}
          />
        )}

        {activeTab === 'runner' && (
          <EventRunnerSection initialTagId={runnerInitialTag} />
        )}

        {activeTab === 'fixes' && <FixSnippetsSection />}

        {activeTab === 'reports' && (
          <GmailHistorySection
            user={user}
            onOpenSendModal={() => setIsEmailModalOpen(true)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            Built for <strong className="text-slate-400">Instinct Ink Identity</strong> (NRN™) • Powered by Google Analytics 4 &amp; Google Workspace Gmail API
          </div>
          <div className="text-[11px] text-slate-600 font-mono">
            Verified Domain: instinctinkidentity.com
          </div>
        </div>
      </footer>

      {/* Mandatory User Confirmation Modal for Gmail Send */}
      <GmailReportModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        user={user}
        onConfirmSend={handleSendEmailReport}
        isSending={isSendingEmail}
        auditScore={auditData?.overallScore || 68}
      />
    </div>
  );
}
