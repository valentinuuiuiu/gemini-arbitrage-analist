import { safeParseRequestBody } from '@/app/applet/lib/api-helper';
import { NextRequest, NextResponse } from 'next/server';
import { createUser } from '@/lib/db';
import { signAuthToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { data: _jsonBody } = await safeParseRequestBody(req);
    const { email, name, password } = _jsonBody || {};

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'Adresa de email este invalidă.' },
        { status: 400 }
      );
    }

    if (!name || name.trim().length < 2) {
      return NextResponse.json(
        { success: false, error: 'Numele trebuie să aibă cel puțin 2 caractere.' },
        { status: 400 }
      );
    }

    if (!password || password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Parola trebuie să aibă cel puțin 6 caractere.' },
        { status: 400 }
      );
    }

    const user = await createUser(email, name, password);
    const token = await signAuthToken({
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    const response = NextResponse.json({
      success: true,
      user,
      token,
      message: 'Cont creat cu succes!',
    });

    // Set auth cookie
    response.cookies.set('sports_ai_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60, // 30 days
    });

    return response;
  } catch (error: unknown) {
    const message = (error as Error).message || 'Eroare la crearea contului.';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
