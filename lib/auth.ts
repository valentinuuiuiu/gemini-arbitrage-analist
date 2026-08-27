import { SignJWT, jwtVerify } from 'jose';
import { NextRequest } from 'next/server';
import { findUserById } from './db';

const JWT_SECRET_STRING = process.env.AUTH_SECRET || 'sports-ai-super-secret-jwt-key-romania-2026';
const JWT_SECRET = new TextEncoder().encode(JWT_SECRET_STRING);

export interface TokenPayload {
  userId: string;
  email: string;
  name: string;
}

/**
 * Signs a JWT token valid for 30 days
 */
export async function signAuthToken(payload: TokenPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(JWT_SECRET);
}

/**
 * Verifies a JWT token and returns the payload if valid
 */
export async function verifyAuthToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return {
      userId: payload.userId as string,
      email: payload.email as string,
      name: payload.name as string,
    };
  } catch {
    return null;
  }
}

/**
 * Extracts and verifies the authenticated user from standard NextRequest
 * Checks Authorization header (Bearer <token>) and sports_ai_token cookie
 */
export async function getAuthUserFromRequest(req: NextRequest) {
  let token: string | undefined;

  // 1. Authorization: Bearer <token>
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  }

  // 2. Cookie fallback
  if (!token) {
    token = req.cookies.get('sports_ai_token')?.value;
  }

  if (!token) {
    return null;
  }

  const payload = await verifyAuthToken(token);
  if (!payload?.userId) {
    return null;
  }

  return findUserById(payload.userId);
}
