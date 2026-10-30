export const COMPETITION_MAPPING = {
  SUPERLIGA_ID: 'soccer_romania_liga1', // The Odds API key
  FOOTBALL_DATA_ID: 2096, // football-data API id
};

export const TEAM_NAME_MAPPING: Record<string, string> = {
  'FCSB': 'FCSB',
  'CFR Cluj': 'CFR 1907 Cluj',
  'Universitatea Craiova': 'CS Universitatea Craiova',
  'Rapid Bucuresti': 'FC Rapid 1923',
  'Dinamo': 'FC Dinamo Bucuresti'
};

export interface BookmakerOdds {
  bookmaker: string;
  home: string;
  draw: string;
  away: string;
}

export class RomanianBookmakers {
  static async getSuperbetOdds(matchId: string): Promise<BookmakerOdds> {
    console.log(`[Scraper] Fetching Superbet odds for match ${matchId}`);
    // Simulate API fetch / scrape
    return {
      bookmaker: 'Superbet',
      home: '2.10',
      draw: '3.30',
      away: '3.40'
    };
  }

  static async getBetanoOdds(matchId: string): Promise<BookmakerOdds> {
    console.log(`[Scraper] Fetching Betano Romania odds for match ${matchId}`);
    // Simulate API fetch / scrape
    return {
      bookmaker: 'Betano Romania',
      home: '2.15',
      draw: '3.25',
      away: '3.45'
    };
  }
}
