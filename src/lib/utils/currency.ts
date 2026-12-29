export function formatCurrency(value: number | string | null | undefined, currency = "MAD") {
  const numericValue = typeof value === "number" ? value : Number(value ?? 0);

  if (!Number.isFinite(numericValue)) {
    return "—";
  }

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(numericValue);
  } catch {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "MAD",
      maximumFractionDigits: 2,
    }).format(numericValue);
  }
}
