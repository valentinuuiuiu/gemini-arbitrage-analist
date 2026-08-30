'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { GitMerge, Code2, RefreshCw, TerminalSquare, Copy, CheckCircle2 } from 'lucide-react';

interface McpSyncLog {
  id: string;
  timestamp: string;
  agentId: string;
  commitMessage: string;
  diffContent: string;
  status: string;
}

export default function McpAgentView() {
  const [logs, setLogs] = useState<McpSyncLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/mcp/sync');
      const json = await res.json();
      if (json.success) {
        setLogs(json.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const run = async () => {
      try {
        const res = await fetch('/api/mcp/sync');
        const json = await res.json();
        if (isMounted && json.success) {
          setLogs(json.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    run();
    return () => {
      isMounted = false;
    };
  }, []);

  const [mcpWebhookUrl, setMcpWebhookUrl] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      queueMicrotask(() => {
        setMcpWebhookUrl(`${window.location.origin}/api/mcp/sync`);
      });
    }
  }, []);
  const exampleCurl = `curl -X POST ${mcpWebhookUrl} \\
  -H "Content-Type: application/json" \\
  -d '{"agentId": "VSCode MCP", "commitMessage": "Update core logic", "diffContent": "+ added new features"}'`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(exampleCurl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2 uppercase tracking-wider">
            <TerminalSquare className="w-6 h-6 text-fuchsia-500" />
            MCP & VSCode Agent Sync
          </h2>
          <p className="text-zinc-400 text-sm mt-1">
            Recepționează context și modificări de la agenții locali (GitHub Copilot, Cursor, Ollama MCP).
          </p>
        </div>
        <button
          onClick={fetchLogs}
          disabled={loading}
          className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-md"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Sincronizări
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="p-5 bg-zinc-900/80 border border-fuchsia-500/20 rounded-2xl shadow-xl shadow-fuchsia-900/10">
            <h3 className="text-sm font-bold text-fuchsia-400 flex items-center gap-2 mb-3">
              <Code2 className="w-4 h-4" />
              Conectare Agent Local
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed mb-4">
              Poți configura un tool în agentul tău MCP local care să trimită POST la acest endpoint ori de câte ori face o modificare sau generează context important.
            </p>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">MCP Webhook Endpoint</label>
              <input 
                type="text" 
                readOnly 
                value={mcpWebhookUrl} 
                className="w-full bg-black/50 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-300 font-mono focus:outline-none"
              />
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Exemplu cURL (Testare)</label>
                <button onClick={copyToClipboard} className="text-zinc-400 hover:text-white transition-colors" title="Copiază comanda">
                  {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <div className="bg-black/80 rounded-lg border border-zinc-800 p-3 overflow-x-auto">
                <pre className="text-[10px] text-fuchsia-300 font-mono leading-relaxed">{exampleCurl}</pre>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-5 shadow-lg min-h-[400px]">
            <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2 mb-4">
              <GitMerge className="w-4 h-4 text-zinc-400" />
              Registru Sincronizări
            </h3>
            
            {loading && logs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-zinc-500 space-y-2">
                <RefreshCw className="w-6 h-6 animate-spin text-zinc-600" />
                <span className="text-xs">Se încarcă log-urile MCP...</span>
              </div>
            ) : logs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-zinc-500 space-y-2">
                <TerminalSquare className="w-8 h-8 text-zinc-700" />
                <span className="text-xs text-center px-6">Niciun payload MCP recepționat încă.<br/>Aștept sincronizări de la VSCode...</span>
              </div>
            ) : (
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                {logs.map(log => (
                  <div key={log.id} className="bg-black/40 border border-zinc-800 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20">
                          {log.agentId}
                        </span>
                        <span className="text-xs font-bold text-zinc-200">{log.commitMessage}</span>
                      </div>
                      <span className="text-[10px] text-zinc-500 font-mono">
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>
                    
                    <div className="bg-zinc-950 rounded-lg p-3 border border-zinc-800/80 overflow-x-auto">
                      <pre className="text-[11px] font-mono leading-relaxed text-emerald-400/90 whitespace-pre-wrap">
                        {log.diffContent}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
