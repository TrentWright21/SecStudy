import { describe, expect, it } from "vitest";
import { failedLoginAlerts, scoreAlerts } from "@/lib/siem/failed-logins";
import { BACKUP_SERVER, BRUTE_SOURCE, MALICIOUS_SOURCES, SAMPLE_EVENTS, SPRAY_SOURCE, WORKSTATION_FORGOT } from "@/lib/siem/sample-events";

const run = (threshold: number, excludeUsers: string[] = []) => {
  const alerts = failedLoginAlerts(SAMPLE_EVENTS, { threshold, windowSeconds: 300, excludeUsers });
  return { sources: alerts.map((a) => a.source), score: scoreAlerts(alerts, MALICIOUS_SOURCES), alerts };
};

describe("failed sign-in correlation rule", () => {
  it("a low threshold catches both attacks but also flags a forgetful user and a broken service account", () => {
    const r = run(3);
    expect(r.sources).toEqual([WORKSTATION_FORGOT, BACKUP_SERVER, SPRAY_SOURCE, BRUTE_SOURCE]);
    expect(r.score).toEqual({ truePositives: 2, falsePositives: 2, missed: 0 });
  });

  it("a high threshold goes quiet and misses attacks", () => {
    expect(run(10).score).toEqual({ truePositives: 1, falsePositives: 1, missed: 1 });
    expect(run(25).score).toEqual({ truePositives: 0, falsePositives: 0, missed: 2 });
  });

  it("threshold 5 with the service account excluded gives no false positives and no misses", () => {
    expect(run(5).score).toEqual({ truePositives: 2, falsePositives: 1, missed: 0 });
    expect(run(5, ["svc-backup"]).score).toEqual({ truePositives: 2, falsePositives: 0, missed: 0 });
  });

  it("reports the detail an analyst needs: accounts targeted and success after the failures", () => {
    const { alerts } = run(5, ["svc-backup"]);
    const spray = alerts.find((a) => a.source === SPRAY_SOURCE)!;
    expect(spray.maxFailures).toBe(12);
    expect(spray.users).toHaveLength(12);
    expect(spray.successAfter).toBe(true);
    expect(spray.firstTriggeredAt).toBe(1580);
    const brute = alerts.find((a) => a.source === BRUTE_SOURCE)!;
    expect(brute.users).toEqual(["admin"]);
    expect(brute.successAfter).toBe(false);
  });

  it("counts only failures inside the sliding window", () => {
    const events = [0, 200, 400, 600].map((t) => ({ t, source: "s", user: "u", ok: false }));
    expect(failedLoginAlerts(events, { threshold: 3, windowSeconds: 300 })).toEqual([]);
    expect(failedLoginAlerts(events, { threshold: 2, windowSeconds: 300 })[0].maxFailures).toBe(2);
    expect(() => failedLoginAlerts(events, { threshold: 0, windowSeconds: 300 })).toThrow(RangeError);
  });
});
