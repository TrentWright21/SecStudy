/**
 * Server-only: the tutor's usage file. Never import this from a client component.
 *
 * The daily limit and the usage figures are kept in one small JSON file on this computer, so
 * they survive a restart of the dev server (and the recompiles `next dev` does while you work,
 * which used to reset an in-memory counter). The file holds counts only: no message text, no
 * key, nothing about the learner.
 *
 * One process on one computer is the only supported setup. A deployed, serverless tutor needs
 * a shared store (planned with sign-in); until then the tutor is off when deployed (config.ts),
 * so nothing here runs there.
 */
import fs from "node:fs";
import path from "node:path";
import {
  addFailure,
  addRequest,
  addTokens,
  dayOf,
  readPrices,
  recentDays,
  usageDate,
  UsageFileSchema,
  type TokenUsage,
  type UsageDay,
  type UsageFile,
  type UsageReport,
} from "./usage";

export interface Reservation {
  allowed: boolean;
  /** The day the request was counted on; pass it back when recording its tokens. */
  date: string;
  used: number;
  remaining: number;
}

/** Where the usage file lives: AI_USAGE_FILE, or .data/ai-usage.json in the project folder. */
export function usageFilePath(env: Record<string, string | undefined> = process.env): string {
  const custom = env.AI_USAGE_FILE?.trim();
  return custom ? path.resolve(custom) : path.join(/* turbopackIgnore: true */ process.cwd(), ".data", "ai-usage.json");
}

const EMPTY: UsageFile = { version: 1, days: [] };

export class UsageStore {
  private data: UsageFile | null = null;
  private writeFailed = false;

  /** `file` null keeps the figures in memory only (tests). */
  constructor(private readonly file: string | null) {}

  private load(): UsageFile {
    if (this.data) return this.data;
    let data = EMPTY;
    if (this.file) {
      try {
        const parsed = UsageFileSchema.safeParse(JSON.parse(fs.readFileSync(this.file, "utf8")));
        // A file that is damaged or was edited into something else starts again from nothing.
        if (parsed.success) data = parsed.data;
      } catch {
        // No file yet, or it cannot be read: start from nothing.
      }
    }
    this.data = data;
    return data;
  }

  private save(next: UsageFile): void {
    this.data = next;
    if (!this.file) return;
    try {
      fs.mkdirSync(path.dirname(this.file), { recursive: true });
      // Write beside the file, then swap it in, so a crash mid-write cannot leave half a file.
      const tmp = `${this.file}.${process.pid}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(next, null, 2) + "\n", "utf8");
      try {
        fs.renameSync(tmp, this.file);
      } catch {
        // Some Windows setups refuse to replace a file another program is reading: write it directly instead.
        fs.writeFileSync(this.file, JSON.stringify(next, null, 2) + "\n", "utf8");
        fs.rmSync(tmp, { force: true });
      }
      this.writeFailed = false;
    } catch {
      // The limit still holds in memory for as long as this server runs; the page says the figures are not saved.
      this.writeFailed = true;
    }
  }

  /** Counts one request against today's limit, or refuses it when the limit is used up. */
  reserve(limit: number, now = new Date()): Reservation {
    const date = usageDate(now);
    const used = dayOf(this.load(), date).requests;
    if (used >= limit) return { allowed: false, date, used, remaining: 0 };
    this.save(addRequest(this.load(), date));
    return { allowed: true, date, used: used + 1, remaining: limit - used - 1 };
  }

  /** Adds a finished request's tokens to the day it was counted on. */
  record(date: string, usage: TokenUsage): void {
    this.save(addTokens(this.load(), date, usage));
  }

  /** Marks a request that ended with no figures (a provider error before any text, for example). */
  recordFailure(date: string): void {
    this.save(addFailure(this.load(), date));
  }

  today(now = new Date()): UsageDay {
    return dayOf(this.load(), usageDate(now));
  }

  report(limit: number, env: Record<string, string | undefined> = process.env, now = new Date()): UsageReport {
    const date = usageDate(now);
    const file = this.load();
    const today = dayOf(file, date);
    return { today, remaining: Math.max(0, limit - today.requests), recent: recentDays(file, date), prices: readPrices(env), saved: !this.writeFailed };
  }
}

let shared: { file: string; store: UsageStore } | null = null;
/** The one store for this server process. Re-made when AI_USAGE_FILE changes (tests). */
export function usageStore(env: Record<string, string | undefined> = process.env): UsageStore {
  const file = usageFilePath(env);
  if (!shared || shared.file !== file) shared = { file, store: new UsageStore(file) };
  return shared.store;
}
