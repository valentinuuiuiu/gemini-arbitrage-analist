import { NextRequest, NextResponse } from 'next/server';
import { AnalyzeRequest } from '@/types/analysis';
import { callSportsAI } from '@/lib/router';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as AnalyzeRequest;

    if (!body.home || !body.away) {
      return NextResponse.json(
        {
          success: false,
          error: 'Echipele gazdă și oaspete sunt obligatorii (home & away).',
        },
        { status: 400 }
      );
    }

    const { result, source } = await callSportsAI(body, body.customRouterConfig);

    return NextResponse.json({
      success: true,
      data: result,
      source,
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
