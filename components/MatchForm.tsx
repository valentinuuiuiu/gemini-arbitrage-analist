'use client';

import React, { useState, useEffect } from 'react';
import { AnalyzeRequest } from '@/types/analysis';
import { POPULAR_LEAGUES, PRESET_MATCHES } from '@/lib/data';
import {
  Sparkles,
  ArrowLeftRight,
  ChevronDown,
  ChevronUp,
  Flame,
  SlidersHorizontal,
  Calendar,
  Layers,
  TrendingUp,
  Loader2,
  Search,
  Globe,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { DeepResearchResult, LiveRoundFixture } from '@/lib/deep-research';

interface MatchFormProps {
  initialData: Partial<AnalyzeRequest>;
  onSubmit: (data: AnalyzeRequest) => void;
  isLoading: boolean;
}

export function MatchForm({ initialData, onSubmit, isLoading }: MatchFormProps) {
  const [liga, setLiga] = useState(initialData.liga || 'SuperLiga România');
  const [home, setHome] = useState(initialData.home || 'Universitatea Craiova');
  const [away, setAway] = useState(initialData.away || 'Oțelul Galați');
  const [date, setDate] = useState(initialData.date || '');

  useEffect(() => {
    if (!initialData.date) {
      queueMicrotask(() => {
        setDate(`${new Date().toISOString().slice(0, 10)} 20:30`);
      });
    }
  }, [initialData.date]);
  const [note, setNote] = useState(initialData.note || '');

  // Advanced Stats
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [homeForm, setHomeForm] = useState(initialData.stats?.homeForm || 'W-D-W-W-L');
  const [awayForm, setAwayForm] = useState(initialData.stats?.awayForm || 'D-D-W-D-L');
  const [homeXG, setHomeXG] = useState(initialData.stats?.homeXG || '1.85');
  const [awayXG, setAwayXG] = useState(initialData.stats?.awayXG || '0.88');
  const [injuries, setInjuries] = useState(initialData.stats?.injuries || 'Craiova: lot complet valid. Oțelul: fundaș stânga suspendat.');
  const [h2h, setH2h] = useState(initialData.stats?.h2h || 'Craiova neînvinsă acasă în ultimele 3 dueluri directe.');
  const [bookmaker, setBookmaker] = useState(initialData.stats?.bookmakerOdds?.bookmaker || 'Superbet');
  const [odd1, setOdd1] = useState(initialData.stats?.bookmakerOdds?.home || '1.72');
  const [oddX, setOddX] = useState(initialData.stats?.bookmakerOdds?.draw || '3.45');
  const [odd2, setOdd2] = useState(initialData.stats?.bookmakerOdds?.away || '5.25');

  // Deep Research & Live Fixtures States
  const [isDeepResearching, setIsDeepResearching] = useState(false);
  const [deepResearchData, setDeepResearchData] = useState<DeepResearchResult | null>(null);
  const [researchSuccessMsg, setResearchSuccessMsg] = useState<string | null>(null);
  const [researchErrorMsg, setResearchErrorMsg] = useState<string | null>(null);

  const [isLoadingFixtures, setIsLoadingFixtures] = useState(false);
  const [liveFixtures, setLiveFixtures] = useState<LiveRoundFixture[]>([]);
  const [showFixturesModal, setShowFixturesModal] = useState(false);

  const selectedLeagueObj = POPULAR_LEAGUES.find((l) => l.name === liga);

  const handleSwapTeams = () => {
    const temp = home;
    setHome(away);
    setAway(temp);
    const tempForm = homeForm;
    setHomeForm(awayForm);
    setAwayForm(tempForm);
    const tempXg = homeXG;
    setHomeXG(awayXG);
    setAwayXG(tempXg);
    const tempOdd = odd1;
    setOdd1(odd2);
    setOdd2(tempOdd);
  };

  const handleRunDeepResearch = async () => {
    if (!home.trim() || !away.trim()) return;
    setIsDeepResearching(true);
    setResearchSuccessMsg(null);
    setResearchErrorMsg(null);

    try {
      const res = await fetch('/api/research/deep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ home, away, liga, date }),
      });

      const data = await res.json();
      if (data.success && data.data) {
        const d: DeepResearchResult = data.data;
        setDeepResearchData(d);
        if (d.homeFormString) setHomeForm(d.homeFormString);
        if (d.awayFormString) setAwayForm(d.awayFormString);
        if (d.homeXG) setHomeXG(d.homeXG);
        if (d.awayXG) setAwayXG(d.awayXG);
        if (d.injuriesAndSuspensions) setInjuries(d.injuriesAndSuspensions);
        if (d.h2hSummary) setH2h(d.h2hSummary);

        if (d.bookmakerOdds?.superbet && bookmaker === 'Superbet') {
          setOdd1(d.bookmakerOdds.superbet.home);
          setOddX(d.bookmakerOdds.superbet.draw);
          setOdd2(d.bookmakerOdds.superbet.away);
        } else if (d.bookmakerOdds?.casaPariurilor && bookmaker === 'Casa Pariurilor') {
          setOdd1(d.bookmakerOdds.casaPariurilor.home);
          setOddX(d.bookmakerOdds.casaPariurilor.draw);
          setOdd2(d.bookmakerOdds.casaPariurilor.away);
        } else if (d.bookmakerOdds?.unibet && bookmaker === 'Unibet') {
          setOdd1(d.bookmakerOdds.unibet.home);
          setOddX(d.bookmakerOdds.unibet.draw);
          setOdd2(d.bookmakerOdds.unibet.away);
        }

        setShowAdvanced(true);
        setResearchSuccessMsg(`✅ Deep Research complet! Am scanat ultimele 5 meciuri reale pentru ${home} și ${away}, plus cotele Superbet, Casa Pariurilor și Unibet.`);
      } else {
        setResearchErrorMsg(data.error || 'Eroare la executarea deep research.');
      }
    } catch (err) {
      setResearchErrorMsg((err as Error).message || 'Eroare de rețea.');
    } finally {
      setIsDeepResearching(false);
    }
  };

  const handleFetchLiveFixtures = async () => {
    setIsLoadingFixtures(true);
    setShowFixturesModal(true);
    try {
      const res = await fetch(`/api/research/fixtures?league=${encodeURIComponent(liga)}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setLiveFixtures(data.data);
      }
    } catch (err) {
      console.error('Error fetching live fixtures:', err);
    } finally {
      setIsLoadingFixtures(false);
    }
  };

  const handleSelectLiveFixture = (fixture: LiveRoundFixture) => {
    setHome(fixture.home);
    setAway(fixture.away);
    setLiga(fixture.league);
    setDate(fixture.date);
    if (fixture.superbetOdds) {
      setOdd1(fixture.superbetOdds.home);
      setOddX(fixture.superbetOdds.draw);
      setOdd2(fixture.superbetOdds.away);
    }
    setShowFixturesModal(false);
    setShowAdvanced(true);
  };

  const handleLoadPreset = (preset: typeof PRESET_MATCHES[0]) => {
    setLiga(preset.data.liga);
    setHome(preset.data.home);
    setAway(preset.data.away);
    setDate(preset.data.date);
    setNote(preset.data.note || '');
    if (preset.data.stats) {
      setHomeForm(preset.data.stats.homeForm || '');
      setAwayForm(preset.data.stats.awayForm || '');
      setHomeXG(preset.data.stats.homeXG || '');
      setAwayXG(preset.data.stats.awayXG || '');
      setInjuries(preset.data.stats.injuries || '');
      setH2h(preset.data.stats.h2h || '');
      if (preset.data.stats.bookmakerOdds) {
        setBookmaker(preset.data.stats.bookmakerOdds.bookmaker || 'Superbet');
        setOdd1(preset.data.stats.bookmakerOdds.home || '');
        setOddX(preset.data.stats.bookmakerOdds.draw || '');
        setOdd2(preset.data.stats.bookmakerOdds.away || '');
      }
    }
    setShowAdvanced(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!home.trim() || !away.trim()) return;

    const payload: AnalyzeRequest = {
      liga,
      home: home.trim(),
      away: away.trim(),
      date,
      note: note.trim() || undefined,
      stats: {
        homeForm: homeForm.trim() || undefined,
        awayForm: awayForm.trim() || undefined,
        homeXG: homeXG.trim() || undefined,
        awayXG: awayXG.trim() || undefined,
        injuries: injuries.trim() || undefined,
        h2h: h2h.trim() || undefined,
        bookmakerOdds: {
          bookmaker,
          home: odd1.trim() || undefined,
          draw: oddX.trim() || undefined,
          away: odd2.trim() || undefined,
        },
      },
    };

    onSubmit(payload);
  };

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/90 shadow-xl p-5 sm:p-6 space-y-6">
      {/* Quick Presets & Live Fixtures Bar */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs font-bold text-zinc-300 flex items-center gap-1.5 uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            Meciuri Reale & Preseturi:
          </span>
          <button
            type="button"
            onClick={handleFetchLiveFixtures}
            disabled={isLoadingFixtures}
            className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-xs font-bold text-emerald-300 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isLoadingFixtures ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span>Scanează Meciuri Live SuperLiga (Google Search)</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESET_MATCHES.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handleLoadPreset(preset)}
              className="px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 hover:border-emerald-500/50 text-xs text-zinc-200 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span className="font-bold">{preset.label}</span>
              <span className="text-[10px] text-zinc-400 font-mono">({preset.tag.split('•')[0].trim()})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Live Fixtures Modal / Picker */}
      {showFixturesModal && (
        <div className="p-4 rounded-xl bg-zinc-950 border border-emerald-500/40 space-y-3 animate-in fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
              <Globe className="w-4 h-4" />
              <span>Program Meciuri Reale Identificate pe Net ({liga}):</span>
            </div>
            <button
              type="button"
              onClick={() => setShowFixturesModal(false)}
              className="text-xs text-zinc-400 hover:text-white px-2 py-0.5 rounded bg-zinc-800"
            >
              Închide
            </button>
          </div>

          {isLoadingFixtures ? (
            <div className="flex items-center justify-center py-6 gap-2 text-xs text-zinc-400">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
              <span>Căutare Google Grounding în curs pentru meciurile din {liga}...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {liveFixtures.map((fix) => (
                <div
                  key={fix.id}
                  onClick={() => handleSelectLiveFixture(fix)}
                  className="p-3 rounded-lg bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-emerald-500/60 cursor-pointer transition-all space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-white">{fix.home} vs {fix.away}</span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px]">
                      {fix.importanceTag}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-zinc-400">
                    <span>📅 {fix.date}</span>
                    {fix.superbetOdds && (
                      <span className="font-mono text-amber-300">
                        1: {fix.superbetOdds.home} | X: {fix.superbetOdds.draw} | 2: {fix.superbetOdds.away}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Deep Research Tool Action Banner */}
      <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-950/40 via-zinc-900 to-cyan-950/40 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
            <Search className="w-4 h-4 text-emerald-400" />
            <span>Agent Deep Research & Google Grounding</span>
          </div>
          <p className="text-[11px] text-zinc-400">
            Scanează ultimele 5 meciuri reale, scoruri, xG și cotele Superbet, Casa Pariurilor & Unibet pentru <strong className="text-white">{home}</strong> vs <strong className="text-white">{away}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunDeepResearch}
          disabled={isDeepResearching || !home.trim() || !away.trim()}
          className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-colors whitespace-nowrap shadow-sm shadow-emerald-500/30"
        >
          {isDeepResearching ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Deep Research pe Net...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>⚡ Deep Research Ultimele 5 Meciuri</span>
            </>
          )}
        </button>
      </div>

      {researchSuccessMsg && (
        <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-300 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>{researchSuccessMsg}</span>
        </div>
      )}

      {researchErrorMsg && (
        <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{researchErrorMsg}</span>
        </div>
      )}

      {/* Deep Research Real Findings Preview */}
      {deepResearchData && (
        <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
            <span className="font-bold text-zinc-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Rezultate Deep Research Ultimele 5 Meciuri:
            </span>
            <span className="text-[10px] text-zinc-400">
              Surse: {deepResearchData.sources?.join(', ') || 'Google Search'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Home last 5 */}
            <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-400">{deepResearchData.homeTeam} (Gazde)</span>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-200">
                  Formă: {deepResearchData.homeFormString}
                </span>
              </div>
              <div className="space-y-1">
                {deepResearchData.homeLast5?.map((m, idx) => (
                  <div key={idx} className="flex items-center justify-between text-[11px] text-zinc-300 border-b border-zinc-800/50 pb-1">
                    <span>vs {m.opponent}</span>
                    <span className="flex items-center gap-1.5 font-mono">
                      <span>{m.score}</span>
                      <span className={`px-1 rounded text-[9px] font-bold ${
                        m.result === 'W' ? 'bg-emerald-500/20 text-emerald-400' :
                        m.result === 'D' ? 'bg-amber-500/20 text-amber-400' :
                        'bg-rose-500/20 text-rose-400'
                      }`}>
                        {m.result}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Away last 5 */}
            <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-cyan-400">{deepResearchData.awayTeam} (Oaspeți)</span>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-200">
                  Formă: {deepResearchData.awayFormString}
                </span>
              </div>
              <div className="space-y-1">
                {deepResearchData.awayLast5?.map((m, idx) => (
                  <div key={idx} className="flex items-center justify-between text-[11px] text-zinc-300 border-b border-zinc-800/50 pb-1">
                    <span>vs {m.opponent}</span>
                    <span className="flex items-center gap-1.5 font-mono">
                      <span>{m.score}</span>
                      <span className={`px-1 rounded text-[9px] font-bold ${
                        m.result === 'W' ? 'bg-emerald-500/20 text-emerald-400' :
                        m.result === 'D' ? 'bg-amber-500/20 text-amber-400' :
                        'bg-rose-500/20 text-rose-400'
                      }`}>
                        {m.result}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Odds Comparison Table */}
          {deepResearchData.bookmakerOdds && (
            <div className="p-2.5 rounded-lg bg-zinc-900/80 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
              <span className="text-zinc-300 font-semibold">🔍 Comparație Cote Reale:</span>
              <div className="flex flex-wrap gap-3 font-mono">
                {deepResearchData.bookmakerOdds.superbet && (
                  <span className="text-zinc-300">
                    <strong className="text-red-400">Superbet:</strong> 1: {deepResearchData.bookmakerOdds.superbet.home} | X: {deepResearchData.bookmakerOdds.superbet.draw} | 2: {deepResearchData.bookmakerOdds.superbet.away}
                  </span>
                )}
                {deepResearchData.bookmakerOdds.casaPariurilor && (
                  <span className="text-zinc-300">
                    <strong className="text-yellow-400">Casa Pariurilor:</strong> 1: {deepResearchData.bookmakerOdds.casaPariurilor.home} | X: {deepResearchData.bookmakerOdds.casaPariurilor.draw} | 2: {deepResearchData.bookmakerOdds.casaPariurilor.away}
                  </span>
                )}
                {deepResearchData.bookmakerOdds.unibet && (
                  <span className="text-zinc-300">
                    <strong className="text-emerald-400">Unibet:</strong> 1: {deepResearchData.bookmakerOdds.unibet.home} | X: {deepResearchData.bookmakerOdds.unibet.draw} | 2: {deepResearchData.bookmakerOdds.unibet.away}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* League Selector */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-zinc-300 flex items-center gap-1.5 uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            Competiție / Campionat:
          </label>
          <div className="flex flex-wrap gap-1.5">
            {POPULAR_LEAGUES.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLiga(l.name)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1.5 cursor-pointer ${
                  liga === l.name
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850'
                }`}
              >
                <span>{l.badge}</span>
                <span>{l.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Home and Away Teams Grid */}
        <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
          {/* Home Team */}
          <div className="md:col-span-5 space-y-1.5">
            <label className="block text-xs font-bold text-emerald-400 uppercase tracking-wider">
              🏠 Gazde (Home Team):
            </label>
            <input
              type="text"
              value={home}
              onChange={(e) => setHome(e.target.value)}
              placeholder="ex: FCSB"
              required
              className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
            />
            {selectedLeagueObj && (
              <div className="flex flex-wrap gap-1 pt-1">
                {selectedLeagueObj.popularTeams.slice(0, 4).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setHome(t)}
                    className="text-[10px] font-medium px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Swap Button */}
          <div className="md:col-span-1 flex justify-center py-1 md:py-0">
            <button
              type="button"
              onClick={handleSwapTeams}
              title="Inversează Gazde / Oaspeți"
              className="p-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          {/* Away Team */}
          <div className="md:col-span-5 space-y-1.5">
            <label className="block text-xs font-bold text-cyan-400 uppercase tracking-wider">
              ✈️ Oaspeți (Away Team):
            </label>
            <input
              type="text"
              value={away}
              onChange={(e) => setAway(e.target.value)}
              placeholder="ex: CFR Cluj"
              required
              className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white font-semibold focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
            />
            {selectedLeagueObj && (
              <div className="flex flex-wrap gap-1 pt-1">
                {selectedLeagueObj.popularTeams.slice(4, 8).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setAway(t)}
                    className="text-[10px] font-medium px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Date / Time and Note */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-zinc-400" />
              Dată & Oră Meci:
            </label>
            <input
              type="text"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              placeholder="ex: 2026-08-30 20:30"
              className="w-full px-3.5 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
              <span>Note / Context suplimentar:</span>
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="ex: Meci decisiv pentru titlu, stadion plin..."
              className="w-full px-3.5 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Collapsible Advanced Statistics */}
        <div className="border-t border-zinc-800 pt-3">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center justify-between w-full py-2 text-xs font-bold text-zinc-300 hover:text-emerald-400 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-emerald-400" />
              Statistici Avansate, xG, Accidentări & Cote Bookmakers (Opțional)
            </span>
            {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showAdvanced && (
            <div className="mt-3 p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4 text-xs">
              {/* Form & xG Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-zinc-300">
                    Formă Gazde (ult. 5):
                  </label>
                  <input
                    type="text"
                    value={homeForm}
                    onChange={(e) => setHomeForm(e.target.value)}
                    placeholder="W-W-D-L-W"
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-zinc-300">
                    Formă Oaspeți (ult. 5):
                  </label>
                  <input
                    type="text"
                    value={awayForm}
                    onChange={(e) => setAwayForm(e.target.value)}
                    placeholder="D-L-W-W-D"
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-zinc-300">
                    xG Mediu Gazde:
                  </label>
                  <input
                    type="text"
                    value={homeXG}
                    onChange={(e) => setHomeXG(e.target.value)}
                    placeholder="1.85"
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-zinc-300">
                    xG Mediu Oaspeți:
                  </label>
                  <input
                    type="text"
                    value={awayXG}
                    onChange={(e) => setAwayXG(e.target.value)}
                    placeholder="1.20"
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 font-mono"
                  />
                </div>
              </div>

              {/* Injuries & H2H */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-zinc-300">
                    Accidentări / Suspendări / Lot:
                  </label>
                  <input
                    type="text"
                    value={injuries}
                    onChange={(e) => setInjuries(e.target.value)}
                    placeholder="ex: Gazde: atacantul titular accidentat"
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-zinc-300">
                    Istoric Meciuri Directe (H2H):
                  </label>
                  <input
                    type="text"
                    value={h2h}
                    onChange={(e) => setH2h(e.target.value)}
                    placeholder="ex: 3 victorii gazde, 2 egaluri"
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200"
                  />
                </div>
              </div>

              {/* Bookmaker Odds (Superbet, Casa Pariurilor, Unibet) */}
              <div className="p-3.5 rounded-lg bg-zinc-900 border border-zinc-800 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    Cote Bookmakers România:
                  </span>
                  <div className="flex gap-1.5">
                    {['Superbet', 'Casa Pariurilor', 'Unibet'].map((bm) => (
                      <button
                        key={bm}
                        type="button"
                        onClick={() => setBookmaker(bm)}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors cursor-pointer ${
                          bookmaker === bm
                            ? 'bg-emerald-500/20 border border-emerald-500 text-emerald-300'
                            : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {bm}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] text-zinc-400 font-medium">Cotă 1 (Gazde):</label>
                    <input
                      type="text"
                      value={odd1}
                      onChange={(e) => setOdd1(e.target.value)}
                      placeholder="2.10"
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white font-mono font-bold text-center text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-zinc-400 font-medium">Cotă X (Egal):</label>
                    <input
                      type="text"
                      value={oddX}
                      onChange={(e) => setOddX(e.target.value)}
                      placeholder="3.30"
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white font-mono font-bold text-center text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-zinc-400 font-medium">Cotă 2 (Oaspeți):</label>
                    <input
                      type="text"
                      value={odd2}
                      onChange={(e) => setOdd2(e.target.value)}
                      placeholder="3.60"
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white font-mono font-bold text-center text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || !home.trim() || !away.trim()}
          className="w-full py-3.5 px-6 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-sm uppercase tracking-wider transition-colors flex items-center justify-center gap-2 shadow-sm shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Echipa de Experți Analizează Meciul...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Analizează Meciul cu AI Swarm</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
