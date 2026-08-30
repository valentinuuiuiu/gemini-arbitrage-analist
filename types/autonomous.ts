export interface AutonomousCronConfig {
  id: string;
  isActive: boolean;
  intervalMinutes: number;
  targetLeagues: string[];
  autoPredict: boolean;
  autoVerifyMatches: boolean;
  autoLearnGemma: boolean;
  autoStakeRevolut: boolean;
  lastRunAt?: string;
  nextRunAt?: string;
  totalCyclesExecuted: number;
  totalPredictionsGenerated: number;
  totalMatchesSettled: number;
  cumulativeProfitRon: number;
  winRate: number;
  updatedAt: string;
}

export interface AutonomousCycleStep {
  step: string;
  timestamp: string;
  message: string;
  status: 'info' | 'success' | 'warn' | 'error';
  details?: Record<string, unknown>;
}

export interface AutonomousCycleLog {
  id: string;
  timestamp: string;
  cycleNumber: number;
  executionMode: 'LIVE_CRON' | 'FAST_SIMULATION_LEARNING' | 'MANUAL_TRIGGER';
  durationMs: number;
  matchesFound: number;
  predictionsCreated: number;
  ticketsGenerated: number;
  matchesVerified: number;
  outcomesWon: number;
  outcomesLost: number;
  profitDeltaRon: number;
  directivesGenerated: number;
  status: 'COMPLETED' | 'RUNNING' | 'FAILED';
  summary: string;
  steps: AutonomousCycleStep[];
}

export interface BookmakerMarketEdge {
  bookmaker: 'Superbet' | 'Casa Pariurilor' | 'Unibet';
  market: string;
  aiProbability: number;
  bookmakerOdds: number;
  impliedProbability: number;
  edgePercentage: number;
  sampleSize: number;
  historicalHitRate: number;
  verdict: 'VALUE_FOUND' | 'FAIR_PRICE' | 'TRAP_AVOID';
  explanation: string;
}

export interface AutonomousSimulationResult {
  simulationId: string;
  matchesSimulatedCount: number;
  preCalibrationWinRate: number;
  postCalibrationWinRate: number;
  brierScoreImprovement: number;
  netProfitRon: number;
  roiPercentage: number;
  generatedDirectives: Array<{
    targetAgent: string;
    title: string;
    lessonLearned: string;
    adjustmentRule: string;
  }>;
  cycleLog: AutonomousCycleLog;
}
