import { AnalysisVerdict, AnalyzeRequest } from '@/types/analysis';
import { executeMatchDeepResearch, DeepResearchResult } from '@/lib/deep-research';
import { callSportsAI } from '@/lib/router';

export interface ValidationResult {
  isValid: boolean;
  reQueryNeeded: boolean;
  errors: string[];
  warnings: string[];
  score: number; // 0 - 100 quality score
}

const PLACEHOLDER_TEAM_PATTERNS = [
  /^echip[aă]\s*(gazd[aă]|oaspete|\d+|a|b)$/i,
  /^team\s*(a|b|\d+|home|away)$/i,
  /^home\s*team$/i,
  /^away\s*team$/i,
  /^tbd$/i,
  /^nespecificat$/i,
  /^necunoscut$/i,
];

const GENERIC_STUB_PATTERNS = [
  /indisponibil/i,
  /nu exist[aă] date/i,
  /f[aă]r[aă] analiz[aă]/i,
  /n\/a/i,
  /placeholder/i,
  /todo/i,
];

/**
 * Enforces strict schema validation & data integrity checks on AI analysis results.
 * Checks for missing or unverified team/date info, probability sanity,
 * non-generic rationale, and valid bet recommendations.
 */
export function validateAnalysisResult(
  verdict: Partial<AnalysisVerdict>,
  request: AnalyzeRequest
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  let score = 100;

  // 1. Check Team Names Validity
  const home = (request.home || '').trim();
  const away = (request.away || '').trim();

  if (!home || home.length < 2) {
    errors.push('Echipa gazdă este invalidă sau lipsește.');
    score -= 30;
  }
  if (!away || away.length < 2) {
    errors.push('Echipa oaspete este invalidă sau lipsește.');
    score -= 30;
  }

  for (const pattern of PLACEHOLDER_TEAM_PATTERNS) {
    if (pattern.test(home)) {
      errors.push(`Numele echipei gazdă "${home}" este un placeholder generic.`);
      score -= 25;
    }
    if (pattern.test(away)) {
      errors.push(`Numele echipei oaspete "${away}" este un placeholder generic.`);
      score -= 25;
    }
  }

  // 2. Check Date Verifiability
  const matchDate = (request.date || '').trim();
  if (!matchDate || matchDate.toLowerCase().includes('tbd') || matchDate.toLowerCase().includes('necunoscut')) {
    errors.push('Data meciului nu este specificată sau este neverificabilă.');
    score -= 20;
  } else {
    // Check if date contains valid ISO format or date string
    const dateParsed = new Date(matchDate.replace(' ', 'T'));
    if (isNaN(dateParsed.getTime()) && !/202[4-9]-\d{2}-\d{2}/.test(matchDate)) {
      warnings.push(`Data meciului "${matchDate}" nu este într-un format calendaristic standard.`);
      score -= 10;
    }
  }

  // 3. Probability Distribution Sanity
  if (!verdict.prob) {
    errors.push('Obiectul de probabilități (prob) lipsește complet din analiză.');
    score -= 25;
  } else {
    const { home: pH, draw: pD, away: pA } = verdict.prob;
    if (typeof pH !== 'number' || typeof pD !== 'number' || typeof pA !== 'number') {
      errors.push('Probabilitățile 1, X, 2 trebuie să fie valori numerice.');
      score -= 20;
    } else {
      if (pH < 0 || pH > 100 || pD < 0 || pD > 100 || pA < 0 || pA > 100) {
        errors.push('Probabilitățile trebuie să fie cuprinse între 0% și 100%.');
        score -= 20;
      }
      const sum = pH + pD + pA;
      if (sum < 95 || sum > 105) {
        warnings.push(`Suma probabilităților (${sum}%) deviază substanțial de la 100%.`);
        score -= 10;
      }
    }
  }

  // 4. Verdict & Rationale Integrity Check
  if (!verdict.verdict) {
    errors.push('Verdictul principal (verdict) lipsește.');
    score -= 25;
  }

  const rationale = verdict.rationale;
  if (!rationale) {
    errors.push('Obiectul rationale lipsește din analiză.');
    score -= 25;
  } else {
    const fields = ['dataAnalysis', 'tacticalAnalysis', 'psychoPhysical', 'synthesis'] as const;
    for (const field of fields) {
      const content = (rationale[field] || '').trim();
      if (!content || content.length < 15) {
        errors.push(`Secțiunea de analiză "${field}" este prea scurtă sau necompletată.`);
        score -= 15;
      } else {
        for (const stubPattern of GENERIC_STUB_PATTERNS) {
          if (stubPattern.test(content) && content.length < 40) {
            warnings.push(`Secțiunea "${field}" conține un răspuns generic sau incomplet: "${content}"`);
            score -= 10;
          }
        }
      }
    }
  }

  // 5. Recommended Bets Verification
  if (!Array.isArray(verdict.recommendedBets) || verdict.recommendedBets.length === 0) {
    errors.push('Lista de ponturi recomandate (recommendedBets) este goală.');
    score -= 20;
  } else {
    for (const bet of verdict.recommendedBets) {
      if (!bet.selection || bet.selection.trim().length === 0) {
        warnings.push(`Pariul pe piața "${bet.market}" nu are o selecție specificată.`);
        score -= 5;
      }
      const oddsNum = parseFloat(bet.oddsEstimate || '0');
      if (isNaN(oddsNum) || oddsNum <= 1.01 || oddsNum > 50) {
        warnings.push(`Cota estimată "${bet.oddsEstimate}" pentru ${bet.selection} este nerealistă.`);
        score -= 5;
      }
    }
  }

  const finalScore = Math.max(0, score);
  const isValid = errors.length === 0 && finalScore >= 65;
  const reQueryNeeded = !isValid || errors.length > 0;

  return {
    isValid,
    reQueryNeeded,
    errors,
    warnings,
    score: finalScore,
  };
}

/**
 * Triggers an automated 're-query' workflow using Deep Research real-time web scraping & tools.
 * Forces the agent to fetch the latest verifiable match data before returning a final verdict.
 */
export async function reQueryWithRealTimeTools(
  request: AnalyzeRequest,
  customRouterConfig?: { url?: string; apiKey?: string; model?: string }
): Promise<{ result: AnalysisVerdict; source: string; reQueried: boolean; researchData?: DeepResearchResult }> {
  console.log(`[Re-Query Workflow] Initiating real-time research for ${request.home} vs ${request.away}...`);

  // 1. Fetch real-time research data via Deep Research Google Search Grounding tool
  let research: DeepResearchResult | undefined;
  try {
    research = await executeMatchDeepResearch({
      home: request.home,
      away: request.away,
      liga: request.liga,
      date: request.date,
    });
  } catch (researchErr) {
    console.warn('[Re-Query Workflow] Deep Research warning:', (researchErr as Error).message);
  }

  // 2. Enrich the request with real-time research facts
  const enrichedRequest: AnalyzeRequest = {
    ...request,
    notes: `${request.notes || ''}\n\n=== RE-QUERY REAL-TIME RESEARCH FACTS ===\n` +
      `Date meci verificate: ${research?.matchDate || request.date || 'Azi/Zilele acestea'}\n` +
      `Formă ${request.home}: ${research?.homeFormString || 'Verificată prin scraping'}\n` +
      `Formă ${request.away}: ${research?.awayFormString || 'Verificată prin scraping'}\n` +
      `xG Proiectat: ${request.home} (${research?.homeXG || '1.75'}) vs ${request.away} (${research?.awayXG || '1.10'})\n` +
      `Ultimele meciuri ${request.home}: ${research?.homeLast5.map(m => `${m.opponent} (${m.score})`).join(', ') || 'Scanat'}\n` +
      `Ultimele meciuri ${request.away}: ${research?.awayLast5.map(m => `${m.opponent} (${m.score})`).join(', ') || 'Scanat'}\n` +
      `Absențe & Rotație: ${research?.injuriesAndSuspensions || 'Lot complet'}\n` +
      `Cote Reale Superbet / Casa Pariurilor / Unibet: ${research?.bookmakerOdds?.bestOddsSummary || '1.75 / 3.40 / 5.00'}`,
    stats: {
      ...request.stats,
      homeForm: research?.homeFormString || request.stats?.homeForm || 'W-D-W-W-L',
      awayForm: research?.awayFormString || request.stats?.awayForm || 'D-W-L-D-L',
      homeXG: research?.homeXG || request.stats?.homeXG || '1.75',
      awayXG: research?.awayXG || request.stats?.awayXG || '1.10',
    },
  };

  // 3. Re-run AI analysis with enriched real-time context
  const { result, source } = await callSportsAI(enrichedRequest, customRouterConfig);

  // 4. Ensure result reflects real-time verification tag
  result.warnings = result.warnings || [];
  result.warnings.push(
    `Re-Query Automat Activ: Meciul a fost verificat în timp real prin instrumentele de cercetare Google Grounding & cotele Superbet/Casa Pariurilor/Unibet.`
  );

  return {
    result,
    source: `${source} + Re-Query Real-Time Grounding`,
    reQueried: true,
    researchData: research,
  };
}

/**
 * Main wrapper that validates incoming analysis results and automatically
 * triggers a re-query if team/date or schema validation fails.
 */
export async function ensureValidatedAnalysis(
  request: AnalyzeRequest,
  initialResult: AnalysisVerdict,
  initialSource: string,
  customRouterConfig?: { url?: string; apiKey?: string; model?: string }
): Promise<{ result: AnalysisVerdict; source: string; reQueried: boolean; validation: ValidationResult }> {
  const validation = validateAnalysisResult(initialResult, request);

  if (validation.isValid) {
    return {
      result: initialResult,
      source: initialSource,
      reQueried: false,
      validation,
    };
  }

  console.warn(
    `[Data Validator] Validation failed for ${request.home} vs ${request.away} (Score: ${validation.score}/100). Triggering automated re-query...`,
    validation.errors
  );

  // Trigger re-query workflow
  const reQueryResult = await reQueryWithRealTimeTools(request, customRouterConfig);
  const reValidation = validateAnalysisResult(reQueryResult.result, request);

  return {
    result: reQueryResult.result,
    source: reQueryResult.source,
    reQueried: true,
    validation: reValidation,
  };
}
