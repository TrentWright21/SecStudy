"use client";
/**
 * Day 37 lab: tune a SIEM correlation rule on synthetic sign-in events, decide
 * which alert to investigate first, then match monitoring tools to questions.
 * The organization, accounts, addresses and events are invented.
 */
import { useState } from "react";
import { Button, cn } from "@/components/ui";
import { failedLoginAlerts, scoreAlerts } from "@/lib/siem/failed-logins";
import { BACKUP_SERVER, BRUTE_SOURCE, MALICIOUS_SOURCES, SAMPLE_EVENTS, SPRAY_SOURCE, WORKSTATION_FORGOT, WORKSTATION_TYPO } from "@/lib/siem/sample-events";
import { Feedback, Sorter } from "./kit";
import { useFirstTries, useLabTask } from "@/components/labs/lab-context";

const THRESHOLDS = [3, 5, 10, 25];
const WINDOW_SECONDS = 300;

const clock = (t: number) => {
  const total = 9 * 3600 + t;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
};

const VERDICT: Record<string, { real: boolean; label: string; why: string }> = {
  [WORKSTATION_TYPO]: { real: false, label: "False positive", why: "Two mistyped passwords and then a success. Ordinary behavior." },
  [WORKSTATION_FORGOT]: { real: false, label: "False positive", why: "One user, one account, four failures, then success: a forgotten password. A slightly higher threshold removes this noise." },
  [BACKUP_SERVER]: {
    real: false,
    label: "False positive (but a real fault)",
    why: "A backup job is retrying with an expired password every 30 seconds. Fix the account, then exclude it; otherwise this alert fires all day and hides real ones.",
  },
  [SPRAY_SOURCE]: { real: true, label: "True positive", why: "One guess against each of 12 accounts from an outside address, then a successful sign-in. Password spraying that worked: this is an incident." },
  [BRUTE_SOURCE]: { real: true, label: "True positive", why: "Repeated guesses against the admin account from an outside address, with no success. Block the source and confirm lockout is working." },
};

const MISSED: Record<string, string> = {
  [SPRAY_SOURCE]: "Missed: 12 failed sign-ins across 12 accounts from 203.0.113.77, followed by a success. The threshold is too high to see it.",
  [BRUTE_SOURCE]: "Missed: 6 failed sign-ins against admin from 198.51.100.23. The threshold is too high to see it.",
};

/** Sources that are not attacks but can raise an alert when the rule is too sensitive. */
const BENIGN = Object.values(VERDICT).filter((v) => !v.real).length;

/** Every setting that alerts on both attacks and nothing else, for the lab's answer key. */
function tunedSettings(): string[] {
  const out: string[] = [];
  for (const threshold of THRESHOLDS)
    for (const exclude of [false, true]) {
      const sc = scoreAlerts(failedLoginAlerts(SAMPLE_EVENTS, { threshold, windowSeconds: WINDOW_SECONDS, excludeUsers: exclude ? ["svc-backup"] : [] }), MALICIOUS_SOURCES);
      if (sc.falsePositives === 0 && sc.missed === 0) out.push(`Alert at ${threshold} failures in 5 minutes, ${exclude ? "with svc-backup excluded" : "without excluding svc-backup"}`);
    }
  return out;
}

function RuleTuner() {
  const [threshold, setThreshold] = useState(3);
  const [exclude, setExclude] = useState(false);
  const alerts = failedLoginAlerts(SAMPLE_EVENTS, { threshold, windowSeconds: WINDOW_SECONDS, excludeUsers: exclude ? ["svc-backup"] : [] });
  const score = scoreAlerts(alerts, MALICIOUS_SOURCES);
  const fired = new Set(alerts.map((a) => a.source));
  const tuned = score.falsePositives === 0 && score.missed === 0;
  // The alerts re-run on every change, so a lab needs a moment to grade: the learner submits the rule.
  // One point for each attack that alerts and for each harmless source that stays quiet.
  const [submitted, setSubmitted] = useState<string | null>(null);
  const report = useLabTask("siem-tune", () => [
    {
      text: "The setting with no false positives and no missed attacks",
      answer: tunedSettings().join("; or ") || "None",
      why: "The threshold has to sit above the failures an ordinary user makes and below the smaller attack. The backup job reaches more failures in five minutes than that attack does, so any threshold low enough to catch the attack also fires on the backup job: it is fixed at its source and excluded.",
    },
    ...Object.entries(VERDICT).map(([source, v]) => ({ text: `Source ${source}`, answer: v.label, why: v.why })),
  ]);

  return (
    <section className="space-y-4" aria-label="Tune the failed sign-in rule">
      <h4 className="text-sm font-semibold">Part 1: tune the failed sign-in rule</h4>
      <p className="text-sm text-muted">
        Riverbend Water (fictional) collects sign-in events from its workstations, servers and VPN portal into a SIEM. One hour of events is below. The rule raises an alert when a single source has too many
        failed sign-ins within 5 minutes. Find the setting with no false positives and no missed attacks.
      </p>
      <details className="rounded-lg border border-border">
        <summary className="cursor-pointer bg-surface-2 px-3 py-2 text-xs font-semibold">Aggregated log: {SAMPLE_EVENTS.length} sign-in events (click to read)</summary>
        <pre className="max-h-56 overflow-auto p-3 font-mono text-[11px] leading-relaxed" aria-label="Sign-in events">
          {SAMPLE_EVENTS.map((e) => `${clock(e.t)} auth ${e.ok ? "SUCCESS" : "FAILURE"} user=${e.user} src=${e.source}`).join("\n")}
        </pre>
      </details>
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm">Alert at</span>
        <div className="flex gap-2" role="radiogroup" aria-label="Failed sign-in threshold">
          {THRESHOLDS.map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={threshold === n}
              onClick={() => setThreshold(n)}
              className={cn("rounded-md border px-3 py-1.5 text-sm", threshold === n ? "border-accent bg-accent/10" : "border-border hover:bg-surface-2")}
            >
              {n}
            </button>
          ))}
        </div>
        <span className="text-sm">failures in 5 minutes</span>
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" checked={exclude} onChange={(e) => setExclude(e.target.checked)} className="mt-1" />
        <span>Exclude svc-backup from this rule (its expired password has been reported to the server team)</span>
      </label>
      <div className="space-y-3" aria-live="polite">
        <p className="text-sm font-medium" data-testid="siem-score">
          Alerts: {alerts.length}. True positives: {score.truePositives}. False positives: {score.falsePositives}. Missed attacks: {score.missed}.
        </p>
        {alerts.length === 0 && <p className="text-sm text-muted">No alerts. A silent rule is not the same as a quiet network.</p>}
        <ul className="space-y-2">
          {alerts.map((a) => {
            const v = VERDICT[a.source];
            return (
              <li key={a.source} className={cn("rounded-lg border p-3 text-sm", v.real ? "border-danger/50" : "border-border")}>
                <p className="font-mono text-xs">
                  {clock(a.firstTriggeredAt)} ALERT src={a.source} failures={a.maxFailures} accounts={a.users.length} success_after={a.successAfter ? "yes" : "no"}
                </p>
                <p className="mt-1 text-xs">
                  <b>{v.label}.</b> {v.why}
                </p>
              </li>
            );
          })}
          {MALICIOUS_SOURCES.filter((s) => !fired.has(s)).map((s) => (
            <li key={s} className="rounded-lg border border-dashed border-danger/50 p-3 text-xs text-danger">
              {MISSED[s]}
            </li>
          ))}
        </ul>
        {tuned ? (
          <p className="text-sm font-medium text-success">Tuned: both attacks alert, and nothing else does.</p>
        ) : (
          <p className="text-sm text-muted">
            {score.missed > 0 ? "Too quiet: a real attack no longer raises an alert. " : ""}
            {score.falsePositives > 0 ? "Too noisy: analysts are spending time on alerts that aren't attacks." : ""}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          onClick={() => {
            setSubmitted(`threshold ${threshold}${exclude ? ", svc-backup excluded" : ""}`);
            report({ right: score.truePositives + (BENIGN - score.falsePositives), total: MALICIOUS_SOURCES.length + BENIGN });
          }}
        >
          Submit this rule
        </Button>
        <span className="text-xs text-muted" role="status">
          {submitted === null ? "Submit when you are happy with the setting. As a lab task, the first rule you submit is the one that is graded." : `Submitted: ${submitted}.`}
        </span>
      </div>
    </section>
  );
}

const FIRST_OPTIONS = [
  { id: "spray", text: "203.0.113.77: failures across 12 accounts, then a successful sign-in" },
  { id: "brute", text: "198.51.100.23: 6 failures against admin, no success" },
  { id: "backup", text: "10.20.9.8: 40 failures for svc-backup" },
  { id: "forgot", text: "10.20.5.31: 4 failures for k.osei, then a success" },
];

function FirstResponse() {
  const [pick, setPick] = useState<string | null>(null);
  // In a lab, the first choice is the one that is graded.
  const first = useFirstTries("siem-first", 1, () => [
    {
      text: "Which alert do you investigate first?",
      answer: FIRST_OPTIONS.find((o) => o.id === "spray")!.text,
      why: "An outside address now holds a working password, so an account is already compromised. The brute force failed, and the other two are not attacks.",
    },
  ]);
  return (
    <section className="space-y-3" aria-label="Choose the alert to investigate first">
      <h4 className="text-sm font-semibold">Part 2: which alert do you investigate first?</h4>
      <div className="grid gap-2" role="radiogroup" aria-label="Alert to investigate first">
        {FIRST_OPTIONS.map((o) => {
          const state = pick === null ? null : o.id === "spray" ? true : pick === o.id ? false : null;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={pick === o.id}
              disabled={pick !== null}
              onClick={() => {
                setPick(o.id);
                first("first", o.id === "spray");
              }}
              className={cn(
                "rounded-md border px-3 py-2 text-left font-mono text-xs transition-colors",
                state === true && "border-success/60 bg-success/15",
                state === false && "border-danger/60 bg-danger/10",
                state === null && "border-border hover:bg-surface-2 disabled:opacity-70",
              )}
            >
              {o.text}
            </button>
          );
        })}
      </div>
      {pick !== null && (
        <>
          <Feedback
            ok={pick === "spray"}
            title="The spray that ended in a success"
            why="An outside address now holds a working password, so an account is already compromised. Disable its sessions, reset the password, and review what it did. The brute force failed, so blocking and watching is enough for now; the other two aren't attacks."
          />
          <button type="button" className="text-sm underline" onClick={() => setPick(null)}>
            Try again
          </button>
        </>
      )}
    </section>
  );
}

export function SiemAlertLab() {
  return (
    <div className="space-y-8">
      <RuleTuner />
      <FirstResponse />
      <section className="space-y-4" aria-label="Match monitoring tools to questions">
        <h4 className="text-sm font-semibold">Part 3: which tool answers the question?</h4>
        <Sorter task="monitoring-tools"
          prompt="Which protocol or technique fits best?"
          buckets={["NetFlow", "SNMP", "Syslog", "SCAP", "Port mirroring with a packet analyzer"]}
          items={[
            {
              text: "Which internal host sent 40 GB to an outside address last night, and on which port? You need a record of the conversations, not their contents.",
              answer: 0,
              why: "Flow records summarize who talked to whom, when, on which ports and how much, without capturing payloads.",
            },
            {
              text: "Is the core switch's processor at 95%, and has one of its interfaces gone down? You want to poll devices and receive notifications from them.",
              answer: 1,
              why: "SNMP reads health and status values from network devices and receives traps when something changes. Use SNMPv3 for authentication and encryption.",
            },
            {
              text: "Firewalls, Linux servers and switches each write event messages locally. You want them all sent to one central collector.",
              answer: 2,
              why: "Syslog is the standard way to send event messages from many kinds of devices to a collector, and usually feeds the SIEM.",
            },
            {
              text: "Check 300 servers automatically against the hardening benchmark and report every failed setting in a standard, machine-readable format.",
              answer: 3,
              why: "SCAP is a suite of specifications for expressing and exchanging configuration and vulnerability checks, so tools can automate compliance scans.",
            },
            {
              text: "An application team suspects malformed requests between two servers. You need to see the full contents of the packets.",
              answer: 4,
              why: "A mirror port copies the traffic to a capture point, and a packet analyzer decodes each packet in full.",
            },
            {
              text: "A new intrusion detection sensor must see a copy of everything crossing the server switch without sitting in the traffic path.",
              answer: 4,
              why: "Port mirroring (SPAN) sends a copy of a port's or VLAN's traffic to the sensor, so the sensor can fail without stopping traffic.",
            },
          ]}
        />
      </section>
    </div>
  );
}
