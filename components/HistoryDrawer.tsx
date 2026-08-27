'use client';

import React, { useState } from 'react';
import { SavedAnalysis } from '@/types/analysis';
import { X, Search, Trash2, Award, ArrowRight, Download, Copy, Check, Database, Scale, FileText, Send } from 'lucide-react';
import { formatAnalysisToMarkdown } from '@/lib/data';
import { useAuth } from '@/context/AuthContext';
import { ExportPdfModal } from './ExportPdfModal';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedItems: SavedAnalysis[];
  onSelect: (item: SavedAnalysis) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onOpenCompare?: () => void;
}

export function HistoryDrawer({
  isOpen,
  onClose,
  savedItems,
  onSelect,
  onDelete,
  onClearAll,
  onOpenCompare,
}: HistoryDrawerProps) {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showPdfModal, setShowPdfModal] = useState(false);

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
    <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm">
      <div className="bg-zinc-950 border-l border-zinc-800 w-full max-w-md h-full flex flex-col shadow-2xl overflow-hidden">
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-900">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-black uppercase tracking-wider text-white">
                Istoric Analize Meciuri
              </h2>
              <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold border border-emerald-500/30">
                {savedItems.length}
              </span>
            </div>
            <p className="text-[10px] text-zinc-400 font-mono mt-0.5 uppercase tracking-wider flex items-center gap-1">
              <Database className="w-3 h-3 text-emerald-400" />
              {user ? `Cont SQLite (${user.name})` : 'Stocare Locală Browser'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Actions Bar */}
        <div className="p-4 border-b border-zinc-800 space-y-3 bg-zinc-900/50">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Caută echipă, ligă, verdict..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleExportJson}
                disabled={savedItems.length === 0}
                className="text-zinc-400 hover:text-emerald-400 flex items-center gap-1.5 transition-colors disabled:opacity-40 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>JSON</span>
              </button>

              <button
                type="button"
                onClick={() => setShowPdfModal(true)}
                disabled={savedItems.length === 0}
                className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 transition-colors disabled:opacity-40 cursor-pointer"
                title="Export PDF & Distribuire Telegram / WhatsApp"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>PDF / Social</span>
              </button>

              {onOpenCompare && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCompare();
                  }}
                  className="text-amber-400 hover:text-amber-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Compară 2 meciuri side-by-side"
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>Compară</span>
                </button>
              )}
            </div>

            {savedItems.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="text-zinc-400 hover:text-rose-400 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Șterge tot</span>
              </button>
            )}
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-zinc-500 space-y-2">
              <Award className="w-8 h-8 text-zinc-700 stroke-[1.5]" />
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">Nicio analiză salvată</p>
              <p className="text-[11px] text-zinc-500 max-w-xs leading-relaxed">
                Generează o analiză și apasă &ldquo;Salvează&rdquo; pentru a o păstra în baza de date SQLite.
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
                className="p-3.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 hover:bg-zinc-850 cursor-pointer transition-colors space-y-2 group"
              >
                <div className="flex items-center justify-between text-[10px] text-zinc-400 font-mono uppercase">
                  <span className="px-2 py-0.5 rounded bg-zinc-950 text-zinc-300 font-bold border border-zinc-800">
                    {item.request.liga || 'Meci'}
                  </span>
                  <span>{new Date(item.savedAt).toLocaleDateString('ro-RO')}</span>
                </div>

                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase text-white group-hover:text-emerald-400 transition-colors">
                    {item.request.home} vs {item.request.away}
                  </h4>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
                  <span className="text-[11px] font-bold text-emerald-400 uppercase">
                    {item.result.verdictLabel || item.result.verdict} ({item.result.confidence}%)
                  </span>

                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={(e) => handleCopy(e, item)}
                      className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                      title="Copiază Markdown"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      className="p-1.5 rounded-md text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 transition-colors cursor-pointer"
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

      <ExportPdfModal
        isOpen={showPdfModal}
        onClose={() => setShowPdfModal(false)}
        savedItems={savedItems}
      />
    </div>
  );
}

