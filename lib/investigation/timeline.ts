/**
 * Timeline building and rule-based correlation for the Day 43 investigation lab. Pure functions.
 * Systems print log times in different zones and formats (NIST SP 800-92, section 2.3.1 and the note on
 * normalization in 3.2), so entries have to be converted to one zone before they are ordered or correlated.
 */
export type EventKind = "badge-entry" | "badge-exit" | "signin-failed" | "signin-ok" | "vpn-start" | "vpn-end" | "file-read" | "flow";

export interface LogEvent {
  /** Which system wrote the entry. */
  source: string;
  /** The time exactly as that system printed it, "HH:MM". */
  printed: string;
  kind: EventKind;
  user?: string;
  /** The address the activity is attributed to. */
  ip?: string;
  /** How many identical events this entry stands for (event aggregation). */
  count?: number;
  /** MFA push prompts sent before one was approved. */
  mfaPrompts?: number;
  bytes?: number;
}

export interface TimedEvent extends LogEvent {
  /** Position of the entry in the input. */
  id: number;
  /** Minutes after midnight on the clock used for ordering. */
  at: number;
}

export const minutes = (hhmm: string): number => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export const clock = (m: number): string => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Convert a printed time to minutes after midnight UTC. `aheadOfUtc` is how many minutes the source's clock is ahead of UTC. */
export function toUtc(printed: string, aheadOfUtc: number): number {
  return (((minutes(printed) - aheadOfUtc) % 1440) + 1440) % 1440;
}

/**
 * Merge entries from every source into one list ordered by time.
 * With `normalize` false the printed times are compared as they stand, which is the mistake the lab demonstrates.
 */
export function buildTimeline(events: readonly LogEvent[], aheadOfUtc: Readonly<Record<string, number>>, normalize: boolean): TimedEvent[] {
  return events
    .map((e, id) => ({ ...e, id, at: normalize ? toUtc(e.printed, aheadOfUtc[e.source] ?? 0) : minutes(e.printed) }))
    .sort((a, b) => a.at - b.at || a.id - b.id);
}

/** How many entries sit in the wrong position when printed times are sorted without conversion. */
export function misplaced(events: readonly LogEvent[], aheadOfUtc: Readonly<Record<string, number>>): number {
  const raw = buildTimeline(events, aheadOfUtc, false);
  const truth = buildTimeline(events, aheadOfUtc, true);
  return raw.filter((e, i) => e.id !== truth[i].id).length;
}

export type Rule = "failed-burst" | "failures-then-success" | "mfa-fatigue" | "mass-read" | "large-transfer" | "access-outside-session";

export interface Finding {
  /** The `id` of the entry the rule matched. */
  id: number;
  rule: Rule;
}

export const THRESHOLDS = {
  /** Failed sign-ins in one burst. */
  failures: 5,
  /** Minutes in which failures followed by a success count as one sequence. */
  windowMinutes: 10,
  mfaPrompts: 3,
  filesRead: 500,
  bytes: 1_000_000_000,
};

/**
 * Rule-based correlation over a timeline, in the order given.
 * The rules are only as good as the ordering: run on a timeline that was not normalized, they miss real
 * sequences and report ones that never happened.
 */
export function correlate(timeline: readonly TimedEvent[], t = THRESHOLDS): Finding[] {
  const out: Finding[] = [];
  const vpnAddresses = new Set(timeline.filter((e) => e.kind === "vpn-start" && e.ip).map((e) => e.ip));
  const active = new Set<string>();

  timeline.forEach((e, pos) => {
    if (e.kind === "vpn-start" && e.ip) active.add(e.ip);
    if (e.kind === "vpn-end" && e.ip) active.delete(e.ip);

    if (e.kind === "signin-failed" && (e.count ?? 1) >= t.failures) out.push({ id: e.id, rule: "failed-burst" });

    if (e.kind === "signin-ok") {
      const failures = timeline
        .slice(0, pos)
        .filter((p) => p.kind === "signin-failed" && p.user === e.user && p.ip === e.ip && e.at - p.at <= t.windowMinutes)
        .reduce((n, p) => n + (p.count ?? 1), 0);
      if (failures >= t.failures) out.push({ id: e.id, rule: "failures-then-success" });
      if ((e.mfaPrompts ?? 0) >= t.mfaPrompts) out.push({ id: e.id, rule: "mfa-fatigue" });
    }

    if (e.kind === "file-read") {
      if ((e.count ?? 1) >= t.filesRead) out.push({ id: e.id, rule: "mass-read" });
      // A VPN address is only in use while its session is open.
      if (e.ip && vpnAddresses.has(e.ip) && !active.has(e.ip)) out.push({ id: e.id, rule: "access-outside-session" });
    }

    if (e.kind === "flow" && (e.bytes ?? 0) >= t.bytes) out.push({ id: e.id, rule: "large-transfer" });
  });
  return out;
}

/** Split a `key=value key="quoted value"` log line into fields (log parsing). Keys without a value are ignored. */
export function parseFields(line: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of line.matchAll(/([A-Za-z_][\w.-]*)=(?:"([^"]*)"|(\S*))/g)) out[m[1]] = m[2] ?? m[3];
  return out;
}

/** How one log source names things, so that its entries can be converted to the common shape (log normalization). */
export interface SourceSchema {
  /** Minutes this source's clock is ahead of UTC. */
  aheadOfUtc: number;
  /** The field in this source's lines that holds each common value. */
  fields: { time: string; user?: string; ip?: string; count?: string; bytes?: string; mfaPrompts?: string };
  /** The field whose value says what happened, and what each of its values means in common terms. */
  kindField?: string;
  kinds?: Record<string, EventKind>;
  /** Used when the source records only one kind of event. */
  defaultKind?: EventKind;
}

/** Parse one line from a source and convert it to the common shape. Returns null if the line cannot be understood. */
export function normalizeLine(source: string, line: string, schema: SourceSchema): LogEvent | null {
  const f = parseFields(line);
  const printed = f[schema.fields.time];
  const kind = (schema.kindField && schema.kinds?.[f[schema.kindField]]) || schema.defaultKind;
  if (!printed || !/^\d{2}:\d{2}$/.test(printed) || !kind) return null;
  const num = (key?: string) => (key && f[key] !== undefined && f[key] !== "" && !Number.isNaN(Number(f[key])) ? Number(f[key]) : undefined);
  const text = (key?: string) => (key && f[key] ? f[key] : undefined);
  const e: LogEvent = { source, printed, kind };
  const user = text(schema.fields.user);
  const ip = text(schema.fields.ip);
  const count = num(schema.fields.count);
  const bytes = num(schema.fields.bytes);
  const mfaPrompts = num(schema.fields.mfaPrompts);
  if (user !== undefined) e.user = user;
  if (ip !== undefined) e.ip = ip;
  if (count !== undefined) e.count = count;
  if (bytes !== undefined) e.bytes = bytes;
  if (mfaPrompts !== undefined) e.mfaPrompts = mfaPrompts;
  return e;
}
