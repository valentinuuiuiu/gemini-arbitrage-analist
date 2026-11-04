import { NextRequest, NextResponse } from 'next/server';
import { executeSwarmOrchestrator } from '@/lib/orchestrator-service';
import { OrchestratorRequest } from '@/types/orchestrator';
import { safeParseRequestBody } from '@/app/applet/lib/api-helper';

export async function POST(req: NextRequest) {
  try {
    const { data: body, error: reqErr } = await safeParseRequestBody<OrchestratorRequest>(req);
    if (reqErr || !body) {
      return NextResponse.json({ success: false, error: reqErr || 'Payload JSON invalid.' }, { status: 400 });
    }

    if (!body.messages || !Array.isArray(body.messages) || body.messages.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Mesajele conversației sunt obligatorii (array messages).',
        },
        { status: 400 }
      );
    }

    const result = await executeSwarmOrchestrator(body);

    return NextResponse.json(result);
  } catch (error: unknown) {
    const errMessage = (error as Error).message || 'Eroare la procesarea cererii Swarm Orchestrator.';
    console.error('API /api/swarm/orchestrator error:', errMessage);

    return NextResponse.json(
      {
        success: false,
        error: errMessage,
      },
      { status: 500 }
    );
  }
}
