import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { tokenSource } from "@/components/ai/usage-card";
import {
  addFailure,
  addRequest,
  addTokens,
  dayOf,
  emptyDay,
  estimateCost,
  estimateTokens,
  formatCost,
  readPrices,
  recentDays,
  sumDays,
  usageDate,
  UsageFileSchema,
  USAGE_KEEP_DAYS,
  type UsageFile,
} from "@/lib/ai/usage";
import { UsageStore, usageFilePath } from "@/lib/ai/usage-store";
import { addDays } from "@/lib/scheduling/dates";

const EMPTY: UsageFile = { version: 1, days: [] };
/** Local noon and local late evening on the same calendar day, whatever zone the tests run in. */
const noon = new Date(2027, 0, 12, 12, 0, 0);
const lateEvening = new Date(2027, 0, 12, 23, 30, 0);
const nextMorning = new Date(2027, 0, 13, 0, 5, 0);

describe("usage arithmetic", () => {
  it("counts a request, then its tokens, on the same day", () => {
    let f = addRequest(EMPTY, "2027-01-12");
    f = addTokens(f, "2027-01-12", { input: 900, output: 300, source: "reported" });
    f = addRequest(f, "2027-01-12");
    f = addTokens(f, "2027-01-12", { input: 100.4, output: 50, source: "estimated" });
    f = addRequest(f, "2027-01-12");
    f = addFailure(f, "2027-01-12");
    expect(dayOf(f, "2027-01-12")).toEqual({ date: "2027-01-12", requests: 3, inputTokens: 1000, outputTokens: 350, reported: 1, estimated: 1, failed: 1 });
    expect(UsageFileSchema.safeParse(f).success).toBe(true);
  });

  it("ignores a count that is not a positive number", () => {
    const f = addTokens(EMPTY, "2027-01-12", { input: Number.NaN, output: -4, source: "reported" });
    expect(dayOf(f, "2027-01-12")).toMatchObject({ inputTokens: 0, outputTokens: 0, reported: 1 });
  });

  it("keeps days in date order and drops the oldest past the keep limit", () => {
    let f = EMPTY;
    for (let i = USAGE_KEEP_DAYS + 5; i >= 0; i--) f = addRequest(f, addDays("2027-01-01", i));
    expect(f.days).toHaveLength(USAGE_KEEP_DAYS);
    expect(f.days[0].date < f.days[1].date).toBe(true);
    expect(f.days.at(-1)?.date).toBe(addDays("2027-01-01", USAGE_KEEP_DAYS + 5));
    expect(dayOf(f, "2027-01-01")).toEqual(emptyDay("2027-01-01"));
  });

  it("lists the last seven days oldest first, with empty rows for quiet days", () => {
    const f = addRequest(addRequest(EMPTY, "2027-01-10"), "2027-01-12");
    const rows = recentDays(f, "2027-01-12");
    expect(rows.map((d) => d.date)).toEqual(["2027-01-06", "2027-01-07", "2027-01-08", "2027-01-09", "2027-01-10", "2027-01-11", "2027-01-12"]);
    expect(rows.map((d) => d.requests)).toEqual([0, 0, 0, 0, 1, 0, 1]);
    expect(sumDays(rows).requests).toBe(2);
  });

  it("puts an evening request on that local day, not the next UTC day", () => {
    // 11:30 PM local time is the 13th in UTC for any zone west of Greenwich, which is where the old limiter went wrong.
    expect(usageDate(lateEvening)).toBe("2027-01-12");
    expect(usageDate(nextMorning)).toBe("2027-01-13");
  });

  it("estimates tokens at about four characters each", () => {
    expect(estimateTokens("")).toBe(0);
    expect(estimateTokens("abcd")).toBe(1);
    expect(estimateTokens("abcde")).toBe(2);
  });
});

describe("spending estimate", () => {
  it("is made only when both prices are set to sensible numbers", () => {
    expect(readPrices({})).toBeNull();
    expect(readPrices({ AI_PRICE_INPUT_PER_MTOK: "4" })).toBeNull();
    expect(readPrices({ AI_PRICE_INPUT_PER_MTOK: "4", AI_PRICE_OUTPUT_PER_MTOK: "" })).toBeNull();
    expect(readPrices({ AI_PRICE_INPUT_PER_MTOK: "four", AI_PRICE_OUTPUT_PER_MTOK: "20" })).toBeNull();
    expect(readPrices({ AI_PRICE_INPUT_PER_MTOK: "-1", AI_PRICE_OUTPUT_PER_MTOK: "20" })).toBeNull();
    expect(readPrices({ AI_PRICE_INPUT_PER_MTOK: "4", AI_PRICE_OUTPUT_PER_MTOK: "20" })).toEqual({ inputPerMTok: 4, outputPerMTok: 20 });
    // A free local model is a real price.
    expect(readPrices({ AI_PRICE_INPUT_PER_MTOK: "0", AI_PRICE_OUTPUT_PER_MTOK: "0" })).toEqual({ inputPerMTok: 0, outputPerMTok: 0 });
  });

  it("multiplies tokens by the owner's prices per million", () => {
    const prices = { inputPerMTok: 4, outputPerMTok: 20 };
    expect(estimateCost({ inputTokens: 1_000_000, outputTokens: 0 }, prices)).toBe(4);
    expect(estimateCost({ inputTokens: 250_000, outputTokens: 100_000 }, prices)).toBeCloseTo(3, 10);
    expect(estimateCost({ inputTokens: 0, outputTokens: 0 }, prices)).toBe(0);
  });

  it("never rounds a small amount down to nothing", () => {
    expect(formatCost(0)).toBe("$0.00");
    expect(formatCost(0.0004)).toBe("under $0.01");
    expect(formatCost(0.129)).toBe("$0.13");
    expect(formatCost(12)).toBe("$12.00");
  });
});

describe("where the token counts came from", () => {
  it("says so in words", () => {
    expect(tokenSource(emptyDay("2027-01-12"))).toBe("No requests yet.");
    expect(tokenSource({ requests: 1, reported: 1, estimated: 0, failed: 0 })).toBe("Of 1 request: 1 counted by the provider.");
    expect(tokenSource({ requests: 5, reported: 2, estimated: 1, failed: 1 })).toBe(
      "Of 5 requests: 2 counted by the provider, 1 estimated from the length of the text, 1 failed with no figures, 1 still running or cut short.",
    );
  });
});

describe("usage file", () => {
  let dir: string;
  let file: string;
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "spa-usage-"));
    file = path.join(dir, "nested", "ai-usage.json");
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  it("allows requests up to the limit, then refuses", () => {
    const s = new UsageStore(file);
    expect(s.reserve(2, noon)).toEqual({ allowed: true, date: "2027-01-12", used: 1, remaining: 1 });
    expect(s.reserve(2, noon)).toMatchObject({ allowed: true, used: 2, remaining: 0 });
    expect(s.reserve(2, noon)).toEqual({ allowed: false, date: "2027-01-12", used: 2, remaining: 0 });
    // A refused request is not counted.
    expect(s.today(noon).requests).toBe(2);
  });

  it("keeps the count across a restart of the server", () => {
    const first = new UsageStore(file);
    first.reserve(2, noon);
    first.reserve(2, noon);
    // A new store reading the same file is what a restarted server has.
    const second = new UsageStore(file);
    expect(second.reserve(2, lateEvening).allowed).toBe(false);
    expect(second.today(lateEvening).requests).toBe(2);
  });

  it("starts a new count at local midnight", () => {
    const s = new UsageStore(file);
    s.reserve(1, lateEvening);
    expect(s.reserve(1, lateEvening).allowed).toBe(false);
    expect(s.reserve(1, nextMorning)).toMatchObject({ allowed: true, date: "2027-01-13", used: 1 });
  });

  it("puts a reply's tokens on the day the request was accepted, even when it ends after midnight", () => {
    const s = new UsageStore(file);
    const r = s.reserve(5, lateEvening);
    s.record(r.date, { input: 800, output: 200, source: "reported" });
    expect(s.today(lateEvening)).toMatchObject({ requests: 1, inputTokens: 800, outputTokens: 200, reported: 1 });
    expect(s.today(nextMorning)).toEqual(emptyDay("2027-01-13"));
  });

  it("writes counts only: nothing that could be a message or a key", () => {
    const s = new UsageStore(file);
    const r = s.reserve(5, noon);
    s.record(r.date, { input: 10, output: 20, source: "estimated" });
    s.recordFailure(r.date);
    const saved = JSON.parse(fs.readFileSync(file, "utf8")) as UsageFile;
    expect(UsageFileSchema.safeParse(saved).success).toBe(true);
    expect(Object.keys(saved.days[0]).sort()).toEqual(["date", "estimated", "failed", "inputTokens", "outputTokens", "reported", "requests"]);
    // No temporary file is left beside it.
    expect(fs.readdirSync(path.dirname(file))).toEqual(["ai-usage.json"]);
  });

  it("starts again from nothing when the file is damaged or is not a usage file", () => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, "{ not json");
    expect(new UsageStore(file).today(noon).requests).toBe(0);
    fs.writeFileSync(file, JSON.stringify({ version: 1, days: [{ date: "2027-01-12", requests: -3 }] }));
    const s = new UsageStore(file);
    expect(s.today(noon).requests).toBe(0);
    expect(s.reserve(1, noon).allowed).toBe(true);
    expect(UsageFileSchema.safeParse(JSON.parse(fs.readFileSync(file, "utf8"))).success).toBe(true);
  });

  it("still enforces the limit when the file cannot be written, and says the figures are not saved", () => {
    // A folder where the file should be: every write fails.
    fs.mkdirSync(file, { recursive: true });
    const s = new UsageStore(file);
    expect(s.reserve(1, noon).allowed).toBe(true);
    expect(s.reserve(1, noon).allowed).toBe(false);
    expect(s.report(1, {}, noon).saved).toBe(false);
  });

  it("reports today, what is left, seven days and the prices", () => {
    const s = new UsageStore(file);
    const r = s.reserve(10, noon);
    s.record(r.date, { input: 1000, output: 500, source: "reported" });
    const rep = s.report(10, { AI_PRICE_INPUT_PER_MTOK: "4", AI_PRICE_OUTPUT_PER_MTOK: "20" }, noon);
    expect(rep.today).toMatchObject({ requests: 1, inputTokens: 1000, outputTokens: 500 });
    expect(rep.remaining).toBe(9);
    expect(rep.recent).toHaveLength(7);
    expect(rep.recent.at(-1)?.date).toBe("2027-01-12");
    expect(rep.prices).toEqual({ inputPerMTok: 4, outputPerMTok: 20 });
    expect(rep.saved).toBe(true);
    // A limit lowered below what was already used leaves nothing, not a negative number.
    expect(s.report(0, {}, noon).remaining).toBe(0);
  });

  it("keeps the figures in memory only when given no file", () => {
    const s = new UsageStore(null);
    s.reserve(3, noon);
    expect(s.today(noon).requests).toBe(1);
    expect(new UsageStore(null).today(noon).requests).toBe(0);
  });

  it("lives in .data inside the project unless AI_USAGE_FILE says otherwise", () => {
    expect(usageFilePath({})).toBe(path.join(process.cwd(), ".data", "ai-usage.json"));
    expect(usageFilePath({ AI_USAGE_FILE: "  " })).toBe(path.join(process.cwd(), ".data", "ai-usage.json"));
    expect(usageFilePath({ AI_USAGE_FILE: file })).toBe(file);
  });
});
