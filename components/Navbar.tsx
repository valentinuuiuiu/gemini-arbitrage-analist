'use client';

import React, { useState, useEffect } from 'react';
import { History, Settings, Zap, User, LogOut, Activity, Target, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface NavbarProps {
  activeTab: 'orchestrator' | 'ledger' | 'autonomous' | 'revolut' | 'match' | 'tickets' | 'knowledge' | 'jobs' | 'analytics' | 'compare' | 'mcp';
  onSelectTab: (tab: 'orchestrator' | 'ledger' | 'autonomous' | 'revolut' | 'match' | 'tickets' | 'knowledge' | 'jobs' | 'analytics' | 'compare' | 'mcp') => void;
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
  model,
  routerUrl,
  historyCount,
  onOpenSettings,
  onOpenHistory,
  onRefreshHealth,
  onOpenAuth,
}: NavbarProps) {
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    queueMicrotask(() => {
      setCurrentDate(new Date().toLocaleDateString('ro-RO', { day: '2-digit', month: 'short', year: 'numeric' }));
    });
  }, []);
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [accuracyStats, setAccuracyStats] = useState<{ winRate: number; errorRate: number } | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchAccuracy = async () => {
      try {
        const res = await fetch('/api/ledger/scorecard');
        const json = await res.json();
        if (isMounted && json.success && json.data?.overall) {
          setAccuracyStats({
            winRate: json.data.overall.winRate,
            errorRate: json.data.overall.errorRate,
          });
        }
      } catch (err) {
        // fail silently
      }
    };
    
    fetchAccuracy();
    const interval = setInterval(fetchAccuracy, 30000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/95 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand & Identity */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0 border border-amber-300/30">
            <Zap className="w-5 h-5 text-black fill-black" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-black tracking-tight uppercase text-white">
                Gemma-Claw <span className="gemini-gold-gradient font-black">AgentX</span>
              </h1>
              <span className="hidden md:inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-amber-500/10 text-amber-400 border border-amber-500/30">
                Gemini Classic
              </span>
            </div>
            <p className="text-[10px] text-amber-200/70 font-mono hidden sm:block">
              TRADE-NEXUS • Swarm Signals & Surebets Core
            </p>
          </div>
        </div>

        {/* Center Main Tabs */}
        <nav className="hidden lg:flex items-center gap-1 bg-zinc-900/90 p-1 rounded-xl border border-zinc-800">
          <button
            type="button"
            onClick={() => onSelectTab('orchestrator')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'orchestrator'
                ? 'bg-amber-400 text-black shadow-md shadow-amber-500/20 font-black'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            🤖 Swarm Chat
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('ledger')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'ledger'
                ? 'bg-amber-400 text-black shadow-md shadow-amber-500/20 font-black'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            🛡️ Gemma-Ledger
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('autonomous')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'autonomous'
                ? 'bg-amber-400 text-black shadow-md shadow-amber-500/20 font-black'
                : 'text-amber-400 hover:text-amber-300'
            }`}
            title="Auto-Pilot Cron Jobs & Verificare Fapte"
          >
            ⚡ Auto-Pilot Cron
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('revolut')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'revolut'
                ? 'bg-emerald-400 text-black shadow-md shadow-emerald-500/20 font-black'
                : 'text-emerald-400 hover:text-emerald-300'
            }`}
          >
            💳 Revolut Bankroll
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('match')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'match'
                ? 'bg-amber-400 text-black shadow-md shadow-amber-500/20 font-black'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            ⚽ Analiză Meci
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('tickets')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'tickets'
                ? 'bg-amber-400 text-black shadow-md shadow-amber-500/20 font-black'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            🎯 3 Bilete pe Zi
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('knowledge')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'knowledge'
                ? 'bg-amber-400 text-black shadow-md shadow-amber-500/20 font-black'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            🧠 NotebookLM Brain
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('jobs')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'jobs'
                ? 'bg-amber-400 text-black shadow-md shadow-amber-500/20 font-black'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            ⚡ Swarm Jobs
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('analytics')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'analytics'
                ? 'bg-amber-400 text-black shadow-md shadow-amber-500/20 font-black'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            📈 Rata de Succes
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('compare')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'compare'
                ? 'bg-amber-400 text-black shadow-md shadow-amber-500/20 font-black'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            ⚖️ Compară
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('mcp')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'mcp'
                ? 'bg-fuchsia-500 text-black shadow-md shadow-fuchsia-500/20 font-black'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
            title="MCP Sync VSCode"
          >
            🔌 MCP
          </button>
        </nav>

        {/* Action Controls & Indicators */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Accuracy Monitor Badge */}
          {accuracyStats && (
            <button
              type="button"
              onClick={() => onSelectTab('ledger')}
              title={accuracyStats.winRate < 65 ? "Acuratețe scăzută - Necesită calibrare manuală" : "Rată de succes optimă - Calibrare Automată Activă"}
              className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-left transition-colors ${
                accuracyStats.winRate < 65
                  ? 'bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/30 text-rose-400'
                  : 'bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
              }`}
            >
              {accuracyStats.winRate < 65 ? (
                <ShieldAlert className="w-4 h-4 shrink-0 animate-pulse" />
              ) : (
                <Target className="w-4 h-4 shrink-0" />
              )}
              <div className="flex flex-col items-start leading-none">
                <span className="text-[9px] uppercase font-bold opacity-80 tracking-wider">
                  {accuracyStats.winRate < 65 ? 'Calibrare Necesară' : 'Auto Calibrat'}
                </span>
                <span className="font-mono text-[11px] font-bold">
                  {accuracyStats.winRate}% WIN
                </span>
              </div>
            </button>
          )}

          {/* Live Temporal Calibration Badge */}
          <div className="hidden xl:flex items-center gap-1.5 bg-zinc-900 px-2.5 py-1.5 rounded-lg border border-zinc-800 text-[11px] font-mono text-zinc-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>{currentDate}</span>
            <span className="text-[10px] text-amber-400 font-bold">• 2026/2027</span>
          </div>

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
              ? 'bg-amber-400 text-black'
              : 'text-zinc-400 bg-zinc-900'
          }`}
        >
          🤖 Chat
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('ledger')}
          className={`px-3 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors ${
            activeTab === 'ledger'
              ? 'bg-amber-400 text-black'
              : 'text-zinc-400 bg-zinc-900'
          }`}
        >
          🛡️ Ledger
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('autonomous')}
          className={`px-3 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors ${
            activeTab === 'autonomous'
              ? 'bg-amber-400 text-black'
              : 'text-amber-400 bg-zinc-900'
          }`}
        >
          ⚡ Auto-Pilot
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('revolut')}
          className={`px-3 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors ${
            activeTab === 'revolut'
              ? 'bg-emerald-400 text-black'
              : 'text-emerald-400 bg-zinc-900'
          }`}
        >
          💳 Revolut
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
        <button
          type="button"
          onClick={() => onSelectTab('mcp')}
          className={`px-3 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors ${
            activeTab === 'mcp'
              ? 'bg-fuchsia-500 text-black'
              : 'text-zinc-400 bg-zinc-900'
          }`}
        >
          🔌 MCP
        </button>
      </div>
    </header>
  );
}

