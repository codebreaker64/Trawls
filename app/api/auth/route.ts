import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

function timingSafeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    // Still do a comparison to avoid timing attacks via short-circuit
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(req: NextRequest) {
  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { email, password } = body;

  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
  }

  const expectedEmail = process.env.AUTH_EMAIL;
  const expectedPassword = process.env.AUTH_PASSWORD;

  if (!expectedEmail || !expectedPassword) {
    console.error('[auth] AUTH_EMAIL or AUTH_PASSWORD env vars are not set');
    return NextResponse.json({ error: 'Server auth is not configured' }, { status: 500 });
  }

  const emailMatch = timingSafeEqual(email, expectedEmail);
  const passwordMatch = timingSafeEqual(password, expectedPassword);

  if (!emailMatch || !passwordMatch) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  }

  // Set a simple auth cookie
  const secret = process.env.AUTH_SECRET || 'trawl-secret';
  const token = crypto
    .createHmac('sha256', secret)
    .update(`${email}:authenticated`)
    .digest('hex');

  const response = NextResponse.json({ ok: true });
  response.cookies.set('auth_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24, // 24 hours
    path: '/',
  });

  return response;
}
