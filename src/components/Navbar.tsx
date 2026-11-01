import React from 'react';
import { type User } from 'firebase/auth';
import { googleSignIn, logout } from '../services/gmailAuthService';
import {
  Activity,
  ExternalLink,
  Mail,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  LogOut,
  Layers,
  PlayCircle,
  FileCode
} from 'lucide-react';

interface NavbarProps {
  user: User | null;
  needsAuth: boolean;
  isLoggingIn: boolean;
  onLoginSuccess: (user: User, token: string) => void;
  onLogout: () => void;
  activeTab: 'audit' | 'runner' | 'fixes' | 'reports';
  setActiveTab: (tab: 'audit' | 'runner' | 'fixes' | 'reports') => void;
  onTriggerScan: () => void;
  isScanning: boolean;
  onOpenEmailModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  needsAuth,
  isLoggingIn,
  onLoginSuccess,
  onLogout,
  activeTab,
  setActiveTab,
  onTriggerScan,
  isScanning,
  onOpenEmailModal
}) => {
  const handleSignIn = async () => {
    try {
      const res = await googleSignIn();
      if (res) {
        onLoginSuccess(res.user, res.accessToken);
      }
    } catch (err) {
      console.error('Failed to sign in:', err);
    }
  };

  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Store Identity */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-fuchsia-500 p-0.5 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <span className="font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400 text-sm tracking-tighter">
                  NRN™
                </span>
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-white tracking-tight text-base sm:text-lg">
                  Instinct Ink Identity
                </span>
                <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  Tag Suite
                </span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-slate-400">
                <a
                  href="https://instinctinkidentity.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center space-x-1 transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="font-mono">instinctinkidentity.com</span>
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
                <span className="text-slate-600">•</span>
                <span className="text-slate-400">Shopify Store</span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center space-x-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('audit')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'audit'
                  ? 'bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Tag Audit & Fix</span>
            </button>

            <button
              onClick={() => setActiveTab('runner')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'runner'
                  ? 'bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <PlayCircle className="w-3.5 h-3.5" />
              <span>Run GA4 Live</span>
            </button>

            <button
              onClick={() => setActiveTab('fixes')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'fixes'
                  ? 'bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Fix Snippets</span>
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'reports'
                  ? 'bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Gmail Dispatch</span>
            </button>
          </nav>

          {/* Quick Actions & Google Auth */}
          <div className="flex items-center space-x-2.5">
            <button
              onClick={onTriggerScan}
              disabled={isScanning}
              title="Re-scan instinctinkidentity.com and test all Google Tags"
              className="p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 text-slate-300 hover:text-cyan-400 border border-slate-700/60 transition-colors flex items-center space-x-1.5 text-xs font-medium"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin text-cyan-400' : ''}`} />
              <span className="hidden sm:inline">Scan</span>
            </button>

            <button
              onClick={onOpenEmailModal}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm shadow-indigo-600/30 transition-all flex items-center space-x-1.5"
            >
              <Mail className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Email Report</span>
            </button>

            {/* Auth State */}
            {user ? (
              <div className="flex items-center space-x-2 pl-2 border-l border-slate-800">
                <div className="relative group">
                  <div className="flex items-center space-x-2 cursor-pointer p-1 rounded-lg hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-colors">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || 'User'}
                        className="w-7 h-7 rounded-full border border-slate-700 object-cover"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-cyan-600 text-white flex items-center justify-center text-xs font-bold">
                        {(user.displayName || user.email || 'N')[0].toUpperCase()}
                      </div>
                    )}
                    <div className="hidden lg:block text-left">
                      <p className="text-xs font-semibold text-slate-200 leading-none">
                        {user.displayName || 'Nicholas Natividad'}
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono leading-none mt-0.5">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  {/* Dropdown menu */}
                  <div className="absolute right-0 mt-1 w-56 py-1 bg-slate-900 border border-slate-800 rounded-xl shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-opacity z-50">
                    <div className="px-3 py-2 border-b border-slate-800">
                      <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-300">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Gmail API Connected</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate">{user.email}</p>
                    </div>
                    <button
                      onClick={async () => {
                        await logout();
                        onLogout();
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-rose-400 hover:bg-slate-800/80 flex items-center space-x-2 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={handleSignIn}
                disabled={isLoggingIn}
                className="gsi-material-button text-xs h-8 px-2.5 ml-1 shadow-sm"
                title="Connect your Google Account to send reports via Gmail"
              >
                <div className="gsi-material-button-state"></div>
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg
                      version="1.1"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 48 48"
                      style={{ display: 'block' }}
                    >
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      ></path>
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      ></path>
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      ></path>
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      ></path>
                      <path fill="none" d="M0 0h48v48H0z"></path>
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents text-xs">
                    {isLoggingIn ? 'Connecting...' : 'Sign in with Google'}
                  </span>
                </div>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-2 py-1 rounded font-medium ${
              activeTab === 'audit' ? 'text-cyan-400 font-bold' : 'text-slate-400'
            }`}
          >
            Audit & Fix
          </button>
          <button
            onClick={() => setActiveTab('runner')}
            className={`px-2 py-1 rounded font-medium ${
              activeTab === 'runner' ? 'text-cyan-400 font-bold' : 'text-slate-400'
            }`}
          >
            Run GA4
          </button>
          <button
            onClick={() => setActiveTab('fixes')}
            className={`px-2 py-1 rounded font-medium ${
              activeTab === 'fixes' ? 'text-cyan-400 font-bold' : 'text-slate-400'
            }`}
          >
            Snippets
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-2 py-1 rounded font-medium ${
              activeTab === 'reports' ? 'text-cyan-400 font-bold' : 'text-slate-400'
            }`}
          >
            Gmail Dispatch
          </button>
        </div>
      </div>
    </header>
  );
};
