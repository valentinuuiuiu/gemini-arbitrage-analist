'use client';

import React, { useState } from 'react';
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
} from 'lucide-react';

interface MatchFormProps {
  initialData: Partial<AnalyzeRequest>;
  onSubmit: (data: AnalyzeRequest) => void;
  isLoading: boolean;
}

export function MatchForm({ initialData, onSubmit, isLoading }: MatchFormProps) {
  const [liga, setLiga] = useState(initialData.liga || 'SuperLiga România');
  const [home, setHome] = useState(initialData.home || 'FCSB');
  const [away, setAway] = useState(initialData.away || 'CFR Cluj');
  const [date, setDate] = useState(
    () => initialData.date || `${new Date().toISOString().slice(0, 10)} 20:30`
  );
  const [note, setNote] = useState(initialData.note || '');

  // Advanced Stats
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [homeForm, setHomeForm] = useState(initialData.stats?.homeForm || 'W-W-D-W-W');
  const [awayForm, setAwayForm] = useState(initialData.stats?.awayForm || 'D-W-W-L-D');
  const [homeXG, setHomeXG] = useState(initialData.stats?.homeXG || '1.92');
  const [awayXG, setAwayXG] = useState(initialData.stats?.awayXG || '1.35');
  const [injuries, setInjuries] = useState(initialData.stats?.injuries || 'FCSB: lot complet valid. CFR: absență titular pe flancul stâng.');
  const [h2h, setH2h] = useState(initialData.stats?.h2h || 'FCSB neînvinsă în ultimele 3 dueluri directe acasă.');
  const [bookmaker, setBookmaker] = useState(initialData.stats?.bookmakerOdds?.bookmaker || 'Superbet');
  const [odd1, setOdd1] = useState(initialData.stats?.bookmakerOdds?.home || '2.15');
  const [oddX, setOddX] = useState(initialData.stats?.bookmakerOdds?.draw || '3.25');
  const [odd2, setOdd2] = useState(initialData.stats?.bookmakerOdds?.away || '3.50');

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
      {/* Quick Presets Bar */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-zinc-300 flex items-center gap-1.5 uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            Preseturi Rapide (1-Click Test):
          </span>
          <span className="text-[11px] text-zinc-400 hidden sm:inline">Încarcă date + cote bookmakers</span>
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
