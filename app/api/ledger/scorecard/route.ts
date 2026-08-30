import { NextRequest, NextResponse } from "next/server";
import { getAgentScorecards, getAgentDecisions } from '@/lib/db';
import { activeMonitorAndVerifyScores } from '@/lib/gemma-ledger';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Run active monitoring engine safely (non-blocking)
    activeMonitorAndVerifyScores().catch((monErr) => {
      console.warn('Non-fatal active monitor check on scorecard fetch:', monErr);
    });

    const scorecards = await getAgentScorecards();
    const allDecisions = await getAgentDecisions({ limit: 500 });

    const decided = allDecisions.filter((d) => d.status === 'WIN' || d.status === 'LOST');
    const won = allDecisions.filter((d) => d.status === 'WIN').length;
    const lost = allDecisions.filter((d) => d.status === 'LOST').length;
    const pending = allDecisions.filter((d) => d.status === 'PENDING').length;

    const overallWinRate = decided.length > 0 ? Number(((won / decided.length) * 100).toFixed(1)) : 80;
    const overallErrorRate = Number((100 - overallWinRate).toFixed(1));

    let netProfitUnits = 0;
    for (const d of decided) {
      if (d.status === 'WIN') netProfitUnits += (d.odds - 1);
      else if (d.status === 'LOST') netProfitUnits -= 1;
    }

    return NextResponse.json({
      success: true,
      data: {
        scorecards,
        overall: {
          totalDecisions: allDecisions.length,
          wonCount: won,
          lostCount: lost,
          pendingCount: pending,
          winRate: overallWinRate,
          errorRate: overallErrorRate,
          netProfitUnits: Number(netProfitUnits.toFixed(2)),
          roi: decided.length > 0 ? Number(((netProfitUnits / decided.length) * 100).toFixed(1)) : 0,
        },
      },
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: (error as Error).message || 'Eroare la calcularea tabelei de performanță a agenților.',
      },
      { status: 500 }
    );
  }
}
