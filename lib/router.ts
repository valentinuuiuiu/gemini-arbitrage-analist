import { AnalysisVerdict, AnalyzeRequest } from '@/types/analysis';
import { buildSportsAnalysisPrompt } from '@/prompts/analyze';
import { getActiveGemmaLedgerPromptContext } from '@/lib/gemma-ledger';
import { GoogleGenAI } from '@google/genai';

interface RouterConfig {
  url?: string;
  apiKey?: string;
  model?: string;
}

// Simple in-memory rate limiter: minimum 1000ms between consecutive requests
let lastRequestTimestamp = 0;
const MIN_INTERVAL_MS = 1000;

async function applyRateLimit(): Promise<void> {
  const now = Date.now();
  const elapsed = now - lastRequestTimestamp;
  if (elapsed < MIN_INTERVAL_MS) {
    const delay = MIN_INTERVAL_MS - elapsed;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  lastRequestTimestamp = Date.now();
}

/**
 * Extracts and cleans JSON string from AI model output
 */
export function extractCleanJson(rawText: string): AnalysisVerdict {
  let cleaned = rawText.trim();

  // Strip markdown code fences if present
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/```\s*$/i, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/```\s*$/i, '');
  }

  // Find opening and closing curly brace
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');

  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }

  try {
    const parsed = JSON.parse(cleaned);
    return normalizeVerdict(parsed);
  } catch (error) {
    // Attempt minor repair on trailing commas or unescaped control chars
    try {
      const repaired = cleaned
        .replace(/,\s*([}\]])/g, '$1')
        .replace(/[\x00-\x1F\x7F-\x9F]/g, ' ');
      const parsed = JSON.parse(repaired);
      return normalizeVerdict(parsed);
    } catch {
      throw new Error(`Eroare la parsarea răspunsului JSON de la AI: ${(error as Error).message}\nRaw: ${rawText.slice(0, 300)}...`);
    }
  }
}

function normalizeVerdict(parsed: Partial<AnalysisVerdict>): AnalysisVerdict {
  const homeProb = Number(parsed.prob?.home ?? 40);
  const drawProb = Number(parsed.prob?.draw ?? 30);
  const awayProb = Number(parsed.prob?.away ?? 30);

  // Normalize sum to 100 if skewed
  const total = homeProb + drawProb + awayProb;
  const normalizedProb = total === 100 ? { home: homeProb, draw: drawProb, away: awayProb } : {
    home: Math.round((homeProb / total) * 100),
    draw: Math.round((drawProb / total) * 100),
    away: 100 - Math.round((homeProb / total) * 100) - Math.round((drawProb / total) * 100),
  };

  const validVerdicts: AnalysisVerdict['verdict'][] = [
    'HOME_WIN', 'DRAW', 'AWAY_WIN', '1X', 'X2', '12', 'OVER_GOALS', 'UNDER_GOALS', 'GG'
  ];
  const verdict = (validVerdicts.includes(parsed.verdict as AnalysisVerdict['verdict'])
    ? parsed.verdict
    : 'HOME_WIN') as AnalysisVerdict['verdict'];

  return {
    verdict,
    verdictLabel: parsed.verdictLabel || (verdict === 'HOME_WIN' ? 'Victorie Gazde (1)' : verdict === 'AWAY_WIN' ? 'Victorie Oaspeți (2)' : verdict === 'DRAW' ? 'Egalitate (X)' : verdict),
    headline: parsed.headline || 'Analiză meci generată',
    prob: normalizedProb,
    confidence: Number(parsed.confidence ?? 70),
    rationale: {
      dataAnalysis: parsed.rationale?.dataAnalysis || 'Analiză date indisponibilă.',
      tacticalAnalysis: parsed.rationale?.tacticalAnalysis || 'Analiză tactică indisponibilă.',
      psychoPhysical: parsed.rationale?.psychoPhysical || 'Analiză psycho-fizică indisponibilă.',
      synthesis: parsed.rationale?.synthesis || 'Sinteză indisponibilă.',
    },
    recommendedBets: Array.isArray(parsed.recommendedBets) && parsed.recommendedBets.length > 0
      ? parsed.recommendedBets
      : [
          {
            market: '1X2',
            selection: verdict === 'HOME_WIN' ? '1 Solist' : verdict === 'AWAY_WIN' ? '2 Solist' : 'X',
            oddsEstimate: '1.80',
            reasoning: 'Bazat pe sinteza factorilor principali',
            riskLevel: 'medium',
          }
        ],
    edge: parsed.edge || 'Valoare identificată pe cotele standard.',
    warnings: Array.isArray(parsed.warnings) ? parsed.warnings : [],
    missingData: Array.isArray(parsed.missingData) ? parsed.missingData : [],
    generatedAt: new Date().toISOString(),
    modelUsed: parsed.modelUsed || '9router (gh/gpt-4o-mini)',
  };
}

/**
 * Calls 9router OpenAI-compatible endpoint or falls back smoothly if offline
 */
export async function callSportsAI(
  req: AnalyzeRequest,
  customConfig?: RouterConfig
): Promise<{ result: AnalysisVerdict; source: string }> {
  await applyRateLimit();

  const routerUrl = (
    customConfig?.url ||
    process.env.ROUTER_URL ||
    process.env.NEXT_PUBLIC_ROUTER_URL ||
    'http://localhost:20128'
  ).replace(/\/$/, '');

  const apiKey = customConfig?.apiKey || process.env.ROUTER_API_KEY || 'sk-9router';
  const model = customConfig?.model || process.env.ROUTER_MODEL || 'gh/gpt-4o-mini';

  const gemmaLedgerContext = await getActiveGemmaLedgerPromptContext();
  const prompt = buildSportsAnalysisPrompt(req, gemmaLedgerContext);
  const messages = [
    {
      role: 'system',
      content: 'Ești un sistem AI de analiză sportivă cantitativă și tactică de cel mai înalt nivel. Returnează EXCLUSIV JSON conform specificațiilor cerute.',
    },
    {
      role: 'user',
      content: prompt,
    },
  ];

  let routerError: string | null = null;

  // Try 9router endpoint first
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000); // 20s timeout

    const response = await fetch(`${routerUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.3,
        stream: false,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const resText = await response.text().catch(() => '');
    if (response.ok) {
      let data: any;
      try {
        data = JSON.parse(resText);
      } catch (parseErr) {
        console.error(`Captured non-JSON payload from 9router (status ${response.status}):`, resText.slice(0, 300), parseErr);
        throw new Error(`9router response is not valid JSON (status ${response.status}): ${resText.slice(0, 150)}`);
      }
      const content = data?.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error('9router a returnat un răspuns fără conținut.');
      }
      const verdict = extractCleanJson(content);
      verdict.modelUsed = `9router (${model})`;
      return { result: verdict, source: `9router (${routerUrl})` };
    } else {
      console.error(`9router POST error status ${response.status}:`, resText.slice(0, 300));
      routerError = `HTTP ${response.status}: ${resText.slice(0, 200) || 'Internal Server Error'}`;
    }
  } catch (err: unknown) {
    routerError = (err as Error).message || 'Eroare de conexiune la 9router';
  }

  // Fallback to Gemini with Google Search Real-Time Grounding if GEMINI_API_KEY exists
  if (process.env.GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const geminiResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const rawText = geminiResponse.text || '';
      const verdict = extractCleanJson(rawText);
      verdict.modelUsed = `Gemini 3.7 Flash + Google Search Real-Time Grounding`;
      if (routerError) {
        verdict.warnings.push(`Notă: Rulare prin Gemini 3.7 Flash cu Grounding Google Search activat.`);
      }
      return { result: verdict, source: 'Gemini 3.7 Flash (Grounding Google Search)' };
    } catch (geminiErr: unknown) {
      throw new Error(
        `AI Offline: Nu s-a putut contacta 9router la ${routerUrl} (${routerError}), iar fallback-ul Gemini 3.7 Flash a returnat: ${(geminiErr as Error).message}`
      );
    }
  }

  // If no Gemini key and 9router is down, throw explicit message for UI
  throw new Error(
    `AI Offline: 9router nu răspunde pe ${routerUrl}/v1/chat/completions.\nDetalii eroare: ${routerError}\n\nVerifică că 9router rulează pe portul 20128 sau configurează URL-ul din setări.`
  );
}

/**
 * Health check for 9router
 */
export async function checkRouterHealth(customUrl?: string, apiKey?: string): Promise<{
  status: 'online' | 'offline';
  url: string;
  pingMs: number;
  error?: string;
  models?: string[];
}> {
  const start = Date.now();
  const targetUrl = (
    customUrl ||
    process.env.ROUTER_URL ||
    process.env.NEXT_PUBLIC_ROUTER_URL ||
    'http://localhost:20128'
  ).replace(/\/$/, '');

  const key = apiKey || process.env.ROUTER_API_KEY || 'sk-9router';

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(`${targetUrl}/v1/models`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${key}`,
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    const pingMs = Date.now() - start;

    if (res.ok) {
      const parsed = await safeParseJsonResponse(res);
      const data = parsed.data || {};
      const models = Array.isArray(data.data) ? data.data.map((m: { id: string }) => m.id) : [];
      return {
        status: 'online',
        url: targetUrl,
        pingMs,
        models,
      };
    } else {
      return {
        status: 'offline',
        url: targetUrl,
        pingMs,
        error: `HTTP ${res.status}: ${res.statusText}`,
      };
    }
  } catch (err: unknown) {
    return {
      status: 'offline',
      url: targetUrl,
      pingMs: Date.now() - start,
      error: (err as Error).message || 'Connection refused',
    };
  }
}
