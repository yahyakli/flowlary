'use client';

import { useEffect } from 'react';
import { CheckCircle2, ExternalLink } from 'lucide-react';
import { T, useLocale } from '@/components/locale-provider';

export default function MobileGoogleFinish({ redirectUri }: { redirectUri: string }) {
  const { locale } = useLocale();
  useEffect(() => {
    const timer = setTimeout(() => { window.location.assign(redirectUri); }, 700);
    return () => clearTimeout(timer);
  }, [redirectUri]);

  return <main dir={locale === 'ar' ? 'rtl' : 'ltr'} className="flex min-h-screen items-center justify-center bg-paper px-5 py-10 text-ink dark:bg-[#18231F] dark:text-[#F1F5EF]">
    <section className="w-full max-w-md rounded-[2rem] border border-line bg-white p-7 text-center shadow-xl dark:border-[#304239] dark:bg-[#202D27] sm:p-9">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF2DF] text-evergreen dark:bg-[#2B4034] dark:text-[#C7E488]">
        <CheckCircle2 size={28} aria-hidden="true" />
      </div>
      <h1 className="mt-5 text-2xl font-semibold"><T>Google sign-in complete</T></h1>
      <p className="mt-3 text-sm leading-6 text-ink/65 dark:text-[#B8C6BB]"><T>Your account is connected. Continue to Flowlary to finish signing in.</T></p>
      <a href={redirectUri} className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-evergreen px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#194A36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-evergreen focus-visible:ring-offset-2 dark:bg-[#C7E488] dark:text-[#193329]">
        <T>Continue to Flowlary</T><ExternalLink size={16} aria-hidden="true" />
      </a>
    </section>
  </main>;
}
