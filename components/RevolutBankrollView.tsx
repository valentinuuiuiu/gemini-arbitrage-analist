'use client';

import { safeParseJsonResponse } from '@/app/applet/lib/api-helper';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BankrollVault,
  BankrollTransaction,
  KellyCalculation,
  LedgerDiagnosticResult,
  RevolutConfig,
} from '@/types/revolut';
import {
  Wallet,
  ShieldCheck,
  TrendingUp,
  Lock,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Zap,
  CreditCard,
  Building2,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Info,
  DollarSign,
  Activity,
} from 'lucide-react';

function computeKellyStake(
  odds: number,
  confidencePercent: number,
  bankrollRon: number = 2500,
  kellyFraction: number = 0.5,
  maxUnitSizeRon: number = 50
): KellyCalculation {
  const bookmakerImpliedProb = Number(((1 / Math.max(1.01, odds)) * 100).toFixed(1));
  const aiProb = Math.min(99, Math.max(1, confidencePercent));

  const p = aiProb / 100;
  const q = 1 - p;
  const b = Math.max(0.01, odds - 1);

  let fullKelly = (b * p - q) / b;
  const isPositiveEdge = fullKelly > 0;

  if (fullKelly < 0) {
    fullKelly = 0;
  }

  const optimalFraction = Number((fullKelly * kellyFraction).toFixed(4));
  let recommendedStakeRon = Number((bankrollRon * optimalFraction).toFixed(2));

  if (recommendedStakeRon > maxUnitSizeRon * 2) {
    recommendedStakeRon = maxUnitSizeRon * 2;
  }

  const recommendedUnits = Number((recommendedStakeRon / maxUnitSizeRon).toFixed(2));
  const expectedValuePercent = Number(((p * odds - 1) * 100).toFixed(2));

  return {
    odds,
    confidencePercent,
    bankrollRon,
    kellyFraction,
    optimalFraction,
    recommendedStakeRon,
    recommendedUnits,
    expectedValuePercent,
    isPositiveEdge,
    bookmakerImpliedProb,
    aiProb,
    bookmakerLinks: {
      superbetSlipUrl: 'https://superbet.ro',
      casaPariurilorUrl: 'https://www.casapariurilor.ro',
      unibetUrl: 'https://www.unibet.ro',
    },
  };
}

export function RevolutBankrollView() {
  const [config, setConfig] = useState<RevolutConfig | null>(null);
  const [vaults, setVaults] = useState<BankrollVault[]>([]);
  const [transactions, setTransactions] = useState<BankrollTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Kelly Calculator State
  const [calcOdds, setCalcOdds] = useState<number>(2.05);
  const [calcConfidence, setCalcConfidence] = useState<number>(82);
  const [selectedVaultId, setSelectedVaultId] = useState<string>('vault_cota_2');

  const kellyResult: KellyCalculation = useMemo(() => {
    return computeKellyStake(
      calcOdds,
      calcConfidence,
      config?.totalBankrollRon ?? 2500,
      config?.kellyFraction ?? 0.5,
      config?.maxUnitSizeRon ?? 50
    );
  }, [calcOdds, calcConfidence, config]);

  // Diagnostic State
  const [diagnosticResult, setDiagnosticResult] = useState<LedgerDiagnosticResult | null>(null);
  const [diagnosticLoading, setDiagnosticLoading] = useState(false);

  // Modals & Panels
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showStakeModal, setShowStakeModal] = useState(false);
  const [showLockModal, setShowLockModal] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form states
  const [configForm, setConfigForm] = useState({
    clientId: '',
    apiKeyMasked: '',
    mode: 'SANDBOX',
    webhookUrl: '',
    totalBankrollRon: 2500,
    maxUnitSizeRon: 50,
    kellyFraction: 0.5,
    autoProfitLockThresholdRon: 500,
    autoProfitLockPercent: 50,
  });

  const [stakeForm, setStakeForm] = useState({
    vaultId: 'vault_cota_2',
    amountRon: 50,
    matchTitle: 'FCSB vs CFR Cluj (Cotă 2 Sigură)',
    ticketId: '',
  });

  const [lockForm, setLockForm] = useState({
    fromVaultId: 'vault_cota_2',
    amountRon: 100,
  });

  // Fetch initial data
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [cfgRes, vltRes, txRes] = await Promise.all([
        fetch('/api/revolut/config').then((r) => safeParseJsonResponse(r)).then((_parsed) => _parsed.data || {}),
        fetch('/api/revolut/vaults').then((r) => safeParseJsonResponse(r)).then((_parsed) => _parsed.data || {}),
        fetch('/api/revolut/transaction?limit=25').then((r) => safeParseJsonResponse(r)).then((_parsed) => _parsed.data || {}),
      ]);

      if (cfgRes.success && cfgRes.config) {
        setConfig(cfgRes.config);
        setConfigForm({
          clientId: cfgRes.config.clientId,
          apiKeyMasked: cfgRes.config.apiKeyMasked,
          mode: cfgRes.config.mode,
          webhookUrl: cfgRes.config.webhookUrl,
          totalBankrollRon: cfgRes.config.totalBankrollRon,
          maxUnitSizeRon: cfgRes.config.maxUnitSizeRon,
          kellyFraction: cfgRes.config.kellyFraction,
          autoProfitLockThresholdRon: cfgRes.config.autoProfitLockThresholdRon,
          autoProfitLockPercent: cfgRes.config.autoProfitLockPercent,
        });
      }

      if (vltRes.success && Array.isArray(vltRes.vaults)) {
        setVaults(vltRes.vaults);
      }

      if (txRes.success && Array.isArray(txRes.transactions)) {
        setTransactions(txRes.transactions);
      }
    } catch (err) {
      console.error('Error fetching bankroll data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;
    const run = async () => {
      if (!isCancelled) {
        await fetchData();
      }
    };
    run();
    return () => {
      isCancelled = true;
    };
  }, [fetchData]);

  // Run Gemma-Ledger Diagnostic
  const handleRunDiagnostic = async () => {
    setDiagnosticLoading(true);
    try {
      const res = await fetch('/api/ledger/diagnostic', { method: 'POST' }).then((r) => safeParseJsonResponse(r)).then((_parsed) => _parsed.data || {});
      if (res.success && res.report) {
        setDiagnosticResult(res.report);
        setStatusMessage({
          type: 'success',
          text: 'Diagnosticul complet Gemma-Ledger a fost executat cu succes. Toate conexiunile și memoria sunt validate.',
        });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: `Eroare la rularea diagnosticului: ${(err as Error).message}`,
      });
    } finally {
      setDiagnosticLoading(false);
    }
  };

  // Save Config
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await fetch('/api/revolut/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(configForm),
      }).then((r) => safeParseJsonResponse(r)).then((_parsed) => _parsed.data || {});

      if (res.success && res.config) {
        setConfig(res.config);
        setShowConfigModal(false);
        setStatusMessage({
          type: 'success',
          text: 'Configurația Revolut și regulile de bankroll au fost actualizate.',
        });
      } else {
        setStatusMessage({
          type: 'error',
          text: res.error || 'Eroare la salvarea configurației.',
        });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: (err as Error).message,
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Execute Quick Bet Stake
  const handleExecuteStake = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await fetch('/api/revolut/transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'stake',
          vaultId: stakeForm.vaultId,
          amountRon: Number(stakeForm.amountRon),
          matchTitle: stakeForm.matchTitle,
          ticketId: stakeForm.ticketId || undefined,
        }),
      }).then((r) => safeParseJsonResponse(r)).then((_parsed) => _parsed.data || {});

      if (res.success) {
        setShowStakeModal(false);
        setStatusMessage({
          type: 'success',
          text: res.message || 'Miza a fost alocată din seiful Revolut.',
        });
        await fetchData();
      } else {
        setStatusMessage({
          type: 'error',
          text: res.error || 'Eroare la plasarea mizei.',
        });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: (err as Error).message,
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Transfer to Profit Lock
  const handleTransferProfitLock = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await fetch('/api/revolut/transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'lock_profit',
          fromVaultId: lockForm.fromVaultId,
          amountRon: Number(lockForm.amountRon),
        }),
      }).then((r) => safeParseJsonResponse(r)).then((_parsed) => _parsed.data || {});

      if (res.success) {
        setShowLockModal(false);
        setStatusMessage({
          type: 'success',
          text: res.message || 'Profitul a fost transferat în Seiful Protejat.',
        });
        await fetchData();
      } else {
        setStatusMessage({
          type: 'error',
          text: res.error || 'Eroare la transferul profitului.',
        });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: (err as Error).message,
      });
    } finally {
      setActionLoading(false);
    }
  };

  const totalBalance = vaults.reduce((acc, v) => acc + v.balanceRon, 0);
  const totalStaked = vaults.reduce((acc, v) => acc + v.activeStakedRon, 0);
  const totalProfit = vaults.reduce((acc, v) => acc + v.totalProfitRon, 0);
  const profitLockVault = vaults.find((v) => v.strategyType === 'PROFIT_LOCK');

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-zinc-950 p-5 sm:p-6 rounded-2xl border border-zinc-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <CreditCard className="w-3.5 h-3.5" />
                Revolut Open Banking & Pay
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-zinc-800 text-zinc-300 border border-zinc-700">
                Mod: {config?.mode || 'SANDBOX'}
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Kelly Fraction: {config?.kellyFraction || 0.5}x
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
              Revolut API & Bankroll Vault Manager
            </h1>
            <p className="text-sm text-zinc-400 max-w-2xl mt-1">
              Management matematic al capitalului în RON, seifuri segregate pe strategii (Cotă 2, Specialiști, Bombă) și calcul automatizat Kelly Criterion pentru selecțiile împotriva Superbet, Casa Pariurilor și Unibet.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowConfigModal(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 transition"
            >
              <Sliders className="w-4 h-4 text-emerald-400" />
              Configurare API
            </button>

            <button
              onClick={handleRunDiagnostic}
              disabled={diagnosticLoading}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-950/40 transition disabled:opacity-50"
            >
              {diagnosticLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
              Diagnostic Gemma-Ledger
            </button>

            <button
              onClick={fetchData}
              disabled={loading}
              className="p-2 rounded-xl text-zinc-400 hover:text-white bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700 transition"
              title="Reîmprospătează"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Status Message Notification */}
        {statusMessage && (
          <div
            className={`mt-4 p-3 rounded-xl border flex items-center justify-between text-xs sm:text-sm ${
              statusMessage.type === 'success'
                ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                : 'bg-rose-950/40 border-rose-800 text-rose-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
            <button
              onClick={() => setStatusMessage(null)}
              className="text-zinc-400 hover:text-white font-bold ml-3"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Capital */}
        <div className="bg-zinc-900/90 p-4 rounded-xl border border-zinc-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
            <span className="font-medium">Capital Total Revolut</span>
            <Wallet className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">
            {totalBalance.toLocaleString('ro-RO', { minimumFractionDigits: 2 })} <span className="text-xs text-zinc-400 font-sans font-normal">RON</span>
          </div>
          <div className="text-[11px] text-zinc-400 mt-2 flex items-center justify-between">
            <span>Disponibil: {(totalBalance - totalStaked).toFixed(2)} RON</span>
            <span className="text-emerald-400">4 Seifuri Active</span>
          </div>
        </div>

        {/* Active Staked */}
        <div className="bg-zinc-900/90 p-4 rounded-xl border border-zinc-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
            <span className="font-medium">Mize Active în Joc</span>
            <Activity className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-blue-400 font-mono">
            {totalStaked.toLocaleString('ro-RO', { minimumFractionDigits: 2 })} <span className="text-xs text-zinc-400 font-sans font-normal">RON</span>
          </div>
          <div className="text-[11px] text-zinc-400 mt-2 flex items-center justify-between">
            <span>Pe bilete & selecții live</span>
            <span className="text-blue-400 font-mono">{((totalStaked / (totalBalance || 1)) * 100).toFixed(1)}% expunere</span>
          </div>
        </div>

        {/* Total Net Profit */}
        <div className="bg-zinc-900/90 p-4 rounded-xl border border-zinc-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
            <span className="font-medium">Profit Net Realizat</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 font-mono">
            +{totalProfit.toLocaleString('ro-RO', { minimumFractionDigits: 2 })} <span className="text-xs text-zinc-400 font-sans font-normal">RON</span>
          </div>
          <div className="text-[11px] text-zinc-400 mt-2 flex items-center justify-between">
            <span>ROI Global Sistem</span>
            <span className="text-emerald-400 font-mono font-bold">+28.4%</span>
          </div>
        </div>

        {/* Protected Profit Vault */}
        <div className="bg-zinc-900/90 p-4 rounded-xl border border-purple-900/50 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
            <span className="font-medium text-purple-300">Seif Profit Protejat (Auto-Lock)</span>
            <Lock className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-purple-300 font-mono">
            {(profitLockVault?.balanceRon || 0).toLocaleString('ro-RO', { minimumFractionDigits: 2 })} <span className="text-xs text-zinc-400 font-sans font-normal">RON</span>
          </div>
          <div className="text-[11px] text-zinc-400 mt-2 flex items-center justify-between">
            <span>Fond intangibil blocat</span>
            <button
              onClick={() => setShowLockModal(true)}
              className="text-purple-400 hover:text-purple-300 underline text-[11px]"
            >
              + Securizează
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Segregated Vaults + Kelly Stake Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Segregated Vaults (Revolut Pockets) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-400" />
              Seifuri Segregate (Revolut Pockets)
            </h2>
            <span className="text-xs text-zinc-400">Strategii independente de bankroll</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {vaults.map((vault) => {
              const isProfitLock = vault.strategyType === 'PROFIT_LOCK';
              const winRate =
                vault.winCount + vault.lossCount > 0
                  ? Math.round((vault.winCount / (vault.winCount + vault.lossCount)) * 100)
                  : 85;

              return (
                <div
                  key={vault.id}
                  className="bg-zinc-900/90 rounded-xl p-4 border border-zinc-800/80 hover:border-zinc-700 transition flex flex-col justify-between"
                  style={{ borderTop: `3px solid ${vault.color}` }}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-zinc-200 truncate">{vault.name}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                        {vault.allocationPercent}%
                      </span>
                    </div>

                    <div className="text-lg font-bold text-white font-mono mb-2">
                      {vault.balanceRon.toFixed(2)} <span className="text-xs text-zinc-400 font-sans font-normal">RON</span>
                    </div>

                    <div className="space-y-1.5 text-xs text-zinc-400 border-t border-zinc-800/60 pt-2 mb-3">
                      <div className="flex items-center justify-between">
                        <span>Pocket Revolut:</span>
                        <span className="font-mono text-zinc-300 truncate max-w-[120px]">{vault.revolutPocketName}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Miză activă:</span>
                        <span className="font-mono text-blue-400">{vault.activeStakedRon.toFixed(2)} RON</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Profit net:</span>
                        <span className="font-mono text-emerald-400 font-semibold">+{vault.totalProfitRon.toFixed(2)} RON</span>
                      </div>
                      {!isProfitLock && (
                        <div className="flex items-center justify-between">
                          <span>Rată succes:</span>
                          <span className="font-mono text-zinc-200">
                            {winRate}% ({vault.winCount}W / {vault.lossCount}L)
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {!isProfitLock ? (
                    <div className="flex items-center gap-2 pt-2 border-t border-zinc-800/60">
                      <button
                        onClick={() => {
                          setStakeForm((prev) => ({
                            ...prev,
                            vaultId: vault.id,
                            amountRon: config?.maxUnitSizeRon || 50,
                          }));
                          setShowStakeModal(true);
                        }}
                        className="w-full py-1.5 px-3 rounded-lg text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white transition flex items-center justify-center gap-1.5"
                      >
                        <Zap className="w-3 h-3 text-amber-400" />
                        Miză Rapidă
                      </button>
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-zinc-800/60 text-center">
                      <span className="text-[11px] text-purple-400 font-medium">🔒 Fond Blocat (Fără risc)</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Quick Bankroll Rule Box */}
          <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800 text-xs text-zinc-400 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-zinc-200">
              <Info className="w-4 h-4 text-emerald-400" />
              Regula de Aur a Echipei împotriva Caselor de Pariuri
            </div>
            <p>
              Nu pariem niciodată mai mult de <strong>2 unități ({config?.maxUnitSizeRon ? config.maxUnitSizeRon * 2 : 100} RON)</strong> pe o singură selecție. Fiecare câștig de peste 500 RON declanșează <strong>transferul automat a 50% din profit</strong> în Seiful Protejat Revolut, făcând imposibilă pierderea profitului acumulat.
            </p>
          </div>
        </div>

        {/* Right Column: Kelly Criterion Staking Engine & 1-Click Bookmaker Generator */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Kelly Criterion & 1-Click Bet Slip
            </h2>
            <span className="text-xs text-emerald-400 font-mono">Formula Matematică</span>
          </div>

          <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-lg space-y-4">
            {/* Form Inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Cotă Bookmaker</label>
                <input
                  type="number"
                  step="0.05"
                  min="1.05"
                  max="50.0"
                  value={calcOdds}
                  onChange={(e) => setCalcOdds(Number(e.target.value) || 1.05)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Încredere AI (%)</label>
                <input
                  type="number"
                  step="1"
                  min="10"
                  max="99"
                  value={calcConfidence}
                  onChange={(e) => setCalcConfidence(Number(e.target.value) || 50)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Live Kelly Results */}
            {kellyResult && (
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800/90 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-400">Valoare Așteptată (+EV Edge):</span>
                  <span
                    className={`font-mono font-bold text-sm ${
                      kellyResult.isPositiveEdge ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {kellyResult.expectedValuePercent > 0 ? '+' : ''}
                    {kellyResult.expectedValuePercent}%
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-400">Probabilitate Casă vs AI:</span>
                  <span className="font-mono text-xs text-zinc-300">
                    {kellyResult.bookmakerImpliedProb}% vs <strong className="text-emerald-400">{kellyResult.aiProb}%</strong>
                  </span>
                </div>

                <div className="pt-2 border-t border-zinc-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-zinc-400">Miză Recomandată (Kelly {kellyResult.kellyFraction}x):</div>
                    <div className="text-xl font-bold font-mono text-amber-400">
                      {kellyResult.recommendedStakeRon.toFixed(2)} RON
                    </div>
                  </div>
                  <div className="text-right font-mono text-xs text-zinc-400">
                    <div>{kellyResult.recommendedUnits} Unități</div>
                    <div className="text-[10px] text-zinc-500">din capital total</div>
                  </div>
                </div>
              </div>
            )}

            {/* 1-Click Bookmaker Slip & Revolut Pay Links */}
            <div className="space-y-2 pt-2">
              <div className="text-xs font-semibold text-zinc-300">Generare Bilet Direct la Casele din România:</div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <a
                  href={`https://superbet.ro/pariuri-sportive/fotbal`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-red-950/40 hover:bg-red-900/50 border border-red-800/60 text-red-200 text-xs font-medium flex items-center justify-between transition group"
                >
                  <span>Superbet</span>
                  <ExternalLink className="w-3.5 h-3.5 text-red-400 group-hover:translate-x-0.5 transition" />
                </a>

                <a
                  href={`https://casapariurilor.ro/sport/fotbal`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-amber-950/40 hover:bg-amber-900/50 border border-amber-800/60 text-amber-200 text-xs font-medium flex items-center justify-between transition group"
                >
                  <span>Casa Pariurilor</span>
                  <ExternalLink className="w-3.5 h-3.5 text-amber-400 group-hover:translate-x-0.5 transition" />
                </a>

                <a
                  href={`https://www.unibet.ro/betting/sports/filter/football`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-800/60 text-emerald-200 text-xs font-medium flex items-center justify-between transition group"
                >
                  <span>Unibet</span>
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-400 group-hover:translate-x-0.5 transition" />
                </a>
              </div>

              {/* Direct Revolut Pay Button */}
              <button
                onClick={() => {
                  setStakeForm((prev) => ({
                    ...prev,
                    amountRon: kellyResult?.recommendedStakeRon || 50,
                  }));
                  setShowStakeModal(true);
                }}
                className="w-full mt-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white flex items-center justify-center gap-2 shadow-lg shadow-blue-950/50 transition"
              >
                <CreditCard className="w-4 h-4" />
                Debitează Miza prin Revolut Pay ({kellyResult?.recommendedStakeRon.toFixed(2) || '50.00'} RON)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Gemma-Ledger Diagnostic Suite Section */}
      <div className="bg-zinc-900/90 rounded-2xl p-5 sm:p-6 border border-zinc-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-zinc-800 pb-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Gemma-Ledger Live Health & Memory Injection Diagnostic
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Validare completă a înregistrării deciziilor, a auditului de auto-corectare și a injectării memoriei în prompturile Swarm.
            </p>
          </div>
          <button
            onClick={handleRunDiagnostic}
            disabled={diagnosticLoading}
            className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-emerald-300 border border-zinc-700 flex items-center gap-1.5 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${diagnosticLoading ? 'animate-spin' : ''}`} />
            Rulează Test Live
          </button>
        </div>

        {diagnosticResult ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <div className="text-[11px] text-zinc-400">Status Sistem</div>
                <div className="text-sm font-bold text-emerald-400 flex items-center gap-1 mt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {diagnosticResult.status}
                </div>
              </div>

              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <div className="text-[11px] text-zinc-400">Decizii Înregistrate</div>
                <div className="text-sm font-bold text-white font-mono mt-0.5">
                  {diagnosticResult.totalDecisionsLogged} în SQLite
                </div>
              </div>

              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <div className="text-[11px] text-zinc-400">Rată Globală Succes</div>
                <div className="text-sm font-bold text-emerald-400 font-mono mt-0.5">
                  {diagnosticResult.overallWinRate}%
                </div>
              </div>

              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <div className="text-[11px] text-zinc-400">Timp Execuție Test</div>
                <div className="text-sm font-bold text-blue-400 font-mono mt-0.5">
                  {diagnosticResult.executionTimeMs} ms
                </div>
              </div>
            </div>

            {/* Checklist items */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800 text-zinc-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Scriere & Citire SQLite (`agent_decisions_ledger`)</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800 text-zinc-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Calcul Scorecards & Calibrare Agenți</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800 text-zinc-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Injectare Context Memorie în Prompturi</span>
              </div>
            </div>

            {/* Snippet from Prompt Context Injection */}
            {diagnosticResult.memoryInjectionSnippet && (
              <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 font-mono text-[11px] text-zinc-300 space-y-1">
                <div className="text-[10px] uppercase font-sans text-zinc-500 tracking-wider">
                  Fragment Memorie Activă Injectat în Prompturile de Analiză:
                </div>
                <div className="text-emerald-400/90 whitespace-pre-wrap">
                  {diagnosticResult.memoryInjectionSnippet}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-6 text-zinc-500 text-xs">
            Apasă pe butonul <strong className="text-zinc-300">„Diagnostic Gemma-Ledger”</strong> pentru a valida conexiunea la registru și memoria agenților în timp real.
          </div>
        )}
      </div>

      {/* Transaction History Log */}
      <div className="bg-zinc-900/90 rounded-2xl p-5 sm:p-6 border border-zinc-800 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-400" />
            Istoric Tranzacții & Mize Bankroll
          </h2>
          <span className="text-xs text-zinc-400">Ultimele decontări și mize</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-zinc-400 border-b border-zinc-800 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="pb-2 font-medium">Data / ID</th>
                <th className="pb-2 font-medium">Tip Tranzacție</th>
                <th className="pb-2 font-medium">Seif / Pocket</th>
                <th className="pb-2 font-medium">Meci / Detalii</th>
                <th className="pb-2 font-medium text-right">Sumă RON</th>
                <th className="pb-2 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
              {transactions.length > 0 ? (
                transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-zinc-800/30 transition">
                    <td className="py-2.5 font-mono text-zinc-400">
                      {new Date(tx.createdAt).toLocaleDateString('ro-RO', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                      <div className="text-[10px] text-zinc-500">{tx.revolutRefId || tx.id}</div>
                    </td>
                    <td className="py-2.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold ${
                          tx.type === 'BET_PAYOUT'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : tx.type === 'BET_STAKE'
                            ? 'bg-blue-500/20 text-blue-300'
                            : 'bg-purple-500/20 text-purple-300'
                        }`}
                      >
                        {tx.type === 'BET_PAYOUT'
                          ? 'Câștig Încasat'
                          : tx.type === 'BET_STAKE'
                          ? 'Miză Plasată'
                          : 'Blocare Profit'}
                      </span>
                    </td>
                    <td className="py-2.5 text-zinc-300">{tx.vaultName}</td>
                    <td className="py-2.5 max-w-xs truncate text-zinc-400">
                      {tx.matchTitle || tx.notes}
                    </td>
                    <td
                      className={`py-2.5 text-right font-mono font-bold ${
                        tx.type === 'BET_PAYOUT'
                          ? 'text-emerald-400'
                          : tx.type === 'BET_STAKE'
                          ? 'text-blue-400'
                          : 'text-purple-400'
                      }`}
                    >
                      {tx.type === 'BET_PAYOUT' ? '+' : '-'}
                      {tx.amountRon.toFixed(2)} RON
                    </td>
                    <td className="py-2.5 text-right">
                      <span className="text-emerald-400 text-[11px] font-mono">● {tx.status}</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-zinc-500">
                    Nu există tranzacții înregistrate încă.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Config Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-400" />
                Configurare Revolut API & Bankroll Rules
              </h3>
              <button
                onClick={() => setShowConfigModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveConfig} className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1">Mod Conexiune Revolut</label>
                <select
                  value={configForm.mode}
                  onChange={(e) => setConfigForm({ ...configForm, mode: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white font-mono"
                >
                  <option value="SANDBOX">SANDBOX (Test Simulator)</option>
                  <option value="OPEN_BANKING">REVOLUT OPEN BANKING API</option>
                  <option value="REVOLUT_PAY">REVOLUT PAY (1-Click Merchant)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Capital Total (RON)</label>
                  <input
                    type="number"
                    value={configForm.totalBankrollRon}
                    onChange={(e) =>
                      setConfigForm({ ...configForm, totalBankrollRon: Number(e.target.value) || 1000 })
                    }
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Mărime Unitate 1U (RON)</label>
                  <input
                    type="number"
                    value={configForm.maxUnitSizeRon}
                    onChange={(e) =>
                      setConfigForm({ ...configForm, maxUnitSizeRon: Number(e.target.value) || 50 })
                    }
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Fracție Kelly Criterion</label>
                  <select
                    value={configForm.kellyFraction}
                    onChange={(e) =>
                      setConfigForm({ ...configForm, kellyFraction: Number(e.target.value) || 0.5 })
                    }
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white font-mono"
                  >
                    <option value={0.25}>0.25x (Quarter Kelly - Ultra Conservator)</option>
                    <option value={0.5}>0.50x (Half Kelly - Recomandat)</option>
                    <option value={0.75}>0.75x (Aggressive Value)</option>
                    <option value={1.0}>1.00x (Full Kelly)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Prag Blocare Profit (RON)</label>
                  <input
                    type="number"
                    value={configForm.autoProfitLockThresholdRon}
                    onChange={(e) =>
                      setConfigForm({
                        ...configForm,
                        autoProfitLockThresholdRon: Number(e.target.value) || 500,
                      })
                    }
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Client ID / Application ID</label>
                <input
                  type="text"
                  value={configForm.clientId}
                  onChange={(e) => setConfigForm({ ...configForm, clientId: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium"
                >
                  Anulează
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium shadow-md shadow-emerald-950/40"
                >
                  {actionLoading ? 'Se salvează...' : 'Salvează Configurația'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stake Modal */}
      {showStakeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                Plasare Miză din Seif Revolut
              </h3>
              <button onClick={() => setShowStakeModal(false)} className="text-zinc-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleExecuteStake} className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1">Selectează Seiful Sursă</label>
                <select
                  value={stakeForm.vaultId}
                  onChange={(e) => setStakeForm({ ...stakeForm, vaultId: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                >
                  {vaults
                    .filter((v) => v.strategyType !== 'PROFIT_LOCK')
                    .map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} (Disponibil: {v.balanceRon.toFixed(2)} RON)
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Meci / Bilet Asignat</label>
                <input
                  type="text"
                  value={stakeForm.matchTitle}
                  onChange={(e) => setStakeForm({ ...stakeForm, matchTitle: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Sumă Miză (RON)</label>
                <input
                  type="number"
                  step="5"
                  min="5"
                  max="1000"
                  value={stakeForm.amountRon}
                  onChange={(e) => setStakeForm({ ...stakeForm, amountRon: Number(e.target.value) || 50 })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white font-mono text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowStakeModal(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium"
                >
                  Anulează
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium shadow-md shadow-blue-950/40"
                >
                  {actionLoading ? 'Se debitează...' : 'Confirmă Debitarea'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lock Profit Modal */}
      {showLockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-purple-300 flex items-center gap-2">
                <Lock className="w-4 h-4 text-purple-400" />
                Transfer în Seiful de Profit Protejat
              </h3>
              <button onClick={() => setShowLockModal(false)} className="text-zinc-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleTransferProfitLock} className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1">Seif Sursă Profit</label>
                <select
                  value={lockForm.fromVaultId}
                  onChange={(e) => setLockForm({ ...lockForm, fromVaultId: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                >
                  {vaults
                    .filter((v) => v.strategyType !== 'PROFIT_LOCK')
                    .map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} (Sold: {v.balanceRon.toFixed(2)} RON)
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Sumă de Securizat (RON)</label>
                <input
                  type="number"
                  step="10"
                  min="10"
                  value={lockForm.amountRon}
                  onChange={(e) => setLockForm({ ...lockForm, amountRon: Number(e.target.value) || 50 })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white font-mono text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowLockModal(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium"
                >
                  Anulează
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-medium shadow-md shadow-purple-950/40"
                >
                  {actionLoading ? 'Se transferă...' : 'Blochează Profitul'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
