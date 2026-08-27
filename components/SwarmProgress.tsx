'use client';

import React, { useEffect, useState } from 'react';
import { Database, ShieldCheck, Flame, Award, Loader2 } from 'lucide-react';

interface SwarmProgressProps {
  isLoading: boolean;
}

const STAGES = [
  {
    icon: Database,
    title: '1. Analist Date',
    desc: 'Colectare formă ultimele 5 meciuri, calcul xG, bilanț H2H...',
  },
  {
    icon: ShieldCheck,
    title: '2. Tactician',
    desc: 'Dueluri la mijloc, profil tranziții & bloc defensiv vs ofensivă...',
  },
  {
    icon: Flame,
    title: '3. Psycho-Fizic',
    desc: 'Evaluare moral vestiar, oboseală/rotație & absențe cheie...',
  },
  {
    icon: Award,
    title: '4. Sintezor & Cotații',
    desc: 'Calcul probabilități reale, scanare cote Superbet/Casa Pariurilor/Unibet...',
  },
];

export function SwarmProgress({ isLoading }: SwarmProgressProps) {
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    if (!isLoading) {
      return;
    }

    const interval = setInterval(() => {
      setActiveStage((prev) => (prev < STAGES.length - 1 ? prev + 1 : prev));
    }, 1800);

    return () => clearInterval(interval);
  }, [isLoading]);

  if (!isLoading) return null;


  return (
    <div className="rounded-2xl border border-emerald-500/30 bg-[#0b1424] p-6 shadow-xl space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Loader2 className="w-5 h-5 text-emerald-400 animate-spin" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Echipa de Analiză Sportivă AI Procesează Meciul...
          </h3>
        </div>
        <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-500/30">
          Pasul {activeStage + 1} din {STAGES.length}
        </span>
      </div>

      {/* Progress Line */}
      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 transition-all duration-700 ease-out"
          style={{ width: `${((activeStage + 1) / STAGES.length) * 100}%` }}
        />
      </div>

      {/* Swarm Agents Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
        {STAGES.map((st, index) => {
          const Icon = st.icon;
          const isDone = index < activeStage;
          const isCurrent = index === activeStage;

          return (
            <div
              key={st.title}
              className={`p-3.5 rounded-xl border transition-all ${
                isCurrent
                  ? 'bg-emerald-950/40 border-emerald-500/60 shadow-lg shadow-emerald-500/10'
                  : isDone
                  ? 'bg-slate-900/60 border-slate-700/60 opacity-80'
                  : 'bg-slate-900/20 border-slate-800/40 opacity-40'
              }`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div
                  className={`p-1.5 rounded-lg ${
                    isCurrent
                      ? 'bg-emerald-500 text-slate-950'
                      : isDone
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold text-slate-200">{st.title}</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-tight">{st.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
