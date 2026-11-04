import { safeParseRequestBody } from '@/app/applet/lib/api-helper';
import { NextRequest, NextResponse } from 'next/server';
import { getAuthUserFromRequest } from '@/lib/auth';
import { getUserSavedAnalyses, saveUserAnalysis, deleteUserAnalysis } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ success: false, analyses: [] }, { status: 401 });
    }

    const analyses = await getUserSavedAnalyses(user.id);
    return NextResponse.json({
      success: true,
      analyses,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Neautorizat' }, { status: 401 });
    }

    const { data: _jsonBody } = await safeParseRequestBody(req);
    const { request, result } = _jsonBody || {};
    if (!request || !result) {
      return NextResponse.json(
        { success: false, error: 'Date de analiză incomplete' },
        { status: 400 }
      );
    }

    const saved = await saveUserAnalysis(user.id, request, result);
    return NextResponse.json({
      success: true,
      analysis: saved,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getAuthUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Neautorizat' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID-ul analizei este obligatoriu' },
        { status: 400 }
      );
    }

    await deleteUserAnalysis(user.id, id);
    return NextResponse.json({
      success: true,
      message: 'Analiză ștearsă din cont cu succes.',
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
