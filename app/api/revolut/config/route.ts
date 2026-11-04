import { safeParseRequestBody } from '@/app/applet/lib/api-helper';
import { NextRequest, NextResponse } from 'next/server';
import { getRevolutConfig, updateRevolutConfig } from '@/lib/db';

export async function GET() {
  try {
    const config = await getRevolutConfig();
    return NextResponse.json({
      success: true,
      config,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: (error as Error).message || 'Eroare la obținerea configurației Revolut.',
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { data: body } = await safeParseRequestBody(req);
    const updated = await updateRevolutConfig(body);
    return NextResponse.json({
      success: true,
      config: updated,
      message: 'Configurația Revolut și parametrii de bankroll au fost actualizați.',
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: (error as Error).message || 'Eroare la salvarea setărilor Revolut.',
      },
      { status: 500 }
    );
  }
}
