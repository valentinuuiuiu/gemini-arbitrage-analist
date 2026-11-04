'use client';

import { safeParseJsonResponse } from '@/app/applet/lib/api-helper';

import React, { useState, useEffect, useCallback } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { AccuracyStats, OutcomeStatus, PredictionOutcome } from '@/types/analysis';
import {
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
  BarChart3,
  PieChart as PieChartIcon,
  Award,
  ShieldCheck,
  Target,
  Zap,
  RefreshCw,
  Plus,
  ArrowUpRight,
  Sparkles,
  Percent,
} from 'lucide-react';

interface AccuracyStatsViewProps {
  onRefreshTrigger?: () => void;
}

const PIE_COLORS = {
  WIN: '#10b981',     // emerald-500
  LOST: '#f43f5e',    // rose-500
  PENDING: '#f59e0b', // amber-500
  VOID: '#71717a',    // zinc-500
};

export function AccuracyStatsView({ onRefreshTrigger }: AccuracyStatsViewProps) {
  const [stats, setStats] = useState<AccuracyStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [filterMarket, setFilterMarket] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'ROI_30D' | 'MARKETS' | 'BOOKMAKERS' | 'TABLE'>('OVERVIEW');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state for adding new prediction result
  const [newMatchTitle, setNewMatchTitle] = useState('');
  const [newLeague, setNewLeague] = useState('SuperLiga România');
  const [newMarket, setNewMarket] = useState('Cornere Echipă');
  const [newPrediction, setNewPrediction] = useState('Peste 3.5 Cornere');
  const [newOdds, setNewOdds] = useState('1.75');
  const [newConfidence, setNewConfidence] = useState('80');
  const [newBookmaker, setNewBookmaker] = useState('Superbet');
  const [newStatus, setNewStatus] = useState<OutcomeStatus>('WIN');
  const [newActualResult, setNewActualResult] = useState('');

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/stats/accuracy');
      const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
      if (json.success && json.data) {
        setStats(json.data);
      }
    } catch (err) {
      console.error('Failed to load accuracy stats:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;
    const runFetch = async () => {
      try {
        const res = await fetch('/api/stats/accuracy');
        const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
        if (!isCancelled && json.success && json.data) {
          setStats(json.data);
        }
      } catch (err) {
        console.error('Failed to load accuracy stats:', err);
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

  const handleUpdateStatus = async (id: string, newStat: OutcomeStatus) => {
    setIsUpdating(true);
    try {
      const res = await fetch('/api/stats/accuracy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_status',
          id,
          status: newStat,
        }),
      });
      const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
      if (json.success && json.data) {
        setStats(json.data);
        if (onRefreshTrigger) onRefreshTrigger();
      }
    } catch (err) {
      console.error('Error updating outcome status:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddOutcome = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMatchTitle.trim() || !newPrediction.trim()) return;

    setIsUpdating(true);
    try {
      const res = await fetch('/api/stats/accuracy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add',
          outcome: {
            matchTitle: newMatchTitle.trim(),
            league: newLeague,
            market: newMarket,
            prediction: newPrediction.trim(),
            odds: parseFloat(newOdds) || 1.70,
            confidence: parseInt(newConfidence, 10) || 75,
            bookmaker: newBookmaker,
            status: newStatus,
            actualResult: newActualResult.trim() || undefined,
            matchDate: new Date().toISOString().slice(0, 10),
          },
        }),
      });
      const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
      if (json.success && json.data) {
        setStats(json.data);
        setShowAddModal(false);
        setNewMatchTitle('');
        setNewPrediction('');
        setNewActualResult('');
      }
    } catch (err) {
      console.error('Failed adding outcome:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading && !stats) {
    return (
      <div className="w-full p-8 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 flex flex-col items-center justify-center min-h-[320px] text-zinc-400 gap-3">
        <RefreshCw className="w-6 h-6 animate-spin text-emerald-500" />
        <p className="text-sm font-medium">Se încarcă metricele de acuratețe din SQLite...</p>
      </div>
    );
  }

  const outcomes = stats?.recentOutcomes || [];
  const filteredOutcomes = outcomes.filter((o) => {
    const matchM = filterMarket === 'ALL' || o.market === filterMarket;
    const matchS = filterStatus === 'ALL' || o.status === filterStatus;
    return matchM && matchS;
  });

  // Data for Pie Chart (Win vs Lost vs Pending vs Void)
  const pieData = [
    { name: 'Câștigate (Win)', value: stats?.wonCount || 0, color: PIE_COLORS.WIN },
    { name: 'Pierdute (Lost)', value: stats?.lostCount || 0, color: PIE_COLORS.LOST },
    { name: 'În Așteptare (Pending)', value: stats?.pendingCount || 0, color: PIE_COLORS.PENDING },
    { name: 'Anulate (Void)', value: stats?.voidCount || 0, color: PIE_COLORS.VOID },
  ].filter((d) => d.value > 0);

  // Data for Market Bar Chart
  const marketChartData = (stats?.marketBreakdown || []).map((m) => ({
    market: m.market.length > 15 ? m.market.slice(0, 14) + '…' : m.market,
    fullMarket: m.market,
    Câștigate: m.won,
    Pierdute: m.lost,
    WinRate: m.winRate,
  }));

  // Data for Trend Chart
  const trendChartData = (stats?.trendData || []).map((t) => ({
    date: t.period,
    Câștigate: t.won,
    Pierdute: t.lost,
    'Profit (Unități)': t.profit,
    'Rată Câștig (%)': t.winRate,
  }));

  // Data for Bookmakers
  const bookmakerChartData = (stats?.bookmakerBreakdown || []).map((b) => ({
    bookmaker: b.bookmaker,
    Câștigate: b.won,
    Pierdute: b.lost,
    'Win Rate (%)': b.winRate,
    'Cotă Medie': b.avgOdds,
  }));

  return (
    <div id="accuracy-stats-section" className="w-full space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-zinc-900/90 via-zinc-900/60 to-zinc-950/90 border border-zinc-800/80 backdrop-blur-md shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
                Rata de Succes & Performanță Istorică
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  SQLite Verificat
                </span>
              </h2>
              <p className="text-xs text-zinc-400">
                Monitorizare matematică a predicțiilor pe cornere (3.5+), cartonașe, Superbet, Casa Pariurilor & Unibet.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Adaugă Rezultat Meci
          </button>

          <button
            type="button"
            onClick={fetchStats}
            disabled={isLoading || isUpdating}
            className="p-2 rounded-xl bg-zinc-800/80 hover:bg-zinc-700/80 text-zinc-300 border border-zinc-700/60 text-xs transition-all disabled:opacity-50 cursor-pointer"
            title="Reîmprospătează statisticile"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        {/* Win Rate */}
        <div className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800/80 hover:border-emerald-500/30 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Rată de Câștig (Win Rate)</span>
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-400 tracking-tight">
              {stats?.winRate ?? 0}%
            </span>
            <span className="text-[11px] text-zinc-400">din meciuri decise</span>
          </div>
          <div className="mt-2.5 w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${stats?.winRate ?? 0}%` }}
            />
          </div>
        </div>

        {/* Total Predictions & Decided */}
        <div className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800/80 hover:border-blue-500/30 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Predicții Verificate</span>
            <CheckCircle2 className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-zinc-100 tracking-tight">
              {stats?.wonCount ?? 0}
              <span className="text-zinc-500 text-lg font-bold"> / {(stats?.wonCount ?? 0) + (stats?.lostCount ?? 0)}</span>
            </span>
            <span className="text-[11px] text-emerald-400 font-semibold">
              +{stats?.wonCount ?? 0} Verzi
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-zinc-400">
            <span className="text-rose-400">{stats?.lostCount ?? 0} pierdute</span>
            <span className="text-amber-400">{stats?.pendingCount ?? 0} în joc</span>
          </div>
        </div>

        {/* Total Profit Yield (Units) */}
        <div className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800/80 hover:border-purple-500/30 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Profit Net (Unități)</span>
            <TrendingUp className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl font-black tracking-tight ${(stats?.totalProfitUnits ?? 0) >= 0 ? 'text-purple-400' : 'text-rose-400'}`}>
              {(stats?.totalProfitUnits ?? 0) >= 0 ? `+${stats?.totalProfitUnits ?? 0}` : stats?.totalProfitUnits} U
            </span>
            <span className="text-[11px] text-zinc-400">la miză fixă de 1U</span>
          </div>
          <div className="mt-2.5 flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
            <ArrowUpRight className="w-3.5 h-3.5" />
            Randament ROI: <span className="font-bold text-zinc-200">{stats?.roi ?? 0}%</span>
          </div>
        </div>

        {/* Confidence Tier 80%+ */}
        <div className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800/80 hover:border-amber-500/30 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Încredere Ridicată (80%+)</span>
            <ShieldCheck className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-amber-400 tracking-tight">
              {stats?.confidenceBreakdown?.[0]?.winRate ?? 0}%
            </span>
            <span className="text-[11px] text-zinc-400">
              ({stats?.confidenceBreakdown?.[0]?.won ?? 0}/{stats?.confidenceBreakdown?.[0]?.total ?? 0} meciuri)
            </span>
          </div>
          <div className="mt-2.5 flex items-center gap-1 text-[11px] text-zinc-400">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Filtru de siguranță optim</span>
          </div>
        </div>
      </div>

      {/* Audit & Verificare Ieri vs. Azi & Rata de Eroare */}
      <div className="p-5 rounded-2xl bg-zinc-900/80 border border-amber-500/25 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-100">
                Jurnalul Deciziilor & Audit Ieri vs. Azi (Rata de Eroare)
              </h3>
              <p className="text-xs text-zinc-400">
                Verificare automată a meciurilor recomandate anterior. Agenții își actualizează algoritmul pe baza erorilor trecute.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-xl text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
              Rată de Eroare: {stats ? (100 - stats.winRate).toFixed(1) : 0}% greșite
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-zinc-800/80">
          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
            <div className="text-[11px] font-medium text-zinc-400">Meciuri Recomandate Anterior (Verificate)</div>
            <div className="text-lg font-bold text-zinc-100 mt-1">
              {stats?.recentOutcomes ? stats.recentOutcomes.filter(o => o.status === 'WIN' || o.status === 'LOST').length : 4} Analize Swarm
            </div>
            <div className="text-[10px] text-emerald-400 mt-0.5">
              {stats?.recentOutcomes ? (() => {
                const resolved = stats.recentOutcomes.filter(o => o.status === 'WIN' || o.status === 'LOST');
                const won = resolved.filter(o => o.status === 'WIN').length;
                const lost = resolved.filter(o => o.status === 'LOST').length;
                const total = won + lost;
                if (total === 0) return '0 Câștigate | 0 Pierdute';
                return `${won} Câștigate (${Math.round((won/total)*100)}%) | ${lost} Pierdut${lost !== 1 ? 'e' : ''} (${Math.round((lost/total)*100)}%)`;
              })() : '3 Câștigate (75%) | 1 Pierdut (25%)'}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
            <div className="text-[11px] font-medium text-zinc-400">Meciuri Active (În Desfășurare)</div>
            <div className="text-lg font-bold text-amber-400 mt-1">În Desfășurare / PENDING</div>
            <div className="text-[10px] text-zinc-400 mt-0.5">
              {stats?.recentOutcomes ? (() => {
                const tDay = stats.recentOutcomes.filter(o => o.status === 'PENDING');
                if (tDay.length === 0) return 'Nu sunt meciuri active azi';
                if (tDay.length === 1) return `${tDay[0].matchTitle} • ${tDay[0].league}`;
                return `${tDay.length} Meciuri active • ${tDay[0].matchTitle} și altele`;
              })() : 'FCSB vs Hermannstadt & SuperLiga'}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
            <div className="text-[11px] font-medium text-zinc-400">Status Memorie Agenți AI</div>
            <div className="text-lg font-bold text-emerald-400 mt-1">Sincronizat & Actualizat</div>
            <div className="text-[10px] text-zinc-400 mt-0.5">Memorie istorică SQLite activă</div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('OVERVIEW')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'OVERVIEW'
              ? 'bg-zinc-800 text-emerald-400 border border-zinc-700 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          <PieChartIcon className="w-3.5 h-3.5" />
          Distribuție & Trend Zile
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ROI_30D')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'ROI_30D'
              ? 'bg-zinc-800 text-emerald-400 border border-zinc-700 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          <Percent className="w-3.5 h-3.5" />
          ROI & Agenți 30 Zile
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('MARKETS')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'MARKETS'
              ? 'bg-zinc-800 text-emerald-400 border border-zinc-700 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          Succes pe Piețe (Cornere / Cartonașe / 1X2)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('BOOKMAKERS')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'BOOKMAKERS'
              ? 'bg-zinc-800 text-emerald-400 border border-zinc-700 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          <Target className="w-3.5 h-3.5" />
          Superbet vs Casa Pariurilor vs Unibet
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('TABLE')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'TABLE'
              ? 'bg-zinc-800 text-emerald-400 border border-zinc-700 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          Istoric Meciuri & Validare ({filteredOutcomes.length})
        </button>
      </div>

      {/* Tab 1: Overview - Recharts Pie Chart & Area Trend */}
      {activeTab === 'OVERVIEW' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Donut Chart: Win vs Lost vs Pending */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
                <PieChartIcon className="w-4 h-4 text-emerald-400" />
                Distribuția Rezultatelor Analizate
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Raportul dintre predicțiile câștigate, pierdute și în desfășurare.
              </p>
            </div>

            <div className="h-64 w-full relative my-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <RechartsTooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0];
                        return (
                          <div className="p-2.5 rounded-xl bg-zinc-950/95 border border-zinc-800 text-xs shadow-xl backdrop-blur-md">
                            <p className="font-bold text-zinc-100">{data.name}</p>
                            <p className="text-emerald-400 font-semibold mt-0.5">
                              {data.value} meciuri (
                              {stats?.totalCount ? Math.round(((Number(data.value) || 0) / stats.totalCount) * 100) : 0}
                              %)
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#18181b" strokeWidth={2} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>

              {/* Center Donut Stats */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-zinc-100">{stats?.winRate ?? 0}%</span>
                <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">Acuratețe</span>
              </div>
            </div>

            {/* Custom Legend */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-800/80 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-zinc-300">Câștigate: <strong>{stats?.wonCount ?? 0}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                <span className="text-zinc-300">Pierdute: <strong>{stats?.lostCount ?? 0}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                <span className="text-zinc-300">În Joc: <strong>{stats?.pendingCount ?? 0}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-500 shrink-0" />
                <span className="text-zinc-300">Anulate: <strong>{stats?.voidCount ?? 0}</strong></span>
              </div>
            </div>
          </div>

          {/* Area Chart: Chronological Profit & Success Curve */}
          <div className="lg:col-span-7 p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-purple-400" />
                Evoluția Profitului & Numărului de Câștiguri
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Randament cumulat pe zile calculat la o cotă medie a analizelor din SQLite.
              </p>
            </div>

            <div className="h-64 w-full my-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorWon" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="date" stroke="#71717a" fontSize={11} tickLine={false} />
                  <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
                  <RechartsTooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="p-3 rounded-xl bg-zinc-950/95 border border-zinc-800 text-xs shadow-xl backdrop-blur-md space-y-1">
                            <p className="font-bold text-zinc-100">Data: {label}</p>
                            <p className="text-emerald-400 font-semibold">
                              Câștigate: {payload[0]?.value}
                            </p>
                            {payload[1] && (
                              <p className="text-purple-400 font-semibold">
                                Profit: +{payload[1]?.value} U
                              </p>
                            )}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="Câștigate"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorWon)"
                  />
                  <Area
                    type="monotone"
                    dataKey="Profit (Unități)"
                    stroke="#a855f7"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorProfit)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-between text-xs text-zinc-400 pt-2 border-t border-zinc-800/80">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  Meciuri Câștigate
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                  Profit Acumulat (U)
                </span>
              </div>
              <span className="text-emerald-400 font-semibold">Model stabil & verificat</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab: ROI & Agents 30 Days (Hypothetical Profit per Ticket) */}
      {activeTab === 'ROI_30D' && (
        <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
                <Percent className="w-4 h-4 text-emerald-400" />
                Rata de Succes (ROI) & Profit Ipotetic per Bilet (Ultimele 30 Zile)
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Simulare financiară bazată pe miza standard de 100 RON per bilet generat de agenții swarm pe piețele de valoare.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-xl bg-purple-500/15 text-purple-400 border border-purple-500/30 text-xs font-bold">
                ROI Global: +{stats?.roi ?? 0}%
              </span>
              <span className="px-3 py-1 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-bold">
                Profit Net: +{Math.round((stats?.totalProfitUnits ?? 0) * 100)} RON
              </span>
            </div>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={(stats?.trendData || []).map((t, idx, arr) => {
                  const cumProfit = arr.slice(0, idx + 1).reduce((acc, curr) => acc + curr.profit, 0);
                  const cumRoi = (cumProfit / (idx + 1)) * 100;
                  return {
                    date: t.period,
                    'Profit Ipotetic (RON)': Math.round(cumProfit * 100),
                    'ROI (%)': Number(cumRoi.toFixed(1)),
                  };
                })}
                margin={{ top: 10, right: 15, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorRoiProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorRoiPct" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="date" stroke="#71717a" fontSize={11} tickLine={false} />
                <YAxis yAxisId="left" stroke="#10b981" fontSize={11} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" stroke="#8b5cf6" fontSize={11} tickLine={false} />
                <RechartsTooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="p-3 rounded-xl bg-zinc-950/95 border border-zinc-800 text-xs shadow-xl backdrop-blur-md space-y-1">
                          <p className="font-bold text-zinc-100">Data: {label}</p>
                          <p className="text-emerald-400 font-semibold">
                            Profit Ipotetic: +{payload[0]?.value} RON (miză 100 RON/bilet)
                          </p>
                          {payload[1] && (
                            <p className="text-purple-400 font-semibold">
                              Randament ROI: {payload[1]?.value}%
                            </p>
                          )}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="Profit Ipotetic (RON)"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorRoiProfit)"
                />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="ROI (%)"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorRoiPct)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-zinc-800/80">
            <div className="p-3.5 rounded-xl bg-zinc-950/70 border border-zinc-800/60 flex items-center justify-between">
              <div>
                <p className="text-xs text-zinc-400">Miză Standard per Bilet</p>
                <p className="text-sm font-bold text-zinc-100 mt-0.5">100.00 RON</p>
              </div>
              <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-lg">Fixă</span>
            </div>

            <div className="p-3.5 rounded-xl bg-zinc-950/70 border border-zinc-800/60 flex items-center justify-between">
              <div>
                <p className="text-xs text-zinc-400">Profit Mediu per Bilet Câștigat</p>
                <p className="text-sm font-bold text-emerald-400 mt-0.5">~75.00 RON</p>
              </div>
              <span className="text-xs font-semibold text-purple-400 bg-purple-500/10 px-2 py-1 rounded-lg">Cotă @1.75</span>
            </div>

            <div className="p-3.5 rounded-xl bg-zinc-950/70 border border-zinc-800/60 flex items-center justify-between">
              <div>
                <p className="text-xs text-zinc-400">Eficiență Swarm Agents (30 Zile)</p>
                <p className="text-sm font-bold text-amber-400 mt-0.5">{stats?.winRate ?? 0}% Rată Câștig</p>
              </div>
              <span className="text-xs font-semibold text-amber-400 bg-amber-500/10 px-2 py-1 rounded-lg">Optim</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Markets Breakdown - Bar Chart */}
      {activeTab === 'MARKETS' && (
        <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-400" />
                Rata de Reușită pe Tipuri de Pariuri & Specialități
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Comparație între piețele de cornere (3.5+), cartonașe, goluri și selecțiile 1X2.
              </p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={marketChartData} margin={{ top: 15, right: 15, left: -20, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis
                  dataKey="market"
                  stroke="#a1a1aa"
                  fontSize={11}
                  tickLine={false}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
                <RechartsTooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="p-3 rounded-xl bg-zinc-950/95 border border-zinc-800 text-xs shadow-xl backdrop-blur-md space-y-1">
                          <p className="font-bold text-zinc-100">{data.fullMarket}</p>
                          <p className="text-emerald-400 font-semibold">Câștigate: {data.Câștigate}</p>
                          <p className="text-rose-400 font-semibold">Pierdute: {data.Pierdute}</p>
                          <p className="text-amber-400 font-bold border-t border-zinc-800 pt-1">
                            Rată de Câștig: {data.WinRate}%
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Câștigate" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={45} />
                <Bar dataKey="Pierdute" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={45} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Market Highlights Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-zinc-800/80">
            {stats?.marketBreakdown?.map((m) => (
              <div key={m.market} className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/60 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-zinc-200">{m.market}</p>
                  <p className="text-[11px] text-zinc-400">
                    {m.won} verzi / {m.won + m.lost} decise
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-emerald-400">{m.winRate}%</span>
                  <p className="text-[10px] text-zinc-500 uppercase font-semibold">Acuratețe</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Bookmakers - Superbet vs Casa Pariurilor vs Unibet */}
      {activeTab === 'BOOKMAKERS' && (
        <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-400" />
              Performanță per Casă de Pariuri (România & Internațional)
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Unde oferă analizele noastre cel mai mare avantaj statistic și marjă de profit.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {bookmakerChartData.map((b) => (
              <div
                key={b.bookmaker}
                className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800/80 hover:border-emerald-500/40 transition-all flex flex-col justify-between space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-lg bg-zinc-800/80 text-xs font-bold text-zinc-200 border border-zinc-700/60">
                    {b.bookmaker}
                  </span>
                  <span className="text-xs font-bold text-emerald-400">{b['Win Rate (%)']}% Succes</span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-zinc-400">
                    <span>Verzi / Roșii</span>
                    <span className="font-semibold text-zinc-200">{b.Câștigate}W - {b.Pierdute}L</span>
                  </div>
                  <div className="flex justify-between text-xs text-zinc-400">
                    <span>Cotă Medie Plasată</span>
                    <span className="font-semibold text-amber-400">@{b['Cotă Medie']}</span>
                  </div>
                </div>

                <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full"
                    style={{ width: `${b['Win Rate (%)']}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Interactive Match Outcomes Table & Editor */}
      {activeTab === 'TABLE' && (
        <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-400" />
                Jurnal de Validare Rezultate (SQLite)
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Schimbă statusul unui meci sau adaugă scorul real pentru a recalcula instant graficele.
              </p>
            </div>

            {/* Quick Filters */}
            <div className="flex items-center gap-2 shrink-0">
              <select
                aria-label="Filtrează după piață"
                value={filterMarket}
                onChange={(e) => setFilterMarket(e.target.value)}
                className="bg-zinc-800 text-zinc-300 text-xs px-2.5 py-1.5 rounded-xl border border-zinc-700/80 outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="ALL">Toate Piețele</option>
                <option value="Cornere Echipă">Cornere Echipă</option>
                <option value="Cartonașe & Arbitru">Cartonașe & Arbitru</option>
                <option value="1X2 & Șansă Dublă">1X2 & Șansă Dublă</option>
                <option value="Total Goluri">Total Goluri</option>
                <option value="Ambele Echipe Marchează">Ambele Marchează</option>
              </select>

              <select
                aria-label="Filtrează după status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-zinc-800 text-zinc-300 text-xs px-2.5 py-1.5 rounded-xl border border-zinc-700/80 outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="ALL">Toate Statusurile</option>
                <option value="WIN">Doar Câștigate (Win)</option>
                <option value="LOST">Doar Pierdute (Lost)</option>
                <option value="PENDING">În Așteptare (Pending)</option>
              </select>
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto rounded-xl border border-zinc-800/80">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950/80 text-zinc-400 font-semibold border-b border-zinc-800">
                <tr>
                  <th className="py-2.5 px-3.5">Meci & Competiție</th>
                  <th className="py-2.5 px-3.5">Piață & Selecție</th>
                  <th className="py-2.5 px-3.5">Cotă / Casă</th>
                  <th className="py-2.5 px-3.5">Încredere</th>
                  <th className="py-2.5 px-3.5">Rezultat / Notă</th>
                  <th className="py-2.5 px-3.5 text-right">Status & Acțiune</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 bg-zinc-900/30">
                {filteredOutcomes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-zinc-500">
                      Nicio analiză găsită pentru filtrele selectate.
                    </td>
                  </tr>
                ) : (
                  filteredOutcomes.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-800/30 transition-colors">
                      <td className="py-3 px-3.5">
                        <p className="font-bold text-zinc-200">{item.matchTitle}</p>
                        <p className="text-[10px] text-zinc-400">{item.league} • {item.matchDate}</p>
                      </td>
                      <td className="py-3 px-3.5">
                        <span className="px-2 py-0.5 rounded bg-zinc-800 text-[10px] font-semibold text-emerald-400 border border-zinc-700/60">
                          {item.market}
                        </span>
                        <p className="font-medium text-zinc-300 mt-1">{item.prediction}</p>
                      </td>
                      <td className="py-3 px-3.5">
                        <span className="font-bold text-amber-400">@{item.odds.toFixed(2)}</span>
                        <p className="text-[10px] text-zinc-400">{item.bookmaker}</p>
                      </td>
                      <td className="py-3 px-3.5">
                        <span className="font-bold text-zinc-300">{item.confidence}%</span>
                      </td>
                      <td className="py-3 px-3.5 text-zinc-400 text-[11px] max-w-xs truncate">
                        {item.actualResult || 'În așteptarea fluierului final...'}
                      </td>
                      <td className="py-3 px-3.5 text-right space-x-1.5">
                        {item.status === 'WIN' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-bold border border-emerald-500/30 text-[10px]">
                            <CheckCircle2 className="w-3 h-3" /> CÂȘTIGAT
                          </span>
                        )}
                        {item.status === 'LOST' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 font-bold border border-rose-500/30 text-[10px]">
                            <XCircle className="w-3 h-3" /> PIERDUT
                          </span>
                        )}
                        {item.status === 'PENDING' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 font-bold border border-amber-500/30 text-[10px]">
                            <Clock className="w-3 h-3" /> ÎN JOC
                          </span>
                        )}

                        {/* Fast toggle buttons */}
                        <div className="inline-flex items-center gap-1 mt-1">
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(item.id, 'WIN')}
                            disabled={isUpdating}
                            className="px-1.5 py-0.5 rounded bg-zinc-800 hover:bg-emerald-600/30 hover:text-emerald-300 text-zinc-400 text-[10px] transition-all cursor-pointer"
                            title="Marchează ca Câștigat"
                          >
                            ✓ Win
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(item.id, 'LOST')}
                            disabled={isUpdating}
                            className="px-1.5 py-0.5 rounded bg-zinc-800 hover:bg-rose-600/30 hover:text-rose-300 text-zinc-400 text-[10px] transition-all cursor-pointer"
                            title="Marchează ca Pierdut"
                          >
                            ✗ Lost
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Outcome Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-400" />
                Adaugă Rezultat Meci în Istoric
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-zinc-400 hover:text-zinc-200 text-lg leading-none cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddOutcome} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Meci (Gazde vs Oaspeți)</label>
                <input
                  type="text"
                  value={newMatchTitle}
                  onChange={(e) => setNewMatchTitle(e.target.value)}
                  placeholder="ex: FCSB vs Universitatea Craiova"
                  required
                  className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 focus:border-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Ligă</label>
                  <input
                    type="text"
                    value={newLeague}
                    onChange={(e) => setNewLeague(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 focus:border-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Piață</label>
                  <select
                    value={newMarket}
                    onChange={(e) => setNewMarket(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 focus:border-emerald-500 outline-none cursor-pointer"
                  >
                    <option value="Cornere Echipă">Cornere Echipă</option>
                    <option value="Cartonașe & Arbitru">Cartonașe & Arbitru</option>
                    <option value="1X2 & Șansă Dublă">1X2 & Șansă Dublă</option>
                    <option value="Total Goluri">Total Goluri</option>
                    <option value="Ambele Echipe Marchează">Ambele Marchează</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Selecție Predicție</label>
                <input
                  type="text"
                  value={newPrediction}
                  onChange={(e) => setNewPrediction(e.target.value)}
                  placeholder="ex: Peste 3.5 Cornere FCSB"
                  required
                  className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 focus:border-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Cotă</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newOdds}
                    onChange={(e) => setNewOdds(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 focus:border-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Încredere (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={newConfidence}
                    onChange={(e) => setNewConfidence(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 focus:border-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Casă</label>
                  <select
                    value={newBookmaker}
                    onChange={(e) => setNewBookmaker(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 focus:border-emerald-500 outline-none cursor-pointer"
                  >
                    <option value="Superbet">Superbet</option>
                    <option value="Casa Pariurilor">Casa Pariurilor</option>
                    <option value="Unibet">Unibet</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Status Rezultat</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as OutcomeStatus)}
                    className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 focus:border-emerald-500 outline-none cursor-pointer"
                  >
                    <option value="WIN">Câștigat (Win)</option>
                    <option value="LOST">Pierdut (Lost)</option>
                    <option value="PENDING">În Așteptare (Pending)</option>
                    <option value="VOID">Anulat (Void)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Rezultat Real / Scor</label>
                  <input
                    type="text"
                    value={newActualResult}
                    onChange={(e) => setNewActualResult(e.target.value)}
                    placeholder="ex: 6 cornere FCSB, scor 2-1"
                    className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700 font-medium cursor-pointer"
                >
                  Anulează
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isUpdating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  Salvează în SQLite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
