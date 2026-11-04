'use client';

import { safeParseJsonResponse } from '@/app/applet/lib/api-helper';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { LongJob, JobLog } from '@/types/analysis';
import {
  Terminal,
  Play,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  Cpu,
  Zap,
  Activity,
  Award,
} from 'lucide-react';

export function SwarmJobsView({ onTicketsGenerated }: { onTicketsGenerated?: () => void }) {
  const [jobs, setJobs] = useState<LongJob[]>([]);
  const [activeJob, setActiveJob] = useState<LongJob | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [selectedLeague, setSelectedLeague] = useState('SuperLiga România & Ligi Europene');
  const [jobType, setJobType] = useState<LongJob['type']>('DAILY_TICKETS_GENERATION');
  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch recent jobs from SQLite on mount
  useEffect(() => {
    let isCancelled = false;
    const runFetch = async () => {
      try {
        const res = await fetch('/api/jobs/swarm?limit=8');
        const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
        if (!isCancelled && json.success && Array.isArray(json.data)) {
          setJobs(json.data);
          if (json.data.length > 0) {
            setActiveJob((prev) => prev || json.data[0]);
          }
        }
      } catch (err) {
        console.error('Error fetching jobs:', err);
      }
    };

    runFetch();

    return () => {
      isCancelled = true;
    };
  }, []);

  // Polling logic when active job is running or pending
  useEffect(() => {
    if (activeJob && (activeJob.status === 'running' || activeJob.status === 'pending')) {
      pollTimerRef.current = setTimeout(async () => {
        try {
          const res = await fetch(`/api/jobs/swarm?id=${activeJob.id}`);
          const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
          if (json.success && json.data) {
            setActiveJob(json.data);
            setJobs((prev) => prev.map((j) => (j.id === json.data.id ? json.data : j)));

            if (json.data.status === 'completed' && onTicketsGenerated) {
              onTicketsGenerated();
            }
          }
        } catch (err) {
          console.error('Poll error:', err);
        }
      }, 1200);
    }

    return () => {
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    };
  }, [activeJob, onTicketsGenerated]);

  const handleStartJob = async () => {
    setIsStarting(true);
    try {
      const targetDate = new Date().toISOString().slice(0, 10);
      const res = await fetch('/api/jobs/swarm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: jobType,
          title:
            jobType === 'DAILY_TICKETS_GENERATION'
              ? `Generare 3 Bilete pe Zi Swarm (${targetDate})`
              : `Deep Swarm Research pe 5 Meciuri (${selectedLeague})`,
          targetLeague: selectedLeague,
          targetDate,
        }),
      });

      const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
      if (json.success && json.data) {
        setActiveJob(json.data);
        setJobs((prev) => [json.data, ...prev]);
      }
    } catch (err) {
      console.error('Error launching job:', err);
    } finally {
      setIsStarting(false);
    }
  };

  const getAgentBadgeColor = (agent: JobLog['agent']) => {
    switch (agent) {
      case 'Swarm Orchestrator':
        return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
      case 'Data Retriever':
        return 'text-sky-400 border-sky-500/30 bg-sky-500/10';
      case 'Corners Specialist':
        return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
      case 'Cards & Referee Analyst':
        return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
      case 'Odds Value Hunter':
        return 'text-purple-400 border-purple-500/30 bg-purple-500/10';
      case 'Ticket Synthesizer':
      default:
        return 'text-teal-400 border-teal-500/30 bg-teal-500/10';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in" id="swarm-jobs-section">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-zinc-900/90 border border-zinc-800 shadow-xl backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-400 border border-sky-500/30 text-[11px] font-black uppercase tracking-wider">
              Long-Running Background Jobs
            </span>
            <span className="text-zinc-500 text-xs">•</span>
            <span className="text-zinc-400 text-xs font-medium">Autonomus Swarm Intelligence</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1 flex items-center gap-2">
            <span>Consola de Joburi de Lungă Durată</span>
            <Cpu className="w-5 h-5 text-sky-400" />
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5 max-w-2xl">
            Lansează agenții autonomi să execute cercetări pe ultimele 5 meciuri, să aplice creierul NotebookLM și să sintetizeze cele 3 bilete zilnice în fundal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            value={jobType}
            onChange={(e) => setJobType(e.target.value as LongJob['type'])}
            className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-sky-500"
          >
            <option value="DAILY_TICKETS_GENERATION">🎯 Generare 3 Bilete pe Zi</option>
            <option value="DEEP_SWARM_RESEARCH">🔬 Deep Swarm Research 5 Meciuri</option>
          </select>

          <button
            type="button"
            onClick={handleStartJob}
            disabled={isStarting || activeJob?.status === 'running'}
            className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-lg shadow-sky-900/20 disabled:opacity-50 shrink-0"
          >
            {isStarting || activeJob?.status === 'running' ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-black" />
            )}
            <span>
              {activeJob?.status === 'running' ? 'Job în Rulare...' : 'Pornește Swarm Job'}
            </span>
          </button>
        </div>
      </div>

      {/* Main Grid: Active Job Console & Recent Jobs List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Active Job Console */}
        <div className="lg:col-span-2 space-y-4">
          {activeJob ? (
            <div className="p-5 rounded-2xl bg-zinc-900/90 border border-zinc-800 shadow-xl space-y-5">
              {/* Job Progress Header */}
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider border ${
                        activeJob.status === 'completed'
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                          : activeJob.status === 'running'
                          ? 'bg-sky-500/20 text-sky-400 border-sky-500/30 animate-pulse'
                          : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                      }`}
                    >
                      {activeJob.status.toUpperCase()}
                    </span>
                    <span className="text-xs font-mono text-zinc-400">{activeJob.targetDate}</span>
                  </div>

                  <span className="text-sm font-black font-mono text-sky-400">
                    {activeJob.progress}%
                  </span>
                </div>

                <h3 className="text-lg font-black text-white mt-2">{activeJob.title}</h3>
                <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-sky-400" />
                  <span>Pas Curent: <strong className="text-zinc-200">{activeJob.currentStep}</strong></span>
                </p>

                {/* Progress Bar */}
                <div className="w-full bg-zinc-950 h-2.5 rounded-full mt-3 overflow-hidden border border-zinc-800">
                  <div
                    className={`h-full transition-all duration-500 ${
                      activeJob.status === 'completed'
                        ? 'bg-emerald-500'
                        : activeJob.status === 'failed'
                        ? 'bg-rose-500'
                        : 'bg-gradient-to-r from-sky-500 via-teal-400 to-emerald-400'
                    }`}
                    style={{ width: `${activeJob.progress}%` }}
                  />
                </div>
              </div>

              {/* Terminal Logs Stream */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-zinc-400 border-b border-zinc-800 pb-2">
                  <div className="flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Swarm Execution Stream (node:sqlite logs)</span>
                  </div>
                  <span className="text-[11px] text-zinc-500">{activeJob.logs.length} mesaje</span>
                </div>

                <div className="p-3.5 rounded-xl bg-black/90 border border-zinc-800/80 font-mono text-xs max-h-72 overflow-y-auto space-y-2.5">
                  {activeJob.logs.map((log: JobLog, idx: number) => (
                    <div key={idx} className="flex items-start gap-2.5 leading-relaxed text-[11px]">
                      <span className="text-zinc-600 shrink-0 text-[10px] pt-0.5">
                        {log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : '00:00:00'}
                      </span>

                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border shrink-0 ${getAgentBadgeColor(
                          log.agent
                        )}`}
                      >
                        {log.agent}
                      </span>

                      <span
                        className={`flex-1 ${
                          log.level === 'error'
                            ? 'text-rose-400 font-bold'
                            : log.level === 'success'
                            ? 'text-emerald-300'
                            : log.level === 'warn'
                            ? 'text-amber-300'
                            : 'text-zinc-300'
                        }`}
                      >
                        {log.message}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Result Summary Box when Completed */}
              {activeJob.resultSummary && (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-xs space-y-2">
                  <div className="flex items-center gap-2 font-black text-emerald-400 text-xs uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Rezultat Job Swarm</span>
                  </div>
                  <p className="leading-relaxed text-zinc-300">{activeJob.resultSummary}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 rounded-2xl bg-zinc-900/40 border border-zinc-800 text-center text-zinc-500 space-y-3">
              <Clock className="w-8 h-8 mx-auto text-zinc-600" />
              <p className="text-xs">Niciun swarm job selectat. Pornește un nou job din meniul de sus.</p>
            </div>
          )}
        </div>

        {/* Right 1 Col: Recent Jobs History */}
        <div className="space-y-3">
          <h3 className="text-xs font-black text-zinc-300 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-zinc-400" />
            <span>Istoric Joburi Swarm (SQLite)</span>
          </h3>

          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {jobs.map((job) => (
              <button
                key={job.id}
                type="button"
                onClick={() => setActiveJob(job)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all space-y-1.5 ${
                  activeJob?.id === job.id
                    ? 'bg-zinc-800/90 border-sky-500/50 shadow-lg'
                    : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span
                    className={`font-black uppercase tracking-wider px-1.5 py-0.5 rounded ${
                      job.status === 'completed'
                        ? 'text-emerald-400 bg-emerald-500/10'
                        : job.status === 'running'
                        ? 'text-sky-400 bg-sky-500/10 animate-pulse'
                        : 'text-zinc-400 bg-zinc-800'
                    }`}
                  >
                    {job.status}
                  </span>
                  <span className="text-zinc-500 font-mono">
                    {new Date(job.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-zinc-200 line-clamp-1">{job.title}</h4>
                <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono">
                  <span>Progres: {job.progress}%</span>
                  <span>{job.logs.length} logs</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
