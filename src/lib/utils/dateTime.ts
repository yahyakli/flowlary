const timeZone = "Africa/Casablanca";

function validDate(value: Date | string | undefined) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(value: Date | string | undefined) {
  const date = validDate(value);
  return date ? new Intl.DateTimeFormat("en-GB", {
    timeZone, day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(date) : "Unknown date";
}

export function formatMonthYear(value: Date | string | undefined) {
  const date = validDate(value);
  return date ? new Intl.DateTimeFormat("en-GB", { timeZone, month: "long", year: "numeric" }).format(date) : "Unknown date";
}
