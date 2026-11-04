import { safeParseRequestBody } from '@/app/applet/lib/api-helper';
import { NextRequest, NextResponse } from 'next/server';
import { calculateKellyStake } from '@/lib/revolut-service';

export async function POST(req: NextRequest) {
  try {
    const { data: body } = await safeParseRequestBody(req);
    const { odds, confidence, bankrollRon, kellyFraction } = body;

    if (!odds || typeof odds !== 'number' || odds <= 1.0) {
      return NextResponse.json(
        { success: false, error: 'Cota trebuie să fie un număr valid mai mare decât 1.00.' },
        { status: 400 }
      );
    }

    const confidenceVal = Number(confidence || 75);
    const result = await calculateKellyStake(
      odds,
      confidenceVal,
      bankrollRon ? Number(bankrollRon) : undefined,
      kellyFraction ? Number(kellyFraction) : undefined
    );

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: (error as Error).message || 'Eroare la calcularea mizei Kelly Criterion.',
      },
      { status: 500 }
    );
  }
}
