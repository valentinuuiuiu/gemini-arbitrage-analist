'use client';

import { safeParseJsonResponse } from '@/app/applet/lib/api-helper';

import React, { useState, useEffect, useCallback } from 'react';
import {
  AgentDecisionRecord,
  AgentName,
  AgentScorecard,
  DecisionOutcomeStatus,
  GemmaDirective,
  LedgerAuditReport,
} from '@/types/ledger';
import { DailyTicket } from '@/types/analysis';
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  Zap,
  TrendingUp,
  AlertTriangle,
  Plus,
  Trash2,
  Check,
  Filter,
  Brain,
  Sliders,
  Award,
  Sparkles,
  ArrowRight,
  Database,
  Search,
} from 'lucide-react';

interface GemmaLedgerViewProps {
  onAnalyzeMatch?: (home: string, away: string, liga?: string) => void;
}

const AGENT_LIST: AgentName[] = [
  'Quant xG Analyst',
  'Tactical Modeler',
  'Corners Specialist',
  'Cards & Referee Analyst',
  'Odds Value Hunter',
  'Context & Motivation Specialist',
  'Ticket Synthesizer',
  'Gemma-Ledger Agent',
];

const AGENT_BADGE_STYLE: Record<AgentName | 'ALL', { bg: string; text: string; border: string; icon: string }> = {
  'Quant xG Analyst': { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/30', icon: '📊' },
  'Tactical Modeler': { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30', icon: '♟️' },
  'Corners Specialist': { bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/30', icon: '🚩' },
  'Cards & Referee Analyst': { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30', icon: '🟨' },
  'Odds Value Hunter': { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/30', icon: '🎯' },
  'Context & Motivation Specialist': { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/30', icon: '🧠' },
  'Ticket Synthesizer': { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/30', icon: '🎫' },
  'Gemma-Ledger Agent': { bg: 'bg-amber-400/15', text: 'text-amber-300', border: 'border-amber-400/40', icon: '🛡️' },
  'ALL': { bg: 'bg-amber-400/20', text: 'text-amber-300', border: 'border-amber-400/50', icon: '🌐' },
};

export function GemmaLedgerView({ onAnalyzeMatch }: GemmaLedgerViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'SCORECARDS' | 'LEDGER' | 'DIRECTIVES' | 'TICKETS_SYNC'>('SCORECARDS');
  
  // Data states
  const [decisions, setDecisions] = useState<AgentDecisionRecord[]>([]);
  const [scorecards, setScorecards] = useState<AgentScorecard[]>([]);
  const [directives, setDirectives] = useState<GemmaDirective[]>([]);
  const [dailyTickets, setDailyTickets] = useState<DailyTicket[]>([]);
  const [overallStats, setOverallStats] = useState<{
    totalDecisions: number;
    wonCount: number;
    lostCount: number;
    pendingCount: number;
    winRate: number;
    errorRate: number;
    netProfitUnits: number;
    roi: number;
  }>({
    totalDecisions: 0,
    wonCount: 0,
    lostCount: 0,
    pendingCount: 0,
    winRate: 80,
    errorRate: 20,
    netProfitUnits: 0,
    roi: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isAuditing, setIsAuditing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [auditResult, setAuditResult] = useState<LedgerAuditReport | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Filters for decisions ledger
  const [filterAgent, setFilterAgent] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Form state for creating new directive
  const [showAddDirectiveModal, setShowAddDirectiveModal] = useState(false);
  const [newDirectiveAgent, setNewDirectiveAgent] = useState<AgentName>('Quant xG Analyst');
  const [newDirectiveTitle, setNewDirectiveTitle] = useState('');
  const [newDirectiveLesson, setNewDirectiveLesson] = useState('');
  const [newDirectiveRule, setNewDirectiveRule] = useState('');

  // Form state for manual match score settlement
  const [syncMatchTitle, setSyncMatchTitle] = useState('FCSB vs FC Hermannstadt');
  const [syncScore, setSyncScore] = useState('2-0 (FCSB victorie, 6 cornere)');
  const [syncSettlement, setSyncSettlement] = useState<'WIN' | 'LOST' | 'VOID'>('WIN');
  const [syncDate, setSyncDate] = useState('2026-08-28');

  // Load all data
  const loadLedgerData = useCallback(async () => {
    try {
      const [scorecardRes, decisionsRes, directivesRes, ticketsRes] = await Promise.all([
        fetch('/api/ledger/scorecard').then((r) => safeParseJsonResponse(r)).then((_parsed) => _parsed.data || {}),
        fetch('/api/ledger/decisions?limit=300').then((r) => safeParseJsonResponse(r)).then((_parsed) => _parsed.data || {}),
        fetch('/api/ledger/directives').then((r) => safeParseJsonResponse(r)).then((_parsed) => _parsed.data || {}),
        fetch('/api/tickets/daily').then((r) => safeParseJsonResponse(r)).then((_parsed) => _parsed.data || {}).catch(() => ({ success: false })),
      ]);

      if (scorecardRes.success && scorecardRes.data) {
        setScorecards(scorecardRes.data.scorecards || []);
        if (scorecardRes.data.overall) {
          setOverallStats(scorecardRes.data.overall);
        }
      }

      if (decisionsRes.success && Array.isArray(decisionsRes.decisions)) {
        setDecisions(decisionsRes.decisions);
      }

      if (directivesRes.success && Array.isArray(directivesRes.directives)) {
        setDirectives(directivesRes.directives);
      }

      if (ticketsRes.success && Array.isArray(ticketsRes.tickets)) {
        setDailyTickets(ticketsRes.tickets);
      }
    } catch (err) {
      console.error('Failed loading Gemma-Ledger data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;
    const runFetch = async () => {
      try {
        const [scorecardRes, decisionsRes, directivesRes, ticketsRes] = await Promise.all([
          fetch('/api/ledger/scorecard').then((r) => safeParseJsonResponse(r)).then((_parsed) => _parsed.data || {}),
          fetch('/api/ledger/decisions?limit=300').then((r) => safeParseJsonResponse(r)).then((_parsed) => _parsed.data || {}),
          fetch('/api/ledger/directives').then((r) => safeParseJsonResponse(r)).then((_parsed) => _parsed.data || {}),
          fetch('/api/tickets/daily').then((r) => safeParseJsonResponse(r)).then((_parsed) => _parsed.data || {}).catch(() => ({ success: false })),
        ]);

        if (!isCancelled) {
          if (scorecardRes.success && scorecardRes.data) {
            setScorecards(scorecardRes.data.scorecards || []);
            if (scorecardRes.data.overall) {
              setOverallStats(scorecardRes.data.overall);
            }
          }

          if (decisionsRes.success && Array.isArray(decisionsRes.decisions)) {
            setDecisions(decisionsRes.decisions);
          }

          if (directivesRes.success && Array.isArray(directivesRes.directives)) {
            setDirectives(directivesRes.directives);
          }

          if (ticketsRes.success && Array.isArray(ticketsRes.tickets)) {
            setDailyTickets(ticketsRes.tickets);
          }
        }
      } catch (err) {
        console.error('Failed loading Gemma-Ledger data:', err);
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
  }, []);

  // Settle an individual agent decision (WIN / LOST / VOID)
  const handleSettleDecision = async (id: string, status: DecisionOutcomeStatus) => {
    try {
      const res = await fetch('/api/ledger/decisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'settle',
          id,
          status,
          actualResult: status === 'WIN' ? 'Confirmat Câștigător' : 'Confirmat Pierzător',
          gemmaFeedback: `Gemma-Ledger: Decizie decontată manual ca ${status}. Directivă re-evaluată.`,
        }),
      });

      const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
      if (json.success) {
        setActionNotice(`Decizia a fost marcată ca ${status === 'WIN' ? 'CÂȘTIGĂTOARE' : 'PIERDUTĂ'}.`);
        setTimeout(() => setActionNotice(null), 3500);
        loadLedgerData();
      }
    } catch (err) {
      console.error('Error settling decision:', err);
    }
  };

  // Delete an individual decision
  const handleDeleteDecision = async (id: string) => {
    if (!confirm('Ești sigur că vrei să ștergi această decizie din registru?')) return;
    try {
      const res = await fetch('/api/ledger/decisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', id }),
      });
      const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
      if (json.success) {
        setActionNotice('Decizie ștearsă din registru.');
        setTimeout(() => setActionNotice(null), 3000);
        loadLedgerData();
      }
    } catch (err) {
      console.error('Error deleting decision:', err);
    }
  };

  // Run self-correction audit
  const handleRunAudit = async () => {
    setIsAuditing(true);
    try {
      const res = await fetch('/api/ledger/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
      if (json.success && json.data) {
        setAuditResult(json.data);
        setActionNotice('Auditul Gemma-Ledger a fost executat! Directivele au fost actualizate și propagate la toți agenții.');
        setTimeout(() => setActionNotice(null), 5000);
        loadLedgerData();
      }
    } catch (err) {
      console.error('Error running audit:', err);
    } finally {
      setIsAuditing(false);
    }
  };

  // Toggle directive active status
  const handleToggleDirective = async (id: string, currentStatus: boolean) => {
    try {
      const res = await fetch('/api/ledger/directives', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'toggle',
          id,
          isActive: !currentStatus,
        }),
      });
      const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
      if (json.success) {
        loadLedgerData();
      }
    } catch (err) {
      console.error('Error toggling directive:', err);
    }
  };

  // Delete directive
  const handleDeleteDirective = async (id: string) => {
    try {
      const res = await fetch('/api/ledger/directives', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', id }),
      });
      const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
      if (json.success) {
        loadLedgerData();
      }
    } catch (err) {
      console.error('Error deleting directive:', err);
    }
  };

  // Create new manual directive
  const handleCreateDirective = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDirectiveTitle || !newDirectiveLesson || !newDirectiveRule) return;

    try {
      const res = await fetch('/api/ledger/directives', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetAgent: newDirectiveAgent,
          title: newDirectiveTitle,
          lessonLearned: newDirectiveLesson,
          adjustmentRule: newDirectiveRule,
          errorRateDetected: 15,
          isActive: true,
        }),
      });
      const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
      if (json.success) {
        setShowAddDirectiveModal(false);
        setNewDirectiveTitle('');
        setNewDirectiveLesson('');
        setNewDirectiveRule('');
        setActionNotice(`Directivă nouă creată pentru [${newDirectiveAgent}].`);
        setTimeout(() => setActionNotice(null), 3500);
        loadLedgerData();
      }
    } catch (err) {
      console.error('Error creating directive:', err);
    }
  };

  // Sync real-time match scores (Ieri / Azi)
  const handleSyncScores = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSyncing(true);
    try {
      const res = await fetch('/api/ledger/sync-results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          matches: [
            {
              matchTitle: syncMatchTitle,
              actualScore: syncScore,
              settlement: syncSettlement,
              matchDate: syncDate,
              notes: 'Verificare manuală utilizator fără simulare',
            },
          ],
        }),
      });
      const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
      if (json.success) {
        setActionNotice(`Scor real înregistrat pentru ${syncMatchTitle}: ${json.message}`);
        setTimeout(() => setActionNotice(null), 4000);
        loadLedgerData();
      }
    } catch (err) {
      console.error('Error syncing scores:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  // Settle ticket
  const handleSettleTicket = async (ticketId: string, status: 'WIN' | 'LOST' | 'PENDING') => {
    try {
      const res = await fetch('/api/ledger/sync-results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId, status }),
      });
      const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
      if (json.success) {
        setActionNotice(`Biletul ${ticketId} a fost actualizat ca ${status}.`);
        setTimeout(() => setActionNotice(null), 3000);
        loadLedgerData();
      }
    } catch (err) {
      console.error('Error settling ticket:', err);
    }
  };

  // Filtered decisions list
  const filteredDecisions = decisions.filter((d) => {
    if (filterAgent !== 'ALL' && d.agentName !== filterAgent) return false;
    if (filterStatus !== 'ALL' && d.status !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchText = `${d.matchTitle} ${d.league} ${d.recommendation} ${d.gemmaFeedback || ''}`.toLowerCase();
      if (!matchText.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Action Notification Banner */}
      {actionNotice && (
        <div className="bg-amber-400/10 border border-amber-400/40 text-amber-300 px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between shadow-lg shadow-amber-500/10 animate-fade-in">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{actionNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="text-amber-400 hover:text-white text-xs font-bold px-2 py-0.5"
          >
            Închide
          </button>
        </div>
      )}

      {/* Main Gemma-Ledger Header Card */}
      <div className="bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 border border-amber-500/30 rounded-2xl p-5 sm:p-7 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/20 text-black">
                <ShieldCheck className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-black uppercase text-white tracking-tight">
                    Gemma-Ledger <span className="text-amber-400">Agent</span>
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-widest uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
                    Live Feedback Loop
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-400">
                  Memorie permanentă SQLite & auto-corectare pentru toți agenții Swarm. Fără simulări.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleRunAudit}
              disabled={isAuditing}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider bg-amber-400 hover:bg-amber-300 text-black shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isAuditing ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Zap className="w-4 h-4 fill-black" />
              )}
              <span>{isAuditing ? 'Audit În Curs...' : 'Rulează Audit Auto-Corectare'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAddDirectiveModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-amber-400" />
              <span>Directivă Nouă</span>
            </button>

            <button
              type="button"
              onClick={loadLedgerData}
              disabled={isLoading}
              className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800 transition-colors"
              title="Reîmprospătează datele"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Global Key Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-6 pt-6 border-t border-zinc-800/80">
          <div className="bg-zinc-900/90 rounded-xl p-3.5 border border-zinc-800">
            <div className="flex items-center justify-between text-zinc-400 text-xs mb-1">
              <span>Rată de Succes</span>
              <Award className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-emerald-400">
              {overallStats.winRate}%
            </div>
            <div className="text-[11px] text-zinc-500 font-mono mt-0.5">
              {overallStats.wonCount} Câștigate / {overallStats.totalDecisions} Total
            </div>
          </div>

          <div className="bg-zinc-900/90 rounded-xl p-3.5 border border-zinc-800">
            <div className="flex items-center justify-between text-zinc-400 text-xs mb-1">
              <span>Rată de Eroare</span>
              <ShieldAlert className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-rose-400">
              {overallStats.errorRate}%
            </div>
            <div className="text-[11px] text-zinc-500 font-mono mt-0.5">
              {overallStats.lostCount} Pierdute ({overallStats.pendingCount} în joc)
            </div>
          </div>

          <div className="bg-zinc-900/90 rounded-xl p-3.5 border border-zinc-800">
            <div className="flex items-center justify-between text-zinc-400 text-xs mb-1">
              <span>Profit Net</span>
              <TrendingUp className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-amber-400">
              {overallStats.netProfitUnits >= 0 ? '+' : ''}{overallStats.netProfitUnits}U
            </div>
            <div className="text-[11px] text-zinc-500 font-mono mt-0.5">
              ROI: +{overallStats.roi}% pe cotă 1.0U
            </div>
          </div>

          <div className="bg-zinc-900/90 rounded-xl p-3.5 border border-zinc-800">
            <div className="flex items-center justify-between text-zinc-400 text-xs mb-1">
              <span>Directive Active</span>
              <Brain className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-cyan-400">
              {directives.filter((d) => d.isActive).length}
            </div>
            <div className="text-[11px] text-zinc-500 font-mono mt-0.5">
              Injectate live în Swarm Prompts
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveSubTab('SCORECARDS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeSubTab === 'SCORECARDS'
              ? 'bg-amber-400 text-black shadow-md shadow-amber-500/20 font-black'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          📊 Tablou Agenți (Scorecards)
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('LEDGER')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeSubTab === 'LEDGER'
              ? 'bg-amber-400 text-black shadow-md shadow-amber-500/20 font-black'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          📋 Registru Decizii Live ({decisions.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('DIRECTIVES')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeSubTab === 'DIRECTIVES'
              ? 'bg-amber-400 text-black shadow-md shadow-amber-500/20 font-black'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          🛡️ Memorie Directive & Auto-Corectare ({directives.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('TICKETS_SYNC')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeSubTab === 'TICKETS_SYNC'
              ? 'bg-amber-400 text-black shadow-md shadow-amber-500/20 font-black'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          ⚽ Sincronizare Scoruri & Bilete Zilnice
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SUB-TAB 1: SCORECARDS GRID */}
      {/* ========================================================================= */}
      {activeSubTab === 'SCORECARDS' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-900/60 p-4 rounded-xl border border-zinc-800/80">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <span>Evaluare Calibrare Agenți Individuali</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Gemma-Ledger monitorizează rata de eroare a fiecărui agent. Agenții cu rată de eroare &gt; 20% primesc ajustări automate de parametri.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="flex items-center gap-1 text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                <CheckCircle2 className="w-3 h-3" /> OPTIMAL (&ge;75%)
              </span>
              <span className="flex items-center gap-1 text-amber-400 font-bold bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                <Clock className="w-3 h-3" /> CALIBRARE
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {scorecards.map((sc) => {
              const badge = AGENT_BADGE_STYLE[sc.agentName] || AGENT_BADGE_STYLE['Quant xG Analyst'];
              const statusColor =
                sc.calibrationStatus === 'OPTIMAL'
                  ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
                  : sc.calibrationStatus === 'CALIBRATING'
                  ? 'text-amber-400 bg-amber-500/10 border-amber-500/30'
                  : 'text-rose-400 bg-rose-500/10 border-rose-500/30';

              return (
                <div
                  key={sc.agentName}
                  className="bg-zinc-900/90 hover:bg-zinc-900 border border-zinc-800/80 hover:border-amber-500/40 rounded-2xl p-5 transition-all shadow-lg flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl">{badge.icon}</span>
                        <div>
                          <h4 className="text-sm font-black text-white">{sc.agentName}</h4>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.bg} ${badge.text} ${badge.border}`}>
                            Swarm Specialist
                          </span>
                        </div>
                      </div>
                      <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-lg border ${statusColor}`}>
                        {sc.calibrationStatus}
                      </span>
                    </div>

                    {/* Performance Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-zinc-400">Rată Succes: <b className="text-emerald-400">{sc.winRate}%</b></span>
                        <span className="text-zinc-400">Eroare: <b className="text-rose-400">{sc.errorRate}%</b></span>
                      </div>
                      <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden flex">
                        <div
                          className="bg-emerald-500 h-full transition-all duration-500"
                          style={{ width: `${sc.winRate}%` }}
                        />
                        <div
                          className="bg-rose-500 h-full transition-all duration-500"
                          style={{ width: `${sc.errorRate}%` }}
                        />
                      </div>
                    </div>

                    {/* Stats Metrics */}
                    <div className="grid grid-cols-3 gap-2 py-2 border-y border-zinc-800 text-center text-xs">
                      <div>
                        <div className="text-zinc-500 text-[10px]">Câștigate</div>
                        <div className="font-bold text-emerald-400 font-mono">{sc.wonCount}</div>
                      </div>
                      <div>
                        <div className="text-zinc-500 text-[10px]">Pierdute</div>
                        <div className="font-bold text-rose-400 font-mono">{sc.lostCount}</div>
                      </div>
                      <div>
                        <div className="text-zinc-500 text-[10px]">În Așteptare</div>
                        <div className="font-bold text-amber-400 font-mono">{sc.pendingCount}</div>
                      </div>
                    </div>

                    {/* Profit & ROI */}
                    <div className="flex items-center justify-between text-xs bg-zinc-950/60 p-2.5 rounded-xl border border-zinc-800/60 font-mono">
                      <span className="text-zinc-400">Profit Net:</span>
                      <span className={`font-bold ${sc.profitUnits >= 0 ? 'text-amber-400' : 'text-rose-400'}`}>
                        {sc.profitUnits >= 0 ? '+' : ''}{sc.profitUnits}U (ROI: +{sc.roi}%)
                      </span>
                    </div>
                  </div>

                  {/* Card Footer Button */}
                  <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setFilterAgent(sc.agentName);
                        setActiveSubTab('LEDGER');
                      }}
                      className="text-[11px] font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
                    >
                      <span>Vezi Deciziile ({sc.totalDecisions})</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setNewDirectiveAgent(sc.agentName);
                        setShowAddDirectiveModal(true);
                      }}
                      className="text-[11px] font-medium text-zinc-400 hover:text-white transition-colors"
                    >
                      + Ajustează Reguli
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: DECISIONS LEDGER TABLE */}
      {/* ========================================================================= */}
      {activeSubTab === 'LEDGER' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="bg-zinc-900/80 p-4 rounded-xl border border-zinc-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Caută meci, ligă sau selecție..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-zinc-950 border border-zinc-700/80 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400 w-56"
                />
              </div>

              {/* Filter by Agent */}
              <select
                value={filterAgent}
                onChange={(e) => setFilterAgent(e.target.value)}
                className="bg-zinc-950 border border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-400"
              >
                <option value="ALL">Toți Agenții (Toate Deciziile)</option>
                {AGENT_LIST.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>

              {/* Filter by Status */}
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-zinc-950 border border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-400"
              >
                <option value="ALL">Toate Statusurile</option>
                <option value="PENDING">În Așteptare (PENDING)</option>
                <option value="WIN">Câștigătoare (WIN)</option>
                <option value="LOST">Pierdute (LOST)</option>
                <option value="VOID">Anulate (VOID)</option>
              </select>
            </div>

            <div className="text-xs text-zinc-400 font-mono">
              Afișate: <b className="text-amber-400">{filteredDecisions.length}</b> din {decisions.length} decizii
            </div>
          </div>

          {/* Decisions Table */}
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-950 text-zinc-400 uppercase tracking-wider font-semibold border-b border-zinc-800">
                  <tr>
                    <th className="py-3 px-4">Dată / Meci</th>
                    <th className="py-3 px-4">Agent Responsabil</th>
                    <th className="py-3 px-4">Recomandare / Selecție</th>
                    <th className="py-3 px-4 text-center">Cotă</th>
                    <th className="py-3 px-4 text-center">Încredere</th>
                    <th className="py-3 px-4">Casă Pariuri</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Decontare Live</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 font-medium">
                  {filteredDecisions.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-10 text-zinc-500">
                        Nicio decizie înregistrată conform filtrelor selectate.
                      </td>
                    </tr>
                  ) : (
                    filteredDecisions.map((dec) => {
                      const badge = AGENT_BADGE_STYLE[dec.agentName] || AGENT_BADGE_STYLE['Quant xG Analyst'];

                      return (
                        <tr key={dec.id} className="hover:bg-zinc-800/40 transition-colors">
                          {/* Match & Date */}
                          <td className="py-3 px-4">
                            <div className="font-bold text-white text-sm">{dec.matchTitle}</div>
                            <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 mt-0.5">
                              <span>{dec.league}</span>
                              <span>•</span>
                              <span className="font-mono">{dec.matchDate}</span>
                            </div>
                          </td>

                          {/* Agent */}
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold border ${badge.bg} ${badge.text} ${badge.border}`}>
                              <span>{badge.icon}</span>
                              <span>{dec.agentName}</span>
                            </span>
                          </td>

                          {/* Recommendation */}
                          <td className="py-3 px-4">
                            <div className="text-zinc-200 font-semibold">{dec.recommendation}</div>
                            {dec.gemmaFeedback && (
                              <div className="text-[10px] text-zinc-400 italic mt-0.5 max-w-xs truncate">
                                {dec.gemmaFeedback}
                              </div>
                            )}
                          </td>

                          {/* Odds */}
                          <td className="py-3 px-4 text-center font-mono font-bold text-amber-400">
                            {dec.odds.toFixed(2)}
                          </td>

                          {/* Confidence */}
                          <td className="py-3 px-4 text-center font-mono">
                            <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 text-[11px]">
                              {dec.confidence}%
                            </span>
                          </td>

                          {/* Bookmaker */}
                          <td className="py-3 px-4 text-zinc-300 text-[11px] whitespace-nowrap">
                            {dec.bookmaker || 'Superbet'}
                          </td>

                          {/* Status */}
                          <td className="py-3 px-4 text-center whitespace-nowrap">
                            {dec.status === 'WIN' && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                <Check className="w-3 h-3 stroke-[3]" /> WIN
                              </span>
                            )}
                            {dec.status === 'LOST' && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-rose-500/10 text-rose-400 border border-rose-500/30">
                                <XCircle className="w-3 h-3" /> LOST
                              </span>
                            )}
                            {dec.status === 'PENDING' && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-500/10 text-amber-400 border border-amber-500/30">
                                <Clock className="w-3 h-3" /> PENDING
                              </span>
                            )}
                            {dec.status === 'VOID' && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-zinc-500/10 text-zinc-400 border border-zinc-500/30">
                                VOID
                              </span>
                            )}
                          </td>

                          {/* Live Settlement Actions */}
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              {dec.status === 'PENDING' ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleSettleDecision(dec.id, 'WIN')}
                                    className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 transition-colors"
                                    title="Marchează CÂȘTIGĂTOR (WIN)"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleSettleDecision(dec.id, 'LOST')}
                                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors"
                                    title="Marchează PIERDUT (LOST)"
                                  >
                                    <XCircle className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleSettleDecision(dec.id, 'PENDING')}
                                  className="text-[10px] text-zinc-400 hover:text-zinc-200 underline mr-1"
                                >
                                  Re-deschide
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteDecision(dec.id)}
                                className="p-1.5 rounded-lg bg-zinc-800 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 transition-colors"
                                title="Șterge decizia"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: DIRECTIVES & SELF-CORRECTION RULES */}
      {/* ========================================================================= */}
      {activeSubTab === 'DIRECTIVES' && (
        <div className="space-y-6">
          <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Brain className="w-4 h-4 text-amber-400" />
                <span>Memorie & Reguli Active de Auto-Corectare</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Directivele sunt injectate automat în prompturile agenților la fiecare analiză sau generare de bilete pentru a preveni repetarea erorilor trecute.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddDirectiveModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-400 text-black hover:bg-amber-300 transition-all cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adaugă Directivă Nouă</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {directives.map((dir) => {
              const badge = AGENT_BADGE_STYLE[dir.targetAgent] || AGENT_BADGE_STYLE['Quant xG Analyst'];

              return (
                <div
                  key={dir.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    dir.isActive
                      ? 'bg-zinc-900/90 border-amber-500/40 shadow-lg shadow-amber-500/5'
                      : 'bg-zinc-950/80 border-zinc-800 opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.bg} ${badge.text} ${badge.border}`}>
                          {badge.icon} {dir.targetAgent}
                        </span>
                        {dir.errorRateDetected && (
                          <span className="text-[10px] font-mono text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                            Eroare istorică: {dir.errorRateDetected}%
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-black text-white">{dir.title}</h4>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Active Toggle Switch */}
                      <button
                        type="button"
                        onClick={() => handleToggleDirective(dir.id, dir.isActive)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                          dir.isActive
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            : 'bg-zinc-800 text-zinc-500 border border-zinc-700'
                        }`}
                      >
                        {dir.isActive ? 'ACTIV' : 'INACTIV'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteDirective(dir.id)}
                        className="p-1 text-zinc-500 hover:text-rose-400 transition-colors"
                        title="Șterge directivă"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2.5 text-xs">
                    <div className="bg-zinc-950/80 p-3 rounded-xl border border-zinc-800/80">
                      <div className="text-[11px] font-semibold text-zinc-400 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>Lecție din Erorile Trecute:</span>
                      </div>
                      <p className="text-zinc-300 mt-1">{dir.lessonLearned}</p>
                    </div>

                    <div className="bg-amber-400/5 p-3 rounded-xl border border-amber-500/20">
                      <div className="text-[11px] font-semibold text-amber-300 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>Ajustare Obligatorie Impusă de Gemma-Ledger:</span>
                      </div>
                      <p className="text-amber-200/90 font-medium mt-1">{dir.adjustmentRule}</p>
                    </div>
                  </div>

                  <div className="mt-3 text-[10px] text-zinc-500 font-mono text-right">
                    Actualizat: {dir.createdAt.slice(0, 10)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 4: REAL-TIME SCORES SYNC & DAILY TICKETS */}
      {/* ========================================================================= */}
      {activeSubTab === 'TICKETS_SYNC' && (
        <div className="space-y-6">
          {/* Real-time Match Score Settlement Form */}
          <div className="bg-zinc-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2.5">
              <Database className="w-5 h-5 text-amber-400" />
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-tight">
                  Sincronizare Rezultate Reale (Ieri & Azi • Fără Simulări)
                </h3>
                <p className="text-xs text-zinc-400">
                  Introduceți scorul final sau statusul meciurilor pentru a actualiza automat registrul Gemma-Ledger și metricele de acuratețe.
                </p>
              </div>
            </div>

            <form onSubmit={handleSyncScores} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Titlu Meci / Echipe</label>
                <input
                  type="text"
                  value={syncMatchTitle}
                  onChange={(e) => setSyncMatchTitle(e.target.value)}
                  placeholder="Ex: FCSB vs FC Hermannstadt"
                  required
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Scor Final & Detalii</label>
                <input
                  type="text"
                  value={syncScore}
                  onChange={(e) => setSyncScore(e.target.value)}
                  placeholder="Ex: 2-0 (6 cornere FCSB, 4 galbene)"
                  required
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Rezultat Predicție Swarm</label>
                <select
                  value={syncSettlement}
                  onChange={(e) => setSyncSettlement(e.target.value as 'WIN' | 'LOST' | 'VOID')}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="WIN">CÂȘTIGAT (WIN) ✅</option>
                  <option value="LOST">PIERDUT (LOST) ❌</option>
                  <option value="VOID">ANULAT (VOID) ⚪</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={isSyncing}
                  className="w-full bg-amber-400 hover:bg-amber-300 text-black font-black uppercase tracking-wider text-xs py-2.5 px-4 rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSyncing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  <span>Salvează în Registru</span>
                </button>
              </div>
            </form>
          </div>

          {/* Daily Tickets Ledger List */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span>Evidență Bilete Zilnice Generate</span>
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {dailyTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-5 shadow-lg space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-800 text-amber-400">
                          {ticket.type}
                        </span>
                        <h4 className="text-sm font-black text-white mt-1">{ticket.title}</h4>
                      </div>
                      <div className="text-right">
                        <div className="text-base font-black text-amber-400 font-mono">
                          Cotă {ticket.totalOdds.toFixed(2)}
                        </div>
                        <div className="text-[10px] text-zinc-400">{ticket.recommendedBookmaker}</div>
                      </div>
                    </div>

                    {/* Selections */}
                    <div className="space-y-1.5 pt-1">
                      {ticket.selections.map((sel) => (
                        <div
                          key={sel.id}
                          className="bg-zinc-950/70 p-2 rounded-lg border border-zinc-800/80 text-xs flex items-center justify-between gap-2"
                        >
                          <div className="truncate">
                            <span className="font-bold text-white">{sel.match}</span>
                            <div className="text-[10px] text-zinc-400 truncate">
                              {sel.market}: <b className="text-zinc-200">{sel.selection}</b>
                            </div>
                          </div>
                          <span className="font-mono font-bold text-amber-400 shrink-0">
                            {sel.odds.toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Ticket Status Action */}
                  <div className="pt-3 border-t border-zinc-800 flex items-center justify-between">
                    <span className="text-[11px] text-zinc-400 font-mono">
                      Status: <b className={ticket.status === 'WIN' ? 'text-emerald-400' : ticket.status === 'LOST' ? 'text-rose-400' : 'text-amber-400'}>{ticket.status}</b>
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleSettleTicket(ticket.id, 'WIN')}
                        className={`px-2 py-1 rounded text-[10px] font-bold ${
                          ticket.status === 'WIN'
                            ? 'bg-emerald-500 text-black'
                            : 'bg-zinc-800 hover:bg-emerald-500/20 text-emerald-400'
                        }`}
                      >
                        WIN
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSettleTicket(ticket.id, 'LOST')}
                        className={`px-2 py-1 rounded text-[10px] font-bold ${
                          ticket.status === 'LOST'
                            ? 'bg-rose-500 text-black'
                            : 'bg-zinc-800 hover:bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        LOST
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD CUSTOM DIRECTIVE */}
      {/* ========================================================================= */}
      {showAddDirectiveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-black text-white uppercase flex items-center gap-2">
                <Brain className="w-5 h-5 text-amber-400" />
                <span>Adaugă Directivă Nouă de Auto-Corectare</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddDirectiveModal(false)}
                className="text-zinc-400 hover:text-white text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateDirective} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-zinc-300 mb-1">Agent Țintă</label>
                <select
                  value={newDirectiveAgent}
                  onChange={(e) => setNewDirectiveAgent(e.target.value as AgentName)}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                >
                  {AGENT_LIST.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-zinc-300 mb-1">Titlu Regulă / Directivă</label>
                <input
                  type="text"
                  value={newDirectiveTitle}
                  onChange={(e) => setNewDirectiveTitle(e.target.value)}
                  placeholder="Ex: Filtru împotriva meciurilor cu xG divergent"
                  required
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-300 mb-1">Lecție Învățată din Istoric</label>
                <textarea
                  rows={2}
                  value={newDirectiveLesson}
                  onChange={(e) => setNewDirectiveLesson(e.target.value)}
                  placeholder="Ex: Pariurile pe cornere oaspeți pe terenuri dificile au eșuat în 35% din cazuri..."
                  required
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-300 mb-1">Ajustare Obligatorie pentru Prompt</label>
                <textarea
                  rows={2}
                  value={newDirectiveRule}
                  onChange={(e) => setNewDirectiveRule(e.target.value)}
                  placeholder="Ex: Scade linia de cornere recomandată la Sub 5.5 pentru favorite în deplasare..."
                  required
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowAddDirectiveModal(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold"
                >
                  Anulează
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black uppercase"
                >
                  Salvează Directiva
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
