'use client';

import React, { Suspense, useEffect, useState, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { AnalyzeRequest, AnalysisVerdict, SavedAnalysis } from '@/types/analysis';
import { Navbar } from '@/components/Navbar';
import { MatchForm } from '@/components/MatchForm';
import { SwarmProgress } from '@/components/SwarmProgress';
import { VerdictCard } from '@/components/VerdictCard';
import { RouterConfigModal } from '@/components/RouterConfigModal';
import { HistoryDrawer } from '@/components/HistoryDrawer';
import { AlertCircle, RefreshCw, Server, Terminal, ShieldAlert, Cpu } from 'lucide-react';

function DashboardContent() {
  const searchParams = useSearchParams();

  // Lazy initialize router config state from localStorage
  const [routerUrl, setRouterUrl] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('analysis_router_config');
        if (saved) return JSON.parse(saved).url || 'http://localhost:20128';
      } catch {
        // ignore
      }
    }
    return 'http://localhost:20128';
  });

  const [apiKey, setApiKey] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('analysis_router_config');
        if (saved) return JSON.parse(saved).apiKey || '';
      } catch {
        // ignore
      }
    }
    return '';
  });

  const [model, setModel] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('analysis_router_config');
        if (saved) return JSON.parse(saved).model || 'gh/gpt-4o-mini';
      } catch {
        // ignore
      }
    }
    return 'gh/gpt-4o-mini';
  });

  const [routerStatus, setRouterStatus] = useState<'online' | 'offline' | 'checking'>('checking');
  const [pingMs, setPingMs] = useState<number | undefined>(undefined);

  // Modals state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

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

  // Saved analyses state with lazy init
  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysis[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedHistory = localStorage.getItem('analysis_saved_matches');
        if (savedHistory) return JSON.parse(savedHistory);
      } catch {
        // ignore
      }
    }
    return [];
  });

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
      const data = await res.json();
      if (data.status === 'online') {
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
      .then((res) => res.json())
      .then((data) => {
        if (!isMounted) return;
        if (data.status === 'online') {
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

  const handleFormSubmit = async (requestData: AnalyzeRequest) => {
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
          customRouterConfig: {
            url: routerUrl,
            apiKey,
            model,
          },
        }),
      });

      const json = await res.json();

      if (json.success && json.data) {
        setCurrentResult(json.data);
      } else {
        setErrorMsg(json.error || 'A apărut o eroare la generarea analizei.');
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

  const handleSaveCurrentAnalysis = () => {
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

  const handleDeleteHistoryItem = (id: string) => {
    const updated = savedAnalyses.filter((item) => item.id !== id);
    setSavedAnalyses(updated);
    localStorage.setItem('analysis_saved_matches', JSON.stringify(updated));
  };

  const handleClearAllHistory = () => {
    if (window.confirm('Sigur vrei să ștergi toate meciurile salvate din istoric?')) {
      setSavedAnalyses([]);
      localStorage.removeItem('analysis_saved_matches');
    }
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col selection:bg-emerald-500 selection:text-slate-950">
      {/* Topbar */}
      <Navbar
        routerStatus={routerStatus}
        pingMs={pingMs}
        model={model}
        routerUrl={routerUrl}
        historyCount={savedAnalyses.length}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onRefreshHealth={() => checkHealth()}
      />

      {/* Main Content Dashboard */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Error Banner with Professional Diagnostic Console */}
        {errorMsg && (
          <div className="p-5 rounded-2xl bg-rose-950/30 border border-rose-500/40 text-rose-200 space-y-3 animate-fade-in shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 font-bold text-rose-300">
                <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
                <span>Eroare Analiză AI</span>
              </div>
              <button
                onClick={() => setErrorMsg(null)}
                className="text-xs px-2.5 py-1 rounded bg-rose-900/50 hover:bg-rose-800 text-rose-200"
              >
                Închide
              </button>
            </div>

            <p className="text-sm font-mono whitespace-pre-line text-rose-100/90 leading-relaxed bg-black/40 p-3 rounded-xl border border-rose-500/20">
              {errorMsg}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center gap-1.5 border border-slate-700"
              >
                <Server className="w-3.5 h-3.5 text-emerald-400" />
                <span>Verifică Setările 9router (Port 20128)</span>
              </button>
              {currentRequest && (
                <button
                  onClick={() => handleFormSubmit(currentRequest)}
                  className="px-3 py-1.5 rounded-lg bg-rose-600/30 hover:bg-rose-600/50 text-rose-200 font-semibold flex items-center gap-1.5 border border-rose-500/40"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reîncearcă</span>
                </button>
              )}
            </div>

            {rawError && (
              <details className="text-[11px] text-slate-400 pt-1">
                <summary className="cursor-pointer text-slate-300 font-mono flex items-center gap-1">
                  <Terminal className="w-3 h-3 text-slate-400" /> Detalii tehnice consolă (Raw Stack)
                </summary>
                <pre className="mt-2 p-3 bg-black/80 rounded-lg text-slate-400 font-mono text-[10px] overflow-x-auto border border-slate-800">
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
          onSubmit={handleFormSubmit}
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
            onReAnalyze={() => handleFormSubmit(currentRequest)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-[#090d16] py-6 px-4 text-center text-xs text-slate-500 space-y-1">
        <p className="font-semibold text-slate-400">
          Analiza Sportivă AI • Centru de Comandă pentru Pariuri & Fotbal
        </p>
        <p className="text-[11px]">
          Conexiune 9router ({routerUrl}) • Modele gh/gpt-4o-mini & OpenAI Compatible • Superbet / Casa Pariurilor / Unibet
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
      />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#070b14] flex items-center justify-center text-slate-400">
          <div className="flex items-center gap-3">
            <RefreshCw className="w-5 h-5 animate-spin text-emerald-400" />
            <span>Se încarcă Analiza Sportivă AI...</span>
          </div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
