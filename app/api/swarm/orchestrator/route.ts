import { NextRequest, NextResponse } from 'next/server';
import { executeSwarmOrchestrator } from '@/lib/orchestrator-service';
import { OrchestratorRequest } from '@/types/orchestrator';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as OrchestratorRequest;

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
