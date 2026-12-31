export const locales = ["en", "fr", "ar"] as const;
export type Locale = (typeof locales)[number];
export const localeNames: Record<Locale, string> = { en: "English", fr: "Français", ar: "العربية" };
export const localeTags: Record<Locale, string> = { en: "en-GB", fr: "fr-MA", ar: "ar-MA" };

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && locales.includes(value as Locale);
}
