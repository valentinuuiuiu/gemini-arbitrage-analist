import { NextRequest, NextResponse } from 'next/server';
import { getAuthUserFromRequest } from '@/lib/auth';
import { updateUserSettings } from '@/lib/db';
import { safeParseRequestBody } from '@/app/applet/lib/api-helper';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ success: false, user: null }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      user,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getAuthUserFromRequest(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Neautorizat' },
        { status: 401 }
      );
    }

    const { data: body } = await safeParseRequestBody(req);
    await updateUserSettings(user.id, body?.settings || body || {});

    return NextResponse.json({
      success: true,
      message: 'Setările au fost salvate în baza de date cu succes!',
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
