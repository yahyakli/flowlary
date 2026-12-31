"use client";

import { Children, createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { isLocale, type Locale } from "@/lib/i18n/locale";
import { translate } from "@/lib/i18n/translate";

const LocaleContext = createContext<{
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (text: string) => string;
}>({ locale: "en", setLocale: () => {}, t: text => text });

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, updateLocale] = useState<Locale>("en");

  useEffect(() => {
    const saved = localStorage.getItem("flowlary-locale");
    if (isLocale(saved)) updateLocale(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    document.documentElement.dataset.locale = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    updateLocale(next);
    localStorage.setItem("flowlary-locale", next);
  }, []);
  const value = useMemo(() => ({
    locale, setLocale, t: (text: string) => translate(text, locale),
  }), [locale, setLocale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}

export function T({ children }: { children?: ReactNode }) {
  const { locale, t } = useLocale();
  return <>{Children.map(children, child => {
    if (typeof child !== "string") return child;
    const translated = t(child);
    if (locale !== "ar" || !/\bMAD\b/.test(child)) return translated;
    return translated.split("درهم").map((part, index) => <span key={index}>
      {index > 0 && <span className="currency-ar" lang="ar">درهم</span>}{part}
    </span>);
  })}</>;
}
