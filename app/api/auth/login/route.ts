import { safeParseRequestBody } from '@/app/applet/lib/api-helper';
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { findUserByEmail } from '@/lib/db';
import { signAuthToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { data: _jsonBody } = await safeParseRequestBody(req);
    const { email, password } = _jsonBody || {};

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Emailul și parola sunt obligatorii.' },
        { status: 400 }
      );
    }

    const user = await findUserByEmail(email);
    if (!user || !user.password_hash) {
      return NextResponse.json(
        { success: false, error: 'Email sau parolă incorectă.' },
        { status: 401 }
      );
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return NextResponse.json(
        { success: false, error: 'Email sau parolă incorectă.' },
        { status: 401 }
      );
    }

    const token = await signAuthToken({
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    const safeUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      settings: user.settings,
      created_at: user.created_at,
      updated_at: user.updated_at,
    };

    const response = NextResponse.json({
      success: true,
      user: safeUser,
      token,
      message: 'Autentificare reușită!',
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
    const message = (error as Error).message || 'Eroare la autentificare.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
