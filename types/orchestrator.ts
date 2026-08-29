export interface OrchestratorMatch {
  id: string;
  home: string;
  away: string;
  league: string;
  country?: string;
  date: string;
  market: string;
  selection: string;
  odds: number;
  confidence: number; // 0 - 100%
  bookmaker: 'Superbet' | 'Casa Pariurilor' | 'Unibet' | 'Best Odds';
  edge: string;
  last5Home: string;
  last5Away: string;
  homeXG: string;
  awayXG: string;
  consensusScore: number; // 1 to 4 agents
  reasoning: string;
  specialistTag: 'Cornere & Flancuri' | 'Cartonașe & Arbitru' | 'xG & Formă' | 'Cotă Sigură' | 'Value Edge' | 'Șansă Dublă';
  keyWarning?: string;
}

export interface OrchestratorLog {
  timestamp: string;
  agent:
    | 'Swarm Orchestrator'
    | 'Data Retriever'
    | 'Corners Specialist'
    | 'Cards & Referee Analyst'
    | 'Context & Motivation Specialist'
    | 'Tactical Modeler'
    | 'Odds Value Hunter'
    | 'Gemma-Ledger Agent'
    | 'Ticket Synthesizer';
  message: string;
  level: 'info' | 'success' | 'warn' | 'error';
}

export interface OrchestratorMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  swarmStatus?: 'thinking' | 'researching' | 'synthesizing' | 'completed' | 'error';
  swarmLogs?: OrchestratorLog[];
  matches?: OrchestratorMatch[];
  statsSummary?: {
    totalAnalyzed: number;
    avgOdds: number;
    avgConfidence: number;
    highConfidenceCount: number;
    leaguesCovered: string[];
  };
}

export interface OrchestratorRequest {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  customRouterConfig?: {
    url?: string;
    apiKey?: string;
    model?: string;
  };
  requestedMatchCount?: number;
  preferredLeagues?: string[];
  preferredBookmaker?: string;
  minConfidence?: number;
}

export interface OrchestratorApiResponse {
  success: boolean;
  reply: string;
  matches?: OrchestratorMatch[];
  swarmLogs?: OrchestratorLog[];
  statsSummary?: {
    totalAnalyzed: number;
    avgOdds: number;
    avgConfidence: number;
    highConfidenceCount: number;
    leaguesCovered: string[];
  };
  source?: string;
  error?: string;
}
