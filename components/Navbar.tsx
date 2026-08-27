'use client';

import React from 'react';
import { Activity, Server, History, Settings, Zap, ShieldAlert, CheckCircle2, ChevronRight } from 'lucide-react';

interface NavbarProps {
  routerStatus: 'online' | 'offline' | 'checking';
  pingMs?: number;
  model: string;
  routerUrl: string;
  historyCount: number;
  onOpenSettings: () => void;
  onOpenHistory: () => void;
  onRefreshHealth: () => void;
}

export function Navbar({
  routerStatus,
  pingMs,
  model,
  routerUrl,
  historyCount,
  onOpenSettings,
  onOpenHistory,
  onRefreshHealth,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#0c1220]/90 backdrop-blur-md px-4 sm:px-6 py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand & Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-400 text-slate-950 shadow-lg shadow-emerald-500/20 font-black text-xl">
            ⚽
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                Analiza Sportivă <span className="text-emerald-400 font-extrabold text-sm sm:text-base px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30">AI</span>
              </h1>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Swarm Agentic • SuperLiga, UCL & Top Ligi • Superbet / Casa Pariurilor / Unibet
            </p>
          </div>
        </div>

        {/* Status Indicators & Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* 9router Status Pill */}
          <button
            onClick={onOpenSettings}
            title={`9router Gateway (${routerUrl}) - Clic pentru setări`}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
              routerStatus === 'online'
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/40 hover:border-emerald-400'
                : routerStatus === 'checking'
                ? 'bg-amber-950/40 border-amber-500/40 text-amber-300 animate-pulse'
                : 'bg-rose-950/40 border-rose-500/40 text-rose-300 hover:bg-rose-900/40'
            }`}
          >
            <span className="relative flex h-2 w-2">
              {routerStatus === 'online' && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  routerStatus === 'online'
                    ? 'bg-emerald-400'
                    : routerStatus === 'checking'
                    ? 'bg-amber-400'
                    : 'bg-rose-400'
                }`}
              ></span>
            </span>
            <Server className="w-3.5 h-3.5 opacity-80 hidden md:inline" />
            <span className="hidden sm:inline font-mono">9router:</span>
            <span className="font-semibold uppercase tracking-wider">
              {routerStatus === 'online'
                ? `Online (${pingMs ?? 0}ms)`
                : routerStatus === 'checking'
                ? 'Verificare...'
                : 'Offline'}
            </span>
          </button>

          {/* History Button */}
          <button
            onClick={onOpenHistory}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/70 text-slate-200 text-xs font-medium transition-colors"
            title="Vezi meciurile analizate și salvate"
          >
            <History className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Istoric</span>
            {historyCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold">
                {historyCount}
              </span>
            )}
          </button>

          {/* Settings Button */}
          <button
            onClick={onOpenSettings}
            className="p-1.5 sm:px-3 sm:py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/70 text-slate-200 text-xs font-medium transition-colors flex items-center gap-1.5"
            title="Configurare 9router / Port 20128"
          >
            <Settings className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Config</span>
          </button>
        </div>
      </div>
    </header>
  );
}
