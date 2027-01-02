'use client';

import { useEffect, useRef, useState } from 'react';
import { startGoogleSignIn } from '@/lib/google-auth';

export default function GoogleSignInStart({ callbackUrl }: { callbackUrl: string }) {
  const started = useRef(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void startGoogleSignIn(callbackUrl).catch(() => setError(true));
  }, [callbackUrl]);
  return <main className="flex min-h-screen items-center justify-center bg-paper px-6 text-center text-ink dark:bg-[#18231F] dark:text-[#F1F5EF]">
    <p className="text-sm">{error ? 'Could not start Google sign-in. Close this window and try again.' : 'Connecting to Google securely…'}</p>
  </main>;
}
