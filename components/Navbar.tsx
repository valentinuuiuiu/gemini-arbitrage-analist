'use client';

import React, { useState } from 'react';
import { History, Settings, Zap, User, LogOut, Activity } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface NavbarProps {
  activeTab: 'orchestrator' | 'match' | 'tickets' | 'knowledge' | 'jobs' | 'analytics' | 'compare';
  onSelectTab: (tab: 'orchestrator' | 'match' | 'tickets' | 'knowledge' | 'jobs' | 'analytics' | 'compare') => void;
  routerStatus: 'online' | 'offline' | 'checking';
  pingMs?: number;
  model: string;
  routerUrl: string;
  historyCount: number;
  onOpenSettings: () => void;
  onOpenHistory: () => void;
  onRefreshHealth: () => void;
  onOpenAuth: () => void;
}

export function Navbar({
  activeTab,
  onSelectTab,
  routerStatus,
  pingMs,
  routerUrl,
  historyCount,
  onOpenSettings,
  onOpenHistory,
  onOpenAuth,
}: NavbarProps) {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/95 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand & Identity */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-500 flex items-center justify-center shadow-sm shadow-emerald-500/20 shrink-0">
            <Zap className="w-5 h-5 text-zinc-950 fill-zinc-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-black tracking-tight uppercase text-white">
                Analiza Sportivă <span className="text-emerald-400">AI</span>
              </h1>
              <span className="hidden md:inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-zinc-800 text-zinc-300 border border-zinc-700">
                v2.5 Swarm
              </span>
            </div>
            <p className="text-[10px] text-zinc-400 font-medium hidden sm:block">
              Inteligență Sportivă • SuperLiga, UCL & Top Ligi • Cotații Ro
            </p>
          </div>
        </div>

        {/* Center Main Tabs */}
        <nav className="hidden lg:flex items-center gap-1 bg-zinc-900/90 p-1 rounded-xl border border-zinc-800">
          <button
            type="button"
            onClick={() => onSelectTab('orchestrator')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'orchestrator'
                ? 'bg-emerald-500 text-black shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            🤖 Swarm Chat
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('match')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'match'
                ? 'bg-emerald-500 text-black shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            ⚽ Analiză Meci
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('tickets')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'tickets'
                ? 'bg-emerald-500 text-black shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            🎯 3 Bilete pe Zi
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('knowledge')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'knowledge'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            🧠 NotebookLM Brain
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('jobs')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'jobs'
                ? 'bg-sky-500 text-black shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            ⚡ Swarm Jobs
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('analytics')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'analytics'
                ? 'bg-emerald-500 text-black shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            📈 Rata de Succes
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('compare')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'compare'
                ? 'bg-amber-500 text-black shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            ⚖️ Compară
          </button>
        </nav>

        {/* Action Controls & Indicators */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* 9router Status Indicator */}
          <button
            type="button"
            onClick={onOpenSettings}
            title={`9router Gateway (${routerUrl}) - Clic pentru setări`}
            className="flex items-center gap-2.5 bg-zinc-900 hover:bg-zinc-800 px-3 py-1.5 rounded-lg border border-zinc-800 text-left transition-colors"
          >
            <div className="hidden lg:flex items-center gap-1.5 text-xs text-zinc-400">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Gateway:</span>
              <span className="font-mono text-zinc-300 text-[11px] truncate max-w-[110px]">
                {routerUrl.replace('http://', '').replace('https://', '')}
              </span>
            </div>

            <div className="hidden lg:block h-3 w-px bg-zinc-700"></div>

            <div className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  routerStatus === 'online'
                    ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                    : routerStatus === 'checking'
                    ? 'bg-amber-400 animate-pulse'
                    : 'bg-rose-400 shadow-[0_0_8px_#fb7185]'
                }`}
              />
              <span
                className={`text-[11px] font-bold uppercase tracking-wider ${
                  routerStatus === 'online'
                    ? 'text-emerald-400'
                    : routerStatus === 'checking'
                    ? 'text-amber-400'
                    : 'text-rose-400'
                }`}
              >
                {routerStatus === 'online'
                  ? `Online ${pingMs !== undefined ? `(${pingMs}ms)` : ''}`
                  : routerStatus === 'checking'
                  ? 'Verificare...'
                  : 'Offline'}
              </span>
            </div>
          </button>

          {/* History Button */}
          <button
            type="button"
            onClick={onOpenHistory}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs font-semibold transition-colors"
            title="Vezi meciurile analizate și salvate"
          >
            <History className="w-3.5 h-3.5 text-zinc-400" />
            <span className="hidden sm:inline">Istoric</span>
            {historyCount > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold">
                {historyCount}
              </span>
            )}
          </button>

          {/* Settings / Config Button */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="hidden sm:flex bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors items-center gap-1.5"
            title="Configurare 9router / Port 20128"
          >
            <Settings className="w-3.5 h-3.5 text-zinc-400" />
            <span>Config</span>
          </button>

          {/* Auth Button / User Profile Dropdown */}
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-3 py-1.5 rounded-lg text-xs font-semibold text-emerald-300 transition-colors"
              >
                <div className="w-5 h-5 rounded-full bg-emerald-500 text-zinc-950 flex items-center justify-center font-bold text-[10px]">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="max-w-[100px] truncate hidden md:inline">{user.name}</span>
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-60 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl p-2 z-50 space-y-1">
                  <div className="p-2.5 border-b border-zinc-800">
                    <p className="text-xs font-bold text-white truncate">{user.name}</p>
                    <p className="text-[11px] text-zinc-400 font-mono truncate">{user.email}</p>
                    <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-emerald-400 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      SQLite Profile Sincronizat
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserMenu(false);
                      onOpenSettings();
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg flex items-center gap-2 transition-colors"
                  >
                    <Settings className="w-4 h-4 text-zinc-400" />
                    Setări 9router Personale
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      setShowUserMenu(false);
                      await logout();
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Deconectare
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm shadow-emerald-500/20"
            >
              <User className="w-3.5 h-3.5 text-zinc-950" />
              <span>Cont / Login</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Tab Navigation Strip */}
      <div className="lg:hidden flex items-center justify-between px-4 py-2 border-t border-zinc-900 bg-zinc-950 overflow-x-auto gap-1">
        <button
          type="button"
          onClick={() => onSelectTab('orchestrator')}
          className={`px-3 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors ${
            activeTab === 'orchestrator'
              ? 'bg-emerald-500 text-black'
              : 'text-zinc-400 bg-zinc-900'
          }`}
        >
          🤖 Chat
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('match')}
          className={`px-3 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors ${
            activeTab === 'match'
              ? 'bg-emerald-500 text-black'
              : 'text-zinc-400 bg-zinc-900'
          }`}
        >
          ⚽ Meci
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('tickets')}
          className={`px-3 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors ${
            activeTab === 'tickets'
              ? 'bg-emerald-500 text-black'
              : 'text-zinc-400 bg-zinc-900'
          }`}
        >
          🎯 3 Bilete / Zi
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('knowledge')}
          className={`px-3 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors ${
            activeTab === 'knowledge'
              ? 'bg-purple-600 text-white'
              : 'text-zinc-400 bg-zinc-900'
          }`}
        >
          🧠 NotebookLM
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('jobs')}
          className={`px-3 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors ${
            activeTab === 'jobs'
              ? 'bg-sky-500 text-black'
              : 'text-zinc-400 bg-zinc-900'
          }`}
        >
          ⚡ Swarm Jobs
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('analytics')}
          className={`px-3 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors ${
            activeTab === 'analytics'
              ? 'bg-emerald-500 text-black'
              : 'text-zinc-400 bg-zinc-900'
          }`}
        >
          📈 Stats
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('compare')}
          className={`px-3 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors ${
            activeTab === 'compare'
              ? 'bg-amber-500 text-black'
              : 'text-zinc-400 bg-zinc-900'
          }`}
        >
          ⚖️ Compară
        </button>
      </div>
    </header>
  );
}

