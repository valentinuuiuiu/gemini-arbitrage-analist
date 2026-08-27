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
}

export interface SavedAnalysis {
  id: string;
  request: AnalyzeRequest;
  result: AnalysisVerdict;
  savedAt: string;
}
