'use client';

import React, { Suspense, useEffect, useState, useCallback } from 'react';
import { safeParseJsonResponse } from '@/app/applet/lib/api-helper';
import { useSearchParams } from 'next/navigation';
import { AnalyzeRequest, AnalysisVerdict, SavedAnalysis } from '@/types/analysis';
import { Navbar } from '@/components/Navbar';
import { MatchForm } from '@/components/MatchForm';
import { SwarmProgress } from '@/components/SwarmProgress';
import { VerdictCard } from '@/components/VerdictCard';
import { DailyTicketsView } from '@/components/DailyTicketsView';
import { KnowledgeVaultView } from '@/components/KnowledgeVaultView';
import { SwarmJobsView } from '@/components/SwarmJobsView';
import { AccuracyStatsView } from '@/components/AccuracyStatsView';
import { CompareAnalysesView } from '@/components/CompareAnalysesView';
import { RouterConfigModal } from '@/components/RouterConfigModal';
import { HistoryDrawer } from '@/components/HistoryDrawer';
import { AuthModal } from '@/components/AuthModal';
import { SwarmOrchestratorView } from '@/components/SwarmOrchestratorView';
import { GemmaLedgerView } from '@/components/GemmaLedgerView';
import { AutonomousCronView } from '@/components/AutonomousCronView';
import { RevolutBankrollView } from '@/components/RevolutBankrollView';
import McpAgentView from '@/components/McpAgentView';
import { useAuth } from '@/context/AuthContext';
import { AlertCircle, RefreshCw, Server, Terminal, Zap } from 'lucide-react';

function DashboardContent() {
  const searchParams = useSearchParams();
  const { user, token } = useAuth();

  const [routerUrl, setRouterUrl] = useState('http://localhost:20128');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('gh/gpt-4o-mini');
  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysis[]>([]);

  // Load configuration and local history on client mount
  useEffect(() => {
    try {
      const savedConfig = localStorage.getItem('analysis_router_config');
      const savedHistory = localStorage.getItem('analysis_saved_matches');
      
      queueMicrotask(() => {
        if (savedConfig) {
          try {
            const parsed = JSON.parse(savedConfig);
            if (parsed.url) setRouterUrl(parsed.url);
            if (parsed.apiKey !== undefined) setApiKey(parsed.apiKey);
            if (parsed.model) setModel(parsed.model);
          } catch {
            // ignore
          }
        }

        if (savedHistory) {
          try {
            const parsedHistory = JSON.parse(savedHistory);
            if (Array.isArray(parsedHistory)) setSavedAnalyses(parsedHistory);
          } catch {
            // ignore
          }
        }
      });
    } catch {
      // ignore
    }
  }, []);

  // Sync settings when user logs in
  useEffect(() => {
    if (user?.settings) {
      const { routerUrl: u, apiKey: k, model: m } = user.settings;
      queueMicrotask(() => {
        if (u) setRouterUrl(u);
        if (k !== undefined) setApiKey(k);
        if (m) setModel(m);
      });
    }
  }, [user]);

  const [routerStatus, setRouterStatus] = useState<'online' | 'offline' | 'checking'>('checking');
  const [pingMs, setPingMs] = useState<number | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<'orchestrator' | 'ledger' | 'autonomous' | 'revolut' | 'match' | 'tickets' | 'knowledge' | 'jobs' | 'analytics' | 'compare' | 'mcp'>('orchestrator');

  // Modals state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Analysis state
  const [isLoading, setIsLoading] = useState(false);
  const [currentRequest, setCurrentRequest] = useState<AnalyzeRequest | null>(() => {
    const homeParam = searchParams.get('home');
    const awayParam = searchParams.get('away');
    const ligaParam = searchParams.get('liga');
    const dateParam = searchParams.get('date');

    if (homeParam && awayParam) {
      return {
        home: homeParam,
        away: awayParam,
        liga: ligaParam || 'SuperLiga România',
        date: dateParam || '2026-08-30 20:30',
      };
    }
    return null;
  });

  const [currentResult, setCurrentResult] = useState<AnalysisVerdict | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rawError, setRawError] = useState<string | null>(null);

  // Fetch saved analyses from SQLite database when user is authenticated
  const fetchUserSavedAnalyses = useCallback(async () => {
    if (!user) return;
    try {
      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch('/api/user/saved-analyses', { headers });
      const parsed = await safeParseJsonResponse(res);
      const data = parsed.data || {};
      if (parsed.ok && data.success && Array.isArray(data.analyses)) {
        setSavedAnalyses(data.analyses);
      }
    } catch {
      // ignore
    }
  }, [user, token]);

  useEffect(() => {
    let isCancelled = false;
    if (!user) return;

    const loadAnalyses = async () => {
      try {
        const headers: Record<string, string> = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;
        const res = await fetch('/api/user/saved-analyses', { headers });
        const parsed = await safeParseJsonResponse(res);
        const data = parsed.data || {};
        if (parsed.ok && !isCancelled && data.success && Array.isArray(data.analyses)) {
          setSavedAnalyses(data.analyses);
        }
      } catch {
        // ignore
      }
    };

    loadAnalyses();

    return () => {
      isCancelled = true;
    };
  }, [user, token]);

  // Ping router health
  const checkHealth = useCallback(async (urlToTest?: string, keyToTest?: string) => {
    setRouterStatus('checking');
    try {
      const res = await fetch('/api/health', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: urlToTest || routerUrl,
          apiKey: keyToTest || apiKey,
        }),
      });
      const parsed = await safeParseJsonResponse(res);
      const data = parsed.data || {};
      if (parsed.ok && data.status === 'online') {
        setRouterStatus('online');
        setPingMs(data.pingMs);
        return data;
      } else {
        setRouterStatus('offline');
        setPingMs(undefined);
        return data;
      }
    } catch {
      setRouterStatus('offline');
      setPingMs(undefined);
      return { status: 'offline', error: 'Network error' };
    }
  }, [routerUrl, apiKey]);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/health', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: routerUrl, apiKey }),
    })
      .then((res) => safeParseJsonResponse(res))
      .then((parsed) => {
        if (!isMounted) return;
        const data = parsed.data || {};
        if (parsed.ok && data.status === 'online') {
          setRouterStatus('online');
          setPingMs(data.pingMs);
        } else {
          setRouterStatus('offline');
          setPingMs(undefined);
        }
      })
      .catch(() => {
        if (!isMounted) return;
        setRouterStatus('offline');
        setPingMs(undefined);
      });

    return () => {
      isMounted = false;
    };
  }, [routerUrl, apiKey]);

  const handleSaveConfig = (newConfig: { url: string; apiKey: string; model: string }) => {
    setRouterUrl(newConfig.url);
    setApiKey(newConfig.apiKey);
    setModel(newConfig.model);
    localStorage.setItem('analysis_router_config', JSON.stringify(newConfig));
    checkHealth(newConfig.url, newConfig.apiKey);
  };

  const handleFormSubmit = async (requestData: AnalyzeRequest, forceRefresh = false) => {
    setIsLoading(true);
    setErrorMsg(null);
    setRawError(null);
    setCurrentRequest(requestData);

    // Sync URL params without full page reload
    const url = new URL(window.location.href);
    url.searchParams.set('home', requestData.home);
    url.searchParams.set('away', requestData.away);
    if (requestData.liga) url.searchParams.set('liga', requestData.liga);
    if (requestData.date) url.searchParams.set('date', requestData.date);
    window.history.replaceState({}, '', url.toString());

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...requestData,
          forceRefresh,
          customRouterConfig: {
            url: routerUrl,
            apiKey,
            model,
          },
        }),
      });

      const parsed = await safeParseJsonResponse(res);
      const json = parsed.data || {};

      if (parsed.ok && json.success && json.data) {
        setCurrentResult(json.data);
      } else {
        setErrorMsg(json.error || parsed.error || 'A apărut o eroare la generarea analizei.');
        if (json.rawError) {
          setRawError(json.rawError);
        }
      }
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || 'Nu s-a putut conecta la serverul local.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveCurrentAnalysis = async () => {
    if (!currentRequest || !currentResult) return;

    const newItem: SavedAnalysis = {
      id: `${currentRequest.home}-${currentRequest.away}-${Date.now()}`,
      request: currentRequest,
      result: currentResult,
      savedAt: new Date().toISOString(),
    };

    const existingIndex = savedAnalyses.findIndex(
      (a) => a.request.home === currentRequest.home && a.request.away === currentRequest.away
    );

    let updated: SavedAnalysis[];
    if (existingIndex >= 0) {
      updated = [...savedAnalyses];
      updated[existingIndex] = newItem;
    } else {
      updated = [newItem, ...savedAnalyses];
    }

    setSavedAnalyses(updated);
    localStorage.setItem('analysis_saved_matches', JSON.stringify(updated));

    // Also persist to SQLite user profile if logged in
    if (user) {
      try {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        await fetch('/api/user/saved-analyses', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            request: currentRequest,
            result: currentResult,
          }),
        });
      } catch {
        // ignore
      }
    }
  };

  const isCurrentSaved = !!(
    currentRequest &&
    currentResult &&
    savedAnalyses.some(
      (a) => a.request.home === currentRequest.home && a.request.away === currentRequest.away
    )
  );

  const handleSelectHistoryItem = (item: SavedAnalysis) => {
    setCurrentRequest(item.request);
    setCurrentResult(item.result);
    setErrorMsg(null);
    setRawError(null);
  };

  const handleDeleteHistoryItem = async (id: string) => {
    const updated = savedAnalyses.filter((item) => item.id !== id);
    setSavedAnalyses(updated);
    localStorage.setItem('analysis_saved_matches', JSON.stringify(updated));

    if (user) {
      try {
        const headers: Record<string, string> = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;
        await fetch(`/api/user/saved-analyses?id=${id}`, {
          method: 'DELETE',
          headers,
        });
      } catch {
        // ignore
      }
    }
  };

  const handleClearAllHistory = () => {
    if (window.confirm('Sigur vrei să ștergi toate meciurile salvate din istoric?')) {
      setSavedAnalyses([]);
      localStorage.removeItem('analysis_saved_matches');
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa] flex flex-col selection:bg-emerald-500 selection:text-black" suppressHydrationWarning>
      {/* Topbar */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        routerStatus={routerStatus}
        pingMs={pingMs}
        model={model}
        routerUrl={routerUrl}
        historyCount={savedAnalyses.length}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onRefreshHealth={() => checkHealth()}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* Main Content Dashboard */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6" suppressHydrationWarning>
        
        {/* Tab 0: Swarm Orchestrator */}
        {activeTab === 'orchestrator' && (
          <div className="animate-fade-in">
            <SwarmOrchestratorView 
              onSelectMatchForAnalysis={(req) => {
                setActiveTab('match');
                handleFormSubmit(req as AnalyzeRequest, false);
              }}
              onOpenTicketsView={() => setActiveTab('tickets')}
            />
          </div>
        )}

        {/* Tab 0.5: Gemma-Ledger Agent & Real-Time Decision Ledger */}
        {activeTab === 'ledger' && (
          <div className="animate-fade-in">
            <GemmaLedgerView
              onAnalyzeMatch={(home, away, liga) => {
                setActiveTab('match');
                handleFormSubmit(
                  {
                    home,
                    away,
                    liga: liga || 'SuperLiga România',
                    date: '2026-08-30 20:30',
                  },
                  false
                );
              }}
            />
          </div>
        )}

        {/* Tab 0.55: Auto-Pilot Cron Engine & Verificare Fapte */}
        {activeTab === 'autonomous' && (
          <div className="animate-fade-in">
            <AutonomousCronView />
          </div>
        )}

        {/* Tab 0.6: Revolut Bankroll & Kelly Criterion Auto-Execution Engine */}
        {activeTab === 'revolut' && (
          <div className="animate-fade-in">
            <RevolutBankrollView />
          </div>
        )}

        {/* Tab 1: Single Match Deep Swarm Analysis */}
        {activeTab === 'match' && (
          <div className="space-y-6 animate-fade-in">
            {/* Error Banner with Diagnostic Console */}
            {errorMsg && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 space-y-3 animate-fade-in shadow-xl">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 font-bold text-rose-300 text-xs uppercase tracking-wider">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                    <span>Eroare Analiză AI</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setErrorMsg(null)}
                    className="text-[10px] px-2 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 uppercase font-bold"
                  >
                    Închide
                  </button>
                </div>

                <p className="text-xs font-mono whitespace-pre-line text-rose-100/90 leading-relaxed bg-black/40 p-3 rounded border border-rose-500/20">
                  {errorMsg}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setIsSettingsOpen(true)}
                    className="px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 text-white font-bold uppercase tracking-wider flex items-center gap-1.5 border border-white/10"
                  >
                    <Server className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Verifică Setările 9router (Port 20128)</span>
                  </button>
                  {currentRequest && (
                    <button
                      type="button"
                      onClick={() => handleFormSubmit(currentRequest, true)}
                      className="px-3 py-1.5 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-bold uppercase tracking-wider flex items-center gap-1.5 border border-rose-500/30"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Reîncearcă</span>
                    </button>
                  )}
                </div>

                {rawError && (
                  <details className="text-[10px] text-white/40 pt-1">
                    <summary className="cursor-pointer text-white/60 font-mono flex items-center gap-1">
                      <Terminal className="w-3 h-3 text-white/40" /> Detalii tehnice consolă (Raw Stack)
                    </summary>
                    <pre className="mt-2 p-3 bg-black/80 rounded text-white/50 font-mono text-[9px] overflow-x-auto border border-white/10">
                      {rawError}
                    </pre>
                  </details>
                )}
              </div>
            )}

            {/* Top Grid: Match Input Form */}
            <MatchForm
              initialData={
                currentRequest || {
                  liga: searchParams.get('liga') || 'SuperLiga România',
                  home: searchParams.get('home') || 'FCSB',
                  away: searchParams.get('away') || 'CFR Cluj',
                  date: searchParams.get('date') || '2026-08-30 20:30',
                }
              }
              onSubmit={(req) => handleFormSubmit(req, false)}
              isLoading={isLoading}
            />

            {/* Live Swarm Progress Indicator */}
            <SwarmProgress isLoading={isLoading} />

            {/* Verdict Card Presentation */}
            {currentResult && currentRequest && !isLoading && (
              <VerdictCard
                request={currentRequest}
                verdict={currentResult}
                onSave={handleSaveCurrentAnalysis}
                isSaved={isCurrentSaved}
                onReAnalyze={(force) => handleFormSubmit(currentRequest, force ?? true)}
                onCompare={() => setActiveTab('compare')}
              />
            )}

            {/* Quick Live Accuracy & Win Rate Tracker Section in Dashboard */}
            <div className="pt-4">
              <AccuracyStatsView />
            </div>
          </div>
        )}

        {/* Tab 2: 3 Bilete pe Zi */}
        {activeTab === 'tickets' && (
          <div className="animate-fade-in">
            <DailyTicketsView />
          </div>
        )}

        {/* Tab 3: NotebookLM Brain Knowledge Vault */}
        {activeTab === 'knowledge' && (
          <div className="animate-fade-in">
            <KnowledgeVaultView />
          </div>
        )}

        {/* Tab 4: Long-Running Swarm Background Jobs */}
        {activeTab === 'jobs' && (
          <div className="animate-fade-in">
            <SwarmJobsView
              onTicketsGenerated={() => {
                // Optionally notify or prompt to switch to tickets tab
              }}
            />
          </div>
        )}

        {/* Tab 5: Accuracy & Historical Recharts Analytics */}
        {activeTab === 'analytics' && (
          <div className="animate-fade-in">
            <AccuracyStatsView />
          </div>
        )}

        {/* Tab 6: Side-by-Side Comparison of Saved Analyses */}
        {activeTab === 'compare' && (
          <div className="animate-fade-in">
            <CompareAnalysesView
              savedAnalyses={savedAnalyses}
              currentAnalysis={currentRequest && currentResult ? { request: currentRequest, result: currentResult } : null}
              onSelectForMainView={(item) => {
                handleSelectHistoryItem(item);
                setActiveTab('match');
              }}
              onOpenHistory={() => setIsHistoryOpen(true)}
            />
          </div>
        )}
        {activeTab === 'mcp' && (
          <div className="animate-fade-in">
            <McpAgentView />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800 bg-zinc-950 py-6 px-4 text-center text-xs text-zinc-400 space-y-1">
        <p className="font-bold text-zinc-300 uppercase tracking-wider text-xs">
          Analiza Sportivă AI • Centru de Comandă pentru Pariuri & Fotbal
        </p>
        <p className="text-[11px] font-mono text-zinc-500">
          Conexiune 9router ({routerUrl}) • Cache SQLite & JWT Auth • Superbet / Casa Pariurilor / Unibet
        </p>
      </footer>

      {/* Modals & Drawers */}
      <RouterConfigModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        routerUrl={routerUrl}
        apiKey={apiKey}
        model={model}
        onSave={handleSaveConfig}
        onTestPing={(u, k) => checkHealth(u, k)}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        savedItems={savedAnalyses}
        onSelect={handleSelectHistoryItem}
        onDelete={handleDeleteHistoryItem}
        onClearAll={handleClearAllHistory}
        onOpenCompare={() => setActiveTab('compare')}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => {
          setIsAuthOpen(false);
          fetchUserSavedAnalyses();
        }}
      />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#09090b] flex items-center justify-center text-white/40">
          <div className="flex items-center gap-3">
            <RefreshCw className="w-5 h-5 animate-spin text-emerald-400" />
            <span className="text-xs uppercase font-black tracking-widest text-white/60">Se încarcă Analiza Sportivă AI...</span>
          </div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

