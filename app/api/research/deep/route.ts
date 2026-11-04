import { NextRequest, NextResponse } from "next/server";
import { executeMatchDeepResearch } from '@/lib/deep-research';
import { safeParseRequestBody } from '@/app/applet/lib/api-helper';

export async function POST(req: NextRequest) {
  try {
    const { data: body, error: reqErr } = await safeParseRequestBody<any>(req);
    if (reqErr || !body) {
      return NextResponse.json({ success: false, error: reqErr || 'Payload JSON invalid.' }, { status: 400 });
    }
    const { home, away, liga, date } = body;

    if (!home || !away) {
      return NextResponse.json(
        { success: false, error: 'Echipele gazdă și oaspete sunt obligatorii.' },
        { status: 400 }
      );
    }

    const researchResult = await executeMatchDeepResearch({
      home,
      away,
      liga,
      date,
    });

    return NextResponse.json({
      success: true,
      data: researchResult,
      message: `Deep research finalizat pentru ${home} vs ${away}.`,
    });
  } catch (error) {
    const msg = (error as Error).message || 'Eroare la procesarea deep research.';
    console.error('Deep research route error:', error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
