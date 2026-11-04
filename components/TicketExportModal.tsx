'use client';

import React, { useRef, useState } from 'react';
import { DailyTicket, TicketSelection } from '@/types/analysis';
import { X, Download, Copy, CheckCircle2, ShieldCheck, Flame, Zap } from 'lucide-react';
import * as htmlToImage from 'html-to-image';
import { QRCodeSVG } from 'qrcode.react';

interface TicketExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticket: DailyTicket | null;
}

export function TicketExportModal({ isOpen, onClose, ticket }: TicketExportModalProps) {
  const printRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  if (!isOpen || !ticket) return null;

  const handleDownload = async () => {
    if (!printRef.current) return;
    try {
      setIsExporting(true);
      // Generate image
      const dataUrl = await htmlToImage.toPng(printRef.current, {
        quality: 1,
        pixelRatio: 2, // High resolution
        backgroundColor: '#09090b', // zinc-950
      });

      const link = document.createElement('a');
      link.download = `FootballBet-AI-${ticket.title.replace(/\s+/g, '-')}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to export image', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopy = async () => {
    if (!printRef.current) return;
    try {
      setIsExporting(true);
      const dataUrl = await htmlToImage.toPng(printRef.current, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: '#09090b',
      });

      // Convert data URL to Blob
      const res = await fetch(dataUrl);
      const blob = await res.blob();

      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);

      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy image', err);
    } finally {
      setIsExporting(false);
    }
  };

  const appUrl = typeof window !== 'undefined' ? window.location.origin : 'https://footballbet.ai';

  const getTicketStyle = (type: string) => {
    switch (type) {
      case 'COTA_2_SIGURA':
        return {
          theme: 'emerald',
          gradient: 'from-emerald-500/20 to-zinc-950',
          border: 'border-emerald-500/30',
          text: 'text-emerald-400',
          bg: 'bg-emerald-500',
          icon: <ShieldCheck className="w-6 h-6 text-emerald-400" />
        };
      case 'SPECIALISTI_CORNERE_CARTONASE':
        return {
          theme: 'amber',
          gradient: 'from-amber-500/20 to-zinc-950',
          border: 'border-amber-500/30',
          text: 'text-amber-400',
          bg: 'bg-amber-500',
          icon: <Flame className="w-6 h-6 text-amber-400" />
        };
      case 'COTA_MARE_BOMBA':
      default:
        return {
          theme: 'indigo',
          gradient: 'from-indigo-500/20 to-zinc-950',
          border: 'border-indigo-500/30',
          text: 'text-indigo-400',
          bg: 'bg-indigo-500',
          icon: <Zap className="w-6 h-6 text-indigo-400" />
        };
    }
  };

  const style = getTicketStyle(ticket.type);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-lg w-full shadow-2xl relative my-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-zinc-800 text-zinc-400 hover:text-white transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6">
          <h2 className="text-xl font-black text-white mb-6">Export Bet Slip</h2>

          {/* The Bet Slip Container for Export */}
          <div className="overflow-hidden rounded-xl bg-zinc-950 border border-zinc-800 flex justify-center mb-6">
            <div
              ref={printRef}
              className={`w-full bg-zinc-950 flex flex-col relative ${isExporting ? 'scale-[1]' : ''}`}
              style={{ width: '400px', minHeight: '600px' }} // Fixed width for consistent export
            >
              {/* Header */}
              <div className={`p-6 bg-gradient-to-b ${style.gradient} border-b ${style.border}`}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-black/40 border ${style.border} ${style.text}`}>
                        FootballBet AI
                      </span>
                    </div>
                    <h3 className="text-xl font-black text-white">{ticket.title}</h3>
                  </div>
                  {style.icon}
                </div>

                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] text-zinc-400 uppercase tracking-wider mb-1">Recommended Pick</p>
                    <div className="flex items-baseline gap-2">
                      <span className={`text-3xl font-black ${style.text}`}>{ticket.totalOdds.toFixed(2)}</span>
                      <span className="text-xs text-zinc-300">@ {ticket.recommendedBookmaker}</span>
                    </div>
                  </div>
                </div>

                {/* Confidence Bar */}
                <div className="mt-4">
                  <div className="flex justify-between text-[10px] text-zinc-400 font-bold uppercase mb-1">
                    <span>AI Confidence</span>
                    <span className="text-white">{ticket.confidence}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${style.bg}`}
                      style={{ width: `${ticket.confidence}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Selections */}
              <div className="p-6 flex-1 flex flex-col gap-3">
                {ticket.selections.map((sel: TicketSelection, idx: number) => (
                  <div key={idx} className="p-3 bg-zinc-900 rounded-lg border border-zinc-800">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-[9px] text-zinc-500 uppercase font-bold">{sel.league}</span>
                        <p className="text-sm font-bold text-zinc-100 leading-tight mt-0.5">{sel.match}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-xs font-black ${style.text} bg-zinc-950 border ${style.border}`}>
                        {sel.odds.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-amber-400 font-semibold">{sel.selection}</span>
                    </div>
                  </div>
                ))}

                {/* Synthesis */}
                {ticket.analysisSynthesis && (
                  <div className="mt-2 p-3 bg-zinc-900/50 rounded-lg border border-zinc-800/50 text-xs text-zinc-400 italic">
                    &quot; {ticket.analysisSynthesis} &quot;
                  </div>
                )}
              </div>

              {/* Footer with QR */}
              <div className="p-6 mt-auto border-t border-zinc-900 bg-zinc-950 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-zinc-500 font-mono">
                    {new Date().toLocaleString('ro-RO')}
                  </p>
                  <p className="text-[10px] text-zinc-500 font-mono mt-1">
                    Generated by Swarm AI
                  </p>
                </div>
                <div className="bg-white p-1.5 rounded-lg">
                  <QRCodeSVG value={appUrl} size={48} />
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleDownload}
              disabled={isExporting}
              className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {isExporting ? 'Exporting...' : 'Download PNG'}
            </button>
            <button
              onClick={handleCopy}
              disabled={isExporting}
              className="flex-1 py-3 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {isCopied ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  {isExporting ? 'Copying...' : 'Copy to Clipboard'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
