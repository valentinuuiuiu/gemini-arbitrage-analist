/**
 * Match Cache Key Utility
 * Generates deterministic, normalized cache keys based on input criteria:
 * (liga, home team, away team, date/time)
 */

export interface MatchKeyCriteria {
  liga?: string | null;
  home?: string | null;
  away?: string | null;
  date?: string | null;
}

/**
 * Clean and normalize a string into an URL-safe and deterministic slug
 */
function normalizeSegment(str: string | null | undefined, fallback: string): string {
  if (!str) return fallback;
  return str
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove Romanian and other diacritics
    .replace(/[^a-z0-9]+/g, '-') // convert spaces & special chars to hyphens
    .replace(/^-+|-+$/g, '') // trim leading and trailing hyphens
    || fallback;
}

/**
 * Normalizes date input into a deterministic YYYY-MM-DD or standard slug format
 */
function normalizeDate(dateStr: string | null | undefined): string {
  if (!dateStr) return 'nodate';

  const clean = dateStr.trim();
  // If format is like "2026-08-30 20:30" or ISO "2026-08-30T20:30:00Z"
  const normalized = clean
    .toLowerCase()
    .replace(/[T\s]+/g, '-')
    .replace(/[:.]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');

  return normalized || 'nodate';
}

/**
 * Generates a unique, normalized cache key for football matches
 * Supports both individual arguments or a criteria object.
 *
 * Example output: "superliga-romania_fcsb_cfr-cluj_2026-08-30-20-30"
 */
export function generateCacheKey(
  ligaOrCriteria: string | MatchKeyCriteria,
  homeParam?: string,
  awayParam?: string,
  dateParam?: string
): string {
  let liga = '';
  let home = '';
  let away = '';
  let date = '';

  if (typeof ligaOrCriteria === 'object' && ligaOrCriteria !== null) {
    liga = ligaOrCriteria.liga || '';
    home = ligaOrCriteria.home || '';
    away = ligaOrCriteria.away || '';
    date = ligaOrCriteria.date || '';
  } else {
    liga = ligaOrCriteria || '';
    home = homeParam || '';
    away = awayParam || '';
    date = dateParam || '';
  }

  const normLiga = normalizeSegment(liga, 'general');
  const normHome = normalizeSegment(home, 'home');
  const normAway = normalizeSegment(away, 'away');
  const normDate = normalizeDate(date);

  return `${normLiga}_${normHome}_${normAway}_${normDate}`;
}

/**
 * Alias for generateCacheKey with explicit criteria object typing
 */
export function generateMatchCacheKey(criteria: MatchKeyCriteria): string {
  return generateCacheKey(criteria);
}
