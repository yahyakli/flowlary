'use client';

import { useEffect } from 'react';
import { signIn } from 'next-auth/react';

export default function GoogleSignInStart({ callbackUrl }: { callbackUrl: string }) {
  useEffect(() => { void signIn('google', { callbackUrl }); }, [callbackUrl]);
  return <main className="flex min-h-screen items-center justify-center bg-paper px-6 text-center text-ink dark:bg-[#18231F] dark:text-[#F1F5EF]">
    <p className="text-sm">Connecting to Google securely…</p>
  </main>;
}
