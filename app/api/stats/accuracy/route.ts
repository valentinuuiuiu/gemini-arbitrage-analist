import { safeParseRequestBody } from '@/app/applet/lib/api-helper';
import { NextRequest, NextResponse } from 'next/server';
import {
  getAccuracyStats,
  getPredictionOutcomes,
  savePredictionOutcome,
  updatePredictionOutcomeStatus,
  deletePredictionOutcome,
} from '@/lib/db';
import { runGemmaLedgerSelfCorrectionAudit } from '@/lib/gemma-ledger';
import { OutcomeStatus, PredictionOutcome } from '@/types/analysis';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const view = searchParams.get('view');

    if (view === 'list') {
      const outcomes = await getPredictionOutcomes(100);
      return NextResponse.json({ success: true, data: outcomes });
    }

    const stats = await getAccuracyStats();
    return NextResponse.json({ success: true, data: stats });
  } catch (error) {
    console.error('Error fetching accuracy stats:', error);
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Eroare la preluarea statisticilor de acuratețe.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { data: body } = await safeParseRequestBody(req);
    const { action, id, status, actualResult, outcome } = body;

    if (action === 'update_status') {
      if (!id || !status) {
        return NextResponse.json(
          { success: false, error: 'ID-ul și statusul sunt obligatorii.' },
          { status: 400 }
        );
      }
      await updatePredictionOutcomeStatus(id, status as OutcomeStatus, actualResult);
      // Auto-trigger self-correction audit
      try {
        await runGemmaLedgerSelfCorrectionAudit();
      } catch (auditErr) {
        console.warn('Non-fatal ledger audit notice on outcome update:', auditErr);
      }
      const updatedStats = await getAccuracyStats();
      return NextResponse.json({ success: true, data: updatedStats });
    }

    if (action === 'add') {
      if (!outcome || !outcome.matchTitle) {
        return NextResponse.json(
          { success: false, error: 'Datele predicției sunt obligatorii.' },
          { status: 400 }
        );
      }
      const saved = await savePredictionOutcome(outcome as Partial<PredictionOutcome>);
      try {
        await runGemmaLedgerSelfCorrectionAudit();
      } catch (auditErr) {
        console.warn('Non-fatal ledger audit notice on outcome add:', auditErr);
      }
      const updatedStats = await getAccuracyStats();
      return NextResponse.json({ success: true, data: updatedStats, saved });
    }

    if (action === 'delete') {
      if (!id) {
        return NextResponse.json(
          { success: false, error: 'ID-ul este obligatoriu.' },
          { status: 400 }
        );
      }
      await deletePredictionOutcome(id);
      const updatedStats = await getAccuracyStats();
      return NextResponse.json({ success: true, data: updatedStats });
    }

    return NextResponse.json(
      { success: false, error: 'Acțiune invalidă.' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error modifying prediction outcomes:', error);
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Eroare la modificarea rezultatului.' },
      { status: 500 }
    );
  }
}
