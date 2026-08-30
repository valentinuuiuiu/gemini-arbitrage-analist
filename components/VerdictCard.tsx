'use client';

import React, { useState, useEffect } from 'react';
import { AnalysisVerdict, AnalyzeRequest } from '@/types/analysis';
import { formatAnalysisToMarkdown } from '@/lib/data';
import {
  Sparkles,
  Copy,
  Check,
  Bookmark,
  Share2,
  TrendingUp,
  Award,
  Database,
  ShieldCheck,
  Flame,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  RotateCw,
  Zap,
  Scale,
  Send,
} from 'lucide-react';

interface VerdictCardProps {
  request: AnalyzeRequest;
  verdict: AnalysisVerdict;
  onSave: () => void;
  isSaved: boolean;
  onReAnalyze: (force?: boolean) => void;
  onCompare?: () => void;
}

export function VerdictCard({ request, verdict, onSave, isSaved, onReAnalyze, onCompare }: VerdictCardProps) {
  const [activeTab, setActiveTab] = useState<'date' | 'tactica' | 'psihic' | 'sinteza'>('sinteza');
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [showTelegramModal, setShowTelegramModal] = useState(false);
  const [telegramMode, setTelegramMode] = useState<'webhook' | 'bot'>('webhook');
  const [telegramWebhook, setTelegramWebhook] = useState('');
  const [telegramToken, setTelegramToken] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      queueMicrotask(() => {
        const mode = localStorage.getItem('swarm_tg_mode');
        if (mode === 'bot') setTelegramMode('bot');
        const webhook = localStorage.getItem('swarm_tg_webhook');
        if (webhook) setTelegramWebhook(webhook);
        const token = localStorage.getItem('swarm_tg_token');
        if (token) setTelegramToken(token);
        const chat = localStorage.getItem('swarm_tg_chat');
        if (chat) setTelegramChatId(chat);
      });
    }
  }, []);
  const [isSendingTelegram, setIsSendingTelegram] = useState(false);
  const [telegramStatus, setTelegramStatus] = useState<{ success: boolean; msg: string } | null>(null);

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

  const handleSendTelegram = async () => {
    if (telegramMode === 'webhook' && !telegramWebhook) {
      setShowTelegramModal(true);
      return;
    }
    if (telegramMode === 'bot' && (!telegramToken || !telegramChatId)) {
      setShowTelegramModal(true);
      return;
    }

    setIsSendingTelegram(true);
    setTelegramStatus(null);
    try {
      localStorage.setItem('swarm_tg_mode', telegramMode);
      if (telegramWebhook) localStorage.setItem('swarm_tg_webhook', telegramWebhook);
      if (telegramToken) localStorage.setItem('swarm_tg_token', telegramToken);
      if (telegramChatId) localStorage.setItem('swarm_tg_chat', telegramChatId);

      const primaryBet = verdict.recommendedBets?.[0];
      const res = await fetch('/api/telegram/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          webhookUrl: telegramMode === 'webhook' ? telegramWebhook : undefined,
          token: telegramMode === 'bot' ? telegramToken : undefined,
          chatId: telegramMode === 'bot' ? telegramChatId : undefined,
          matchTitle: `${request.home} vs ${request.away}`,
          recommendation: primaryBet ? `${primaryBet.selection} (${primaryBet.market})` : verdict.verdictLabel,
          odds: primaryBet?.oddsEstimate || '1.85',
          bookmaker: 'Superbet / Casa Pariurilor / Unibet',
          confidence: verdict.confidence,
          xG: `${verdict.prob.home}% H / ${verdict.prob.draw}% D / ${verdict.prob.away}% A`,
          rationale: verdict.rationale?.synthesis || verdict.headline,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setTelegramStatus({
          success: true,
          msg: data.message || 'Analiza a fost trimisă cu succes pe Telegram!',
        });
        setTimeout(() => setShowTelegramModal(false), 2500);
      } else {
        setTelegramStatus({
          success: false,
          msg: data.error || 'Eroare la trimiterea pe Telegram.',
        });
      }
    } catch (e: unknown) {
      setTelegramStatus({ success: false, msg: (e as Error).message || 'Eroare de rețea' });
    } finally {
      setIsSendingTelegram(false);
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl space-y-0">
      {/* Header & Meta Bar */}
      <div className="px-5 py-4 border-b border-zinc-800 bg-zinc-950 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-zinc-400 mb-1.5">
            <span className="px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 font-bold text-zinc-200 uppercase text-[11px]">
              {request.liga || 'Meci Fotbal'}
            </span>
            <span>•</span>
            <span className="text-zinc-300">{request.date || 'Data meciului'}</span>
            <span>•</span>
            <span className="text-emerald-400 font-bold">{verdict.modelUsed}</span>

            {/* Cache Hit Badge */}
            {verdict.fromCache ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono text-[10px] uppercase font-bold">
                <Zap className="w-3 h-3 text-emerald-400" />
                Cache SQLite (Hit #{verdict.hitCount || 1})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-300 font-mono text-[10px] uppercase">
                🌐 Live AI Swarm
              </span>
            )}
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight uppercase">
            {request.home} <span className="text-zinc-500 font-light">vs</span> {request.away}
          </h2>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            title="Copiază textul analizei în format Markdown"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-zinc-400" />}
            <span>{copied ? 'Copiat!' : 'Markdown'}</span>
          </button>

          <button
            type="button"
            onClick={onSave}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              isSaved
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-200'
            }`}
            title="Salvează meciul în cont / istoric"
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-emerald-400 text-emerald-400' : 'text-zinc-400'}`} />
            <span>{isSaved ? 'Salvat' : 'Salvează'}</span>
          </button>

          <button
            type="button"
            onClick={handleShareLink}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            title="Copiază linkul meciului"
          >
            {shared ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-zinc-400" />}
            <span className="hidden sm:inline">{shared ? 'Copiat' : 'Share'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTelegramModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#229ED9]/20 hover:bg-[#229ED9]/30 border border-[#229ED9]/40 text-[#229ED9] text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            title="Trimite analiza automat pe Telegram"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Telegram</span>
          </button>

          {onCompare && (
            <button
              type="button"
              onClick={onCompare}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              title="Compară această analiză side-by-side cu alt meci"
            >
              <Scale className="w-3.5 h-3.5 text-amber-400" />
              <span>Compară</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onReAnalyze(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            title="Forțează re-analizarea live (Bypass SQLite Cache)"
          >
            <RotateCw className="w-3.5 h-3.5 text-emerald-400" />
            <span>Re-analizează Live</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-5 sm:p-6 space-y-6">
        {/* Verdict & Value Box */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Verdict Primary Banner */}
          <div className="lg:col-span-2 p-5 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  Verdict Final Recomandat
                </span>
                <span className="text-xs font-bold px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono">
                  Încredere: {verdict.confidence}%
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="px-4 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xl sm:text-2xl font-black uppercase tracking-tight">
                  {verdict.verdictLabel || verdict.verdict}
                </span>
              </div>

              <p className="text-sm sm:text-base text-zinc-200 font-medium italic pt-1 leading-relaxed">
                &ldquo;{verdict.headline}&rdquo;
              </p>
            </div>

            {/* Probability Breakdown Bar */}
            <div className="space-y-2 pt-3 border-t border-zinc-800">
              <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                <span className="text-emerald-400 font-mono">1 ({request.home}): {verdict.prob.home}%</span>
                <span className="text-amber-400 font-mono">X (Egal): {verdict.prob.draw}%</span>
                <span className="text-cyan-400 font-mono">2 ({request.away}): {verdict.prob.away}%</span>
              </div>

              {/* Triple Segment Bar */}
              <div className="h-3 w-full rounded-md bg-zinc-800 overflow-hidden flex">
                <div
                  style={{ width: `${verdict.prob.home}%` }}
                  className="h-full bg-emerald-500 transition-all"
                  title={`Gazde: ${verdict.prob.home}%`}
                />
                <div
                  style={{ width: `${verdict.prob.draw}%` }}
                  className="h-full bg-amber-500 transition-all"
                  title={`Egal: ${verdict.prob.draw}%`}
                />
                <div
                  style={{ width: `${verdict.prob.away}%` }}
                  className="h-full bg-cyan-500 transition-all"
                  title={`Oaspeți: ${verdict.prob.away}%`}
                />
              </div>
            </div>
          </div>

          {/* Value Edge Box */}
          <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <TrendingUp className="w-3.5 h-3.5" />
                Value Edge & Case de Pariuri
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {verdict.edge}
              </p>
            </div>

            <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                Bookmakers Recomandați:
              </span>
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2 py-0.5 rounded bg-red-500/10 border border-red-500/30 text-red-400 font-bold uppercase text-[10px]">
                  Superbet
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 font-bold uppercase text-[10px]">
                  Casa Pariurilor
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold uppercase text-[10px]">
                  Unibet
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Role Swarm Rationale Tabs */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('sinteza')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'sinteza'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                <Award className="w-3.5 h-3.5 text-emerald-400" />
                <span>Sinteză & Concluzie</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('date')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'date'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                <Database className="w-3.5 h-3.5 text-cyan-400" />
                <span>Analist Date</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('tactica')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'tactica'
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                <span>Tactician</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('psihic')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'psihic'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>Psycho-Fizic</span>
              </button>
            </div>
          </div>

          {/* Active Tab Content Card */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs leading-relaxed whitespace-pre-line min-h-[110px]">
            {activeTab === 'sinteza' && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-emerald-400 text-xs uppercase tracking-wider">
                  <Award className="w-3.5 h-3.5" /> Sinteza Finală a Echipei de Experți
                </div>
                <p className="text-zinc-300 leading-relaxed">{verdict.rationale.synthesis}</p>
              </div>
            )}

            {activeTab === 'date' && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-cyan-400 text-xs uppercase tracking-wider">
                  <Database className="w-3.5 h-3.5" /> Raport Analist Date (Formă, xG & H2H)
                </div>
                <p className="text-zinc-300 leading-relaxed">{verdict.rationale.dataAnalysis}</p>
              </div>
            )}

            {activeTab === 'tactica' && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-indigo-400 text-xs uppercase tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5" /> Raport Tactician (Stil de Joc & Dinamică)
                </div>
                <p className="text-zinc-300 leading-relaxed">{verdict.rationale.tacticalAnalysis}</p>
              </div>
            )}

            {activeTab === 'psihic' && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-amber-400 text-xs uppercase tracking-wider">
                  <Flame className="w-3.5 h-3.5" /> Raport Psycho-Fizic (Moral, Oboseală, Absențe)
                </div>
                <p className="text-zinc-300 leading-relaxed">{verdict.rationale.psychoPhysical}</p>
              </div>
            )}
          </div>
        </div>

        {/* Recommended Bets Matrix */}
        {verdict.recommendedBets && verdict.recommendedBets.length > 0 && (
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Pariuri Recomandate (Selecții cu Randament / Valoare)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {verdict.recommendedBets.map((bet, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between gap-2.5 hover:border-zinc-700 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                        {bet.market}
                      </span>
                      <span className="text-sm font-bold text-white flex items-center gap-2">
                        {bet.selection}
                        {bet.oddsEstimate && (
                          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            Cotă ~{bet.oddsEstimate}
                          </span>
                        )}
                      </span>
                    </div>

                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                        bet.riskLevel === 'low'
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                          : bet.riskLevel === 'medium'
                          ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                          : 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                      }`}
                    >
                      Risc {bet.riskLevel === 'low' ? 'Scăzut' : bet.riskLevel === 'medium' ? 'Mediu' : 'Ridicat'}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-300 leading-snug">
                    {bet.reasoning}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Warnings & Missing Data */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {verdict.warnings && verdict.warnings.length > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-amber-400 uppercase tracking-wider text-xs">
                <AlertTriangle className="w-3.5 h-3.5" />
                Avertismente & Riscuri
              </div>
              <ul className="space-y-1 text-zinc-300 list-disc list-inside text-xs">
                {verdict.warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {verdict.missingData && verdict.missingData.length > 0 && (
            <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-zinc-400 uppercase tracking-wider text-xs">
                <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
                Date Suplimentare Recomandate
              </div>
              <ul className="space-y-1 text-zinc-400 list-disc list-inside text-xs">
                {verdict.missingData.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Footer Meta */}
      <div className="px-5 py-3 bg-zinc-950 border-t border-zinc-800 flex items-center justify-between text-[11px] font-mono text-zinc-500 uppercase">
        <span>Cheie SQLite: {verdict.cacheKey || `${request.liga}_${request.home}_${request.away}`}</span>
        <span>Generat: {new Date(verdict.generatedAt).toLocaleString('ro-RO')}</span>
      </div>

      {/* Telegram Configuration & Send Modal */}
      {showTelegramModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-zinc-950 border border-amber-500/30 w-full max-w-lg rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-sm font-black uppercase text-white flex items-center gap-2">
                <Send className="w-4 h-4 text-amber-400" />
                <span>Trimite Analiza pe Telegram (Webhook / Bot)</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowTelegramModal(false)}
                className="text-zinc-400 hover:text-white cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            {/* Mode Selector */}
            <div className="flex items-center gap-2 p-1 bg-zinc-900 rounded-xl border border-zinc-800">
              <button
                type="button"
                onClick={() => setTelegramMode('webhook')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  telegramMode === 'webhook'
                    ? 'bg-amber-400 text-black shadow font-black'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                ⚡ Webhook URL Direct
              </button>
              <button
                type="button"
                onClick={() => setTelegramMode('bot')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  telegramMode === 'bot'
                    ? 'bg-amber-400 text-black shadow font-black'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                🤖 Bot Token & Chat ID
              </button>
            </div>

            <div className="space-y-3">
              {telegramMode === 'webhook' ? (
                <div>
                  <label className="text-[11px] font-bold text-zinc-300 uppercase block mb-1">
                    Telegram Webhook URL / Endpoint
                  </label>
                  <input
                    type="url"
                    value={telegramWebhook}
                    onChange={(e) => setTelegramWebhook(e.target.value)}
                    placeholder="https://api.telegram.org/bot<TOKEN>/sendMessage sau https://webhook.site/..."
                    className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs focus:border-amber-400 focus:outline-none"
                  />
                  <p className="text-[10px] text-zinc-500 mt-1">
                    Trimite automat semnalul formatat cu selecție, cote Superbet/Casa Pariurilor și validare Gemma-Ledger.
                  </p>
                </div>
              ) : (
                <>
                  <div>
                    <label className="text-[11px] font-bold text-zinc-300 uppercase block mb-1">Telegram Bot Token</label>
                    <input
                      type="password"
                      value={telegramToken}
                      onChange={(e) => setTelegramToken(e.target.value)}
                      placeholder="ex: 123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ"
                      className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-zinc-300 uppercase block mb-1">Chat ID / Canal / Grup</label>
                    <input
                      type="text"
                      value={telegramChatId}
                      onChange={(e) => setTelegramChatId(e.target.value)}
                      placeholder="ex: -1001234567890 sau @canalulmeu"
                      className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                </>
              )}

              {/* Message Format Preview */}
              <div className="bg-zinc-900/90 p-3 rounded-xl border border-zinc-800 text-[11px] text-zinc-300 space-y-1 font-mono">
                <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">Previzualizare Semnal Telegram:</div>
                <div className="text-zinc-200">🟡 TRADE-NEXUS AgentX | Semnal Fotbal 🟡</div>
                <div>⚽ Meci: {request.home} vs {request.away}</div>
                <div>🎯 Pronostic: {verdict.recommendedBets?.[0]?.selection || verdict.verdictLabel}</div>
                <div>💰 Cotă: {verdict.recommendedBets?.[0]?.oddsEstimate || '1.85'} (Superbet / Casa Pariurilor / Unibet)</div>
                <div>📊 Încredere: {verdict.confidence}% • Gemma-Ledger Calibrated</div>
              </div>

              {telegramStatus && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold ${
                    telegramStatus.success
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  }`}
                >
                  {telegramStatus.msg}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setShowTelegramModal(false)}
                className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-bold hover:bg-zinc-700 cursor-pointer"
              >
                Anulează
              </button>
              <button
                type="button"
                onClick={handleSendTelegram}
                disabled={isSendingTelegram || (telegramMode === 'webhook' ? !telegramWebhook : !telegramToken || !telegramChatId)}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-colors disabled:opacity-40 cursor-pointer shadow-lg shadow-amber-500/20"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSendingTelegram ? 'Se trimite...' : 'Trimite pe Telegram'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

