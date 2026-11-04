import { safeParseRequestBody } from '@/app/applet/lib/api-helper';
import { NextRequest, NextResponse } from 'next/server';
import {
  getAgentDecisions,
  saveAgentDecision,
  settleAgentDecision,
  deleteAgentDecision,
} from '@/lib/db';
import { DecisionOutcomeStatus } from '@/types/ledger';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const agentName = searchParams.get('agentName') || undefined;
    const status = searchParams.get('status') || undefined;
    const limit = searchParams.get('limit') ? Number(searchParams.get('limit')) : 100;

    const decisions = await getAgentDecisions({ agentName, status, limit });

    return NextResponse.json({
      success: true,
      decisions,
      totalCount: decisions.length,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: (error as Error).message || 'Eroare la preluarea deciziilor agenților.',
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { data: body } = await safeParseRequestBody(req);

    if (body.action === 'settle') {
      const { id, status, actualResult, gemmaFeedback } = body;
      if (!id || !status) {
        return NextResponse.json(
          { success: false, error: 'ID-ul și statusul sunt obligatorii pentru decontare.' },
          { status: 400 }
        );
      }

      const updated = await settleAgentDecision(
        id,
        status as DecisionOutcomeStatus,
        actualResult || 'Verificat manual de utilizator',
        gemmaFeedback
      );

      return NextResponse.json({
        success: true,
        decision: updated,
      });
    }

    if (body.action === 'delete') {
      const { id } = body;
      if (!id) {
        return NextResponse.json({ success: false, error: 'ID-ul este obligatoriu.' }, { status: 400 });
      }
      await deleteAgentDecision(id);
      return NextResponse.json({ success: true, message: 'Decizie ștearsă din registru.' });
    }

    // Default: Add/Save new decision
    const saved = await saveAgentDecision(body);
    return NextResponse.json({
      success: true,
      decision: saved,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: (error as Error).message || 'Eroare la salvarea / decontarea deciziei.',
      },
      { status: 500 }
    );
  }
}
