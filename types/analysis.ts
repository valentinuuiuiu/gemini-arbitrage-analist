export interface MatchStatsInput {
  homeForm?: string;      // e.g. "W-W-D-L-W"
  awayForm?: string;      // e.g. "D-L-L-W-D"
  homeXG?: string;        // e.g. "1.85"
  awayXG?: string;        // e.g. "1.10"
  injuries?: string;      // e.g. "Gazde: Olaru (suspendat). Oaspeti: Alibec (incert)"
  h2h?: string;           // e.g. "FCSB a castigat 3 din ultimele 5 directe"
  bookmakerOdds?: {
    home?: string;
    draw?: string;
    away?: string;
    bookmaker?: string;   // "Superbet" | "Casa Pariurilor" | "Unibet" | "General"
  };
}

export interface AnalyzeRequest {
  liga: string;
  home: string;
  away: string;
  date: string;
  note?: string;
  stats?: MatchStatsInput;
  forceRefresh?: boolean;
  customRouterConfig?: {
    url?: string;
    apiKey?: string;
    model?: string;
  };
}

export interface RecommendedBet {
  market: string;         // e.g. "1X2", "Total Goluri", "GG/NG", "DNB"
  selection: string;      // e.g. "1 Solist", "Peste 1.5 Goluri", "Ambele Marcheaza"
  oddsEstimate?: string;  // e.g. "1.75"
  reasoning: string;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface AnalysisVerdict {
  verdict: 'HOME_WIN' | 'DRAW' | 'AWAY_WIN' | '1X' | 'X2' | '12' | 'OVER_GOALS' | 'UNDER_GOALS' | 'GG';
  verdictLabel: string;   // e.g. "Victorie Gazde (1)" sau "1X (Șansă Dublă)"
  headline: string;       // Titlu scurt și percutant
  prob: {
    home: number;         // e.g. 58
    draw: number;         // e.g. 24
    away: number;         // e.g. 18
  };
  confidence: number;     // 0 - 100%
  rationale: {
    dataAnalysis: string;     // Analist Date: xG, ultimele 5 meciuri, H2H, eficiență
    tacticalAnalysis: string; // Tactician: Stil de joc, posesie vs contraatac, faze fixe, zone cheie
    psychoPhysical: string;   // Psycho-Fizic: Moral, oboseală, rotație, meciuri europene, absențe
    synthesis: string;        // Sintezor: Concluzie integrată și logică finală
  };
  recommendedBets: RecommendedBet[];
  edge: string;               // Valoarea găsită vs casele de pariuri (Superbet/Casa Pariurilor/Unibet)
  warnings: string[];         // Avertismente / capcane posibile
  missingData: string[];      // Date care lipsesc și ar crește precizia
  generatedAt: string;
  modelUsed: string;
  fromCache?: boolean;        // true dacă rezultatul a fost servit instant din SQLite
  hitCount?: number;          // de câte ori a fost accesată această analiză
  cachedAt?: string;          // momentul când a fost salvată în SQLite
  cacheKey?: string;          // cheia unică de cache
}

export interface SavedAnalysis {
  id: string;
  request: AnalyzeRequest;
  result: AnalysisVerdict;
  savedAt: string;
}

/* ==========================================================================
   NOTEBOOK-LLM KNOWLEDGE VAULT TYPES
   ========================================================================== */

export interface KnowledgeDoc {
  id: string;
  title: string;
  category: 'corners' | 'cards' | 'tactics' | 'bookmakers' | 'general';
  tags: string[];
  content: string;
  isActive: boolean;
  sourceNote?: string;
  createdAt: string;
  updatedAt: string;
}

/* ==========================================================================
   3 DAILY TICKETS (BILETE PE ZI) TYPES
   ========================================================================== */

export interface TicketSelection {
  id: string;
  match: string;        // e.g. "FCSB vs CFR Cluj"
  league: string;       // e.g. "SuperLiga România"
  market: string;       // e.g. "Cornere Echipă", "Cartonașe", "1X2", "Total Goluri"
  selection: string;    // e.g. "Peste 3.5 Cornere FCSB", "Primul Cartonaș Galben", "1X & Peste 1.5"
  odds: number;         // e.g. 1.65
  confidence: number;   // e.g. 85 (%)
  specialistNote: string; // e.g. "FCSB generează o medie de 6.2 cornere acasă..."
  bookmaker: 'Superbet' | 'Casa Pariurilor' | 'Unibet' | 'Best Odds';
}

export interface DailyTicket {
  id: string;
  ticketDate: string;    // e.g. "2026-08-27"
  type: 'COTA_2_SIGURA' | 'SPECIALISTI_CORNERE_CARTONASE' | 'COTA_MARE_BOMBA';
  title: string;         // e.g. "Biletul Zilei - Cota 2 Sigură"
  subtitle: string;      // e.g. "Probabilitate înaltă, barieră redusă de risc"
  totalOdds: number;     // e.g. 2.18
  recommendedBookmaker: string; // e.g. "Superbet" / "Casa Pariurilor" / "Unibet"
  confidence: number;    // e.g. 82 (%)
  selections: TicketSelection[];
  analysisSynthesis: string; // Sinteza analiștilor pentru acest bilet
  cornersFocus?: string;     // Notă specifică a analistului de cornere
  cardsFocus?: string;       // Notă specifică a analistului de arbitraj & cartonașe
  status: 'PENDING' | 'WIN' | 'LOST';
  createdAt: string;
  generatedByModel?: string;
}

/* ==========================================================================
   LONG RUN JOBS & SWARM AGENT TYPES
   ========================================================================== */

export interface JobLog {
  timestamp: string;
  agent: 'Swarm Orchestrator' | 'Data Retriever' | 'Corners Specialist' | 'Cards & Referee Analyst' | 'Tactical Modeler' | 'Odds Value Hunter' | 'Context & Motivation Specialist' | 'Gemma-Ledger Agent' | 'Ticket Synthesizer';
  message: string;
  level: 'info' | 'success' | 'warn' | 'error';
  details?: Record<string, unknown>;
}

export interface LongJob {
  id: string;
  type: 'DAILY_TICKETS_GENERATION' | 'DEEP_SWARM_RESEARCH' | 'KNOWLEDGE_SYNTHESIS';
  title: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number; // 0 - 100
  currentStep: string;
  targetLeague?: string;
  targetDate?: string;
  logs: JobLog[];
  resultSummary?: string;
  outputData?: {
    tickets?: DailyTicket[];
    analyzedMatches?: string[];
    knowledgeApplied?: string[];
  };
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  error?: string;
}

/* ==========================================================================
   ACCURACY & PREDICTION OUTCOMES STATS TYPES (RECHARTS)
   ========================================================================== */

export type OutcomeStatus = 'WIN' | 'LOST' | 'VOID' | 'PENDING';

export interface PredictionOutcome {
  id: string;
  matchId: string;
  matchTitle: string;
  league: string;
  market: string;
  prediction: string;
  odds: number;
  confidence: number;
  bookmaker: string;
  status: OutcomeStatus;
  actualResult?: string;
  matchDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface AccuracyStats {
  totalCount: number;
  wonCount: number;
  lostCount: number;
  voidCount: number;
  pendingCount: number;
  winRate: number;
  roi: number;
  totalProfitUnits: number;
  marketBreakdown: Array<{
    market: string;
    won: number;
    lost: number;
    total: number;
    winRate: number;
  }>;
  bookmakerBreakdown: Array<{
    bookmaker: string;
    won: number;
    lost: number;
    total: number;
    winRate: number;
    avgOdds: number;
  }>;
  trendData: Array<{
    period: string;
    won: number;
    lost: number;
    total: number;
    winRate: number;
    profit: number;
  }>;
  confidenceBreakdown: Array<{
    tier: string;
    won: number;
    lost: number;
    total: number;
    winRate: number;
  }>;
  recentOutcomes: PredictionOutcome[];
}

