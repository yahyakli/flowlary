import { createHash, randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/db/mongoose';
import { MobileAuthCode } from '@/lib/db/models/MobileAuthCode';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

function validMobileCallback(value: string) {
  try {
    const callback = new URL(value);
    const standaloneRedirect = callback.protocol === 'flowlary:' && callback.hostname === 'auth' && callback.pathname === '/callback';
    const expoGoRedirect = (callback.protocol === 'exp:' || callback.protocol === 'exps:') && !!callback.hostname && callback.pathname === '/--/auth/callback';
    return standaloneRedirect || expoGoRedirect ? callback : null;
  } catch {
    return null;
  }
}

function redirectToApp(callback: URL, error?: string) {
  if (error) callback.searchParams.set('error', error);
  return NextResponse.redirect(callback);
}

export async function GET(request: NextRequest) {
  const state = request.nextUrl.searchParams.get('state') ?? '';
  const challenge = request.nextUrl.searchParams.get('challenge') ?? '';
  const callback = validMobileCallback(request.nextUrl.searchParams.get('redirect_uri') ?? '');
  if (!/^[a-f0-9]{64}$/i.test(state) || !/^[a-f0-9]{64}$/i.test(challenge) || !callback) {
    return NextResponse.json({ error: 'Invalid mobile sign-in request.' }, { status: 400 });
  }

  try {
    const session = await auth();
    if (!session?.user?.id) return redirectToApp(callback, 'google_session_missing');

    const code = randomBytes(32).toString('hex');
    await connectDB();
    await MobileAuthCode.create({
      userId: session.user.id,
      codeHash: sha256(code),
      stateHash: sha256(state),
      codeChallenge: challenge,
      expiresAt: new Date(Date.now() + 2 * 60_000),
    });

    const finish = new URL('/mobile-google/finish', request.nextUrl.origin);
    finish.searchParams.set('redirect_uri', callback.toString());
    return NextResponse.redirect(finish);
  } catch (error) {
    console.error('Mobile Google sign-in completion failed.', error);
    return redirectToApp(callback, 'google_server_error');
  }
}
