'use client';

import React, { useState } from 'react';
import { SavedAnalysis } from '@/types/analysis';
import { X, Download, Printer, Send, MessageCircle, Copy, Check, FileText, Award, ShieldCheck, Flame } from 'lucide-react';
import { formatAnalysisToMarkdown } from '@/lib/data';

interface ExportPdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedItems: SavedAnalysis[];
}

export function ExportPdfModal({ isOpen, onClose, savedItems }: ExportPdfModalProps) {
  const [copied, setCopied] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(savedItems.map(item => item.id));

  if (!isOpen) return null;

  const toggleSelectAll = () => {
    if (selectedIds.length === savedItems.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(savedItems.map(item => item.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const filteredItems = savedItems.filter(item => selectedIds.includes(item.id));

  const generateReportText = () => {
    let text = `🎯 *RAPORT SWARM AI - CIUPEALA SIGURĂ & PARIURI DE VALOARE*\n`;
    text += `📅 Data: ${new Date().toLocaleDateString('ro-RO')} | Total Meciuri: ${filteredItems.length}\n`;
    text += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;

    filteredItems.forEach((item, idx) => {
      text += `${idx + 1}. *${item.request.home} vs ${item.request.away}* (${item.request.liga || 'Meci'})\n`;
      text += `   🏆 Verdict: *${item.result.verdictLabel || item.result.verdict}* (Încredere: ${item.result.confidence}%)\n`;
      if (item.request.stats?.bookmakerOdds) {
        text += `   🏢 Cotă: @${item.request.stats.bookmakerOdds.home || '-'} (${item.request.stats.bookmakerOdds.bookmaker || 'Casa'})\n`;
      }
      if (item.result.recommendedBets && item.result.recommendedBets.length > 0) {
        const b = item.result.recommendedBets[0];
        text += `   💡 Recomandare: ${b.market} ➔ ${b.selection} (@${b.oddsEstimate || '-'}) [Risc: ${b.riskLevel.toUpperCase()}]\n`;
      }
      text += `   📝 Sinteză: ${item.result.headline}\n`;
      text += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    });

    text += `\n🤖 Generat autonom de Swarm Orchestrator AI • NotebookLM`;
    return text;
  };

  const handleCopyText = () => {
    const text = generateReportText();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleShareTelegram = () => {
    const text = encodeURIComponent(generateReportText());
    window.open(`https://t.me/share/url?url=&text=${text}`, '_blank');
  };

  const handleShareWhatsapp = () => {
    const text = encodeURIComponent(generateReportText());
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-zinc-950 border border-zinc-800 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-900">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider text-white">
                Export Raport PDF & Distribuire Telegram / WhatsApp
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Selectează meciurile salvate pentru a genera un raport curat de tip &quot;Ciupeală Sigură&quot;.
              </p>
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

        {/* Selection & Controls Bar */}
        <div className="p-4 border-b border-zinc-800 bg-zinc-900/50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleSelectAll}
              className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
            >
              {selectedIds.length === savedItems.length ? 'Deselectează Tot' : 'Selectează Tot'}
            </button>
            <span className="text-xs text-zinc-500">|</span>
            <span className="text-xs text-zinc-300 font-mono">
              {selectedIds.length} din {savedItems.length} meciuri selectate
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrintPdf}
              disabled={selectedIds.length === 0}
              className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-40 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-400" />
              <span>Printează / PDF</span>
            </button>

            <button
              type="button"
              onClick={handleCopyText}
              disabled={selectedIds.length === 0}
              className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-40 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiat!' : 'Copiază Text'}</span>
            </button>
          </div>
        </div>

        {/* Content Preview & Selection List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {savedItems.length === 0 ? (
            <div className="text-center py-12 text-zinc-500 space-y-2">
              <Award className="w-8 h-8 text-zinc-700 mx-auto" />
              <p className="text-xs font-bold text-zinc-400 uppercase">Nicio analiză disponibilă pentru export</p>
            </div>
          ) : (
            savedItems.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => toggleSelectOne(item.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                    isSelected
                      ? 'bg-zinc-900 border-emerald-500/50 shadow-sm shadow-emerald-950/20'
                      : 'bg-zinc-950/60 border-zinc-800/80 opacity-60'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelectOne(item.id)}
                    className="mt-1 rounded border-zinc-700 text-emerald-500 focus:ring-emerald-500 bg-zinc-900 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono">
                      <span className="font-bold text-zinc-200">{item.request.liga || 'Meci'}</span>
                      <span>{new Date(item.savedAt).toLocaleDateString('ro-RO')}</span>
                    </div>
                    <h4 className="text-xs font-black uppercase text-white mt-1">
                      {item.request.home} vs {item.request.away}
                    </h4>
                    <p className="text-[11px] text-emerald-400 font-semibold mt-0.5">
                      Verdict: {item.result.verdictLabel || item.result.verdict} ({item.result.confidence}% încredere)
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-1 line-clamp-1 italic">
                      &ldquo;{item.result.headline}&rdquo;
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer / Social Share Actions */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-zinc-400">
            Formatat curat pentru grupuri de Telegram & WhatsApp (Ciupeală Sigură).
          </p>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleShareTelegram}
              disabled={selectedIds.length === 0}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-[#229ED9] hover:bg-[#1e89bd] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Telegram</span>
            </button>

            <button
              type="button"
              onClick={handleShareWhatsapp}
              disabled={selectedIds.length === 0}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-black text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-40 cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
