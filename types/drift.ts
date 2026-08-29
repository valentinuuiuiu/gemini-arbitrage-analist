import { AgentName } from '@/types/ledger';

export type DriftStatus = 'NORMAL' | 'DRIFT_WARNING' | 'CRITICAL_DRIFT' | 'CALIBRATING';

export interface DriftMonitorConfig {
  id: string;
  minAccuracyThreshold: number; // e.g. 78.0 (%)
  maxBrierScoreThreshold: number; // e.g. 0.22
  autoCalibrationEnabled: boolean; // default true
  rollingWindowSize: number; // e.g. 20 matches
  driftSensitivity: 'LOW' | 'MEDIUM' | 'HIGH';
  lastCheckedAt: string;
  updatedAt: string;
}

export interface SubAgentDriftMetric {
  agentName: AgentName;
  role: string;
  totalDecisions: number;
  wonCount: number;
  lostCount: number;
  currentAccuracy: number; // %
  baselineAccuracy: number; // %
  driftDelta: number; // current - baseline
  brierScore: number;
  divergenceLevel: 'OPTIMAL' | 'DRIFTING' | 'CRITICAL';
  recommendedBiasCorrection: string;
}

export interface MarketDriftMetric {
  marketName: string;
  predictedCount: number;
  actualWins: number;
  accuracyRate: number;
  driftDelta: number;
  isDivergent: boolean;
}

export interface CalibrationBin {
  confidenceBin: string; // e.g. "60-69%", "70-79%", "80-89%", "90-100%"
  predictedConfidenceAvg: number;
  actualWinRate: number;
  divergenceGap: number; // predicted - actual
  sampleCount: number;
  status: 'ALIGNED' | 'OVERCONFIDENT' | 'UNDERCONFIDENT';
}

export interface RollingAccuracyPoint {
  date: string;
  timestamp: string;
  matchTitle: string;
  rollingAccuracy: number;
  targetThreshold: number;
  driftDelta: number;
  outcome: 'WIN' | 'LOST' | 'VOID';
}

export interface HistoricalMatchDriftRecord {
  id: string;
  matchTitle: string;
  league: string;
  matchDate: string;
  agentName: AgentName;
  market: string;
  prediction: string;
  predictedConfidence: number;
  odds: number;
  actualResult: string;
  status: 'WIN' | 'LOST' | 'VOID' | 'PENDING';
  isDivergent: boolean;
  driftExplanation?: string;
}

export interface AutoCalibrationStepLog {
  step: string;
  timestamp: string;
  status: 'pending' | 'success' | 'warn' | 'error';
  detail: string;
}

export interface AutoCalibrationEvent {
  id: string;
  timestamp: string;
  triggerReason: string;
  preAccuracy: number;
  postAccuracy: number;
  threshold: number;
  status: 'TRIGGERED' | 'EXECUTING' | 'COMPLETED' | 'FAILED';
  directivesGeneratedCount: number;
  calibratedAgents: AgentName[];
  stepLogs: AutoCalibrationStepLog[];
  summary: string;
  directivesSummary?: string[];
}

export interface DriftMetricsPayload {
  config: DriftMonitorConfig;
  status: DriftStatus;
  currentAccuracy: number;
  targetThreshold: number;
  accuracyDelta: number;
  driftDetected: boolean;
  brierScore: number;
  totalHistoricalDecisions: number;
  resolvedMatchesCount: number;
  rollingAccuracyHistory: RollingAccuracyPoint[];
  subAgentDrifts: SubAgentDriftMetric[];
  marketDrifts: MarketDriftMetric[];
  calibrationCurve: CalibrationBin[];
  recentMatches: HistoricalMatchDriftRecord[];
  activeDirectivesCount: number;
  lastCalibrationEvent?: AutoCalibrationEvent | null;
  recentCalibrationLogs: AutoCalibrationEvent[];
}
