/** Date helpers that work on local calendar dates as YYYY-MM-DD strings. */

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * The local calendar date of a stored timestamp. Timestamps are stored in UTC,
 * so never cut the date off the string: an evening in the Americas is already
 * the next day in UTC.
 */
export function localDate(iso: string): string {
  return toISODate(new Date(iso));
}

export function parseISODate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(s: string, n: number): string {
  const d = parseISODate(s);
  d.setDate(d.getDate() + n);
  return toISODate(d);
}

/** Whole calendar days from a to b (b - a). */
export function daysBetween(a: string, b: string): number {
  const ms = parseISODate(b).getTime() - parseISODate(a).getTime();
  return Math.round(ms / 86_400_000);
}

export function weekday(s: string): number {
  return parseISODate(s).getDay();
}

export function maxDate(a: string, b: string): string {
  return a > b ? a : b;
}

export function formatDate(s: string, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }): string {
  return parseISODate(s).toLocaleDateString(undefined, opts);
}
