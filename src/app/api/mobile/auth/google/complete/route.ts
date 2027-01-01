import { createHash, randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import connectDB from '@/lib/db/mongoose';
import { MobileAuthCode } from '@/lib/db/models/MobileAuthCode';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Google sign-in did not create a session.' }, { status: 401 });

  const state = request.nextUrl.searchParams.get('state') ?? '';
  const challenge = request.nextUrl.searchParams.get('challenge') ?? '';
  const redirectUri = request.nextUrl.searchParams.get('redirect_uri') ?? '';
  let callback: URL;
  try { callback = new URL(redirectUri); }
  catch { return NextResponse.json({ error: 'Invalid mobile sign-in request.' }, { status: 400 }); }
  const standaloneRedirect = callback.protocol === 'flowlary:' && callback.hostname === 'auth' && callback.pathname === '/callback';
  const expoGoRedirect = (callback.protocol === 'exp:' || callback.protocol === 'exps:') && !!callback.hostname && callback.pathname === '/--/auth/callback';
  if (!/^[a-f0-9]{64}$/i.test(state) || !/^[a-f0-9]{64}$/i.test(challenge) || (!standaloneRedirect && !expoGoRedirect)) {
    return NextResponse.json({ error: 'Invalid mobile sign-in request.' }, { status: 400 });
  }

  const code = randomBytes(32).toString('hex');
  await connectDB();
  await MobileAuthCode.create({
    userId: session.user.id,
    codeHash: sha256(code),
    stateHash: sha256(state),
    codeChallenge: challenge,
    expiresAt: new Date(Date.now() + 2 * 60_000),
  });

  callback.searchParams.set('code', code);
  callback.searchParams.set('state', state);
  return NextResponse.redirect(callback);
}
