'use client';

import React, { useState } from 'react';
import { X, Server, CheckCircle2, AlertCircle, RefreshCw, Cpu, Key, Globe, Terminal } from 'lucide-react';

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

  const handleSave = () => {
    onSave({ url, apiKey, model });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0f172a] border border-slate-700/80 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Configurare 9router Gateway</h2>
              <p className="text-xs text-slate-400">Poarta OpenAI-compatible locală (Port 20128)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 overflow-y-auto text-sm">
          {/* Info Banner */}
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs text-slate-300 leading-relaxed space-y-1">
            <p className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              Arhitectură Agentic Zero-Cost
            </p>
            <p>
              Aplicația trimite cererile de analiză către gateway-ul tău local 9router (standard OpenAI format <code className="text-emerald-300 font-mono">/v1/chat/completions</code>).
            </p>
          </div>

          {/* Router URL Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              URL Endpoint 9router:
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="http://localhost:20128"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900/90 border border-slate-700 text-slate-100 font-mono text-xs focus:outline-none focus:border-emerald-500 transition-colors"
            />
            <p className="text-[11px] text-slate-400">
              Default: <code className="text-slate-300">http://localhost:20128</code> (sau IP rețea locală dacă rulezi de pe alt device)
            </p>
          </div>

          {/* Model Selection */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              Model AI (9router / GitHub Models):
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="gh/gpt-4o-mini"
                className="flex-1 px-3.5 py-2.5 rounded-lg bg-slate-900/90 border border-slate-700 text-slate-100 font-mono text-xs focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {['gh/gpt-4o-mini', 'gh/gpt-4o', 'gh/claude-3-5-haiku', 'gpt-4o-mini'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModel(m)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono border transition-all ${
                    model === m
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* API Key */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-amber-400" />
              Cheie API 9router (opțional dacă e local fără parolă):
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-9router (sau lasă gol)"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900/90 border border-slate-700 text-slate-100 font-mono text-xs focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Test Status Box */}
          {testResult && (
            <div
              className={`p-3.5 rounded-xl border text-xs space-y-1.5 transition-all ${
                testResult.status === 'online'
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                  : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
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
                <div className="font-mono text-[11px] opacity-90 break-words bg-black/40 p-2 rounded">
                  {testResult.error}
                </div>
              )}
              {testResult.models && testResult.models.length > 0 && (
                <div className="text-[11px] text-slate-300">
                  Modele disponibile: {testResult.models.slice(0, 4).join(', ')}
                  {testResult.models.length > 4 && ` (+ încă ${testResult.models.length - 4})`}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/60 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleTest}
            disabled={isTesting}
            className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
            {isTesting ? 'Se testează...' : 'Test Conexiune (Ping)'}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 text-xs font-semibold transition-colors"
            >
              Anulează
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-all shadow-lg shadow-emerald-500/20"
            >
              Salvează Configurația
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
