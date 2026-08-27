'use client';

import React, { useState } from 'react';
import { X, Server, CheckCircle2, AlertCircle, RefreshCw, Cpu, Key, Globe, Database } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface RouterConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  routerUrl: string;
  apiKey: string;
  model: string;
  onSave: (config: { url: string; apiKey: string; model: string }) => void;
  onTestPing: (url: string, key: string) => Promise<{ status: string; pingMs?: number; error?: string; models?: string[] }>;
}

export function RouterConfigModal({
  isOpen,
  onClose,
  routerUrl: initialUrl,
  apiKey: initialKey,
  model: initialModel,
  onSave,
  onTestPing,
}: RouterConfigModalProps) {
  const { user, updateSettings } = useAuth();
  const [url, setUrl] = useState(initialUrl || 'http://localhost:20128');
  const [apiKey, setApiKey] = useState(initialKey || '');
  const [model, setModel] = useState(initialModel || 'gh/gpt-4o-mini');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ status: string; pingMs?: number; error?: string; models?: string[] } | null>(null);

  if (!isOpen) return null;

  const handleTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await onTestPing(url, apiKey);
      setTestResult(res);
    } catch (err: unknown) {
      setTestResult({
        status: 'offline',
        error: (err as Error).message || 'Eroare la testarea conexiunii',
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = async () => {
    onSave({ url, apiKey, model });
    if (user) {
      await updateSettings({
        routerUrl: url,
        apiKey,
        model,
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-950">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-emerald-500 rounded flex items-center justify-center text-zinc-950 font-black text-xs shadow-sm">
              <Server className="w-4 h-4 text-zinc-950" />
            </div>
            <div>
              <h2 className="text-xs font-black uppercase tracking-wider text-white">Configurare 9router Gateway</h2>
              <p className="text-[10px] text-emerald-400 font-mono uppercase tracking-wider">Poarta OpenAI Locală • Port 20128</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto text-xs">
          {/* Info Banner */}
          <div className="p-3.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 leading-relaxed space-y-1.5">
            <p className="font-bold text-white uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              Arhitectură Agentic & Caching SQLite
            </p>
            <p className="text-zinc-400 text-xs">
              Aplicația trimite cererile de analiză către gateway-ul tău local 9router (standard OpenAI <code className="text-emerald-300 font-mono">/v1/chat/completions</code>).
            </p>
            {user && (
              <span className="block pt-1 text-emerald-400 font-mono text-[11px] flex items-center gap-1">
                <Database className="w-3 h-3" /> Sincronizare automată în profilul SQLite ({user.email})
              </span>
            )}
          </div>

          {/* Router URL Input */}
          <div className="space-y-1.5">
            <label className="text-xs uppercase font-bold text-zinc-300 tracking-wider flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              URL Endpoint 9router:
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="http://localhost:20128"
              className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white font-mono text-xs focus:border-emerald-500 focus:outline-none transition-colors"
            />
            <p className="text-[11px] text-zinc-400 font-mono">
              Implicit: <code className="text-emerald-400">http://localhost:20128</code>
            </p>
          </div>

          {/* Model Selection */}
          <div className="space-y-1.5">
            <label className="text-xs uppercase font-bold text-zinc-300 tracking-wider flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              Model AI (9router / GitHub Models):
            </label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="gh/gpt-4o-mini"
              className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white font-mono text-xs focus:border-emerald-500 focus:outline-none transition-colors"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {['gh/gpt-4o-mini', 'gh/gpt-4o', 'gh/claude-3-5-haiku', 'gpt-4o-mini'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModel(m)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-mono border transition-colors cursor-pointer ${
                    model === m
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* API Key */}
          <div className="space-y-1.5">
            <label className="text-xs uppercase font-bold text-zinc-300 tracking-wider flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-amber-400" />
              Cheie API 9router (opțional dacă e local fără token):
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-9router (sau lasă gol)"
              className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white font-mono text-xs focus:border-emerald-500 focus:outline-none transition-colors"
            />
          </div>

          {/* Test Status Box */}
          {testResult && (
            <div
              className={`p-3.5 rounded-lg border text-xs space-y-1.5 ${
                testResult.status === 'online'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-xs">
                {testResult.status === 'online' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                )}
                <span>
                  {testResult.status === 'online'
                    ? `9router este ACTIV (${testResult.pingMs}ms ping)`
                    : '9router nu răspunde'}
                </span>
              </div>
              {testResult.error && (
                <div className="font-mono text-xs opacity-90 break-words bg-zinc-950 p-2.5 rounded border border-rose-500/20">
                  {testResult.error}
                </div>
              )}
              {testResult.models && testResult.models.length > 0 && (
                <div className="text-[11px] text-zinc-300 font-mono">
                  Modele disponibile: {testResult.models.slice(0, 4).join(', ')}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 border-t border-zinc-800 bg-zinc-950 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleTest}
            disabled={isTesting}
            className="px-3.5 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
            {isTesting ? 'Se testează...' : 'Test Conexiune'}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 rounded-lg text-zinc-400 hover:text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Anulează
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
            >
              Salvează
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

