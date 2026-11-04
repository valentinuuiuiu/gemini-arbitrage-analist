'use client';

import { safeParseJsonResponse } from '@/app/applet/lib/api-helper';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  BarChart,
  Bar,
  Cell,
  ReferenceLine,
} from 'recharts';
import {
  DriftMetricsPayload,
  DriftMonitorConfig,
  DriftStatus,
  AutoCalibrationEvent,
  SubAgentDriftMetric,
  MarketDriftMetric,
  CalibrationBin,
} from '@/types/drift';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Zap,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  Sliders,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Brain,
  Layers,
  Scale,
  Search,
  Check,
  Flame,
  ArrowUpRight,
  Info,
  Clock,
  Gauge,
  SlidersHorizontal,
} from 'lucide-react';

interface SwarmDriftMonitorProps {
  onCalibrationComplete?: (event: AutoCalibrationEvent) => void;
}

export function SwarmDriftMonitor({ onCalibrationComplete }: SwarmDriftMonitorProps) {
  const [metrics, setMetrics] = useState<DriftMetricsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'EVOLUTION' | 'AGENTS' | 'CALIBRATION_CURVE' | 'SEQUENCE_LOGS' | 'MATCHES'>('EVOLUTION');

  // Interactive Controls State
  const [thresholdInput, setThresholdInput] = useState<number>(78.0);
  const [autoTriggerEnabled, setAutoTriggerEnabled] = useState<boolean>(true);
  const [selectedAgentFilter, setSelectedAgentFilter] = useState<string>('ALL');
  const [matchSearchTerm, setMatchSearchTerm] = useState<string>('');
  const [activeCalibrationEvent, setActiveCalibrationEvent] = useState<AutoCalibrationEvent | null>(null);
  const [notificationBanner, setNotificationBanner] = useState<{ type: 'success' | 'warning' | 'info'; message: string } | null>(null);

  // Fetch metrics from API
  const fetchMetrics = useCallback(async (customThreshold?: number) => {
    try {
      const url = customThreshold !== undefined
        ? `/api/swarm/drift-monitor?threshold=${customThreshold}`
        : '/api/swarm/drift-monitor';

      const res = await fetch(url);
      const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};

      if (json.success && json.data) {
        setMetrics(json.data);
        setThresholdInput(json.data.config.minAccuracyThreshold);
        setAutoTriggerEnabled(json.data.config.autoCalibrationEnabled);
        if (json.calibrationEvent) {
          setActiveCalibrationEvent(json.calibrationEvent);
          setNotificationBanner({
            type: 'warning',
            message: `⚡ Auto-Calibrare declanșată automat: Acuratețea a scăzut sub ${json.data.targetThreshold}%. Agenții au fost recalibrați!`,
          });
        }
      }
    } catch (err) {
      console.error('Error fetching drift metrics:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;
    const run = async () => {
      if (!isCancelled) {
        await fetchMetrics();
      }
    };
    run();

    // Periodic check every 45s
    const interval = setInterval(() => {
      if (!isCancelled) {
        fetchMetrics();
      }
    }, 45000);

    return () => {
      isCancelled = true;
      clearInterval(interval);
    };
  }, [fetchMetrics]);

  // Update threshold and config
  const handleSaveThreshold = async (newThreshold: number, autoEnabled?: boolean) => {
    setIsSavingConfig(true);
    try {
      const res = await fetch('/api/swarm/drift-monitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_config',
          minAccuracyThreshold: newThreshold,
          autoCalibrationEnabled: autoEnabled !== undefined ? autoEnabled : autoTriggerEnabled,
        }),
      });
      const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
      if (json.success && json.data) {
        setMetrics(json.data);
        setThresholdInput(newThreshold);
        if (autoEnabled !== undefined) setAutoTriggerEnabled(autoEnabled);
        setNotificationBanner({
          type: 'info',
          message: `Pragul de acuratețe a fost setat la ${newThreshold}%. Monitorul verifică deviațiile în timp real.`,
        });
        setTimeout(() => setNotificationBanner(null), 4000);
      }
    } catch (err) {
      console.error('Error saving drift config:', err);
    } finally {
      setIsSavingConfig(false);
    }
  };

  // Trigger auto-calibration manually
  const handleTriggerCalibration = async () => {
    setIsCalibrating(true);
    setNotificationBanner(null);
    try {
      const res = await fetch('/api/swarm/drift-monitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'trigger_calibration',
          reason: 'Declanșare manuală din Swarm Dashboard HUD.',
          threshold: thresholdInput,
        }),
      });
      const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
      if (json.success && json.data) {
        setMetrics(json.data);
        setActiveCalibrationEvent(json.event);
        setIsExpanded(true);
        setActiveTab('SEQUENCE_LOGS');
        setNotificationBanner({
          type: 'success',
          message: `✅ Secvență de auto-calibrare finalizată! ${json.event.calibratedAgents.length} agenți au fost recalibrați cu succes.`,
        });
        if (onCalibrationComplete) {
          onCalibrationComplete(json.event);
        }
      }
    } catch (err) {
      console.error('Error triggering calibration:', err);
    } finally {
      setIsCalibrating(false);
    }
  };

  // Simulate test drift
  const handleSimulateDrift = async (scenario: 'CORNER_DRIFT' | 'UNDERDOG_SHOCK' | 'SYSTEM_DROP') => {
    setIsSimulating(true);
    try {
      const res = await fetch('/api/swarm/drift-monitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'simulate_drift',
          scenario,
        }),
      });
      const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
      if (json.success && json.data) {
        setMetrics(json.data);
        if (json.autoCalibrated && json.calibrationEvent) {
          setActiveCalibrationEvent(json.calibrationEvent);
          setIsExpanded(true);
          setActiveTab('SEQUENCE_LOGS');
          setNotificationBanner({
            type: 'warning',
            message: `⚠️ Drift simulat detectat! Acuratețea a scăzut sub ${json.data.targetThreshold}%, declanșând automat secvența de auto-calibrare.`,
          });
        } else {
          setNotificationBanner({
            type: 'info',
            message: `Injectat ${json.injectedCount} rezultate divergente pentru testul de drift (${json.scenarioName}).`,
          });
        }
      }
    } catch (err) {
      console.error('Error simulating drift:', err);
    } finally {
      setIsSimulating(false);
    }
  };

  const statusConfig = useMemo(() => {
    if (!metrics) {
      return {
        badgeColor: 'bg-zinc-800 text-zinc-300 border-zinc-700',
        dotColor: 'bg-zinc-400',
        label: 'Verificare monitor...',
        sublabel: 'Se calculează deviația față de istoricul real',
      };
    }

    if (metrics.status === 'CRITICAL_DRIFT') {
      return {
        badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-rose-500/10',
        dotColor: 'bg-rose-500 animate-ping',
        label: 'Deviație Critică (Drift Alert)',
        sublabel: `Acuratețea (${metrics.currentAccuracy}%) este cu ${Math.abs(metrics.accuracyDelta)}% sub pragul minim (${metrics.targetThreshold}%)`,
      };
    }

    if (metrics.status === 'DRIFT_WARNING') {
      return {
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-amber-500/10',
        dotColor: 'bg-amber-400 animate-pulse',
        label: 'Avertisment Deviație (Drift Warning)',
        sublabel: `Acuratețea (${metrics.currentAccuracy}%) a atins pragul limită (${metrics.targetThreshold}%)`,
      };
    }

    return {
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-emerald-500/10',
      dotColor: 'bg-emerald-400 animate-pulse',
      label: 'Sincronizat & Calibrat (Optim)',
      sublabel: `Acuratețea (${metrics.currentAccuracy}%) depășește pragul minim (${metrics.targetThreshold}%) cu +${metrics.accuracyDelta}%`,
    };
  }, [metrics]);

  return (
    <div className="w-full space-y-3">
      {/* Real-Time Notification Banner */}
      {notificationBanner && (
        <div
          className={`p-3 rounded-xl border flex items-center justify-between text-xs font-semibold animate-fade-in ${
            notificationBanner.type === 'warning'
              ? 'bg-amber-950/80 border-amber-500/50 text-amber-200'
              : notificationBanner.type === 'success'
              ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200'
              : 'bg-zinc-900 border-zinc-700 text-zinc-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {notificationBanner.type === 'warning' ? (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 animate-bounce" />
            ) : notificationBanner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-sky-400 shrink-0" />
            )}
            <span>{notificationBanner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotificationBanner(null)}
            className="text-[10px] text-zinc-400 hover:text-white px-2 py-0.5 rounded bg-black/40 cursor-pointer"
          >
            Închide
          </button>
        </div>
      )}

      {/* Main HUD Bar / Real-Time Monitor Card */}
      <div className="p-4 rounded-2xl bg-zinc-900/95 border border-zinc-800 shadow-xl backdrop-blur-md transition-all hover:border-zinc-700">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left: Live Status Pill & KPI Metrics */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                <Gauge className="w-5 h-5 text-emerald-400" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                    Real-Time Swarm Accuracy & Drift Monitor
                  </h3>
                  <div
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono border flex items-center gap-1.5 ${statusConfig.badgeColor}`}
                  >
                    <span className={`w-2 h-2 rounded-full ${statusConfig.dotColor}`} />
                    {statusConfig.label}
                  </div>
                </div>
                <p className="text-[11px] text-zinc-400">
                  {statusConfig.sublabel}
                </p>
              </div>
            </div>
          </div>

          {/* Center: Live Gauges */}
          {metrics && (
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-mono">
              {/* Current Accuracy */}
              <div className="px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center gap-2">
                <span className="text-[10px] text-zinc-500 uppercase font-bold">Acuratețe:</span>
                <span
                  className={`text-sm font-black ${
                    metrics.currentAccuracy >= metrics.targetThreshold
                      ? 'text-emerald-400'
                      : 'text-rose-400'
                  }`}
                >
                  {metrics.currentAccuracy}%
                </span>
                <span
                  className={`text-[10px] font-bold ${
                    metrics.accuracyDelta >= 0 ? 'text-emerald-500' : 'text-rose-500'
                  }`}
                >
                  ({metrics.accuracyDelta >= 0 ? `+${metrics.accuracyDelta}` : metrics.accuracyDelta}%)
                </span>
              </div>

              {/* Target Threshold */}
              <div className="px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center gap-2">
                <span className="text-[10px] text-zinc-500 uppercase font-bold">Prag Minim:</span>
                <span className="text-sm font-black text-amber-400">
                  {metrics.targetThreshold}%
                </span>
              </div>

              {/* Brier Score */}
              <div className="px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center gap-2">
                <span className="text-[10px] text-zinc-500 uppercase font-bold">Scor Brier:</span>
                <span
                  className={`text-xs font-bold ${
                    metrics.brierScore <= 0.18 ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {metrics.brierScore}
                </span>
              </div>

              {/* Directives Active */}
              <div className="px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center gap-1.5">
                <Brain className="w-3.5 h-3.5 text-purple-400" />
                <span className="text-purple-300 font-bold text-xs">
                  {metrics.activeDirectivesCount} Reguli Memorie
                </span>
              </div>
            </div>
          )}

          {/* Right: Quick Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Auto-Calibration Trigger Button */}
            <button
              type="button"
              onClick={handleTriggerCalibration}
              disabled={isCalibrating}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-emerald-500/10 cursor-pointer disabled:opacity-50 transition-all"
            >
              {isCalibrating ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Calibrare...
                </>
              ) : (
                <>
                  <Zap className="w-3.5 h-3.5" /> Calibrează Roiul
                </>
              )}
            </button>

            {/* Test Simulated Drift Button */}
            <button
              type="button"
              onClick={() => handleSimulateDrift('SYSTEM_DROP')}
              disabled={isSimulating}
              className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Injectează rezultate simulate pentru a testa declanșatorul de auto-calibrare"
            >
              {isSimulating ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
              ) : (
                <Flame className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span className="hidden sm:inline">Test Drift</span>
            </button>

            {/* Expand / Collapse Details Button */}
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isExpanded ? 'Ascunde Detalii' : 'Panou Diagnostic'}</span>
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5 text-zinc-400" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
              )}
            </button>
          </div>
        </div>

        {/* Quick Threshold Presets Bar */}
        <div className="mt-3 pt-3 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold text-zinc-500 uppercase flex items-center gap-1">
              <Sliders className="w-3 h-3 text-emerald-400" /> Prag Auto-Trigger:
            </span>
            {[70, 75, 78, 82, 85].map((preset) => (
              <button
                key={`preset-${preset}`}
                type="button"
                onClick={() => handleSaveThreshold(preset)}
                className={`px-2 py-0.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                  thresholdInput === preset
                    ? 'bg-amber-400 text-black shadow-sm'
                    : 'bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700'
                }`}
              >
                {preset}%
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer text-zinc-400 hover:text-zinc-200 text-xs">
              <input
                type="checkbox"
                checked={autoTriggerEnabled}
                onChange={(e) => {
                  setAutoTriggerEnabled(e.target.checked);
                  handleSaveThreshold(thresholdInput, e.target.checked);
                }}
                className="w-3.5 h-3.5 accent-emerald-500 rounded cursor-pointer"
              />
              <span>Auto-Calibrare la Scădere Acuratețe</span>
            </label>

            <button
              type="button"
              onClick={() => fetchMetrics()}
              className="p-1 rounded-lg text-zinc-500 hover:text-zinc-300 transition-colors"
              title="Reîmprospătează datele de drift"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Deep Diagnostic Deck */}
      {isExpanded && metrics && (
        <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 shadow-2xl space-y-5 animate-fade-in">
          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-3 overflow-x-auto text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('EVOLUTION')}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === 'EVOLUTION'
                  ? 'bg-emerald-500 text-black shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200 bg-zinc-900'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Evoluție Acuratețe vs Prag ({metrics.targetThreshold}%)
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('AGENTS')}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === 'AGENTS'
                  ? 'bg-emerald-500 text-black shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200 bg-zinc-900'
              }`}
            >
              <Brain className="w-3.5 h-3.5" />
              Deviație per Sub-Agent ({metrics.subAgentDrifts.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('CALIBRATION_CURVE')}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === 'CALIBRATION_CURVE'
                  ? 'bg-emerald-500 text-black shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200 bg-zinc-900'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              Curba de Calibrare & Supraîncredere
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('SEQUENCE_LOGS')}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === 'SEQUENCE_LOGS'
                  ? 'bg-emerald-500 text-black shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200 bg-zinc-900'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Jurnal Auto-Calibrare
              {metrics.recentCalibrationLogs.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[9px] bg-black text-amber-300">
                  {metrics.recentCalibrationLogs.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('MATCHES')}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === 'MATCHES'
                  ? 'bg-emerald-500 text-black shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200 bg-zinc-900'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              Istoric Meciuri Reale & Devieri
            </button>
          </div>

          {/* TAB 1: Evolution vs Target Threshold Chart */}
          {activeTab === 'EVOLUTION' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-black text-white flex items-center gap-2">
                    Evoluție Acuratețe Rolling (Ultimele Meciuri Soluționate)
                  </h4>
                  <p className="text-xs text-zinc-400">
                    Comparație grafică între acuratețea reală istorică a predicțiilor și linia pragului minim de calibrare ({metrics.targetThreshold}%).
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-emerald-500" />
                    <span className="text-zinc-300">Acuratețe Reală (%)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-amber-400 border-b border-dashed" />
                    <span className="text-amber-400">Prag Calibrare ({metrics.targetThreshold}%)</span>
                  </div>
                </div>
              </div>

              {/* Chart Container */}
              <div className="h-64 w-full p-3 rounded-xl bg-zinc-900/80 border border-zinc-800">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metrics.rollingAccuracyHistory}>
                    <defs>
                      <linearGradient id="accGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="date" stroke="#71717a" fontSize={11} />
                    <YAxis domain={[50, 100]} stroke="#71717a" fontSize={11} unit="%" />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: '#09090b',
                        borderColor: '#27272a',
                        borderRadius: '0.75rem',
                        fontSize: '12px',
                        color: '#f4f4f5',
                      }}
                      formatter={(val: unknown) => [`${val}%`, 'Acuratețe']}
                    />
                    <ReferenceLine
                      y={metrics.targetThreshold}
                      stroke="#f59e0b"
                      strokeDasharray="4 4"
                      strokeWidth={2}
                      label={{
                        value: `Prag: ${metrics.targetThreshold}%`,
                        fill: '#f59e0b',
                        fontSize: 10,
                        position: 'insideTopRight',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="rollingAccuracy"
                      name="Acuratețe Rolling"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#accGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                  <span className="text-zinc-500 uppercase text-[10px] font-bold">Total Decizii Auditate</span>
                  <p className="text-base font-black text-white mt-0.5">{metrics.totalHistoricalDecisions}</p>
                  <span className="text-[10px] text-zinc-400 font-mono">din meciuri reale</span>
                </div>

                <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                  <span className="text-zinc-500 uppercase text-[10px] font-bold">Meciuri Rezolvate</span>
                  <p className="text-base font-black text-emerald-400 mt-0.5">{metrics.resolvedMatchesCount}</p>
                  <span className="text-[10px] text-zinc-400 font-mono">cu scor final verificat</span>
                </div>

                <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                  <span className="text-zinc-500 uppercase text-[10px] font-bold">Diferențial Acuratețe</span>
                  <p
                    className={`text-base font-black mt-0.5 ${
                      metrics.accuracyDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {metrics.accuracyDelta >= 0 ? `+${metrics.accuracyDelta}%` : `${metrics.accuracyDelta}%`}
                  </p>
                  <span className="text-[10px] text-zinc-400 font-mono">față de pragul de siguranță</span>
                </div>

                <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                  <span className="text-zinc-500 uppercase text-[10px] font-bold">Stare Auto-Calibrare</span>
                  <p className="text-base font-black text-amber-400 mt-0.5">
                    {metrics.config.autoCalibrationEnabled ? 'AUTOMATĂ' : 'MANUALĂ'}
                  </p>
                  <span className="text-[10px] text-zinc-400 font-mono">declanșează dacă &lt; {metrics.targetThreshold}%</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Sub-Agent Drift Breakdown */}
          {activeTab === 'AGENTS' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-black text-white flex items-center gap-2">
                    Matrice Deviație per Sub-Agent AI
                  </h4>
                  <p className="text-xs text-zinc-400">
                    Fiecare sub-agent din Swarm este monitorizat individual în raport cu baza istorică de date reale.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {metrics.subAgentDrifts.map((agent) => {
                  const isDrifting = agent.divergenceLevel !== 'OPTIMAL';

                  return (
                    <div
                      key={agent.agentName}
                      className={`p-4 rounded-xl border space-y-2.5 transition-all ${
                        agent.divergenceLevel === 'CRITICAL'
                          ? 'bg-rose-950/20 border-rose-500/40'
                          : agent.divergenceLevel === 'DRIFTING'
                          ? 'bg-amber-950/20 border-amber-500/40'
                          : 'bg-zinc-900/80 border-zinc-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Brain
                            className={`w-4 h-4 ${
                              agent.divergenceLevel === 'CRITICAL'
                                ? 'text-rose-400'
                                : agent.divergenceLevel === 'DRIFTING'
                                ? 'text-amber-400'
                                : 'text-emerald-400'
                            }`}
                          />
                          <h5 className="text-xs font-black text-white">{agent.agentName}</h5>
                        </div>

                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                            agent.divergenceLevel === 'CRITICAL'
                              ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                              : agent.divergenceLevel === 'DRIFTING'
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                              : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          }`}
                        >
                          {agent.divergenceLevel === 'CRITICAL'
                            ? 'CRITIC'
                            : agent.divergenceLevel === 'DRIFTING'
                            ? 'DEVIAȚIE'
                            : 'OPTIM'}
                        </span>
                      </div>

                      <p className="text-[11px] text-zinc-400 leading-snug">{agent.role}</p>

                      <div className="grid grid-cols-3 gap-2 p-2 rounded-lg bg-zinc-950/80 text-[11px] font-mono">
                        <div>
                          <span className="text-zinc-500 text-[10px] block">Acuratețe Reală</span>
                          <strong
                            className={
                              agent.currentAccuracy >= agent.baselineAccuracy
                                ? 'text-emerald-400'
                                : 'text-amber-400'
                            }
                          >
                            {agent.currentAccuracy}%
                          </strong>
                        </div>

                        <div>
                          <span className="text-zinc-500 text-[10px] block">Bază Istorică</span>
                          <strong className="text-zinc-300">{agent.baselineAccuracy}%</strong>
                        </div>

                        <div>
                          <span className="text-zinc-500 text-[10px] block">Scor Brier</span>
                          <strong className="text-purple-400">{agent.brierScore}</strong>
                        </div>
                      </div>

                      {/* Recommended / Applied Bias Correction Directive */}
                      <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800/80 text-xs space-y-1">
                        <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> Corecție Adaptativă Aplicată:
                        </span>
                        <p className="text-[11px] text-zinc-300 leading-snug">
                          {agent.recommendedBiasCorrection}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: Calibration Curve (Reliability Diagram) */}
          {activeTab === 'CALIBRATION_CURVE' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  Curba de Calibrare (Reliability Diagram) & Detecție Supraîncredere
                </h4>
                <p className="text-xs text-zinc-400">
                  Verifică dacă procentul de încredere prezis de AI corespunde ratei reale de câștig (ex. dacă o încredere de 90% generează 90% meciuri câștigătoare în realitate).
                </p>
              </div>

              {/* Calibration Bins Chart */}
              <div className="h-64 w-full p-3 rounded-xl bg-zinc-900/80 border border-zinc-800">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.calibrationCurve}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="confidenceBin" stroke="#71717a" fontSize={11} />
                    <YAxis domain={[0, 100]} stroke="#71717a" fontSize={11} unit="%" />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: '#09090b',
                        borderColor: '#27272a',
                        borderRadius: '0.75rem',
                        fontSize: '12px',
                        color: '#f4f4f5',
                      }}
                    />
                    <Legend />
                    <Bar dataKey="predictedConfidenceAvg" name="Încredere Prezisă (%)" fill="#a855f7" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="actualWinRate" name="Rată Reală de Câștig (%)" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Bins Table */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                {metrics.calibrationCurve.map((bin) => (
                  <div
                    key={bin.confidenceBin}
                    className={`p-3 rounded-xl border space-y-1 ${
                      bin.status === 'OVERCONFIDENT'
                        ? 'bg-rose-950/20 border-rose-500/30'
                        : 'bg-zinc-900 border-zinc-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white font-mono">{bin.confidenceBin}</span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          bin.status === 'OVERCONFIDENT'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {bin.status === 'OVERCONFIDENT' ? 'Supraîncredere' : 'Aliniat'}
                      </span>
                    </div>

                    <div className="text-[11px] text-zinc-400 pt-1 font-mono">
                      <div>Prezis: <strong className="text-purple-300">{bin.predictedConfidenceAvg}%</strong></div>
                      <div>Real: <strong className="text-emerald-400">{bin.actualWinRate}%</strong></div>
                      <div>Deviație: <strong className={bin.divergenceGap > 0 ? 'text-rose-400' : 'text-emerald-400'}>
                        {bin.divergenceGap > 0 ? `+${bin.divergenceGap}% (Bias)` : `${bin.divergenceGap}%`}
                      </strong></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: Auto-Calibration Sequence Logs & Directives */}
          {activeTab === 'SEQUENCE_LOGS' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-black text-white flex items-center gap-2">
                    Jurnal Execuție Secvență de Auto-Calibrare Swarm
                  </h4>
                  <p className="text-xs text-zinc-400">
                    Pașii exacți executați de motorul Gemma-Ledger pentru corectarea deviațiilor și recalibrarea sub-agenților.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleTriggerCalibration}
                  disabled={isCalibrating}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isCalibrating ? 'animate-spin' : ''}`} />
                  Rulare Nouă
                </button>
              </div>

              {/* Active / Latest Calibration Event Steps */}
              {activeCalibrationEvent || metrics.lastCalibrationEvent ? (
                <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                      <span className="font-bold text-white">
                        {(activeCalibrationEvent || metrics.lastCalibrationEvent)?.triggerReason}
                      </span>
                    </div>
                    <span className="text-zinc-500 font-mono">
                      {(activeCalibrationEvent || metrics.lastCalibrationEvent)?.timestamp}
                    </span>
                  </div>

                  {/* Step list */}
                  <div className="space-y-2 font-mono text-xs">
                    {((activeCalibrationEvent || metrics.lastCalibrationEvent)?.stepLogs || []).map(
                      (step, sIdx) => (
                        <div
                          key={`step-${sIdx}`}
                          className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800/90 flex items-start gap-2.5"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <div className="space-y-0.5 flex-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-zinc-200">{step.step}</span>
                              <span className="text-[10px] text-zinc-500">{step.timestamp}</span>
                            </div>
                            <p className="text-[11px] text-zinc-400">{step.detail}</p>
                          </div>
                        </div>
                      )
                    )}
                  </div>

                  <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-xs text-emerald-300 font-sans">
                    {(activeCalibrationEvent || metrics.lastCalibrationEvent)?.summary}
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center text-zinc-500 text-xs bg-zinc-900/50 rounded-xl border border-zinc-800">
                  Nicio secvență de calibrare executată încă în această sesiune. Apasă pe &quot;Calibrează Roiul&quot; pentru a rula prima sesiune.
                </div>
              )}
            </div>
          )}

          {/* TAB 5: Recent Historical Matches & Drift Explanations */}
          {activeTab === 'MATCHES' && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-black text-white flex items-center gap-2">
                    Istoric Decizii Meciuri & Explicații Devieri
                  </h4>
                  <p className="text-xs text-zinc-400">
                    Ultimele decizii comparate cu datele reale din meciurile finalizate.
                  </p>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Caută meci..."
                    value={matchSearchTerm}
                    onChange={(e) => setMatchSearchTerm(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Matches List */}
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {metrics.recentMatches
                  .filter((m) => {
                    if (!matchSearchTerm) return true;
                    return (
                      m.matchTitle.toLowerCase().includes(matchSearchTerm.toLowerCase()) ||
                      m.agentName.toLowerCase().includes(matchSearchTerm.toLowerCase())
                    );
                  })
                  .map((match) => (
                    <div
                      key={match.id}
                      className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                        match.status === 'LOST'
                          ? 'bg-rose-950/15 border-rose-500/30'
                          : match.status === 'WIN'
                          ? 'bg-emerald-950/15 border-emerald-500/30'
                          : 'bg-zinc-900/60 border-zinc-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{match.matchTitle}</span>
                          <span className="text-[10px] text-zinc-400 font-mono">({match.league})</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-zinc-400 font-mono">{match.matchDate}</span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                              match.status === 'WIN'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : match.status === 'LOST'
                                ? 'bg-rose-500/20 text-rose-300'
                                : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {match.status}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 text-[11px] text-zinc-300 font-mono">
                        <div>Agent: <strong className="text-zinc-100">{match.agentName}</strong></div>
                        <div>Predicție: <strong className="text-amber-300">{match.prediction}</strong> (@{match.odds})</div>
                        <div>Rezultat Real: <strong className="text-zinc-100">{match.actualResult}</strong></div>
                      </div>

                      {match.driftExplanation && (
                        <p className="text-[11px] text-rose-300/90 font-sans italic pt-0.5">
                          💡 {match.driftExplanation}
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
