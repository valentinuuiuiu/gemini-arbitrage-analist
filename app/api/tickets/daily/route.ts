import { safeParseRequestBody } from '@/app/applet/lib/api-helper';
import { NextRequest, NextResponse } from 'next/server';
import { getDailyTickets } from '@/lib/db';
import { generateDailyTicketsService } from '@/lib/tickets-generator';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const dateParam = searchParams.get('date') || new Date().toISOString().slice(0, 10);
    const forceRefresh = searchParams.get('force') === 'true';

    if (!forceRefresh) {
      const existing = await getDailyTickets(dateParam);
      if (existing && existing.length >= 3) {
        return NextResponse.json({
          success: true,
          data: existing,
          fromCache: true,
          date: dateParam,
        });
      }
    }

    // Generate fresh tickets
    const tickets = await generateDailyTicketsService(dateParam);
    return NextResponse.json({
      success: true,
      data: tickets,
      fromCache: false,
      date: dateParam,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { data: body } = await safeParseRequestBody<any>(req);
    const b = body || {};
    const dateParam = b.date || new Date().toISOString().slice(0, 10);

    const tickets = await generateDailyTicketsService(dateParam, b.customRouterConfig);

    return NextResponse.json({
      success: true,
      data: tickets,
      date: dateParam,
      message: 'Cele 3 bilete ale zilei au fost generate și salvate cu succes în SQLite.',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
