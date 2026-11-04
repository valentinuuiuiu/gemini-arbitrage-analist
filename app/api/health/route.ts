import { safeParseRequestBody } from '@/app/applet/lib/api-helper';
import { NextRequest, NextResponse } from 'next/server';
import { checkRouterHealth } from '@/lib/router';

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get('url') || undefined;
  const key = req.nextUrl.searchParams.get('key') || undefined;

  const health = await checkRouterHealth(url, key);
  return NextResponse.json(health);
}

export async function POST(req: NextRequest) {
  try {
    const { data: body } = await safeParseRequestBody<any>(req);
    const b = body || {};
    const health = await checkRouterHealth(b.url, b.apiKey);
    return NextResponse.json(health);
  } catch (error: unknown) {
    return NextResponse.json(
      {
        status: 'offline',
        url: 'unknown',
        pingMs: 0,
        error: (error as Error).message,
      },
      { status: 200 }
    );
  }
}
