/**
 * A single SIEM-style correlation rule for the Day 37 lab: alert when one source
 * produces `threshold` or more failed sign-ins inside a sliding time window.
 * Pure functions; the events are synthetic.
 */
export interface AuthEvent {
  /** Seconds since the start of the log. */
  t: number;
  source: string;
  user: string;
  ok: boolean;
}

export interface RuleConfig {
  threshold: number;
  windowSeconds: number;
  /** Accounts whose failures are ignored (a tuning exclusion). */
  excludeUsers?: string[];
}

export interface Alert {
  source: string;
  /** Most failures seen inside any one window. */
  maxFailures: number;
  /** Time of the failure that first reached the threshold. */
  firstTriggeredAt: number;
  /** Distinct accounts that failed from this source. */
  users: string[];
  /** A successful sign-in from the same source at or after the trigger time. */
  successAfter: boolean;
}

export function failedLoginAlerts(events: AuthEvent[], rule: RuleConfig): Alert[] {
  if (!Number.isInteger(rule.threshold) || rule.threshold < 1) throw new RangeError("threshold must be a positive integer");
  if (!(rule.windowSeconds > 0)) throw new RangeError("windowSeconds must be positive");
  const excluded = new Set(rule.excludeUsers ?? []);
  const bySource = new Map<string, AuthEvent[]>();
  for (const e of events) {
    const list = bySource.get(e.source) ?? [];
    list.push(e);
    bySource.set(e.source, list);
  }
  const alerts: Alert[] = [];
  for (const [source, list] of bySource) {
    const failures = list.filter((e) => !e.ok && !excluded.has(e.user)).sort((a, b) => a.t - b.t);
    let start = 0;
    let maxFailures = 0;
    let firstTriggeredAt: number | null = null;
    for (let end = 0; end < failures.length; end++) {
      // Keep only failures inside the window that ends at this event.
      while (failures[end].t - failures[start].t >= rule.windowSeconds) start++;
      const count = end - start + 1;
      if (count > maxFailures) maxFailures = count;
      if (firstTriggeredAt === null && count >= rule.threshold) firstTriggeredAt = failures[end].t;
    }
    if (firstTriggeredAt === null) continue;
    const trigger = firstTriggeredAt;
    alerts.push({
      source,
      maxFailures,
      firstTriggeredAt: trigger,
      users: [...new Set(failures.map((e) => e.user))],
      successAfter: list.some((e) => e.ok && e.t >= trigger),
    });
  }
  return alerts.sort((a, b) => a.firstTriggeredAt - b.firstTriggeredAt);
}

/** Compare the alerts with the sources that are known to be malicious. */
export function scoreAlerts(alerts: Alert[], maliciousSources: string[]): { truePositives: number; falsePositives: number; missed: number } {
  const fired = new Set(alerts.map((a) => a.source));
  const bad = new Set(maliciousSources);
  return {
    truePositives: [...fired].filter((s) => bad.has(s)).length,
    falsePositives: [...fired].filter((s) => !bad.has(s)).length,
    missed: [...bad].filter((s) => !fired.has(s)).length,
  };
}
