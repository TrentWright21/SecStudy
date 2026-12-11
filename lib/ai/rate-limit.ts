/**
 * Daily request limiter.
 *
 * This in-memory implementation is only correct for a single long-running
 * local server process (npm run dev). Serverless deployments need a
 * persistent store (planned: a Supabase table keyed by user id and day);
 * that is one reason AI fails closed in production (see config.ts).
 */
export interface RateLimiter {
  check(key: string, limit: number, now?: Date): { allowed: boolean; used: number; remaining: number };
}

export class MemoryDailyLimiter implements RateLimiter {
  private counts = new Map<string, number>();
  check(key: string, limit: number, now = new Date()) {
    const k = `${key}:${now.toISOString().slice(0, 10)}`;
    const used = this.counts.get(k) ?? 0;
    if (used >= limit) return { allowed: false, used, remaining: 0 };
    this.counts.set(k, used + 1);
    // Drop keys from previous days.
    if (this.counts.size > 50) for (const key of this.counts.keys()) if (!key.endsWith(now.toISOString().slice(0, 10))) this.counts.delete(key);
    return { allowed: true, used: used + 1, remaining: limit - used - 1 };
  }
}

export const limiter = new MemoryDailyLimiter();
