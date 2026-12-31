import { localeTags, type Locale } from "@/lib/i18n/locale";
const timeZone = "Africa/Casablanca";

function validDate(value: Date | string | undefined) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(value: Date | string | undefined, locale: Locale = "en") {
  const date = validDate(value);
  return date ? new Intl.DateTimeFormat(localeTags[locale], {
    timeZone, day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(date) : "Unknown date";
}

export function formatMonthYear(value: Date | string | undefined, locale: Locale = "en") {
  const date = validDate(value);
  return date ? new Intl.DateTimeFormat(localeTags[locale], { timeZone, month: "long", year: "numeric" }).format(date) : "Unknown date";
}

export function formatMonthName(value: Date | string, locale: Locale = "en") {
  const date = validDate(value);
  return date ? new Intl.DateTimeFormat(localeTags[locale], { timeZone: "UTC", month: "long" }).format(date) : "—";
}
