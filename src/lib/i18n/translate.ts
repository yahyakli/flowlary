import type { Locale } from "./locale";
import { phrases } from "./phrases";

function normalize(text: string) {
  return text.trim().replace(/\s+/g, " ").replace(/&apos;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/’/g, "'");
}

const dictionary = new Map(phrases.trim().split("\n").filter(Boolean).map(line => {
  const [en, fr, ar] = line.split("|");
  return [normalize(en), { fr, ar }] as const;
}));

export function translate(text: string, locale: Locale): string {
  if (locale === "en") return text;
  const key = normalize(text);
  if (locale === "ar" && key === "MAD") return text.replace("MAD", "درهم");
  const translated = dictionary.get(key)?.[locale];
  if (!translated) return text;
  const localized = locale === "ar" ? translated.replace(/\bMAD\b/g, "درهم") : translated;
  return text.slice(0, text.length - text.trimStart().length) + localized + text.slice(text.trimEnd().length);
}

export function monthsRemaining(months: number, locale: Locale) {
  if (locale === "ar") return `المدة المتبقية بالأشهر: ${months}`;
  if (locale === "fr") return `${months} mois restant${months === 1 ? "" : "s"}`;
  return `${months} month${months === 1 ? "" : "s"} left`;
}

export function payDayExplanation(day: number, locale: Locale) {
  if (locale === "ar") return `تبدأ دورتك المالية في اليوم ${day} من الشهر. تُحتسب المصاريف السابقة لهذا اليوم ضمن الدورة الماضية، مما يساعدك على تقدير المدة التي يجب أن يكفيك فيها رصيدك الحالي.`;
  if (locale === "fr") return `Votre cycle financier commence le ${day} du mois. Les dépenses antérieures sont rattachées au cycle précédent, ce qui aide à estimer combien de temps votre solde actuel doit durer.`;
  return `Your financial cycle starts on day ${day} of the month. Expenses before this date belong to the previous cycle, helping you estimate how long your current balance needs to last.`;
}
