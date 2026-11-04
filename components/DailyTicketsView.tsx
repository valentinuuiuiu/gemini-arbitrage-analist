'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DailyTicket, TicketSelection } from '@/types/analysis';
import {
  Sparkles,
  RefreshCw,
  Calendar,
  CheckCircle2,
  Copy,
  ExternalLink,
  ShieldCheck,
  Flame,
  Zap,
  TrendingUp,
  Award,
  BookOpen,
  Share2,
} from 'lucide-react';
import { TicketExportModal } from './TicketExportModal';

export function DailyTicketsView() {
  const [tickets, setTickets] = useState<DailyTicket[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');

  useEffect(() => {
    queueMicrotask(() => {
      setSelectedDate(new Date().toISOString().slice(0, 10));
    });
  }, []);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [exportTicket, setExportTicket] = useState<DailyTicket | null>(null);

  useEffect(() => {
    let isCancelled = false;
    const runFetch = async () => {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const url = `/api/tickets/daily?date=${selectedDate}`;
        const res = await fetch(url);
        const json = await res.json();
        if (!isCancelled) {
          if (json.success && Array.isArray(json.data)) {
            setTickets(json.data);
          } else {
            setErrorMsg(json.error || 'Nu s-au putut încărca biletele.');
          }
        }
      } catch (err) {
        if (!isCancelled) {
          setErrorMsg((err as Error).message || 'Eroare de rețea la preluarea biletelor.');
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    runFetch();

    return () => {
      isCancelled = true;
    };
  }, [selectedDate]);

  const handleCopyTicket = (ticket: DailyTicket) => {
    const lines = [
      `🎯 ${ticket.title.toUpperCase()} (${ticket.ticketDate})`,
      `📊 Cotă Totală: ${ticket.totalOdds.toFixed(2)} | Încredere: ${ticket.confidence}%`,
      `🏢 Casă Recomandată: ${ticket.recommendedBookmaker}`,
      `━━━━━━━━━━━━━━━━━━━━`,
      ...ticket.selections.map(
        (s, i) =>
          `${i + 1}. ${s.match} (${s.league})\n   👉 ${s.market}: ${s.selection} @ Cota ${s.odds.toFixed(2)} [${s.bookmaker}]\n   💡 ${s.specialistNote}`
      ),
      `━━━━━━━━━━━━━━━━━━━━`,
      `🧠 Sinteză: ${ticket.analysisSynthesis}`,
      ticket.cornersFocus ? `🚩 Focus Cornere: ${ticket.cornersFocus}` : '',
      ticket.cardsFocus ? `🟨 Focus Cartonașe: ${ticket.cardsFocus}` : '',
      `\nGenerat de Analiza Sportivă AI • Swarm NotebookLM`,
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard.writeText(lines);
    setCopiedId(ticket.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const getTicketBadgeColor = (type: DailyTicket['type']) => {
    switch (type) {
      case 'COTA_2_SIGURA':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
          badge: 'bg-emerald-500 text-black',
          icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
          accentText: 'text-emerald-400',
        };
      case 'SPECIALISTI_CORNERE_CARTONASE':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
          badge: 'bg-amber-500 text-black',
          icon: <Flame className="w-5 h-5 text-amber-400" />,
          accentText: 'text-amber-400',
        };
      case 'COTA_MARE_BOMBA':
      default:
        return {
          bg: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300',
          badge: 'bg-indigo-500 text-white',
          icon: <Zap className="w-5 h-5 text-indigo-400" />,
          accentText: 'text-indigo-400',
        };
    }
  };

  return (
    <div className="space-y-6 animate-fade-in" id="daily-tickets-section">
      {/* Top Header & Control Strip */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-zinc-900/90 border border-zinc-800 shadow-xl backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-black uppercase tracking-wider">
              3 Bilete pe Zi • Swarm AI
            </span>
            <span className="text-zinc-500 text-xs">•</span>
            <span className="text-zinc-400 text-xs font-medium">NotebookLM Specialized Brain</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1 flex items-center gap-2">
            <span>Biletele Zilei Generate de Analiști</span>
            <Award className="w-5 h-5 text-amber-400" />
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5 max-w-2xl">
            Sistem autonom de selecție optimizat pe &quot;Peste 3.5 cornere&quot;, &quot;Primul Cartonaș&quot; și marjele caselor Superbet, Casa Pariurilor și Unibet.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="flex items-center gap-2 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs">
            <Calendar className="w-3.5 h-3.5 text-zinc-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-zinc-200 focus:outline-none text-xs font-mono"
            />
          </div>

          <button
            type="button"
            onClick={async () => {
              setIsLoading(true);
              setErrorMsg(null);
              try {
                const url = `/api/tickets/daily?date=${selectedDate}&force=true`;
                const res = await fetch(url);
                const json = await res.json();
                if (json.success && Array.isArray(json.data)) {
                  setTickets(json.data);
                } else {
                  setErrorMsg(json.error || 'Nu s-au putut regenera biletele.');
                }
              } catch (err) {
                setErrorMsg((err as Error).message || 'Eroare de rețea.');
              } finally {
                setIsLoading(false);
              }
            }}
            disabled={isLoading}
            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-lg shadow-emerald-900/20 disabled:opacity-50 shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Generez...' : 'Regenerează AI'}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
          {errorMsg}
        </div>
      )}

      {/* 3 Tickets Grid Layout */}
      {isLoading && tickets.length === 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-96 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 animate-pulse flex flex-col justify-center items-center p-6 space-y-3"
            >
              <RefreshCw className="w-6 h-6 animate-spin text-emerald-500" />
              <span className="text-xs font-mono text-zinc-400">Analiștii calculează cotele biletului {i}...</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {tickets.map((ticket, index) => {
            const style = getTicketBadgeColor(ticket.type);

            return (
              <div
                key={ticket.id || index}
                id={`ticket-card-${ticket.type.toLowerCase()}`}
                className="flex flex-col rounded-2xl bg-zinc-900/90 border border-zinc-800/90 shadow-2xl overflow-hidden hover:border-zinc-700 transition-all group"
              >
                {/* Ticket Top Banner */}
                <div className={`p-5 border-b border-zinc-800/80 ${style.bg} relative`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {style.icon}
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-black/40 border border-white/10 text-white">
                        {ticket.type === 'COTA_2_SIGURA'
                          ? 'BILETUL 1 • SIGURANȚĂ'
                          : ticket.type === 'SPECIALISTI_CORNERE_CARTONASE'
                          ? 'BILETUL 2 • CORNERE & CARTONAȘE'
                          : 'BILETUL 3 • COTĂ MARE'}
                      </span>
                    </div>

                    <span className="text-xs font-mono text-zinc-400">
                      Încredere: <strong className="text-white">{ticket.confidence}%</strong>
                    </span>
                  </div>

                  <h3 className="text-lg font-black text-white tracking-tight mt-2.5">
                    {ticket.title}
                  </h3>
                  <p className="text-xs text-zinc-300/80 mt-0.5 line-clamp-1">
                    {ticket.subtitle}
                  </p>

                  {/* Summary Metric Strip */}
                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wider">
                        Cotă Totală
                      </span>
                      <span className={`text-2xl font-black ${style.accentText}`}>
                        {ticket.totalOdds.toFixed(2)}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wider">
                        Casă Recomandată
                      </span>
                      <span className="text-xs font-bold text-white bg-zinc-950/80 px-2.5 py-1 rounded-lg border border-zinc-700/60 inline-block mt-0.5">
                        {ticket.recommendedBookmaker}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Selections List */}
                <div className="p-5 flex-1 space-y-3.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center justify-between">
                    <span>Evenimente ({ticket.selections.length})</span>
                    <span className="text-[10px] font-mono text-zinc-500">{ticket.ticketDate}</span>
                  </div>

                  <div className="space-y-2.5">
                    {ticket.selections.map((sel: TicketSelection, sIdx: number) => (
                      <div
                        key={sel.id || sIdx}
                        className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800/80 hover:border-zinc-700 transition-colors space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">
                              {sel.league}
                            </span>
                            <h4 className="text-xs font-black text-zinc-100">{sel.match}</h4>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono font-bold text-xs shrink-0">
                            @{sel.odds.toFixed(2)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-xs pt-1 border-t border-zinc-800/60">
                          <span className="font-semibold text-amber-300 text-[11px]">
                            {sel.selection}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono">
                            {sel.bookmaker}
                          </span>
                        </div>

                        {sel.specialistNote && (
                          <p className="text-[11px] text-zinc-400 leading-relaxed italic bg-zinc-900/50 p-1.5 rounded border border-zinc-800/40">
                            💡 {sel.specialistNote}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Specialist Focus Badges */}
                  <div className="pt-2 space-y-2 text-xs">
                    {ticket.cornersFocus && (
                      <div className="p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/20 text-amber-200/90 text-[11px] flex items-start gap-2">
                        <span className="font-black text-amber-400 shrink-0">🚩 Cornere:</span>
                        <span className="leading-snug">{ticket.cornersFocus}</span>
                      </div>
                    )}

                    {ticket.cardsFocus && (
                      <div className="p-2.5 rounded-xl bg-rose-500/5 border border-rose-500/20 text-rose-200/90 text-[11px] flex items-start gap-2">
                        <span className="font-black text-rose-400 shrink-0">🟨 Cartonașe:</span>
                        <span className="leading-snug">{ticket.cardsFocus}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Bottom Actions */}
                <div className="p-4 bg-zinc-950/80 border-t border-zinc-800/80 flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono text-zinc-500 truncate max-w-[160px]">
                    {ticket.generatedByModel || 'Swarm AI'}
                  </span>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setExportTicket(ticket)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 font-bold text-xs flex items-center gap-1.5 transition-colors"
                      title="Export PNG"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyTicket(ticket)}
                      className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs flex items-center gap-1.5 transition-colors"
                    >
                      {copiedId === ticket.id ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copiat!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiază</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Export Modal */}
      <TicketExportModal
        isOpen={!!exportTicket}
        onClose={() => setExportTicket(null)}
        ticket={exportTicket}
      />
    </div>
  );
}
