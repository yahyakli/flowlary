export function parseAmount(value: unknown): number {
  if (typeof value === "number") return value;
  const text = String(value ?? "").replace(/[ ,]/g, "");
  return text === "" ? NaN : Number(text);
}

// Preserve the decimal point and trailing zeros while the user is typing.
export function groupAmountInput(value: string): string | null {
  const plain = value.replace(/[ ,]/g, "");
  if (!/^\d*(?:\.\d{0,2})?$/.test(plain)) return null;
  const [whole, fraction] = plain.split(".");
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (fraction === undefined ? "" : "." + fraction);
}
