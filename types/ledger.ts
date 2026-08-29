export type AgentName =
  | 'Gemma-Ledger Agent'
  | 'Quant xG Analyst'
  | 'Tactical Modeler'
  | 'Corners Specialist'
  | 'Cards & Referee Analyst'
  | 'Odds Value Hunter'
  | 'Context & Motivation Specialist'
  | 'Ticket Synthesizer';

export type DecisionOutcomeStatus = 'WIN' | 'LOST' | 'VOID' | 'PENDING';

export interface AgentDecisionRecord {
  id: string;
  matchId: string;
  matchTitle: string;
  league: string;
  matchDate: string;
  agentName: AgentName;
  decisionType: 'PREDICTION' | 'SELECTION' | 'VALUE_EDGE' | 'WARNING' | 'SYNTHESIS' | 'CONTEXT_SCAN';
  recommendation: string;
  confidence: number;
  odds: number;
  bookmaker: string;
  status: DecisionOutcomeStatus;
  actualResult?: string;
  gemmaFeedback?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AgentScorecard {
  agentName: AgentName;
  roleDescription: string;
  totalDecisions: number;
  wonCount: number;
  lostCount: number;
  pendingCount: number;
  voidCount: number;
  winRate: number; // %
  errorRate: number; // % (100 - winRate)
  profitUnits: number;
  roi: number;
  calibrationStatus: 'OPTIMAL' | 'CALIBRATING' | 'NEEDS_ADJUSTMENT';
  activeDirective?: string;
  lastAuditedAt: string;
}

export interface GemmaDirective {
  id: string;
  targetAgent: AgentName | 'ALL';
  title: string;
  lessonLearned: string;
  adjustmentRule: string;
  errorRateDetected: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LedgerAuditReport {
  timestamp: string;
  totalDecisionsAudited: number;
  overallWinRate: number;
  overallErrorRate: number;
  netProfitUnits: number;
  scorecards: AgentScorecard[];
  newDirectivesGenerated: GemmaDirective[];
  summaryMessage: string;
}
