import { NextRequest, NextResponse } from 'next/server';
import { AnalyzeRequest } from '@/types/analysis';
import { callSportsAI } from '@/lib/router';
import { generateMatchCacheKey } from '@/lib/cache-key';
import { getMatchFromCache, saveMatchToCache } from '@/lib/db';
import { recordMatchDecisionsInLedger } from '@/lib/gemma-ledger';
import { ensureValidatedAnalysis } from '@/lib/data-validator';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as AnalyzeRequest & { forceRefresh?: boolean };

    if (!body.home || !body.away) {
      return NextResponse.json(
        {
          success: false,
          error: 'Echipele gazdă și oaspete sunt obligatorii (home & away).',
        },
        { status: 400 }
      );
    }

    // 1. Generate unique deterministic cache key using the dedicated criteria utility
    const cacheKey = generateMatchCacheKey({
      liga: body.liga,
      home: body.home,
      away: body.away,
      date: body.date,
    });

    // 2. Check SQLite cache before initiating an AI request (unless forced refresh)
    if (!body.forceRefresh) {
      const cached = await getMatchFromCache(cacheKey);
      if (cached) {
        return NextResponse.json({
          success: true,
          data: cached.verdict,
          source: `${cached.source} (Cache SQLite)`,
          fromCache: true,
          cacheKey,
          cachedAt: cached.createdAt,
          hitCount: cached.hitCount,
        });
      }
    }

    // 3. Cache miss: Initiate Swarm AI request via 9router Gateway / Fallback
    const { result: rawResult, source: rawSource } = await callSportsAI(body, body.customRouterConfig);

    // 4. Run strict data validation & schema checks. If missing team/date info, automatically re-queries real-time tools
    const { result, source, reQueried, validation } = await ensureValidatedAnalysis(
      body,
      rawResult,
      rawSource,
      body.customRouterConfig
    );

    // 5. Store validated result in SQLite database
    await saveMatchToCache(cacheKey, body, result, source);

    // 6. Automatically record each agent's decision in Gemma-Ledger for real-time accountability & audit
    try {
      await recordMatchDecisionsInLedger(body, result);
    } catch (ledgerErr) {
      console.warn('Non-fatal: could not log decisions into Gemma-Ledger:', ledgerErr);
    }

    return NextResponse.json({
      success: true,
      data: result,
      source,
      reQueried,
      validation,
      fromCache: false,
      cacheKey,
      hitCount: 1,
    });
  } catch (error: unknown) {
    const errMessage = (error as Error).message || 'Eroare necunoscută la procesarea analizei.';
    console.error('API /api/analyze error:', errMessage);

    return NextResponse.json(
      {
        success: false,
        error: errMessage,
        rawError: (error as Error).stack,
      },
      { status: 500 }
    );
  }
}


