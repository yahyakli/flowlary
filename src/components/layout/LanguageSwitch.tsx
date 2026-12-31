"use client";

import { Globe } from "lucide-react";
import { useLocale } from "@/components/locale-provider";
import { locales, localeNames } from "@/lib/i18n/locale";

export function LanguageSwitch() {
  const { locale, setLocale, t } = useLocale();
  return (
    <div className="mt-5 border-t border-line pt-4 dark:border-[#304239]">
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink dark:text-[#E8EFE8]">
        <Globe aria-hidden="true" className="size-4" />
        {t("Language")}
      </div>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-paper p-1 dark:bg-[#202D27]" role="group" aria-label={t("Language")}>
        {locales.map(option => (
          <button key={option} type="button" lang={option} dir={option === "ar" ? "rtl" : "ltr"}
            aria-pressed={locale === option} onClick={() => setLocale(option)}
            className={`min-h-11 rounded-lg px-1 text-xs font-semibold transition-colors sm:text-sm ${locale === option
              ? "bg-evergreen text-white dark:bg-[#A8C96D] dark:text-[#142018]"
              : "text-ink/70 hover:bg-white dark:text-[#B8C6BB] dark:hover:bg-[#304239]"}`}>
            {localeNames[option]}
          </button>
        ))}
      </div>
    </div>
  );
}
