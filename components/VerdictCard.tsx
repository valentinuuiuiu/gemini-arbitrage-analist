'use client';

import React, { useState } from 'react';
import { AnalysisVerdict, AnalyzeRequest } from '@/types/analysis';
import { formatAnalysisToMarkdown } from '@/lib/data';
import {
  Sparkles,
  Copy,
  Check,
  Bookmark,
  Share2,
  ShieldAlert,
  HelpCircle,
  TrendingUp,
  Activity,
  Award,
  Database,
  ShieldCheck,
  Flame,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  RotateCw,
} from 'lucide-react';

interface VerdictCardProps {
  request: AnalyzeRequest;
  verdict: AnalysisVerdict;
  onSave: () => void;
  isSaved: boolean;
  onReAnalyze: () => void;
}

export function VerdictCard({ request, verdict, onSave, isSaved, onReAnalyze }: VerdictCardProps) {
  const [activeTab, setActiveTab] = useState<'date' | 'tactica' | 'psihic' | 'sinteza'>('sinteza');
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  const handleCopyMarkdown = () => {
    const markdown = formatAnalysisToMarkdown(request, verdict);
    navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareLink = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('home', request.home);
      url.searchParams.set('away', request.away);
      if (request.liga) url.searchParams.set('liga', request.liga);
      if (request.date) url.searchParams.set('date', request.date);
      navigator.clipboard.writeText(url.toString());
      setShared(true);
      setTimeout(() => setShared(false), 2500);
    }
  };

  const getVerdictStyle = (v: string) => {
    switch (v) {
      case 'HOME_WIN':
      case '1':
      case '1X':
        return {
          badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          glow: 'from-emerald-600/20 to-transparent',
          accent: 'text-emerald-400',
        };
      case 'AWAY_WIN':
      case '2':
      case 'X2':
        return {
          badgeBg: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
          glow: 'from-cyan-600/20 to-transparent',
          accent: 'text-cyan-400',
        };
      case 'DRAW':
      case 'X':
        return {
          badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          glow: 'from-amber-600/20 to-transparent',
          accent: 'text-amber-400',
        };
      case 'OVER_GOALS':
      case 'GG':
        return {
          badgeBg: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
          glow: 'from-indigo-600/20 to-transparent',
          accent: 'text-indigo-400',
        };
      default:
        return {
          badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          glow: 'from-emerald-600/20 to-transparent',
          accent: 'text-emerald-400',
        };
    }
  };

  const style = getVerdictStyle(verdict.verdict);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0c1424] shadow-2xl space-y-6">
      {/* Background Accent Ambient Glow */}
      <div className={`absolute top-0 right-0 left-0 h-40 bg-gradient-to-b ${style.glow} pointer-events-none opacity-40`} />

      {/* Header & Quick Action Bar */}
      <div className="relative px-6 pt-6 pb-2 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-1">
            <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 font-semibold text-slate-200">
              {request.liga || 'Meci Fotbal'}
            </span>
            <span>•</span>
            <span>{request.date || new Date().toLocaleDateString('ro-RO')}</span>
            <span>•</span>
            <span className="text-emerald-400 font-medium">Model: {verdict.modelUsed}</span>
          </div>

          <div className="flex items-center gap-3">
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {request.home} <span className="text-slate-500 font-normal">vs</span> {request.away}
            </h2>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleCopyMarkdown}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-all"
            title="Copiază textul analizei în format Markdown (bun pentru Telegram, Discord sau Note)"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copied ? 'Copiat!' : 'Copiază Markdown'}</span>
          </button>

          <button
            onClick={onSave}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
              isSaved
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                : 'bg-slate-800/90 hover:bg-slate-700 border-slate-700 text-slate-200'
            }`}
            title="Salvează meciul în istoricul local"
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-emerald-400 text-emerald-400' : 'text-slate-400'}`} />
            <span>{isSaved ? 'Salvat' : 'Salvează'}</span>
          </button>

          <button
            onClick={handleShareLink}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-all"
            title="Copiază linkul meciului"
          >
            {shared ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : <Share2 className="w-3.5 h-3.5 text-slate-400" />}
            <span className="hidden sm:inline">{shared ? 'Link Copiat' : 'Share'}</span>
          </button>

          <button
            onClick={onReAnalyze}
            className="p-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-semibold transition-all"
            title="Re-analizează meciul"
          >
            <RotateCw className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Main Verdict & Probability Hero Section */}
      <div className="px-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Verdict Primary Banner */}
          <div className="lg:col-span-2 p-5 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/50 border border-slate-700/80 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  Verdict Final Recomandat
                </span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center gap-1">
                  Încredere: {verdict.confidence}%
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className={`px-4 py-2 rounded-xl border text-xl sm:text-2xl font-black tracking-tight ${style.badgeBg}`}>
                  {verdict.verdictLabel || verdict.verdict}
                </span>
              </div>

              <p className="text-base sm:text-lg text-slate-200 font-medium italic pt-1">
                &ldquo;{verdict.headline}&rdquo;
              </p>
            </div>

            {/* Probability Breakdown Bar */}
            <div className="space-y-2 pt-2 border-t border-slate-800/80">
              <div className="flex justify-between text-xs font-semibold text-slate-300">
                <span className="text-emerald-400 font-mono">1 ({request.home}): {verdict.prob.home}%</span>
                <span className="text-amber-400 font-mono">X (Egal): {verdict.prob.draw}%</span>
                <span className="text-cyan-400 font-mono">2 ({request.away}): {verdict.prob.away}%</span>
              </div>

              {/* Triple Segment Bar */}
              <div className="h-3 w-full rounded-full bg-slate-800 overflow-hidden flex shadow-inner">
                <div
                  style={{ width: `${verdict.prob.home}%` }}
                  className="h-full bg-emerald-500 hover:brightness-110 transition-all"
                  title={`Gazde: ${verdict.prob.home}%`}
                />
                <div
                  style={{ width: `${verdict.prob.draw}%` }}
                  className="h-full bg-amber-500 hover:brightness-110 transition-all"
                  title={`Egal: ${verdict.prob.draw}%`}
                />
                <div
                  style={{ width: `${verdict.prob.away}%` }}
                  className="h-full bg-cyan-500 hover:brightness-110 transition-all"
                  title={`Oaspeți: ${verdict.prob.away}%`}
                />
              </div>
            </div>
          </div>

          {/* Value Edge & Bookmakers Matchup Box */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-700/80 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <TrendingUp className="w-4 h-4" />
                Value Edge & Case de Pariuri
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                {verdict.edge}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <span className="font-semibold text-slate-300 block">Case de referință în România:</span>
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2 py-0.5 rounded bg-red-950/40 border border-red-500/30 text-red-300 font-bold">
                  Superbet
                </span>
                <span className="px-2 py-0.5 rounded bg-yellow-950/40 border border-yellow-500/30 text-yellow-300 font-bold">
                  Casa Pariurilor
                </span>
                <span className="px-2 py-0.5 rounded bg-green-950/40 border border-green-500/30 text-green-300 font-bold">
                  Unibet
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Role Swarm Rationale Tabs */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex flex-wrap gap-1 sm:gap-2">
              <button
                onClick={() => setActiveTab('sinteza')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'sinteza'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>🎯 Sinteză & Concluzie</span>
              </button>

              <button
                onClick={() => setActiveTab('date')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'date'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>📊 Analist Date</span>
              </button>

              <button
                onClick={() => setActiveTab('tactica')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'tactica'
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>♟️ Tactician</span>
              </button>

              <button
                onClick={() => setActiveTab('psihic')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'psihic'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>🧠 Psycho-Fizic</span>
              </button>
            </div>
          </div>

          {/* Active Tab Content Card */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 text-slate-200 text-sm leading-relaxed whitespace-pre-line min-h-[140px]">
            {activeTab === 'sinteza' && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 font-bold text-emerald-400 text-xs uppercase tracking-wider">
                  <Award className="w-4 h-4" /> Sinteza Finală a Echipei de Experți
                </div>
                <p className="text-slate-300">{verdict.rationale.synthesis}</p>
              </div>
            )}

            {activeTab === 'date' && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 font-bold text-cyan-400 text-xs uppercase tracking-wider">
                  <Database className="w-4 h-4" /> Raport Analist Date (Formă, xG & H2H)
                </div>
                <p className="text-slate-300">{verdict.rationale.dataAnalysis}</p>
              </div>
            )}

            {activeTab === 'tactica' && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 font-bold text-indigo-400 text-xs uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4" /> Raport Tactician (Stil de Joc & Fazele Meciului)
                </div>
                <p className="text-slate-300">{verdict.rationale.tacticalAnalysis}</p>
              </div>
            )}

            {activeTab === 'psihic' && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 font-bold text-amber-400 text-xs uppercase tracking-wider">
                  <Flame className="w-4 h-4" /> Raport Psycho-Fizic (Moral, Oboseală, Absențe)
                </div>
                <p className="text-slate-300">{verdict.rationale.psychoPhysical}</p>
              </div>
            )}
          </div>
        </div>

        {/* Recommended Bets Matrix */}
        {verdict.recommendedBets && verdict.recommendedBets.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Pariuri Recomandate (Selecții cu Randament / Valoare)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {verdict.recommendedBets.map((bet, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between gap-2.5 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                        {bet.market}
                      </span>
                      <span className="text-sm font-bold text-white flex items-center gap-1.5">
                        {bet.selection}
                        {bet.oddsEstimate && (
                          <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            Cotă ~{bet.oddsEstimate}
                          </span>
                        )}
                      </span>
                    </div>

                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                        bet.riskLevel === 'low'
                          ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                          : bet.riskLevel === 'medium'
                          ? 'bg-amber-950/60 border-amber-500/40 text-amber-300'
                          : 'bg-rose-950/60 border-rose-500/40 text-rose-300'
                      }`}
                    >
                      Risc {bet.riskLevel === 'low' ? 'Scăzut' : bet.riskLevel === 'medium' ? 'Mediu' : 'Ridicat'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-snug">
                    {bet.reasoning}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hard-Guards: Warnings & Transparent Missing Data Disclosures */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          {/* Warnings */}
          {verdict.warnings && verdict.warnings.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-amber-400">
                <AlertTriangle className="w-4 h-4" />
                Avertismente & Riscuri Identificate
              </div>
              <ul className="space-y-1 text-slate-300 list-disc list-inside">
                {verdict.warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Missing Data Disclosure */}
          {verdict.missingData && verdict.missingData.length > 0 && (
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-slate-400">
                <HelpCircle className="w-4 h-4 text-cyan-400" />
                Date & Statistici Suplimentare Recomandate
              </div>
              <ul className="space-y-1 text-slate-400 list-disc list-inside">
                {verdict.missingData.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Footer Timestamp */}
      <div className="px-6 py-3 bg-slate-950/60 border-t border-slate-800 text-right text-[11px] text-slate-500">
        Analiză generată la {new Date(verdict.generatedAt).toLocaleString('ro-RO')}
      </div>
    </div>
  );
}
