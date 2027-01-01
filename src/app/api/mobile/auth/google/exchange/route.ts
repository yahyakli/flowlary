import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import connectDB from '@/lib/db/mongoose';
import { MobileAuthCode } from '@/lib/db/models/MobileAuthCode';
import { User } from '@/lib/db/models/User';
import { issueMobileToken } from '@/lib/mobile-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const exchangeSchema = z.object({ code: z.string().regex(/^[a-f0-9]{64}$/i).optional(), state: z.string().regex(/^[a-f0-9]{64}$/i), verifier: z.string().regex(/^[a-f0-9]{64}$/i) });
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

export async function POST(request: NextRequest) {
  const parsed = exchangeSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid Google sign-in response.' }, { status: 400 });
  const { code, state, verifier } = parsed.data;
  await connectDB();
  const query = {
    ...(code ? { codeHash: sha256(code) } : {}),
    stateHash: sha256(state),
    codeChallenge: sha256(verifier),
    expiresAt: { $gt: new Date() },
  };
  const authCode = await MobileAuthCode.findOneAndDelete(query).lean();
  if (!authCode) {
    if (!code) return NextResponse.json({ pending: true }, { status: 202, headers: { 'Cache-Control': 'no-store' } });
    return NextResponse.json({ error: 'Google sign-in expired. Please try again.' }, { status: 401 });
  }

  const user = await User.findById(authCode.userId).select('_id name email').lean();
  if (!user) return NextResponse.json({ error: 'Account no longer exists.' }, { status: 401 });
  const token = await issueMobileToken({ id: user._id.toString(), name: user.name, email: user.email });
  return NextResponse.json({ ...token, user: { id: user._id.toString(), name: user.name, email: user.email } }, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
