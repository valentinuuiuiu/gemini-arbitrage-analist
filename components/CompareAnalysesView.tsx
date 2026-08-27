'use client';

import React, { useState, useMemo } from 'react';
import { SavedAnalysis, AnalysisVerdict } from '@/types/analysis';
import {
  Scale,
  ArrowLeftRight,
  TrendingUp,
  ShieldCheck,
  Award,
  AlertTriangle,
  Flame,
  Brain,
  Layers,
  Activity,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  ExternalLink,
  ChevronDown,
  Sparkles,
  Info,
  Calendar,
  BarChart2,
} from 'lucide-react';

interface CompareAnalysesViewProps {
  savedAnalyses: SavedAnalysis[];
  currentAnalysis?: {
    request: SavedAnalysis['request'];
    result: AnalysisVerdict;
  } | null;
  onSelectForMainView?: (analysis: SavedAnalysis) => void;
  onOpenHistory?: () => void;
}

// Built-in demo matches in case the user has fewer than 2 saved analyses
const DEMO_SAVED_ANALYSES: SavedAnalysis[] = [
  {
    id: 'demo-fcsb-cfr',
    savedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    request: {
      liga: 'SuperLiga România',
      home: 'FCSB',
      away: 'CFR Cluj',
      date: '2026-08-28 20:30',
      note: 'Derby de titlu. Superbet oferă marjă excelentă pe cornere FCSB.',
      stats: {
        homeForm: 'W-W-W-D-W',
        awayForm: 'D-W-L-W-D',
        homeXG: '1.92',
        awayXG: '1.15',
        injuries: 'FCSB: Lot complet. CFR: Tachtsidis incert.',
        h2h: 'FCSB a câștigat 3 din ultimele 5 dueluri directe pe Arena Națională.',
        bookmakerOdds: {
          home: '1.95',
          draw: '3.40',
          away: '3.90',
          bookmaker: 'Superbet',
        },
      },
    },
    result: {
      verdict: 'HOME_WIN',
      verdictLabel: 'Victorie Gazde (1) & Peste 3.5 Cornere',
      headline: 'Presiune ofensivă pe flancuri și eficiență xG superioară pentru FCSB',
      confidence: 84,
      prob: {
        home: 56,
        draw: 26,
        away: 18,
      },
      recommendedBets: [
        {
          market: '1X2 & Șansă Dublă',
          selection: '1 Solist (FCSB)',
          oddsEstimate: '1.95',
          reasoning: 'Media xG acasă de 1.92 și forța pe benzi cu Olaru & Oct. Popescu.',
          riskLevel: 'medium',
        },
        {
          market: 'Cornere Echipă',
          selection: 'Peste 3.5 Cornere FCSB',
          oddsEstimate: '1.68',
          reasoning: 'FCSB forțează o medie de 6.4 cornere pe teren propriu în derby-uri.',
          riskLevel: 'low',
        },
      ],
      edge: 'Cota de 1.68 la Superbet pe 3.5+ cornere FCSB oferă +14% valoare matematică estimată.',
      rationale: {
        dataAnalysis: 'xG 1.92 vs 1.15, dominare la șuturi cadrate (6.4 vs 3.2 pe meci). Forma ultimelor 5 meciuri arată 4 victorii FCSB.',
        tacticalAnalysis: 'Sistem 4-3-3 cu tranziții ultra-rapide și urcări continue ale fundașilor laterali (Risto Radunovic / Crețu), forțând centrări și cornere.',
        psychoPhysical: 'Moral excelent după victoria europeană. CFR vine după deplasare grea și arată oboseală în linia mediană în repriza secundă.',
        synthesis: 'FCSB are toate pârghiile tactice și fizice să controleze meciul. Recomandare fermă pe 1 solist cu acoperire pe cornere.',
      },
      warnings: [
        'CFR Cluj este periculoasă la fazele fixe (Bîrligea / Muhar).',
        'Arbitru strict: Posibil număr ridicat de cartonașe în primele 30 de minute.',
      ],
      missingData: ['Raportul meteo exact la ora jocului'],
      modelUsed: 'DeepSeek-V3 / Qwen-2.5 Swarm',
      generatedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    },
  },
  {
    id: 'demo-rapid-dinamo',
    savedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    request: {
      liga: 'SuperLiga România',
      home: 'Rapid București',
      away: 'Dinamo București',
      date: '2026-08-29 21:00',
      note: 'Derby bucureștean tensionat în Giulești.',
      stats: {
        homeForm: 'D-W-L-D-W',
        awayForm: 'W-D-W-L-D',
        homeXG: '1.45',
        awayXG: '1.38',
        injuries: 'Rapid: Emmers absent. Dinamo: Boateng suspendat.',
        h2h: 'Ultimul meci direct s-a încheiat 1-1 cu 7 cartonașe galbene.',
        bookmakerOdds: {
          home: '2.10',
          draw: '3.25',
          away: '3.50',
          bookmaker: 'Casa Pariurilor',
        },
      },
    },
    result: {
      verdict: 'OVER_GOALS',
      verdictLabel: 'Ambele Marchează (GG) & Peste 4.5 Cartonașe',
      headline: 'Ritm intens în Giulești cu vulnerabilități defensive de ambele părți',
      confidence: 78,
      prob: {
        home: 44,
        draw: 31,
        away: 25,
      },
      recommendedBets: [
        {
          market: 'Cartonașe & Arbitru',
          selection: 'Peste 4.5 Cartonașe Galbene (Arbitru Kovacs)',
          oddsEstimate: '1.82',
          reasoning: 'Derby cu miză emoțională uriașă și arbitru cu medie de 5.4 cartonașe.',
          riskLevel: 'low',
        },
        {
          market: 'Ambele Echipe Marchează',
          selection: 'GG (Ambele înscriu)',
          oddsEstimate: '1.85',
          reasoning: 'Ambele echipe au primit gol în 4 din ultimele 5 etape disputate.',
          riskLevel: 'medium',
        },
      ],
      edge: 'Casa Pariurilor a subestimat linia de cartonașe la 4.5 în loc de 5.5.',
      rationale: {
        dataAnalysis: 'Echipe echilibrate statistic: Rapid xG 1.45 vs Dinamo xG 1.38. Tendință clară de faulturi repetate la mijlocul terenului.',
        tacticalAnalysis: 'Rapid mizează pe presing avansat în Giulești, dar lasă spații mari în spatele liniei de fund. Dinamo ripostează pe contre.',
        psychoPhysical: 'Tensiune maximă din tribune. Jucătorii tineri sunt predispuși la greșeli disciplinare timpurii.',
        synthesis: 'Meci impredictibil pe 1X2, însă cu o certitudine matematică ridicată pe piețele de cartonașe și goluri ambele părți.',
      },
      warnings: [
        'Meci cu volatilitate mare de rezultat final 1X2.',
        'Teren posibil alunecos dacă plouă înainte de meci.',
      ],
      missingData: ['Formația oficială cu 1 oră înainte de start'],
      modelUsed: 'DeepSeek-R1 Swarm Synthesizer',
      generatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    },
  },
];

export function CompareAnalysesView({
  savedAnalyses,
  currentAnalysis,
  onSelectForMainView,
  onOpenHistory,
}: CompareAnalysesViewProps) {
  // Combine user saved analyses with current active analysis (if not already included) and fallback demo items
  const allAvailableItems = useMemo(() => {
    const list: SavedAnalysis[] = [...savedAnalyses];

    // If current analysis exists and is not in list, prepend as temporary saved item
    if (currentAnalysis && currentAnalysis.request && currentAnalysis.result) {
      const alreadyPresent = list.some(
        (a) =>
          a.request.home === currentAnalysis.request.home &&
          a.request.away === currentAnalysis.request.away
      );
      if (!alreadyPresent) {
        list.unshift({
          id: 'current-live-analysis',
          savedAt: new Date().toISOString(),
          request: currentAnalysis.request,
          result: currentAnalysis.result,
        });
      }
    }

    // If still less than 2 items, append demo items for comparison demonstration
    if (list.length < 2) {
      for (const demo of DEMO_SAVED_ANALYSES) {
        if (!list.some((item) => item.request.home === demo.request.home && item.request.away === demo.request.away)) {
          list.push(demo);
        }
      }
    }

    return list;
  }, [savedAnalyses, currentAnalysis]);

  // Selected item IDs
  const [selectedIdA, setSelectedIdA] = useState<string>(() => {
    return allAvailableItems[0]?.id || '';
  });

  const [selectedIdB, setSelectedIdB] = useState<string>(() => {
    return allAvailableItems[1]?.id || allAvailableItems[0]?.id || '';
  });

  const [copiedId, setCopiedId] = useState<'A' | 'B' | 'ALL' | null>(null);
  const [activeSection, setActiveSection] = useState<'ALL' | 'VERDICT' | 'STATS' | 'RATIONALE' | 'RISKS'>('ALL');

  // Resolve actual items
  const itemA = useMemo(
    () => allAvailableItems.find((item) => item.id === selectedIdA) || allAvailableItems[0] || null,
    [allAvailableItems, selectedIdA]
  );

  const itemB = useMemo(
    () => allAvailableItems.find((item) => item.id === selectedIdB) || allAvailableItems[1] || allAvailableItems[0] || null,
    [allAvailableItems, selectedIdB]
  );

  const handleSwap = () => {
    const temp = selectedIdA;
    setSelectedIdA(selectedIdB);
    setSelectedIdB(temp);
  };

  const handleCopyComparisonMarkdown = () => {
    if (!itemA || !itemB) return;
    const md = `# COMPARAȚIE ANALIZE SPORTIVE AI\n\n` +
      `## 1. ${itemA.request.home} vs ${itemA.request.away} (${itemA.request.liga})\n` +
      `- **Verdict**: ${itemA.result.verdictLabel || itemA.result.verdict} (Încredere: ${itemA.result.confidence}%)\n` +
      `- **Probabilități**: 1 (${itemA.result.prob.home}%) | X (${itemA.result.prob.draw}%) | 2 (${itemA.result.prob.away}%)\n` +
      `- **Pariu Principal**: ${itemA.result.recommendedBets?.[0]?.selection || 'N/A'} @${itemA.result.recommendedBets?.[0]?.oddsEstimate || '1.70'}\n` +
      `- **Valoare Găsită (Edge)**: ${itemA.result.edge || 'N/A'}\n\n` +
      `## 2. ${itemB.request.home} vs ${itemB.request.away} (${itemB.request.liga})\n` +
      `- **Verdict**: ${itemB.result.verdictLabel || itemB.result.verdict} (Încredere: ${itemB.result.confidence}%)\n` +
      `- **Probabilități**: 1 (${itemB.result.prob.home}%) | X (${itemB.result.prob.draw}%) | 2 (${itemB.result.prob.away}%)\n` +
      `- **Pariu Principal**: ${itemB.result.recommendedBets?.[0]?.selection || 'N/A'} @${itemB.result.recommendedBets?.[0]?.oddsEstimate || '1.70'}\n` +
      `- **Valoare Găsită (Edge)**: ${itemB.result.edge || 'N/A'}\n`;

    navigator.clipboard.writeText(md);
    setCopiedId('ALL');
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div id="compare-analyses-section" className="w-full space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-zinc-900 via-zinc-900/80 to-zinc-950 border border-zinc-800 backdrop-blur-md shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
                Comparare Side-by-Side a Analizelor
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  {allAvailableItems.length} Meciuri Disponibile
                </span>
              </h2>
              <p className="text-xs text-zinc-400">
                Compară doi parametri tactici, nivelul de încredere, cotele recomandate și marjele caselor de pariuri.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyComparisonMarkdown}
            className="px-3.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
            title="Copiază sinteza comparativă în clipboard"
          >
            {copiedId === 'ALL' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copiat!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiază Markdown</span>
              </>
            )}
          </button>

          {onOpenHistory && (
            <button
              type="button"
              onClick={onOpenHistory}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Deschide Istoric</span>
            </button>
          )}
        </div>
      </div>

      {/* Selectors Bar: Match A vs Match B */}
      <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
        {/* Selector Item A */}
        <div className="md:col-span-5 p-4 rounded-2xl bg-zinc-900/80 border border-emerald-500/30 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Analiza A (Meciul 1)
            </span>
            {itemA?.id === 'current-live-analysis' && (
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono font-bold">
                Analiză Curentă Live
              </span>
            )}
          </div>

          <div className="relative">
            <select
              aria-label="Selectează Analiza A"
              value={selectedIdA}
              onChange={(e) => setSelectedIdA(e.target.value)}
              className="w-full p-2.5 pr-8 rounded-xl bg-zinc-950 border border-zinc-700/80 text-zinc-100 text-xs font-bold outline-none focus:border-emerald-500 cursor-pointer transition-colors"
            >
              {allAvailableItems.map((item) => (
                <option key={`a-${item.id}`} value={item.id}>
                  {item.request.home} vs {item.request.away} ({item.request.liga || 'Meci'}) — {item.result.confidence}% încredere
                </option>
              ))}
            </select>
          </div>

          {itemA && (
            <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
              <span>{itemA.request.date || 'Dată nespecificată'}</span>
              <span className="text-emerald-400 font-semibold">{itemA.result.verdictLabel || itemA.result.verdict}</span>
            </div>
          )}
        </div>

        {/* Swap Button */}
        <div className="md:col-span-1 flex justify-center">
          <button
            type="button"
            onClick={handleSwap}
            title="Inversează poziția analizelor (A ⇄ B)"
            className="p-3 rounded-full bg-zinc-800 hover:bg-emerald-500 hover:text-black text-zinc-300 border border-zinc-700 transition-all duration-200 hover:scale-110 shadow-lg cursor-pointer group"
          >
            <ArrowLeftRight className="w-4 h-4 transition-transform group-hover:rotate-180" />
          </button>
        </div>

        {/* Selector Item B */}
        <div className="md:col-span-5 p-4 rounded-2xl bg-zinc-900/80 border border-sky-500/30 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-400" />
              Analiza B (Meciul 2)
            </span>
            {itemB?.id === 'current-live-analysis' && (
              <span className="text-[10px] bg-sky-500/20 text-sky-300 px-2 py-0.5 rounded font-mono font-bold">
                Analiză Curentă Live
              </span>
            )}
          </div>

          <div className="relative">
            <select
              aria-label="Selectează Analiza B"
              value={selectedIdB}
              onChange={(e) => setSelectedIdB(e.target.value)}
              className="w-full p-2.5 pr-8 rounded-xl bg-zinc-950 border border-zinc-700/80 text-zinc-100 text-xs font-bold outline-none focus:border-sky-500 cursor-pointer transition-colors"
            >
              {allAvailableItems.map((item) => (
                <option key={`b-${item.id}`} value={item.id}>
                  {item.request.home} vs {item.request.away} ({item.request.liga || 'Meci'}) — {item.result.confidence}% încredere
                </option>
              ))}
            </select>
          </div>

          {itemB && (
            <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
              <span>{itemB.request.date || 'Dată nespecificată'}</span>
              <span className="text-sky-400 font-semibold">{itemB.result.verdictLabel || itemB.result.verdict}</span>
            </div>
          )}
        </div>
      </div>

      {/* Filter Category Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-zinc-500 font-semibold uppercase text-[10px] tracking-wider shrink-0">Secțiuni:</span>
        <button
          type="button"
          onClick={() => setActiveSection('ALL')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer shrink-0 ${
            activeSection === 'ALL'
              ? 'bg-zinc-200 text-zinc-950 shadow'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
          }`}
        >
          Toate Secțiunile
        </button>
        <button
          type="button"
          onClick={() => setActiveSection('VERDICT')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer shrink-0 ${
            activeSection === 'VERDICT'
              ? 'bg-emerald-500 text-black shadow'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
          }`}
        >
          Verdict & Probabilități
        </button>
        <button
          type="button"
          onClick={() => setActiveSection('STATS')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer shrink-0 ${
            activeSection === 'STATS'
              ? 'bg-amber-500 text-black shadow'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
          }`}
        >
          xG & Statistici Formă
        </button>
        <button
          type="button"
          onClick={() => setActiveSection('RATIONALE')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer shrink-0 ${
            activeSection === 'RATIONALE'
              ? 'bg-purple-500 text-white shadow'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
          }`}
        >
          Piloni AI (Date, Tactică, Moral)
        </button>
        <button
          type="button"
          onClick={() => setActiveSection('RISKS')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer shrink-0 ${
            activeSection === 'RISKS'
              ? 'bg-rose-500 text-white shadow'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
          }`}
        >
          Avertismente & Capcane
        </button>
      </div>

      {/* Main Side-by-Side Comparative Table */}
      {!itemA || !itemB ? (
        <div className="p-8 text-center bg-zinc-900/60 rounded-2xl border border-zinc-800 text-zinc-400 space-y-2">
          <Scale className="w-8 h-8 mx-auto text-zinc-600" />
          <p className="text-sm font-bold">Selectează două analize pentru a afișa tabelul comparativ.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/90 overflow-hidden shadow-2xl">
          {/* Table Header with Teams */}
          <div className="grid grid-cols-1 md:grid-cols-12 border-b border-zinc-800 bg-zinc-900/90 divide-y md:divide-y-0 md:divide-x divide-zinc-800">
            {/* Criteria Column Header */}
            <div className="md:col-span-3 p-4 flex flex-col justify-center bg-zinc-950/70">
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 font-bold">
                Criteriu / Metrică
              </span>
              <p className="text-xs font-bold text-zinc-300 mt-0.5">Analiză Comparativă</p>
            </div>

            {/* Match A Column Header */}
            <div className="md:col-span-4 p-4 bg-emerald-950/20 relative space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30 uppercase">
                  {itemA.request.liga || 'SuperLiga'}
                </span>
                <span className="text-[10px] text-zinc-400 font-mono">
                  {itemA.request.date || 'Programat'}
                </span>
              </div>
              <h3 className="text-sm font-black text-white uppercase tracking-tight">
                {itemA.request.home} <span className="text-emerald-400 font-normal text-xs">vs</span> {itemA.request.away}
              </h3>
              {onSelectForMainView && (
                <button
                  type="button"
                  onClick={() => onSelectForMainView(itemA)}
                  className="text-[10px] text-emerald-400 hover:text-emerald-300 font-bold uppercase flex items-center gap-1 mt-1 transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-3 h-3" /> Încarcă pe ecranul principal
                </button>
              )}
            </div>

            {/* VS Advantage Summary Header */}
            <div className="hidden md:flex md:col-span-1 p-2 items-center justify-center bg-zinc-900 text-[10px] font-mono font-bold text-zinc-500 uppercase text-center">
              Delta (Δ)
            </div>

            {/* Match B Column Header */}
            <div className="md:col-span-4 p-4 bg-sky-950/20 relative space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold border border-sky-500/30 uppercase">
                  {itemB.request.liga || 'SuperLiga'}
                </span>
                <span className="text-[10px] text-zinc-400 font-mono">
                  {itemB.request.date || 'Programat'}
                </span>
              </div>
              <h3 className="text-sm font-black text-white uppercase tracking-tight">
                {itemB.request.home} <span className="text-sky-400 font-normal text-xs">vs</span> {itemB.request.away}
              </h3>
              {onSelectForMainView && (
                <button
                  type="button"
                  onClick={() => onSelectForMainView(itemB)}
                  className="text-[10px] text-sky-400 hover:text-sky-300 font-bold uppercase flex items-center gap-1 mt-1 transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-3 h-3" /> Încarcă pe ecranul principal
                </button>
              )}
            </div>
          </div>

          {/* TABLE ROWS */}

          {/* SECTION 1: VERDICT & CONFIDENCE */}
          {(activeSection === 'ALL' || activeSection === 'VERDICT') && (
            <>
              {/* Row: Primary Verdict */}
              <div className="grid grid-cols-1 md:grid-cols-12 border-b border-zinc-800/80 divide-y md:divide-y-0 md:divide-x divide-zinc-800/60 bg-zinc-900/30 hover:bg-zinc-900/60 transition-colors">
                <div className="md:col-span-3 p-3.5 bg-zinc-950/40 flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-zinc-200">Verdict Principal</p>
                    <p className="text-[10px] text-zinc-500">Direcția strategică AI</p>
                  </div>
                </div>

                <div className="md:col-span-4 p-3.5 space-y-1">
                  <span className="inline-flex px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-bold text-xs">
                    {itemA.result.verdictLabel || itemA.result.verdict}
                  </span>
                  <p className="text-xs text-zinc-300 font-medium leading-snug">
                    {itemA.result.headline}
                  </p>
                </div>

                <div className="hidden md:flex md:col-span-1 p-2 items-center justify-center bg-zinc-950/60 text-xs font-bold text-zinc-400">
                  {itemA.result.verdict === itemB.result.verdict ? (
                    <span className="text-zinc-500 font-mono">Identic</span>
                  ) : (
                    <span className="text-amber-400 font-mono text-[10px]">Divergent</span>
                  )}
                </div>

                <div className="md:col-span-4 p-3.5 space-y-1">
                  <span className="inline-flex px-2.5 py-1 rounded-lg bg-sky-500/15 border border-sky-500/40 text-sky-400 font-bold text-xs">
                    {itemB.result.verdictLabel || itemB.result.verdict}
                  </span>
                  <p className="text-xs text-zinc-300 font-medium leading-snug">
                    {itemB.result.headline}
                  </p>
                </div>
              </div>

              {/* Row: Confidence Level */}
              <div className="grid grid-cols-1 md:grid-cols-12 border-b border-zinc-800/80 divide-y md:divide-y-0 md:divide-x divide-zinc-800/60 bg-zinc-900/10 hover:bg-zinc-900/40 transition-colors">
                <div className="md:col-span-3 p-3.5 bg-zinc-950/40 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-zinc-200">Nivel de Încredere</p>
                    <p className="text-[10px] text-zinc-500">Scor matematic 0-100%</p>
                  </div>
                </div>

                <div className="md:col-span-4 p-3.5 space-y-1.5">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-xl font-black text-emerald-400">{itemA.result.confidence}%</span>
                    <span className="text-[10px] text-zinc-400">
                      {itemA.result.confidence >= 80 ? 'Ridicată' : 'Medie'}
                    </span>
                  </div>
                  <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full"
                      style={{ width: `${itemA.result.confidence}%` }}
                    />
                  </div>
                </div>

                <div className="hidden md:flex md:col-span-1 p-2 items-center justify-center bg-zinc-950/60 text-xs font-mono font-bold">
                  {itemA.result.confidence > itemB.result.confidence ? (
                    <span className="text-emerald-400">+{itemA.result.confidence - itemB.result.confidence}% A</span>
                  ) : itemB.result.confidence > itemA.result.confidence ? (
                    <span className="text-sky-400">+{itemB.result.confidence - itemA.result.confidence}% B</span>
                  ) : (
                    <span className="text-zinc-500">Egal</span>
                  )}
                </div>

                <div className="md:col-span-4 p-3.5 space-y-1.5">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-xl font-black text-sky-400">{itemB.result.confidence}%</span>
                    <span className="text-[10px] text-zinc-400">
                      {itemB.result.confidence >= 80 ? 'Ridicată' : 'Medie'}
                    </span>
                  </div>
                  <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-sky-500 h-full rounded-full"
                      style={{ width: `${itemB.result.confidence}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Row: Probability Distribution */}
              <div className="grid grid-cols-1 md:grid-cols-12 border-b border-zinc-800/80 divide-y md:divide-y-0 md:divide-x divide-zinc-800/60 bg-zinc-900/30 hover:bg-zinc-900/60 transition-colors">
                <div className="md:col-span-3 p-3.5 bg-zinc-950/40 flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-zinc-200">Distribuție 1X2 (%)</p>
                    <p className="text-[10px] text-zinc-500">1 (Gazde) / X (Egal) / 2 (Oaspeți)</p>
                  </div>
                </div>

                <div className="md:col-span-4 p-3.5 space-y-2">
                  <div className="flex justify-between text-[11px] font-mono font-bold">
                    <span className="text-emerald-400">1: {itemA.result.prob.home}%</span>
                    <span className="text-amber-400">X: {itemA.result.prob.draw}%</span>
                    <span className="text-rose-400">2: {itemA.result.prob.away}%</span>
                  </div>
                  <div className="flex h-2 rounded-full overflow-hidden bg-zinc-800">
                    <div className="bg-emerald-500 h-full" style={{ width: `${itemA.result.prob.home}%` }} title={`1: ${itemA.result.prob.home}%`} />
                    <div className="bg-amber-500 h-full" style={{ width: `${itemA.result.prob.draw}%` }} title={`X: ${itemA.result.prob.draw}%`} />
                    <div className="bg-rose-500 h-full" style={{ width: `${itemA.result.prob.away}%` }} title={`2: ${itemA.result.prob.away}%`} />
                  </div>
                </div>

                <div className="hidden md:flex md:col-span-1 p-2 items-center justify-center bg-zinc-950/60 text-xs font-mono font-bold text-zinc-400">
                  <span>vs</span>
                </div>

                <div className="md:col-span-4 p-3.5 space-y-2">
                  <div className="flex justify-between text-[11px] font-mono font-bold">
                    <span className="text-emerald-400">1: {itemB.result.prob.home}%</span>
                    <span className="text-amber-400">X: {itemB.result.prob.draw}%</span>
                    <span className="text-rose-400">2: {itemB.result.prob.away}%</span>
                  </div>
                  <div className="flex h-2 rounded-full overflow-hidden bg-zinc-800">
                    <div className="bg-emerald-500 h-full" style={{ width: `${itemB.result.prob.home}%` }} title={`1: ${itemB.result.prob.home}%`} />
                    <div className="bg-amber-500 h-full" style={{ width: `${itemB.result.prob.draw}%` }} title={`X: ${itemB.result.prob.draw}%`} />
                    <div className="bg-rose-500 h-full" style={{ width: `${itemB.result.prob.away}%` }} title={`2: ${itemB.result.prob.away}%`} />
                  </div>
                </div>
              </div>

              {/* Row: Recommended Bets & Edge */}
              <div className="grid grid-cols-1 md:grid-cols-12 border-b border-zinc-800/80 divide-y md:divide-y-0 md:divide-x divide-zinc-800/60 bg-zinc-900/10 hover:bg-zinc-900/40 transition-colors">
                <div className="md:col-span-3 p-3.5 bg-zinc-950/40 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-zinc-200">Pariul Principal Recomandat</p>
                    <p className="text-[10px] text-zinc-500">Selecție & Valoare (Edge)</p>
                  </div>
                </div>

                <div className="md:col-span-4 p-3.5 space-y-2">
                  {itemA.result.recommendedBets?.[0] ? (
                    <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-400 uppercase">
                          {itemA.result.recommendedBets[0].market}
                        </span>
                        <span className="text-xs font-black text-amber-400">
                          @{itemA.result.recommendedBets[0].oddsEstimate || '1.70'}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-zinc-100">
                        {itemA.result.recommendedBets[0].selection}
                      </p>
                      <p className="text-[11px] text-zinc-400 leading-tight">
                        {itemA.result.recommendedBets[0].reasoning}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-zinc-500">Fără pariuri specifice</p>
                  )}
                  {itemA.result.edge && (
                    <p className="text-[11px] text-emerald-400/90 font-medium">
                      <strong>Edge:</strong> {itemA.result.edge}
                    </p>
                  )}
                </div>

                <div className="hidden md:flex md:col-span-1 p-2 items-center justify-center bg-zinc-950/60 text-xs font-mono font-bold text-zinc-400">
                  <Flame className="w-4 h-4 text-amber-500" />
                </div>

                <div className="md:col-span-4 p-3.5 space-y-2">
                  {itemB.result.recommendedBets?.[0] ? (
                    <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-sky-400 uppercase">
                          {itemB.result.recommendedBets[0].market}
                        </span>
                        <span className="text-xs font-black text-amber-400">
                          @{itemB.result.recommendedBets[0].oddsEstimate || '1.70'}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-zinc-100">
                        {itemB.result.recommendedBets[0].selection}
                      </p>
                      <p className="text-[11px] text-zinc-400 leading-tight">
                        {itemB.result.recommendedBets[0].reasoning}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-zinc-500">Fără pariuri specifice</p>
                  )}
                  {itemB.result.edge && (
                    <p className="text-[11px] text-sky-400/90 font-medium">
                      <strong>Edge:</strong> {itemB.result.edge}
                    </p>
                  )}
                </div>
              </div>
            </>
          )}

          {/* SECTION 2: STATS & FORM */}
          {(activeSection === 'ALL' || activeSection === 'STATS') && (
            <>
              {/* Row: xG (Expected Goals) */}
              <div className="grid grid-cols-1 md:grid-cols-12 border-b border-zinc-800/80 divide-y md:divide-y-0 md:divide-x divide-zinc-800/60 bg-zinc-900/30 hover:bg-zinc-900/60 transition-colors">
                <div className="md:col-span-3 p-3.5 bg-zinc-950/40 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-zinc-200">xG Estimat (Gazde vs Oaspeți)</p>
                    <p className="text-[10px] text-zinc-500">Goluri așteptate per meci</p>
                  </div>
                </div>

                <div className="md:col-span-4 p-3.5 space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded bg-zinc-800 text-xs font-mono font-bold text-zinc-200">
                      {itemA.request.stats?.homeXG || '1.75'} (G)
                    </span>
                    <span className="text-zinc-500 text-xs font-bold">vs</span>
                    <span className="px-2 py-0.5 rounded bg-zinc-800 text-xs font-mono font-bold text-zinc-200">
                      {itemA.request.stats?.awayXG || '1.10'} (O)
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Diferență xG:{' '}
                    <strong className="text-emerald-400">
                      +{(parseFloat(itemA.request.stats?.homeXG || '1.75') - parseFloat(itemA.request.stats?.awayXG || '1.10')).toFixed(2)}
                    </strong>
                  </p>
                </div>

                <div className="hidden md:flex md:col-span-1 p-2 items-center justify-center bg-zinc-950/60 text-xs font-mono font-bold text-zinc-400">
                  <span>xG</span>
                </div>

                <div className="md:col-span-4 p-3.5 space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded bg-zinc-800 text-xs font-mono font-bold text-zinc-200">
                      {itemB.request.stats?.homeXG || '1.45'} (G)
                    </span>
                    <span className="text-zinc-500 text-xs font-bold">vs</span>
                    <span className="px-2 py-0.5 rounded bg-zinc-800 text-xs font-mono font-bold text-zinc-200">
                      {itemB.request.stats?.awayXG || '1.35'} (O)
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Diferență xG:{' '}
                    <strong className="text-sky-400">
                      +{(parseFloat(itemB.request.stats?.homeXG || '1.45') - parseFloat(itemB.request.stats?.awayXG || '1.35')).toFixed(2)}
                    </strong>
                  </p>
                </div>
              </div>

              {/* Row: Form (Last 5 matches) */}
              <div className="grid grid-cols-1 md:grid-cols-12 border-b border-zinc-800/80 divide-y md:divide-y-0 md:divide-x divide-zinc-800/60 bg-zinc-900/10 hover:bg-zinc-900/40 transition-colors">
                <div className="md:col-span-3 p-3.5 bg-zinc-950/40 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-sky-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-zinc-200">Formă Ultimele 5 Meciuri</p>
                    <p className="text-[10px] text-zinc-500">W (Victorie) / D (Egal) / L (Înfrângere)</p>
                  </div>
                </div>

                <div className="md:col-span-4 p-3.5 space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-400 font-semibold text-[11px]">Gazde:</span>
                    <span className="font-mono font-bold text-emerald-400">{itemA.request.stats?.homeForm || 'W-W-D-W-L'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-400 font-semibold text-[11px]">Oaspeți:</span>
                    <span className="font-mono font-bold text-zinc-300">{itemA.request.stats?.awayForm || 'D-L-W-D-L'}</span>
                  </div>
                </div>

                <div className="hidden md:flex md:col-span-1 p-2 items-center justify-center bg-zinc-950/60 text-xs font-mono font-bold text-zinc-400">
                  <span>Formă</span>
                </div>

                <div className="md:col-span-4 p-3.5 space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-400 font-semibold text-[11px]">Gazde:</span>
                    <span className="font-mono font-bold text-sky-400">{itemB.request.stats?.homeForm || 'D-W-L-D-W'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-400 font-semibold text-[11px]">Oaspeți:</span>
                    <span className="font-mono font-bold text-zinc-300">{itemB.request.stats?.awayForm || 'W-D-W-L-D'}</span>
                  </div>
                </div>
              </div>

              {/* Row: H2H & Absentees */}
              <div className="grid grid-cols-1 md:grid-cols-12 border-b border-zinc-800/80 divide-y md:divide-y-0 md:divide-x divide-zinc-800/60 bg-zinc-900/30 hover:bg-zinc-900/60 transition-colors">
                <div className="md:col-span-3 p-3.5 bg-zinc-950/40 flex items-center gap-2">
                  <Info className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-zinc-200">H2H & Lot / Suspendări</p>
                    <p className="text-[10px] text-zinc-500">Istoric direct & absențe cheie</p>
                  </div>
                </div>

                <div className="md:col-span-4 p-3.5 space-y-1.5 text-xs text-zinc-300">
                  <p className="text-[11px] leading-snug">
                    <strong className="text-zinc-400">H2H:</strong> {itemA.request.stats?.h2h || 'Istoric echilibrat în ultimele 5 meciuri'}
                  </p>
                  <p className="text-[11px] leading-snug text-amber-300/90">
                    <strong className="text-zinc-400">Lot:</strong> {itemA.request.stats?.injuries || 'Fără absențe notabile raportate'}
                  </p>
                </div>

                <div className="hidden md:flex md:col-span-1 p-2 items-center justify-center bg-zinc-950/60 text-xs font-mono font-bold text-zinc-400">
                  <span>H2H</span>
                </div>

                <div className="md:col-span-4 p-3.5 space-y-1.5 text-xs text-zinc-300">
                  <p className="text-[11px] leading-snug">
                    <strong className="text-zinc-400">H2H:</strong> {itemB.request.stats?.h2h || 'Istoric echilibrat în ultimele 5 meciuri'}
                  </p>
                  <p className="text-[11px] leading-snug text-amber-300/90">
                    <strong className="text-zinc-400">Lot:</strong> {itemB.request.stats?.injuries || 'Fără absențe notabile raportate'}
                  </p>
                </div>
              </div>
            </>
          )}

          {/* SECTION 3: 4-AGENT RATIONALE MATRIX */}
          {(activeSection === 'ALL' || activeSection === 'RATIONALE') && (
            <>
              {/* Row: Data Analyst */}
              <div className="grid grid-cols-1 md:grid-cols-12 border-b border-zinc-800/80 divide-y md:divide-y-0 md:divide-x divide-zinc-800/60 bg-zinc-900/10 hover:bg-zinc-900/40 transition-colors">
                <div className="md:col-span-3 p-3.5 bg-zinc-950/40 flex items-center gap-2">
                  <Brain className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-zinc-200">1. Analist Date & xG</p>
                    <p className="text-[10px] text-zinc-500">Metrici cantitative & tendințe</p>
                  </div>
                </div>

                <div className="md:col-span-4 p-3.5 text-xs text-zinc-300 leading-relaxed">
                  {itemA.result.rationale.dataAnalysis}
                </div>

                <div className="hidden md:flex md:col-span-1 p-2 items-center justify-center bg-zinc-950/60 text-xs font-mono font-bold text-zinc-500">
                  Date
                </div>

                <div className="md:col-span-4 p-3.5 text-xs text-zinc-300 leading-relaxed">
                  {itemB.result.rationale.dataAnalysis}
                </div>
              </div>

              {/* Row: Tactical Analyst & Corners */}
              <div className="grid grid-cols-1 md:grid-cols-12 border-b border-zinc-800/80 divide-y md:divide-y-0 md:divide-x divide-zinc-800/60 bg-zinc-900/30 hover:bg-zinc-900/60 transition-colors">
                <div className="md:col-span-3 p-3.5 bg-zinc-950/40 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-sky-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-zinc-200">2. Tactician & Cornere</p>
                    <p className="text-[10px] text-zinc-500">Așezare, benzi & faze fixe</p>
                  </div>
                </div>

                <div className="md:col-span-4 p-3.5 text-xs text-zinc-300 leading-relaxed">
                  {itemA.result.rationale.tacticalAnalysis}
                </div>

                <div className="hidden md:flex md:col-span-1 p-2 items-center justify-center bg-zinc-950/60 text-xs font-mono font-bold text-zinc-500">
                  Tactică
                </div>

                <div className="md:col-span-4 p-3.5 text-xs text-zinc-300 leading-relaxed">
                  {itemB.result.rationale.tacticalAnalysis}
                </div>
              </div>

              {/* Row: Psycho-Physical & Referee */}
              <div className="grid grid-cols-1 md:grid-cols-12 border-b border-zinc-800/80 divide-y md:divide-y-0 md:divide-x divide-zinc-800/60 bg-zinc-900/10 hover:bg-zinc-900/40 transition-colors">
                <div className="md:col-span-3 p-3.5 bg-zinc-950/40 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-purple-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-zinc-200">3. Psycho-Fizic & Arbitraj</p>
                    <p className="text-[10px] text-zinc-500">Moral, oboseală & cartonașe</p>
                  </div>
                </div>

                <div className="md:col-span-4 p-3.5 text-xs text-zinc-300 leading-relaxed">
                  {itemA.result.rationale.psychoPhysical}
                </div>

                <div className="hidden md:flex md:col-span-1 p-2 items-center justify-center bg-zinc-950/60 text-xs font-mono font-bold text-zinc-500">
                  Moral
                </div>

                <div className="md:col-span-4 p-3.5 text-xs text-zinc-300 leading-relaxed">
                  {itemB.result.rationale.psychoPhysical}
                </div>
              </div>

              {/* Row: Final Synthesis */}
              <div className="grid grid-cols-1 md:grid-cols-12 border-b border-zinc-800/80 divide-y md:divide-y-0 md:divide-x divide-zinc-800/60 bg-zinc-900/30 hover:bg-zinc-900/60 transition-colors">
                <div className="md:col-span-3 p-3.5 bg-zinc-950/40 flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-zinc-200">4. Sinteza Decizională</p>
                    <p className="text-[10px] text-zinc-500">Concluzia integrată a modelului</p>
                  </div>
                </div>

                <div className="md:col-span-4 p-3.5 text-xs text-zinc-300 font-medium leading-relaxed bg-emerald-950/10">
                  {itemA.result.rationale.synthesis}
                </div>

                <div className="hidden md:flex md:col-span-1 p-2 items-center justify-center bg-zinc-950/60 text-xs font-mono font-bold text-zinc-500">
                  Sinteză
                </div>

                <div className="md:col-span-4 p-3.5 text-xs text-zinc-300 font-medium leading-relaxed bg-sky-950/10">
                  {itemB.result.rationale.synthesis}
                </div>
              </div>
            </>
          )}

          {/* SECTION 4: WARNINGS & RISKS */}
          {(activeSection === 'ALL' || activeSection === 'RISKS') && (
            <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-zinc-800/60 bg-zinc-900/10 hover:bg-zinc-900/40 transition-colors">
              <div className="md:col-span-3 p-3.5 bg-zinc-950/40 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-zinc-200">Avertismente & Riscuri</p>
                  <p className="text-[10px] text-zinc-500">Capcane identificate de Swarm</p>
                </div>
              </div>

              <div className="md:col-span-4 p-3.5 space-y-1.5">
                {itemA.result.warnings && itemA.result.warnings.length > 0 ? (
                  itemA.result.warnings.map((w, idx) => (
                    <div key={`w-a-${idx}`} className="flex items-start gap-1.5 text-xs text-rose-300/90 leading-tight">
                      <span className="text-rose-400 text-sm leading-none">•</span>
                      <span>{w}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-zinc-500">Fără riscuri majore identificate.</p>
                )}
              </div>

              <div className="hidden md:flex md:col-span-1 p-2 items-center justify-center bg-zinc-950/60 text-xs font-mono font-bold text-rose-400">
                <AlertTriangle className="w-4 h-4" />
              </div>

              <div className="md:col-span-4 p-3.5 space-y-1.5">
                {itemB.result.warnings && itemB.result.warnings.length > 0 ? (
                  itemB.result.warnings.map((w, idx) => (
                    <div key={`w-b-${idx}`} className="flex items-start gap-1.5 text-xs text-rose-300/90 leading-tight">
                      <span className="text-rose-400 text-sm leading-none">•</span>
                      <span>{w}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-zinc-500">Fără riscuri majore identificate.</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
