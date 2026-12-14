/**
 * Tutor usage figures: the pure part (no file access), shared by the server and the pages.
 *
 * A day's row counts every request the tutor accepted and the tokens they used. Token counts
 * come from the provider when it reports them; otherwise they are a rough estimate from text
 * length and are labelled as one. Nothing here is the provider's bill.
 */
import { z } from "zod";
import { addDays, toISODate } from "@/lib/scheduling/dates";

/** How many days of rows the usage file keeps. */
export const USAGE_KEEP_DAYS = 60;
/** How many days the usage table shows. */
export const USAGE_SHOW_DAYS = 7;

export const UsageDaySchema = z
  .object({
    /** Local calendar date, YYYY-MM-DD. */
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    /** Requests accepted that day. Each one counts against the daily limit, whatever happened next. */
    requests: z.number().int().min(0),
    inputTokens: z.number().int().min(0),
    outputTokens: z.number().int().min(0),
    /** Requests whose token counts the provider reported. */
    reported: z.number().int().min(0),
    /** Requests whose token counts are an estimate from text length. */
    estimated: z.number().int().min(0),
    /** Requests that ended in a provider error or were stopped before any figure was known. */
    failed: z.number().int().min(0),
  })
  .strict();
export type UsageDay = z.infer<typeof UsageDaySchema>;

export const UsageFileSchema = z.object({ version: z.literal(1), days: z.array(UsageDaySchema).max(400) }).strict();
export type UsageFile = z.infer<typeof UsageFileSchema>;

export interface TokenUsage {
  input: number;
  output: number;
  /** "reported" by the provider, or "estimated" from text length. */
  source: "reported" | "estimated";
}

export interface Prices {
  /** U.S. dollars per million input tokens, as typed into .env.local by the owner. */
  inputPerMTok: number;
  outputPerMTok: number;
}

/** What GET /api/tutor adds to the status. Never contains a key. */
export interface UsageReport {
  today: UsageDay;
  /** Requests left today under the daily limit. */
  remaining: number;
  /** The last USAGE_SHOW_DAYS days, oldest first, with empty rows for days without requests. */
  recent: UsageDay[];
  prices: Prices | null;
  /** False when the usage file could not be written, so the figures last only until the server stops. */
  saved: boolean;
}

export function emptyDay(date: string): UsageDay {
  return { date, requests: 0, inputTokens: 0, outputTokens: 0, reported: 0, estimated: 0, failed: 0 };
}

export function dayOf(file: UsageFile, date: string): UsageDay {
  return file.days.find((d) => d.date === date) ?? emptyDay(date);
}

function withDay(file: UsageFile, day: UsageDay): UsageFile {
  const days = [...file.days.filter((d) => d.date !== day.date), day].sort((a, b) => a.date.localeCompare(b.date));
  return { version: 1, days: days.slice(-USAGE_KEEP_DAYS) };
}

/** Counts one accepted request on `date`. */
export function addRequest(file: UsageFile, date: string): UsageFile {
  const d = dayOf(file, date);
  return withDay(file, { ...d, requests: d.requests + 1 });
}

/** Adds one finished request's tokens to `date` (the day the request was accepted). */
export function addTokens(file: UsageFile, date: string, u: TokenUsage): UsageFile {
  const d = dayOf(file, date);
  const clean = (n: number) => (Number.isFinite(n) && n > 0 ? Math.round(n) : 0);
  return withDay(file, {
    ...d,
    inputTokens: d.inputTokens + clean(u.input),
    outputTokens: d.outputTokens + clean(u.output),
    reported: d.reported + (u.source === "reported" ? 1 : 0),
    estimated: d.estimated + (u.source === "estimated" ? 1 : 0),
  });
}

/** Counts one request that ended with no figure at all. */
export function addFailure(file: UsageFile, date: string): UsageFile {
  const d = dayOf(file, date);
  return withDay(file, { ...d, failed: d.failed + 1 });
}

/** The `days` days ending on `today`, oldest first. */
export function recentDays(file: UsageFile, today: string, days = USAGE_SHOW_DAYS): UsageDay[] {
  return Array.from({ length: days }, (_, i) => dayOf(file, addDays(today, i - days + 1)));
}

/** The local calendar date a request belongs to. The limit resets at local midnight, not UTC midnight. */
export function usageDate(now: Date): string {
  return toISODate(now);
}

/**
 * A rough token count for text when the provider reports none: about four characters a token
 * for English prose. It can be well off for code or other languages, so it is always shown as
 * an estimate.
 */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

function price(raw: string | undefined): number | null {
  if (raw === undefined || raw.trim() === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 && n < 100_000 ? n : null;
}

/** The owner's own prices from the environment. Both must be set, or no spending estimate is made. */
export function readPrices(env: Record<string, string | undefined>): Prices | null {
  const inputPerMTok = price(env.AI_PRICE_INPUT_PER_MTOK);
  const outputPerMTok = price(env.AI_PRICE_OUTPUT_PER_MTOK);
  return inputPerMTok === null || outputPerMTok === null ? null : { inputPerMTok, outputPerMTok };
}

/** Tokens times the owner's prices, in dollars. An estimate: it is not the provider's bill. */
export function estimateCost(day: Pick<UsageDay, "inputTokens" | "outputTokens">, prices: Prices): number {
  return (day.inputTokens * prices.inputPerMTok + day.outputTokens * prices.outputPerMTok) / 1_000_000;
}

/** Dollars with enough places to show a fraction of a cent. */
export function formatCost(dollars: number): string {
  if (dollars === 0) return "$0.00";
  if (dollars < 0.01) return "under $0.01";
  return `$${dollars.toFixed(2)}`;
}

export function sumDays(days: UsageDay[]): UsageDay {
  return days.reduce(
    (a, d) => ({
      date: a.date,
      requests: a.requests + d.requests,
      inputTokens: a.inputTokens + d.inputTokens,
      outputTokens: a.outputTokens + d.outputTokens,
      reported: a.reported + d.reported,
      estimated: a.estimated + d.estimated,
      failed: a.failed + d.failed,
    }),
    emptyDay(days[0]?.date ?? ""),
  );
}
