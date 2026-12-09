const missing = "—";

export function money(value: number | null, currency = "USD", compact = false) {
  if (value === null) return missing;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: 2,
    minimumFractionDigits: compact ? 0 : 2,
  }).format(value);
}

export function percent(value: number | null) {
  if (value === null) return missing;
  return new Intl.NumberFormat("en-US", {
    style: "percent", signDisplay: "exceptZero", minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(value / 100);
}

export function multiple(value: number | null) {
  return value === null ? missing : `${value.toFixed(1)}×`;
}

export function calendarDate(value: string | null) {
  if (!value || !Number.isFinite(Date.parse(value))) return missing;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC", month: "short", day: "numeric", year: "numeric",
  }).format(new Date(value));
}

export function marketTime(value: string | null) {
  if (!value || !Number.isFinite(Date.parse(value))) return missing;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short",
  }).format(new Date(value));
}
