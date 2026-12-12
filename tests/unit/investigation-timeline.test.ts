import { describe, expect, it } from "vitest";
import { buildTimeline, clock, correlate, minutes, misplaced, normalizeLine, parseFields, toUtc, type LogEvent, type SourceSchema } from "@/lib/investigation/timeline";

/** The door system and file server print local time, two hours ahead of UTC. The sign-in log, VPN and flow collector print UTC. */
const AHEAD = { door: 120, idp: 0, vpn: 0, files: 120, flow: 0 };

const EVENTS: LogEvent[] = [
  { source: "door", printed: "08:02", kind: "badge-entry", user: "kim" },
  { source: "idp", printed: "06:09", kind: "signin-ok", user: "kim", ip: "10.20.4.114", mfaPrompts: 1 },
  { source: "door", printed: "17:47", kind: "badge-exit", user: "kim" },
  { source: "idp", printed: "17:31", kind: "signin-failed", user: "kim", ip: "203.0.113.77", count: 6 },
  { source: "idp", printed: "17:33", kind: "signin-ok", user: "kim", ip: "203.0.113.77", mfaPrompts: 4 },
  { source: "vpn", printed: "17:36", kind: "vpn-start", user: "kim", ip: "10.99.0.23" },
  { source: "files", printed: "19:40", kind: "file-read", user: "kim", ip: "10.99.0.23", count: 1240 },
  { source: "flow", printed: "17:58", kind: "flow", ip: "10.99.0.23", bytes: 2_100_000_000 },
  { source: "vpn", printed: "18:05", kind: "vpn-end", user: "kim", ip: "10.99.0.23" },
];

describe("time conversion", () => {
  it("converts printed times to UTC using each source's offset", () => {
    expect(minutes("17:47")).toBe(1067);
    expect(clock(toUtc("17:47", 120))).toBe("15:47");
    expect(clock(toUtc("17:33", 0))).toBe("17:33");
  });
  it("wraps around midnight in both directions", () => {
    expect(clock(toUtc("01:10", 120))).toBe("23:10");
    expect(clock(toUtc("23:30", -300))).toBe("04:30");
  });
});

describe("buildTimeline", () => {
  it("orders by true time when normalized", () => {
    const t = buildTimeline(EVENTS, AHEAD, true);
    expect(t.map((e) => `${clock(e.at)} ${e.kind}`)).toEqual([
      "06:02 badge-entry",
      "06:09 signin-ok",
      "15:47 badge-exit",
      "17:31 signin-failed",
      "17:33 signin-ok",
      "17:36 vpn-start",
      "17:40 file-read",
      "17:58 flow",
      "18:05 vpn-end",
    ]);
  });
  it("puts the badge exit after the remote sign-in, and the file reads after the session, when times are not converted", () => {
    const kinds = buildTimeline(EVENTS, AHEAD, false).map((e) => e.kind);
    expect(kinds.indexOf("badge-exit")).toBeGreaterThan(kinds.lastIndexOf("signin-ok"));
    expect(kinds.indexOf("file-read")).toBeGreaterThan(kinds.indexOf("vpn-end"));
    expect(misplaced(EVENTS, AHEAD)).toBeGreaterThan(0);
  });
  it("reports nothing misplaced when every source already prints UTC", () => {
    const utc = buildTimeline(EVENTS, AHEAD, true).map((e) => ({ ...e, source: "idp", printed: clock(e.at) }));
    expect(misplaced(utc, AHEAD)).toBe(0);
  });
  it("keeps input order for entries with the same time", () => {
    const same: LogEvent[] = [
      { source: "idp", printed: "09:00", kind: "signin-failed", user: "a" },
      { source: "idp", printed: "09:00", kind: "signin-ok", user: "a" },
    ];
    expect(buildTimeline(same, AHEAD, true).map((e) => e.id)).toEqual([0, 1]);
  });
});

describe("correlate", () => {
  it("finds the takeover sequence on the normalized timeline and nothing else", () => {
    const found = correlate(buildTimeline(EVENTS, AHEAD, true));
    expect(found).toEqual([
      { id: 3, rule: "failed-burst" },
      { id: 4, rule: "failures-then-success" },
      { id: 4, rule: "mfa-fatigue" },
      { id: 6, rule: "mass-read" },
      { id: 7, rule: "large-transfer" },
    ]);
  });
  it("reports file access outside any session when the timeline was not normalized", () => {
    const found = correlate(buildTimeline(EVENTS, AHEAD, false));
    expect(found).toContainEqual({ id: 6, rule: "access-outside-session" });
  });
  it("does not flag an ordinary working day", () => {
    const quiet = EVENTS.slice(0, 3).concat({ source: "files", printed: "10:15", kind: "file-read", user: "kim", ip: "10.20.4.114", count: 14 });
    expect(correlate(buildTimeline(quiet, AHEAD, true))).toEqual([]);
  });
  it("ignores failures from another address or outside the time window", () => {
    const e: LogEvent[] = [
      { source: "idp", printed: "09:00", kind: "signin-failed", user: "kim", ip: "198.51.100.9", count: 3 },
      { source: "idp", printed: "09:01", kind: "signin-failed", user: "kim", ip: "203.0.113.77", count: 4 },
      { source: "idp", printed: "09:30", kind: "signin-ok", user: "kim", ip: "203.0.113.77", mfaPrompts: 1 },
    ];
    expect(correlate(buildTimeline(e, AHEAD, true))).toEqual([]);
  });
  it("adds up separate failure entries inside the window", () => {
    const e: LogEvent[] = [
      { source: "idp", printed: "09:00", kind: "signin-failed", user: "kim", ip: "203.0.113.77", count: 2 },
      { source: "idp", printed: "09:02", kind: "signin-failed", user: "kim", ip: "203.0.113.77", count: 3 },
      { source: "idp", printed: "09:04", kind: "signin-ok", user: "kim", ip: "203.0.113.77" },
    ];
    expect(correlate(buildTimeline(e, AHEAD, true))).toEqual([{ id: 2, rule: "failures-then-success" }]);
  });
});

describe("parsing and normalization", () => {
  it("splits key=value pairs, including quoted values", () => {
    expect(parseFields('time=17:33 result=success user=kim src=203.0.113.77 agent="Mozilla/5.0 (X11)" mfa_prompts=4')).toEqual({
      time: "17:33",
      result: "success",
      user: "kim",
      src: "203.0.113.77",
      agent: "Mozilla/5.0 (X11)",
      mfa_prompts: "4",
    });
  });
  it("maps each source's own field names and wording to the common shape", () => {
    const door: SourceSchema = { aheadOfUtc: 120, fields: { time: "t", user: "badge" }, kindField: "event", kinds: { entry: "badge-entry", exit: "badge-exit" } };
    const idp: SourceSchema = { aheadOfUtc: 0, fields: { time: "time", user: "user", ip: "src", count: "repeated", mfaPrompts: "mfa_prompts" }, kindField: "result", kinds: { success: "signin-ok", failure: "signin-failed" } };
    const flow: SourceSchema = { aheadOfUtc: 0, fields: { time: "end", ip: "dst", bytes: "bytes" }, defaultKind: "flow" };
    expect(normalizeLine("door", "t=17:47 door=main event=exit badge=kim", door)).toEqual({ source: "door", printed: "17:47", kind: "badge-exit", user: "kim" });
    expect(normalizeLine("idp", "time=17:31 result=failure user=kim src=203.0.113.77 repeated=6", idp)).toEqual({ source: "idp", printed: "17:31", kind: "signin-failed", user: "kim", ip: "203.0.113.77", count: 6 });
    expect(normalizeLine("flow", "end=17:58 src=10.20.1.10 dst=10.99.0.23 dport=445 bytes=2100000000", flow)).toEqual({ source: "flow", printed: "17:58", kind: "flow", ip: "10.99.0.23", bytes: 2_100_000_000 });
  });
  it("rejects a line with no usable time or an unknown event", () => {
    const door: SourceSchema = { aheadOfUtc: 120, fields: { time: "t", user: "badge" }, kindField: "event", kinds: { entry: "badge-entry", exit: "badge-exit" } };
    expect(normalizeLine("door", "door=main event=exit badge=kim", door)).toBeNull();
    expect(normalizeLine("door", "t=17:47 door=main event=held-open", door)).toBeNull();
    expect(normalizeLine("door", "t=5pm door=main event=exit badge=kim", door)).toBeNull();
  });
});
