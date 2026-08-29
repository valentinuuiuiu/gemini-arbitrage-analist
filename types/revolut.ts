export type RevolutMode = 'SANDBOX' | 'OPEN_BANKING' | 'REVOLUT_PAY';

export interface RevolutConfig {
  clientId: string;
  apiKeyMasked: string;
  mode: RevolutMode;
  webhookUrl: string;
  isConnected: boolean;
  currency: string;
  totalBankrollRon: number;
  maxUnitSizeRon: number;
  kellyFraction: number; // e.g. 0.5 for Half Kelly, 0.25 for Quarter Kelly
  autoProfitLockThresholdRon: number;
  autoProfitLockPercent: number; // e.g. 50%
  updatedAt: string;
}

export type VaultStrategyType =
  | 'COTA_2_SIGURA'
  | 'SPECIALISTI_CORNERE_CARTONASE'
  | 'BOMBA_VALUE_HUNTER'
  | 'PROFIT_LOCK';

export interface BankrollVault {
  id: string;
  name: string;
  strategyType: VaultStrategyType;
  allocationPercent: number;
  balanceRon: number;
  activeStakedRon: number;
  totalProfitRon: number;
  winCount: number;
  lossCount: number;
  revolutPocketName: string;
  color: string;
  updatedAt: string;
}

export type TransactionType =
  | 'DEPOSIT'
  | 'WITHDRAWAL'
  | 'BET_STAKE'
  | 'BET_PAYOUT'
  | 'PROFIT_TRANSFER'
  | 'REVOLUT_SYNC';

export interface BankrollTransaction {
  id: string;
  vaultId: string;
  vaultName: string;
  type: TransactionType;
  amountRon: number;
  ticketId?: string;
  matchTitle?: string;
  revolutRefId?: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
  notes: string;
  createdAt: string;
}

export interface KellyCalculation {
  odds: number;
  confidencePercent: number;
  bankrollRon: number;
  kellyFraction: number; // 0.25 to 1.0
  optimalFraction: number; // decimal e.g. 0.04
  recommendedStakeRon: number;
  recommendedUnits: number;
  expectedValuePercent: number; // Edge %
  bookmakerImpliedProb: number;
  aiProb: number;
  isPositiveEdge: boolean;
  bookmakerLinks: {
    superbetSlipUrl?: string;
    casaPariurilorUrl?: string;
    unibetUrl?: string;
  };
}

export interface LedgerDiagnosticResult {
  status: 'HEALTHY' | 'DEGRADED' | 'ERROR';
  timestamp: string;
  checks: {
    sqliteConnection: boolean;
    decisionsTableCount: number;
    directivesTableCount: number;
    scorecardsGenerated: boolean;
    selfCorrectionLoopPassed: boolean;
    promptInjectionContextValid: boolean;
    recentTestDecisionSaved: boolean;
  };
  totalDecisionsLogged: number;
  activeDirectivesCount: number;
  overallWinRate: number;
  calibratedAgentsCount: number;
  memoryInjectionSnippet: string;
  executionTimeMs: number;
  recommendations: string[];
}
