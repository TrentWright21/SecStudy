"use client";
/** Day 13: build a CVSS v3.1 base vector, watch the score change, and score fictional vulnerabilities. */
import { useState } from "react";
import { Button, cn } from "@/components/ui";
import { cvss31, type Cvss31Base } from "@/lib/cvss/cvss31";
import { Feedback } from "./kit";
import { useFirstResults } from "@/components/labs/lab-context";

type Key = keyof Cvss31Base;

const METRICS: { key: Key; name: string; group: "Exploitability" | "Scope" | "Impact"; options: { v: string; label: string; hint: string }[] }[] = [
  { key: "AV", name: "Attack Vector", group: "Exploitability", options: [
    { v: "N", label: "Network", hint: "Exploitable remotely across the internet or routed networks." },
    { v: "A", label: "Adjacent", hint: "Attacker must share a local network segment, Bluetooth range and similar." },
    { v: "L", label: "Local", hint: "Attacker needs local access or a user to open a file." },
    { v: "P", label: "Physical", hint: "Attacker must physically touch the device." },
  ] },
  { key: "AC", name: "Attack Complexity", group: "Exploitability", options: [
    { v: "L", label: "Low", hint: "Works reliably, no special conditions." },
    { v: "H", label: "High", hint: "Depends on conditions outside the attacker's control, such as winning a race." },
  ] },
  { key: "PR", name: "Privileges Required", group: "Exploitability", options: [
    { v: "N", label: "None", hint: "No account needed." },
    { v: "L", label: "Low", hint: "A basic user account." },
    { v: "H", label: "High", hint: "Administrative access." },
  ] },
  { key: "UI", name: "User Interaction", group: "Exploitability", options: [
    { v: "N", label: "None", hint: "No victim action needed." },
    { v: "R", label: "Required", hint: "A user must click, open or visit something." },
  ] },
  { key: "S", name: "Scope", group: "Scope", options: [
    { v: "U", label: "Unchanged", hint: "Impact stays in the vulnerable component." },
    { v: "C", label: "Changed", hint: "Impact reaches beyond it, for example a VM escape or XSS affecting the user's browser." },
  ] },
  { key: "C", name: "Confidentiality", group: "Impact", options: [
    { v: "H", label: "High", hint: "Total loss of confidentiality." },
    { v: "L", label: "Low", hint: "Some data disclosed." },
    { v: "N", label: "None", hint: "No disclosure." },
  ] },
  { key: "I", name: "Integrity", group: "Impact", options: [
    { v: "H", label: "High", hint: "Attacker can modify anything." },
    { v: "L", label: "Low", hint: "Limited modification." },
    { v: "N", label: "None", hint: "No modification." },
  ] },
  { key: "A", name: "Availability", group: "Impact", options: [
    { v: "H", label: "High", hint: "Full denial of service." },
    { v: "L", label: "Low", hint: "Reduced performance or partial outage." },
    { v: "N", label: "None", hint: "No availability impact." },
  ] },
];

const CHALLENGES: { text: string; target: Cvss31Base; why: string }[] = [
  {
    text: "A web server at Lakeside Outfitters (fictional) lets anyone on the internet send a crafted request that runs commands as the service account. No login, no user action, full control of the server only.",
    target: { AV: "N", AC: "L", PR: "N", UI: "N", S: "U", C: "H", I: "H", A: "H" },
    why: "Remote, reliable, unauthenticated, no user action, full C/I/A impact on the server itself: 9.8 Critical.",
  },
  {
    text: "A comment field on a forum stores script that runs in other visitors' browsers when they view the page, letting the attacker read and change some page data. The attacker needs no account to post.",
    target: { AV: "N", AC: "L", PR: "N", UI: "R", S: "C", C: "L", I: "L", A: "N" },
    why: "Stored XSS: a victim must view the page (UI:R), and the impact lands in the browser, not the web server (S:C). Limited C and I: 6.1 Medium.",
  },
  {
    text: "A logged-in standard user on a workstation can run a bundled tool that grants them administrator rights on that workstation.",
    target: { AV: "L", AC: "L", PR: "L", UI: "N", S: "U", C: "H", I: "H", A: "H" },
    why: "Local privilege escalation: local access with a low-privilege account, full impact on the same machine: 7.8 High.",
  },
];

const START: Cvss31Base = { AV: "N", AC: "L", PR: "N", UI: "N", S: "U", C: "N", I: "N", A: "N" };

const SEV_COLOR: Record<string, string> = {
  None: "text-muted",
  Low: "text-success",
  Medium: "text-warning",
  High: "text-danger",
  Critical: "text-danger",
};

export function CvssBuilder() {
  const [m, setM] = useState<Cvss31Base>(START);
  const [challenge, setChallenge] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  // In a lab, the first check of each vulnerability is graded, one point per metric.
  const first = useFirstResults("cvss-vectors", CHALLENGES.length, () =>
    CHALLENGES.map((c) => {
      const t = cvss31(c.target);
      return { text: c.text, answer: `${t.vector} (${t.score.toFixed(1)} ${t.severity})`, why: c.why };
    }),
  );
  const r = cvss31(m);
  const target = challenge === null ? null : CHALLENGES[challenge];
  const wrong = target && checked ? METRICS.filter((x) => target.target[x.key] !== m[x.key]) : [];

  const set = (k: Key, v: string) => {
    setM((p) => ({ ...p, [k]: v }));
    setChecked(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Button variant={challenge === null ? "primary" : "secondary"} onClick={() => { setChallenge(null); setChecked(false); }}>
          Free build
        </Button>
        {CHALLENGES.map((_, i) => (
          <Button key={i} variant={challenge === i ? "primary" : "secondary"} onClick={() => { setChallenge(i); setChecked(false); setM(START); }}>
            Score vulnerability {i + 1}
          </Button>
        ))}
      </div>

      {target && <p className="rounded-lg bg-surface-2 p-4 text-sm">{target.text}</p>}

      <div className="grid gap-4 md:grid-cols-2">
        {METRICS.map((x) => (
          <fieldset key={x.key} className="space-y-1">
            <legend className="text-xs font-semibold uppercase tracking-wide text-muted">
              {x.name} ({x.key}) · {x.group}
            </legend>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={x.name}>
              {x.options.map((o) => (
                <button
                  key={o.v}
                  type="button"
                  role="radio"
                  aria-checked={m[x.key] === o.v}
                  title={o.hint}
                  onClick={() => set(x.key, o.v)}
                  className={cn(
                    "rounded-md border px-2.5 py-1 text-sm",
                    m[x.key] === o.v ? "border-accent bg-accent/15 font-medium" : "border-border hover:bg-surface-2",
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted">{x.options.find((o) => o.v === m[x.key])?.hint}</p>
          </fieldset>
        ))}
      </div>

      <div className="rounded-lg border border-border p-4" aria-live="polite">
        <p className="text-sm">
          Base score <span className={cn("text-2xl font-bold", SEV_COLOR[r.severity])}>{r.score.toFixed(1)}</span>{" "}
          <span className={cn("font-semibold", SEV_COLOR[r.severity])}>{r.severity}</span>
        </p>
        <p className="mt-1 break-all font-mono text-xs text-muted">{r.vector}</p>
        <p className="mt-2 text-xs text-muted">
          Exploitability sub-score {r.exploitability.toFixed(2)} · Impact sub-score {Math.max(0, r.impact).toFixed(2)}. Computed with the CVSS v3.1 equations; with no C, I or A impact the score is always 0.
        </p>
      </div>

      {target && (
        <div className="space-y-2">
          <Button
            onClick={() => {
              setChecked(true);
              if (challenge !== null) first(challenge, METRICS.filter((x) => target.target[x.key] === m[x.key]).length, METRICS.length);
            }}
            disabled={checked}
          >
            Check my vector
          </Button>
          {checked && (
            wrong.length === 0 ? (
              <Feedback ok title="Matches" why={target.why} />
            ) : (
              <Feedback ok={false} title={`${wrong.length} metric${wrong.length > 1 ? "s" : ""} differ`} why={`Look again at: ${wrong.map((w) => w.name).join(", ")}. Re-read the scenario for who can reach it, what they need, and where the impact lands.`} />
            )
          )}
        </div>
      )}
    </div>
  );
}
