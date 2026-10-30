export interface Competition {
  id: number;
  name: string;
  code: string;
  type: string;
  emblem: string;
}

export interface Team {
  id: number;
  name: string;
  shortName: string;
  tla: string;
  crest: string;
}

export interface Score {
  winner: string | null;
  duration: string;
  fullTime: {
    home: number | null;
    away: number | null;
  };
  halfTime: {
    home: number | null;
    away: number | null;
  };
}

export interface Fixture {
  id: number;
  utcDate: string;
  status: string;
  matchday: number;
  stage: string;
  group: string | null;
  lastUpdated: string;
  homeTeam: Team;
  awayTeam: Team;
  score: Score;
}

export interface TeamStats {
  id: number;
  name: string;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  form: string;
}

export interface StandingTableItem extends TeamStats {
  position: number;
  team: Team;
}

export interface Standings {
  stage: string;
  type: string;
  group: string | null;
  table: StandingTableItem[];
}

const API_BASE_URL = 'https://api.football-data.org/v4';

// Simple in-memory cache for rate limit fallbacks
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 1000 * 60 * 5; // 5 minutes cache

async function fetchWithCacheAndRetry<T>(url: string, options: RequestInit = {}): Promise<T> {
  const apiKey = process.env.FOOTBALL_DATA_API_KEY;
  if (!apiKey) {
    throw new Error('FOOTBALL_DATA_API_KEY environment variable is not set');
  }

  const cacheKey = url;
  const cachedItem = cache.get(cacheKey);

  // If we have a valid cache, return it
  if (cachedItem && Date.now() - cachedItem.timestamp < CACHE_TTL) {
    return cachedItem.data as T;
  }

  const headers = {
    ...options.headers,
    'X-Auth-Token': apiKey,
    'Content-Type': 'application/json',
  };

  try {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers,
    });

    if (response.status === 429) {
      console.warn('Rate limit exceeded for football-data API. Attempting fallback to cache.');
      // If rate limited and we have ANY cached data (even expired), use it
      if (cachedItem) {
        console.warn('Using expired cache due to rate limit.');
        return cachedItem.data as T;
      }
      throw new Error('Rate limit exceeded and no fallback cache available.');
    }

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    
    // Update cache
    cache.set(cacheKey, { data, timestamp: Date.now() });
    
    return data as T;
  } catch (error) {
    // On network error or other fetch failure, try fallback
    if (cachedItem) {
      console.warn('Fetch failed, using cached data as fallback.', error);
      return cachedItem.data as T;
    }
    throw error;
  }
}

export async function fetchFixturesByCompetition(
  code: string,
  dateFrom?: string,
  dateTo?: string
): Promise<{ competition: Competition; matches: Fixture[] }> {
  let url = `/competitions/${code}/matches`;
  const params = new URLSearchParams();
  if (dateFrom) params.append('dateFrom', dateFrom);
  if (dateTo) params.append('dateTo', dateTo);
  
  if (params.toString()) {
    url += `?${params.toString()}`;
  }

  return fetchWithCacheAndRetry<{ competition: Competition; matches: Fixture[] }>(url);
}

export async function fetchTeamRecentForm(
  teamId: number,
  lastMatches: number = 5
): Promise<{ matches: Fixture[] }> {
  const url = `/teams/${teamId}/matches?limit=${lastMatches}&status=FINISHED`;
  return fetchWithCacheAndRetry<{ matches: Fixture[] }>(url);
}

export async function fetchStandings(
  competitionCode: string
): Promise<{ competition: Competition; standings: Standings[] }> {
  const url = `/competitions/${competitionCode}/standings`;
  return fetchWithCacheAndRetry<{ competition: Competition; standings: Standings[] }>(url);
}
