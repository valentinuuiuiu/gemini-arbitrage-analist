import { NextRequest, NextResponse } from "next/server";
import { searchLiveFixturesWithGrounding } from '@/lib/deep-research';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const league = searchParams.get('league') || 'SuperLiga România';

    const fixtures = await searchLiveFixturesWithGrounding(league);

    return NextResponse.json({
      success: true,
      data: fixtures,
      league,
      count: fixtures.length,
      searchedAt: new Date().toISOString(),
    });
  } catch (error) {
    const msg = (error as Error).message || 'Eroare la preluarea programului de meciuri.';
    console.error('Fixtures route error:', error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
