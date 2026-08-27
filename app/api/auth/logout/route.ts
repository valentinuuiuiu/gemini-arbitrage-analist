import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: 'Te-ai deconectat cu succes.',
  });

  response.cookies.delete('sports_ai_token');
  return response;
}
