"use client";

import { useLocale } from "@/components/locale-provider";

/** Renders a formatted monetary value from the application, never AI prose. */
export function MoneyText({ value }: { value: string }) {
  const { locale } = useLocale();
  if (locale !== "ar" || !/\bMAD\b/.test(value)) return <>{value}</>;

  return <>{value.split(/\bMAD\b/).map((part, index) => <span key={index}>
    {index > 0 && <span className="currency-ar" lang="ar" dir="rtl">درهم</span>}{part}
  </span>)}</>;
}
