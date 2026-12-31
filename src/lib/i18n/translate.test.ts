import { describe, expect, it } from "vitest";
import { translate } from "./translate";
import { isLocale } from "./locale";
import { formatMonthYear } from "../utils/dateTime";
import { buildChatSystemPrompt, buildInsightsPrompt } from "../ai/prompts";

describe("localization", () => {
  it("uses the Arabic dirham label for static currency text", () => {
    expect(translate("  MAD\n", "ar")).toBe("  درهم\n");
    expect(translate("Amount (MAD)", "ar")).toBe("المبلغ (درهم)");
    expect(translate("Amount (MAD)", "fr")).toBe("Montant (MAD)");
    expect(translate("MAD", "en")).toBe("MAD");
  });

  it("uses contextual financial terminology", () => {
    expect(translate("Net Balance", "fr")).toBe("Solde net");
    expect(translate("Net Balance", "ar")).toBe("صافي الرصيد");
    expect(translate("  Your money plan  ", "ar")).toBe("  خطتك المالية  ");
    expect(translate("A user's own description", "fr")).toBe("A user's own description");
    expect(translate("Sign in", "en")).toBe("Sign in");
  });

  it("accepts only supported locales and formats months in the selected language", () => {
    expect(isLocale("ar")).toBe(true);
    expect(isLocale("xx")).toBe(false);
    expect(formatMonthYear("2024-01-15T12:00:00Z", "fr")).toContain("janvier");
    expect(formatMonthYear("2024-01-15T12:00:00Z", "ar")).toContain("يناير");
  });

  it("requests AI responses in the selected language", () => {
    expect(buildChatSystemPrompt({}, "ar")).toContain("Modern Standard Arabic");
    expect(buildInsightsPrompt([], "fr")).toContain("natural French");
  });
});
