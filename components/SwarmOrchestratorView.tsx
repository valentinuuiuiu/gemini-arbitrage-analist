'use client';
let msgCounter = 0;

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { safeParseJsonResponse } from '@/app/applet/lib/api-helper';
import {
  OrchestratorMessage,
  OrchestratorMatch,
  OrchestratorLog,
} from '@/types/orchestrator';
import { AutoCalibrationEvent } from '@/types/drift';
import { SwarmDriftMonitor } from '@/components/SwarmDriftMonitor';
import { AnalyzeRequest } from '@/types/analysis';
import {
  Bot,
  User,
  Send,
  Sparkles,
  Layers,
  Activity,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check,
  Flame,
  Scale,
  Brain,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Search,
  Filter,
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Globe,
  Award,
  TrendingUp,
  RefreshCw,
} from 'lucide-react';

interface SwarmOrchestratorViewProps {
  onSelectMatchForAnalysis?: (req: Partial<AnalyzeRequest>) => void;
  onOpenTicketsView?: () => void;
}

const INITIAL_ORCHESTRATOR_MESSAGE: OrchestratorMessage = {
  id: 'welcome-msg',
  role: 'assistant',
  timestamp: 'Acum',
  content:
    'Salut! Sunt **Swarm Orchestrator**, comandantul echipei tale de agenți AI specializați în fotbal cu calibrare la date reale în timp real (Google Search Grounding). Pentru fiecare cerere, coordonez 6 sub-agenți dedicați:\n\n' +
    '• **Data Retriever**: scanează ultimele 5 jocuri reale (W-D-L), diferențialul xG acasă/deplasare și meciurile H2H.\n' +
    '• **Corners Specialist**: identifică presiunea pe flancuri și oportunitățile de Peste 3.5 / 4.5 cornere.\n' +
    '• **Cards & Referee Analyst**: calculează toleranța arbitrilor delegați și riscul de avertismente.\n' +
    '• **Context & Motivation Specialist**: evaluează psihologia patronatului, presiunea pe antrenor, oboseala europeană (UEFA hangover) și rotațiile de lot.\n' +
    '• **Odds Value Hunter**: vânează erorile de cotare la **Superbet**, **Casa Pariurilor** și **Unibet**.\n' +
    '• **Gemma-Ledger Auditor**: verifică deciziile în raport cu greșelile din meciurile trecute pentru auto-corectare continuă.\n\n' +
    'Spune-mi ce cauți (ex: *"Vreau 20 de meciuri sigure pentru mâine din toată lumea"*, *"Top 10 cote din SuperLiga și Premier League"*, sau *"Meciuri cu cornere mari"*), iar eu voi asambla lista completă cu date proaspete!',
  swarmLogs: [
    {
      timestamp: '00:01',
      agent: 'Swarm Orchestrator',
      message: 'Sistem inițializat. Conexiuni active cu Superbet, Casa Pariurilor și Unibet. Calibrare temporală real-time activă.',
      level: 'success',
    },
    {
      timestamp: '00:01',
      agent: 'Data Retriever',
      message: 'Bază de date conectată cu Google Search Grounding pentru analiza ultimelor 5 meciuri & indici xG actuali.',
      level: 'info',
    },
    {
      timestamp: '00:01',
      agent: 'Context & Motivation Specialist',
      message: 'Monitorizare activă: declarații patroni, presiune pe bancă, rotație UEFA și mize asimetrice.',
      level: 'info',
    },
  ],
};

const QUICK_PROMPTS = [
  '⚡ Caută meciurile live reale din SuperLiga România (Deep Research)',
  'Vreau 20 de meciuri sigure din toată lumea cu analiza ultimelor 5 meciuri',
  'Analizează U Craiova vs Oțelul și U Cluj vs Farul (ultimele 5 meciuri, xG, cote)',
  'Găsește 10 selecții pe Cornere & Flancuri cu cotă peste 1.60 la Superbet',
  'Top 8 meciuri tensionate cu arbitri severi pentru Cartonașe la Casa Pariurilor',
  'Caută 5 ponturi cu Cotă Sigură (1.40 - 1.70) și +90% încredere la Unibet',
];

export function SwarmOrchestratorView({
  onSelectMatchForAnalysis,
  onOpenTicketsView,
}: SwarmOrchestratorViewProps) {
  const [messages, setMessages] = useState<OrchestratorMessage[]>([
    INITIAL_ORCHESTRATOR_MESSAGE,
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeLogAccordion, setActiveLogAccordion] = useState<Record<string, boolean>>({
    'welcome-msg': false,
  });

  // Selection & Match Filter state
  const [selectedMatches, setSelectedMatches] = useState<OrchestratorMatch[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLeagueFilter, setSelectedLeagueFilter] = useState('ALL');
  const [selectedMarketFilter, setSelectedMarketFilter] = useState('ALL');
  const [minConfidenceFilter, setMinConfidenceFilter] = useState<number>(0);
  const [copiedSlip, setCopiedSlip] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputPrompt).trim();
    if (!query || isLoading) return;

    const userMsgId = `user-${++msgCounter}`;
    const newUserMsg: OrchestratorMessage = {
      id: userMsgId,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, newUserMsg];
    setMessages(newMessages);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const payloadMessages = newMessages
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

      const res = await fetch('/api/swarm/orchestrator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: payloadMessages,
        }),
      });

      const parsed = await safeParseJsonResponse(res);
      const data = parsed.data || {};

      if (parsed.ok && data.success) {
        const assistantMsgId = `orch-${++msgCounter}`;
        const assistantMsg: OrchestratorMessage = {
          id: assistantMsgId,
          role: 'assistant',
          content: data.reply || 'Am finalizat cercetarea meciurilor.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          swarmLogs: data.swarmLogs || [],
          matches: data.matches || [],
          statsSummary: data.statsSummary,
        };

        setMessages((prev) => [...prev, assistantMsg]);
        // Auto-expand logs for new assistant message
        setActiveLogAccordion((prev) => ({ ...prev, [assistantMsgId]: true }));
      } else {
        const errMsg: OrchestratorMessage = {
          id: `err-${++msgCounter}`,
          role: 'assistant',
          content: `⚠️ A apărut o problemă la procesare: ${data.error || 'Eroare necunoscută'}. Am pregătit oricum datele din cache-ul local.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          matches: data.matches || [],
        };
        setMessages((prev) => [...prev, errMsg]);
      }
    } catch (err: unknown) {
      const errMsg: OrchestratorMessage = {
        id: `err-${++msgCounter}`,
        role: 'assistant',
        content: `⚠️ Eroare de rețea: ${(err as Error).message}. Te rugăm să reîncerci.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleLogAccordion = (msgId: string) => {
    setActiveLogAccordion((prev) => ({
      ...prev,
      [msgId]: !prev[msgId],
    }));
  };

  // Match selection handlers
  const handleToggleSelectMatch = (match: OrchestratorMatch) => {
    setSelectedMatches((prev) => {
      const exists = prev.some((m) => m.id === match.id);
      if (exists) {
        return prev.filter((m) => m.id !== match.id);
      } else {
        return [...prev, match];
      }
    });
  };

  const handleSelectAllMatches = (matchesToSelect: OrchestratorMatch[]) => {
    setSelectedMatches((prev) => {
      const newItems = [...prev];
      for (const m of matchesToSelect) {
        if (!newItems.some((item) => item.id === m.id)) {
          newItems.push(m);
        }
      }
      return newItems;
    });
  };

  const handleDeselectAllMatches = (matchesToDeselect: OrchestratorMatch[]) => {
    const idsToRemove = new Set(matchesToDeselect.map((m) => m.id));
    setSelectedMatches((prev) => prev.filter((m) => !idsToRemove.has(m.id)));
  };

  // Calculated combined ticket odds
  const combinedOdds = useMemo(() => {
    if (selectedMatches.length === 0) return 0;
    const total = selectedMatches.reduce((acc, m) => acc * m.odds, 1);
    return Number(total.toFixed(2));
  }, [selectedMatches]);

  const avgSelectedConfidence = useMemo(() => {
    if (selectedMatches.length === 0) return 0;
    const sum = selectedMatches.reduce((acc, m) => acc + m.confidence, 0);
    return Math.round(sum / selectedMatches.length);
  }, [selectedMatches]);

  const handleCopyTicketSlip = () => {
    if (selectedMatches.length === 0) return;

    let slipText = `🎟️ BILET PERSONALIZAT SWARM ORCHESTRATOR (${new Date().toLocaleDateString('ro-RO')})\n`;
    slipText += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    slipText += `Meciuri: ${selectedMatches.length} | Cotă Totală: @${combinedOdds} | Siguranță Medie: ${avgSelectedConfidence}%\n`;
    slipText += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;

    selectedMatches.forEach((m, idx) => {
      slipText += `${idx + 1}. ${m.home} vs ${m.away} (${m.league})\n`;
      slipText += `   👉 Pronostic: ${m.selection} | Cotă: @${m.odds} (${m.bookmaker})\n`;
      slipText += `   📊 Încredere: ${m.confidence}% | xG: ${m.homeXG} - ${m.awayXG} | Formă: ${m.last5Home} vs ${m.last5Away}\n`;
      slipText += `   💡 Motiv: ${m.reasoning}\n\n`;
    });

    slipText += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    slipText += `Generat de Swarm Orchestrator AI contra Superbet, Casa Pariurilor & Unibet.`;

    navigator.clipboard.writeText(slipText);
    setCopiedSlip(true);
    setTimeout(() => setCopiedSlip(false), 2500);
  };

  const handleSendMatchToSingleAnalyzer = (match: OrchestratorMatch) => {
    if (onSelectMatchForAnalysis) {
      onSelectMatchForAnalysis({
        home: match.home,
        away: match.away,
        liga: match.league,
        date: match.date,
        note: `Selectat din Swarm Orchestrator. Pronostic propus: ${match.selection} (@${match.odds} la ${match.bookmaker})`,
        stats: {
          homeForm: match.last5Home,
          awayForm: match.last5Away,
          homeXG: match.homeXG,
          awayXG: match.awayXG,
          bookmakerOdds: {
            bookmaker: match.bookmaker,
          },
        },
      });
    }
  };

  const handleCalibrationComplete = (event: AutoCalibrationEvent) => {
    const calibMsgId = `calib-${++msgCounter}`;
    const calibMsg: OrchestratorMessage = {
      id: calibMsgId,
      role: 'assistant',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      content:
        `⚡ **Secvență de Auto-Calibrare Real-Time Executată cu Succes!**\n\n` +
        `• **Motiv:** ${event.triggerReason}\n` +
        `• **Acuratețe Recalibrată:** ${event.preAccuracy}% ➔ **${event.postAccuracy}%** (Prag minim de siguranță: ${event.threshold}%)\n` +
        `• **Sub-Agenți Recalibrați:** ${event.calibratedAgents.join(', ')}\n` +
        `• **Directive Noi Salvate în Memorie:** ${event.directivesGeneratedCount} reguli adaptive de auto-corecție au fost sincronizate în baza de date SQLite.\n\n` +
        `Toate analizele și selecțiile viitoare de meciuri vor aplica automat noile filtre de prudență împotriva deviațiilor statistice.`,
      swarmLogs: event.stepLogs.map((s) => ({
        timestamp: s.timestamp,
        agent: 'Gemma-Ledger Agent' as const,
        message: `${s.step}: ${s.detail}`,
        level: s.status === 'error' ? ('error' as const) : s.status === 'warn' ? ('warn' as const) : ('success' as const),
      })),
    };

    setMessages((prev) => [...prev, calibMsg]);
    setActiveLogAccordion((prev) => ({ ...prev, [calibMsgId]: true }));
  };

  return (
    <div className="w-full space-y-6">
      {/* Real-Time Drift & Auto-Calibration Monitor on Swarm Dashboard */}
      <SwarmDriftMonitor onCalibrationComplete={handleCalibrationComplete} />

      {/* Top Banner / Agent Control Room */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-zinc-950 border border-zinc-800 backdrop-blur-md shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                <Bot className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white flex items-center gap-2">
                  Swarm Orchestrator & Live Chatbox
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase tracking-wider">
                    Multi-Agent AI
                  </span>
                </h2>
                <p className="text-xs text-zinc-400">
                  Comandă roiul de agenți AI să caute meciuri sigure în toată lumea, analizează ultimele 5 jocuri ale fiecărei echipe și alege selecțiile ideale.
                </p>
              </div>
            </div>
          </div>

          {/* Sub-agents status pills */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <div className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-emerald-400 font-bold">Data Retriever:</span> 5 Meciuri & xG
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="text-amber-400 font-bold">Corners:</span> Benzi & Linii
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-400" />
              <span className="text-sky-400 font-bold">Cards:</span> Arbitri & Tensiune
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-400" />
              <span className="text-purple-400 font-bold">Odds Hunter:</span> Superbet / Casa / Unibet
            </div>
          </div>
        </div>

        {/* Quick prompt suggestions */}
        <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-500 shrink-0 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" /> Sugestii Rapide:
          </span>
          {QUICK_PROMPTS.map((promptText, idx) => (
            <button
              key={`quick-${idx}`}
              type="button"
              onClick={() => handleSendMessage(promptText)}
              disabled={isLoading}
              className="px-3 py-1.5 rounded-xl bg-zinc-800/80 hover:bg-emerald-500/20 hover:text-emerald-300 text-zinc-300 border border-zinc-700/80 hover:border-emerald-500/40 text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer disabled:opacity-50"
            >
              {promptText}
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Stream Area */}
      <div className="space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3.5 ${
              msg.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {/* Assistant Avatar */}
            {msg.role === 'assistant' && (
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-black font-black shrink-0 shadow-lg mt-1 border border-emerald-400/40">
                <Bot className="w-5 h-5 text-black" />
              </div>
            )}

            {/* Message Body Container */}
            <div
              className={`max-w-4xl rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl border ${
                msg.role === 'user'
                  ? 'bg-emerald-600 text-white border-emerald-500 ml-12 rounded-tr-sm'
                  : 'bg-zinc-900/90 text-zinc-100 border-zinc-800 mr-4 sm:mr-12 rounded-tl-sm backdrop-blur-sm'
              }`}
            >
              {/* Message Header */}
              <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {msg.role === 'user' ? 'Tu (Manager)' : 'Swarm Orchestrator AI'}
                  </span>
                  {msg.statsSummary && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {msg.statsSummary.totalAnalyzed} Meciuri Identificate
                    </span>
                  )}
                </div>
                <span className="text-[11px] opacity-70 font-mono">{msg.timestamp}</span>
              </div>

              {/* Message Text */}
              <div className="text-xs sm:text-sm leading-relaxed whitespace-pre-line space-y-2">
                {msg.content}
              </div>

              {/* Swarm Live Step Logs Accordion */}
              {msg.swarmLogs && msg.swarmLogs.length > 0 && (
                <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggleLogAccordion(msg.id)}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer bg-zinc-900/60"
                  >
                    <span className="flex items-center gap-2 text-emerald-400 font-mono text-[11px] uppercase">
                      <Activity className="w-3.5 h-3.5" />
                      Fluxul de Cercetare al Echipei de Agenți ({msg.swarmLogs.length} Pași)
                    </span>
                    {activeLogAccordion[msg.id] ? (
                      <ChevronUp className="w-4 h-4 text-zinc-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-zinc-400" />
                    )}
                  </button>

                  {activeLogAccordion[msg.id] && (
                    <div className="p-3 space-y-2 text-xs font-mono border-t border-zinc-800/80 max-h-56 overflow-y-auto">
                      {msg.swarmLogs.map((log, lIdx) => (
                        <div
                          key={`log-${lIdx}`}
                          className="flex items-start gap-2 text-[11px] leading-tight"
                        >
                          <span className="text-zinc-500 shrink-0">{log.timestamp}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                              log.agent === 'Data Retriever'
                                ? 'bg-blue-500/20 text-blue-300'
                                : log.agent === 'Corners Specialist'
                                ? 'bg-amber-500/20 text-amber-300'
                                : log.agent === 'Cards & Referee Analyst'
                                ? 'bg-sky-500/20 text-sky-300'
                                : log.agent === 'Odds Value Hunter'
                                ? 'bg-purple-500/20 text-purple-300'
                                : 'bg-emerald-500/20 text-emerald-300'
                            }`}
                          >
                            {log.agent}
                          </span>
                          <span className="text-zinc-300">{log.message}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Match List & Selector (If message contains matches) */}
              {msg.matches && msg.matches.length > 0 && (
                <div className="space-y-4 pt-2">
                  {/* Matches Header & Controls Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-zinc-950 border border-zinc-800">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-amber-400" />
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                          Meciuri Disponibile ({msg.matches.length}) — Bifează Selecțiile Dorite
                        </h4>
                      </div>
                      <p className="text-[11px] text-zinc-400">
                        {selectedMatches.length} meciuri selectate în biletul curent
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => handleSelectAllMatches(msg.matches || [])}
                        className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <CheckSquare className="w-3.5 h-3.5 text-emerald-400" /> Selectează Toate
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeselectAllMatches(msg.matches || [])}
                        className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Square className="w-3.5 h-3.5 text-zinc-400" /> Deselectează
                      </button>
                    </div>
                  </div>

                  {/* Search & Filter Bar inside message matches */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2.5" />
                      <input
                        type="text"
                        placeholder="Caută echipă (ex. FCSB, Arsenal)..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs outline-none focus:border-emerald-500"
                      />
                    </div>

                    <select
                      aria-label="Filtrează după ligă"
                      value={selectedLeagueFilter}
                      onChange={(e) => setSelectedLeagueFilter(e.target.value)}
                      className="p-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs outline-none focus:border-emerald-500 cursor-pointer"
                    >
                      <option value="ALL">Toate Ligile</option>
                      <option value="SuperLiga România">🇷🇴 SuperLiga România</option>
                      <option value="Premier League">🏴󠁧󠁢󠁥󠁮󠁧󠁿 Premier League</option>
                      <option value="La Liga">🇪🇸 La Liga</option>
                      <option value="Serie A">🇮🇹 Serie A</option>
                      <option value="Bundesliga">🇩🇪 Bundesliga</option>
                      <option value="Ligue 1">🇫🇷 Ligue 1</option>
                      <option value="Primeira Liga">🇵🇹 Primeira Liga</option>
                      <option value="Eredivisie">🇳🇱 Eredivisie</option>
                      <option value="Süper Lig">🇹🇷 Süper Lig</option>
                      <option value="Premiership">🏴󠁧󠁢󠁳󠁣󠁴󠁿 Premiership</option>
                    </select>

                    <select
                      aria-label="Filtrează după tip de pariu"
                      value={selectedMarketFilter}
                      onChange={(e) => setSelectedMarketFilter(e.target.value)}
                      className="p-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs outline-none focus:border-emerald-500 cursor-pointer"
                    >
                      <option value="ALL">Toate Tipurile de Pariu</option>
                      <option value="Cornere & Flancuri">🚩 Cornere & Flancuri</option>
                      <option value="Cartonașe & Arbitru">🟨 Cartonașe & Arbitru</option>
                      <option value="xG & Formă">📈 xG & Formă</option>
                      <option value="Cotă Sigură">🛡️ Cotă Sigură (1X / Solist)</option>
                      <option value="Value Edge">💎 Value Edge</option>
                    </select>
                  </div>

                  {/* Matches Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {msg.matches
                      .filter((match) => {
                        if (searchTerm) {
                          const query = searchTerm.toLowerCase();
                          const matchName = `${match.home} ${match.away} ${match.league}`.toLowerCase();
                          if (!matchName.includes(query)) return false;
                        }
                        if (selectedLeagueFilter !== 'ALL' && match.league !== selectedLeagueFilter) {
                          return false;
                        }
                        if (selectedMarketFilter !== 'ALL' && match.specialistTag !== selectedMarketFilter) {
                          return false;
                        }
                        if (minConfidenceFilter > 0 && match.confidence < minConfidenceFilter) {
                          return false;
                        }
                        return true;
                      })
                      .map((match) => {
                        const isSelected = selectedMatches.some((m) => m.id === match.id);

                        return (
                          <div
                            key={match.id}
                            onClick={() => handleToggleSelectMatch(match)}
                            className={`p-3.5 rounded-2xl border transition-all duration-150 cursor-pointer select-none space-y-2.5 relative ${
                              isSelected
                                ? 'bg-emerald-950/30 border-emerald-500 shadow-md ring-1 ring-emerald-500/50'
                                : 'bg-zinc-950/80 border-zinc-800/90 hover:border-zinc-700 hover:bg-zinc-900/60'
                            }`}
                          >
                            {/* Match Header: Selection indicator & League & Date */}
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <div
                                  className={`w-5 h-5 rounded-lg flex items-center justify-center transition-colors ${
                                    isSelected
                                      ? 'bg-emerald-500 text-black'
                                      : 'bg-zinc-800 text-transparent border border-zinc-700'
                                  }`}
                                >
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                </div>
                                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700/60 uppercase">
                                  {match.league}
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-zinc-400 font-mono">
                                  {match.date}
                                </span>
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                    match.specialistTag === 'Cornere & Flancuri'
                                      ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                      : match.specialistTag === 'Cartonașe & Arbitru'
                                      ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                                      : match.specialistTag === 'xG & Formă'
                                      ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                                      : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                  }`}
                                >
                                  {match.specialistTag}
                                </span>
                              </div>
                            </div>

                            {/* Teams Line */}
                            <div className="flex items-baseline justify-between gap-2">
                              <h5 className="text-sm font-black text-white tracking-tight">
                                {match.home} <span className="text-emerald-400 font-normal text-xs">vs</span> {match.away}
                              </h5>
                              <span className="text-xs font-mono font-bold text-emerald-400 shrink-0">
                                {match.confidence}% Siguranță
                              </span>
                            </div>

                            {/* Main Pick Box */}
                            <div className="p-2 rounded-xl bg-zinc-900/90 border border-zinc-800 flex items-center justify-between gap-2">
                              <div className="space-y-0.5">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                                  {match.market}
                                </p>
                                <p className="text-xs font-black text-white">
                                  {match.selection}
                                </p>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="text-sm font-black text-amber-400">
                                  @{match.odds}
                                </span>
                                <p className="text-[9px] text-zinc-400 font-mono">
                                  {match.bookmaker}
                                </p>
                              </div>
                            </div>

                            {/* 5-Match Form & xG Indicators */}
                            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-zinc-400 pt-0.5">
                              <div>
                                <span className="text-zinc-500">Gazde (5m):</span>{' '}
                                <strong className="text-zinc-200">{match.last5Home}</strong>{' '}
                                <span className="text-emerald-400">xG {match.homeXG}</span>
                              </div>
                              <div className="text-right">
                                <span className="text-zinc-500">Oaspeți (5m):</span>{' '}
                                <strong className="text-zinc-200">{match.last5Away}</strong>{' '}
                                <span className="text-sky-400">xG {match.awayXG}</span>
                              </div>
                            </div>

                            {/* Reasoning */}
                            <p className="text-[11px] text-zinc-300 leading-snug">
                              {match.reasoning}
                            </p>

                            {/* Edge & Warning */}
                            {match.edge && (
                              <div className="flex items-center gap-1 text-[10px] text-emerald-400/90 font-medium">
                                <TrendingUp className="w-3 h-3 shrink-0" />
                                <span>{match.edge}</span>
                              </div>
                            )}

                            {/* Action: Send to Single Match View */}
                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSendMatchToSingleAnalyzer(match);
                              }}
                              className="pt-1 text-[10px] text-zinc-400 hover:text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <ExternalLink className="w-3 h-3" /> Încarcă în analizorul de meci
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>

            {/* User Avatar */}
            {msg.role === 'user' && (
              <div className="w-9 h-9 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200 font-bold shrink-0 mt-1">
                <User className="w-5 h-5" />
              </div>
            )}
          </div>
        ))}

        {/* Loading Bubble */}
        {isLoading && (
          <div className="flex gap-3.5 justify-start animate-fade-in">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-black font-black shrink-0 animate-bounce">
              <Bot className="w-5 h-5 text-black" />
            </div>
            <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs sm:text-sm space-y-2 max-w-xl">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin" />
                <span className="font-bold text-white">
                  Swarm Orchestrator coordonează cei 4 sub-agenți...
                </span>
              </div>
              <p className="text-zinc-400 text-xs leading-relaxed">
                Data Retriever analizează ultimele 5 meciuri și valorile xG, Corners Specialist calculează presiunea pe benzi, Cards Analyst verifică arbitrii delegați, iar Odds Hunter compară marjele Superbet, Casa Pariurilor și Unibet.
              </p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Persistent Selection Slip Bar (Floating at bottom when matches are selected) */}
      {selectedMatches.length > 0 && (
        <div className="sticky bottom-4 z-40 p-4 rounded-2xl bg-zinc-900/95 border-2 border-emerald-500 backdrop-blur-xl shadow-2xl space-y-3 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-black text-xs font-black">
                  {selectedMatches.length} Meciuri Selectate
                </span>
                <span className="text-sm font-black text-white">
                  Cotă Totală Cumulată:{' '}
                  <span className="text-amber-400 text-base">@{combinedOdds}</span>
                </span>
                <span className="text-xs text-zinc-400 font-mono">
                  ({avgSelectedConfidence}% Siguranță Medie)
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                {selectedMatches.map((m) => `${m.home}-${m.away}`).join(' • ')}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyTicketSlip}
                className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-lg cursor-pointer"
              >
                {copiedSlip ? (
                  <>
                    <Check className="w-4 h-4 stroke-[3]" /> Copiat!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Copiază Biletul
                  </>
                )}
              </button>

              {onOpenTicketsView && (
                <button
                  type="button"
                  onClick={onOpenTicketsView}
                  className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 text-amber-400" /> Biletele Zilei
                </button>
              )}

              <button
                type="button"
                onClick={() => setSelectedMatches([])}
                className="p-2 rounded-xl bg-zinc-800 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 border border-zinc-700 transition-colors cursor-pointer"
                title="Golește selecțiile"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Message Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-3 rounded-2xl bg-zinc-900/90 border border-zinc-800 shadow-xl space-y-2 backdrop-blur-md"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            placeholder="Scrie cererea ta către Swarm Orchestrator (ex: 'Vreau 20 de meciuri sigure pentru mâine din toată lumea')..."
            disabled={isLoading}
            className="flex-1 bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-colors"
          />

          <button
            type="submit"
            disabled={!inputPrompt.trim() || isLoading}
            className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:hover:bg-emerald-500 text-black font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg shrink-0"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">Trimite</span>
          </button>
        </div>

        <div className="flex items-center justify-between text-[11px] text-zinc-500 px-1 font-mono">
          <span>
            Agenți conectați: <strong>4 sub-agenți</strong> (Data, Corners, Cards, Odds Hunter)
          </span>
          <span>Case de pariuri țintite: Superbet • Casa Pariurilor • Unibet</span>
        </div>
      </form>
    </div>
  );
}
