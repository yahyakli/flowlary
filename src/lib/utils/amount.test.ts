import { describe, expect, it } from "vitest";
import { groupAmountInput, parseAmount } from "./amount";
import { formatDateTime, formatMonthYear } from "./dateTime";

describe("amount formatting", () => {
  it("groups digits and preserves decimals while typing", () => {
    expect(groupAmountInput("1000000.50")).toBe("1,000,000.50");
    expect(groupAmountInput("1000.")).toBe("1,000.");
    expect(groupAmountInput("12.345")).toBeNull();
    expect(parseAmount("1,000,000.50")).toBe(1000000.5);
    expect(parseAmount("1 000 000")).toBe(1000000);
  });
});

describe("date formatting", () => {
  it("uses the Casablanca time zone and handles invalid dates", () => {
    expect(formatDateTime("2024-01-15T14:30:00Z")).toContain("15 Jan 2024");
    expect(formatMonthYear("2024-01-15T14:30:00Z")).toBe("January 2024");
    expect(formatDateTime("invalid")).toBe("Unknown date");
  });
});
