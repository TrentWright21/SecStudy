"use client";
import { useState } from "react";
import { ArrowRight, Check, KeyRound, ScrollText, ShieldQuestion, User, X } from "lucide-react";
import { Button, cn } from "@/components/ui";

/**
 * Steps a fictional VPN login through identification, authentication,
 * authorization and accounting. The learner picks a scenario and watches
 * which stage stops it, and what the accounting record says.
 */
type StageId = "id" | "authn" | "authz" | "acct";
const STAGES: { id: StageId; name: string; asks: string; icon: typeof User }[] = [
  { id: "id", name: "Identification", asks: "Who do you claim to be?", icon: User },
  { id: "authn", name: "Authentication", asks: "Prove it (password + MFA)", icon: KeyRound },
  { id: "authz", name: "Authorization", asks: "Is this identity allowed this resource?", icon: ShieldQuestion },
  { id: "acct", name: "Accounting", asks: "Record what happened", icon: ScrollText },
];

const SCENARIOS = [
  {
    label: "Valid user, correct password and MFA, member of 'vpn-finance'",
    user: "r.patel",
    failAt: null as StageId | null,
    notes: { id: "Claims r.patel", authn: "Password and push MFA verified", authz: "Group vpn-finance allows the finance subnet", acct: "Session start logged with source IP and time" },
    log: "2027-01-12T08:02:11Z vpn01 user=r.patel result=ACCEPT policy=finance src=198.51.100.40",
  },
  {
    label: "Correct password, MFA push denied by the real user",
    user: "r.patel",
    failAt: "authn" as StageId,
    notes: { id: "Claims r.patel", authn: "Password correct, but the second factor failed", authz: "Never reached", acct: "Failure still logged" },
    log: "2027-01-12T03:14:52Z vpn01 user=r.patel result=REJECT reason=mfa_denied src=203.0.113.9",
  },
  {
    label: "Valid login, but user is not in any VPN group",
    user: "t.nguyen",
    failAt: "authz" as StageId,
    notes: { id: "Claims t.nguyen", authn: "Password and MFA verified", authz: "No group grants VPN access: denied", acct: "Denial logged" },
    log: "2027-01-12T09:40:03Z vpn01 user=t.nguyen result=REJECT reason=no_matching_policy src=198.51.100.77",
  },
  {
    label: "Username that does not exist",
    user: "admin",
    failAt: "authn" as StageId,
    notes: { id: "Claims 'admin' (no such account)", authn: "Cannot be proven; rejected with the same generic error to avoid user enumeration", authz: "Never reached", acct: "Failure logged; repeated attempts may indicate enumeration" },
    log: "2027-01-12T03:15:20Z vpn01 user=admin result=REJECT reason=auth_failed src=203.0.113.9",
  },
];

export function AaaFlow() {
  const [sc, setSc] = useState(0);
  const [step, setStep] = useState(-1);
  const s = SCENARIOS[sc];
  const failIndex = s.failAt ? STAGES.findIndex((x) => x.id === s.failAt) : -1;

  const stateOf = (i: number): "idle" | "ok" | "fail" | "skipped" | "logged" => {
    if (i > step) return "idle";
    if (STAGES[i].id === "acct") return "logged";
    if (failIndex >= 0 && i === failIndex) return "fail";
    if (failIndex >= 0 && i > failIndex) return "skipped";
    return "ok";
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm">
        <span className="text-muted">Scenario</span>
        <select
          value={sc}
          onChange={(e) => {
            setSc(Number(e.target.value));
            setStep(-1);
          }}
          className="mt-1 h-10 w-full rounded-lg border border-border bg-surface-2 px-3 text-sm"
        >
          {SCENARIOS.map((x, i) => (
            <option key={i} value={i}>
              {x.label}
            </option>
          ))}
        </select>
      </label>

      <ol className="grid gap-2 md:grid-cols-4" aria-label="AAA stages">
        {STAGES.map((st, i) => {
          const state = stateOf(i);
          const Icon = st.icon;
          return (
            <li key={st.id} className="flex items-stretch gap-2">
              <div
                className={cn(
                  "flex-1 rounded-lg border p-3 transition-colors duration-300",
                  state === "idle" && "border-border opacity-60",
                  state === "ok" && "border-success/50 bg-success/10",
                  state === "fail" && "border-danger/50 bg-danger/10",
                  state === "skipped" && "border-border opacity-40",
                  state === "logged" && "border-accent/50 bg-accent/10",
                )}
              >
                <div className="flex items-center gap-1.5 text-sm font-medium">
                  <Icon className="h-4 w-4" aria-hidden /> {st.name}
                  {state === "ok" && <Check className="ml-auto h-4 w-4 text-success" aria-label="passed" />}
                  {state === "fail" && <X className="ml-auto h-4 w-4 text-danger" aria-label="failed" />}
                </div>
                <p className="mt-1 text-xs text-muted">{st.asks}</p>
                {state !== "idle" && <p className="mt-2 text-xs">{s.notes[st.id]}</p>}
              </div>
              {i < 3 && <ArrowRight className="hidden h-4 w-4 self-center text-muted md:block" aria-hidden />}
            </li>
          );
        })}
      </ol>

      <div className="flex gap-2">
        <Button size="sm" onClick={() => setStep((x) => Math.min(3, x + 1))} disabled={step >= 3}>
          {step < 0 ? "Start login" : "Next step"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setStep(-1)}>Reset</Button>
      </div>

      {step >= 3 && (
        <div className="rounded-lg bg-surface-2 p-3" role="status">
          <p className="text-xs text-muted">Accounting record sent to the log server / SIEM:</p>
          <pre tabIndex={0} className="mt-1 overflow-x-auto font-mono text-xs">{s.log}</pre>
          <p className="mt-2 text-xs text-muted">
            Notice that accounting records failures too. Those records are how a SOC spots password spraying or MFA fatigue attacks.
          </p>
        </div>
      )}
    </div>
  );
}
