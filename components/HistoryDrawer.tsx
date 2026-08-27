'use client';

import React, { useState } from 'react';
import { SavedAnalysis } from '@/types/analysis';
import { X, Search, Trash2, Calendar, Award, ArrowRight, Download, Upload, Copy, Check } from 'lucide-react';
import { formatAnalysisToMarkdown } from '@/lib/data';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedItems: SavedAnalysis[];
  onSelect: (item: SavedAnalysis) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryDrawer({
  isOpen,
  onClose,
  savedItems,
  onSelect,
  onDelete,
  onClearAll,
}: HistoryDrawerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const filtered = savedItems.filter(
    (item) =>
      item.request.home.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.request.away.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.request.liga.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.result.verdictLabel.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCopy = (e: React.MouseEvent, item: SavedAnalysis) => {
    e.stopPropagation();
    const md = formatAnalysisToMarkdown(item.request, item.result);
    navigator.clipboard.writeText(md);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(savedItems, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `analize-sportive-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0b1322] border-l border-slate-800 w-full max-w-md h-full flex flex-col shadow-2xl overflow-hidden">
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span>📋 Istoric Analize Salvate</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono">
                {savedItems.length}
              </span>
            </h2>
            <p className="text-xs text-slate-400">Meciurile stocate local în browser</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Actions Bar */}
        <div className="p-4 border-b border-slate-800/80 space-y-3 bg-slate-950/40">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Caută echipă, ligă, verdict..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between text-xs">
            <button
              onClick={handleExportJson}
              disabled={savedItems.length === 0}
              className="text-slate-400 hover:text-emerald-400 flex items-center gap-1 transition-colors disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportă JSON</span>
            </button>

            {savedItems.length > 0 && (
              <button
                onClick={onClearAll}
                className="text-slate-400 hover:text-rose-400 flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Șterge tot</span>
              </button>
            )}
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtered.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400 space-y-2">
              <Award className="w-10 h-10 text-slate-600 stroke-[1.5]" />
              <p className="text-sm font-medium">Nicio analiză salvată</p>
              <p className="text-xs text-slate-500 max-w-xs">
                Generează o analiză din formularul principal și apasă butonul &ldquo;Salvează&rdquo; pentru a o păstra aici.
              </p>
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  onSelect(item);
                  onClose();
                }}
                className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-850 cursor-pointer transition-all space-y-2 group shadow-sm"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                  <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    {item.request.liga || 'Meci'}
                  </span>
                  <span>{new Date(item.savedAt).toLocaleDateString('ro-RO')}</span>
                </div>

                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                    {item.request.home} vs {item.request.away}
                  </h4>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                  <span className="text-xs font-bold text-emerald-400">
                    {item.result.verdictLabel || item.result.verdict} ({item.result.confidence}%)
                  </span>

                  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={(e) => handleCopy(e, item)}
                      className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      title="Copiază Markdown"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      onClick={() => onDelete(item.id)}
                      className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                      title="Șterge din istoric"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
