"use client";
/**
 * Day 33 lab: build a firewall rule set and watch test traffic run through it.
 * Rules are evaluated top to bottom, first match wins, implicit deny at the end
 * (lib/firewall/evaluate.ts). Addresses use documentation ranges.
 */
import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { Button, cn } from "@/components/ui";
import { evaluate, type Action, type Packet, type Rule } from "@/lib/firewall/evaluate";
import { Sorter } from "./kit";
import { useLabTask } from "@/components/labs/lab-context";

const NAMES: Record<string, string> = {
  any: "any",
  internet: "internet",
  bad: "198.51.100.66",
  web: "web server (DMZ)",
  db: "database (restricted)",
  jump: "jump server (mgmt)",
  users: "user LAN",
};

const CATALOG: Rule[] = [
  { id: "allow-https", action: "allow", src: "any", dst: "web", port: 443 },
  { id: "deny-bad", action: "deny", src: "bad", dst: "any", port: "any" },
  { id: "allow-ssh-jump", action: "allow", src: "jump", dst: "web", port: 22 },
  { id: "allow-web-db", action: "allow", src: "web", dst: "db", port: 5432 },
  { id: "allow-any-any", action: "allow", src: "any", dst: "any", port: "any" },
  { id: "allow-ssh-any", action: "allow", src: "any", dst: "web", port: 22 },
  { id: "allow-users-db", action: "allow", src: "users", dst: "db", port: 5432 },
];
const RULE_BY_ID = Object.fromEntries(CATALOG.map((r) => [r.id, r]));

const TESTS: { label: string; packet: Packet; want: Action; why: string }[] = [
  { label: "Customer browses the store", packet: { src: "internet", dst: "web", port: 443 }, want: "allow", why: "The public website must be reachable over HTTPS." },
  { label: "Internet host tries SSH to the web server", packet: { src: "internet", dst: "web", port: 22 }, want: "deny", why: "Administration must never be open to the internet." },
  { label: "Admin connects by SSH from the jump server", packet: { src: "jump", dst: "web", port: 22 }, want: "allow", why: "The jump server is the one approved path for administration." },
  { label: "Web server queries the database", packet: { src: "web", dst: "db", port: 5432 }, want: "allow", why: "The application needs this single flow." },
  { label: "Internet host connects to the database", packet: { src: "internet", dst: "db", port: 5432 }, want: "deny", why: "The restricted zone must not be reachable from outside." },
  { label: "Staff laptop connects straight to the database", packet: { src: "users", dst: "db", port: 5432 }, want: "deny", why: "Users go through the application, not directly to the data." },
  { label: "Known attacker address requests the website", packet: { src: "bad", dst: "web", port: 443 }, want: "deny", why: "A block rule only works if it sits above the rule that would allow the traffic." },
];

/** One rule set that passes every test, for the lab's answer key. */
const MODEL = ["deny-bad", "allow-https", "allow-ssh-jump", "allow-web-db"];

function ruleText(r: Rule) {
  return `${r.action.toUpperCase()}  ${NAMES[r.src]} → ${NAMES[r.dst]}  port ${r.port}`;
}

export function FirewallRulesLab() {
  // Starts with a common mistake: the block rule is below the allow rule it should override.
  const [active, setActive] = useState<string[]>(["allow-https", "deny-bad"]);
  const rules = active.map((id) => RULE_BY_ID[id]);
  const results = TESTS.map((t) => evaluate(rules, t.packet));
  const passed = results.filter((r, i) => r.action === TESTS[i].want).length;
  // The tests re-run on every change, so a lab needs a moment to grade: the learner submits the rule set.
  const [submitted, setSubmitted] = useState<number | null>(null);
  const report = useLabTask("firewall-rules", () => [
    {
      text: "A rule set that passes all seven tests, top to bottom",
      answer: `${MODEL.map((id, i) => `${i + 1}. ${ruleText(RULE_BY_ID[id])}`).join("; ")}; then the implicit deny`,
      why: "The block rule sits above the allow rule it has to override, each allow rule names one source, one destination and one port, and everything else falls through to the implicit deny.",
    },
    ...TESTS.map((t) => ({ text: t.label, answer: t.want === "allow" ? "Must be allowed" : "Must be denied", why: t.why })),
  ]);

  const move = (i: number, d: -1 | 1) =>
    setActive((prev) => {
      const j = i + d;
      if (j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <p className="text-sm">
          Lakeside Outfitters (fictional) needs a rule set for the firewall around its web server and database. Rules are checked{" "}
          <b>top to bottom and the first match wins</b>; anything that matches no rule is dropped. Add, remove and reorder rules until all
          seven traffic tests behave as required.
        </p>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-2">
            <h4 className="text-sm font-semibold">Active rules (in order)</h4>
            <ol className="space-y-1">
              {rules.map((r, i) => (
                <li key={r.id} className="flex items-center gap-1 rounded-md border border-border px-2 py-1 font-mono text-xs">
                  <span className="w-5 text-muted">{i + 1}</span>
                  <span className={cn("flex-1", r.action === "allow" ? "text-success" : "text-danger")}>{ruleText(r)}</span>
                  <Button variant="secondary" size="sm" aria-label={`Move rule ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                    <ArrowUp className="h-3 w-3" />
                  </Button>
                  <Button variant="secondary" size="sm" aria-label={`Move rule ${i + 1} down`} disabled={i === rules.length - 1} onClick={() => move(i, 1)}>
                    <ArrowDown className="h-3 w-3" />
                  </Button>
                  <Button variant="secondary" size="sm" aria-label={`Remove rule ${i + 1}`} onClick={() => setActive((prev) => prev.filter((x) => x !== r.id))}>
                    <X className="h-3 w-3" />
                  </Button>
                </li>
              ))}
              <li className="rounded-md border border-dashed border-border px-2 py-1 font-mono text-xs text-muted">
                <span className="inline-block w-5">∗</span>DENY  any → any  port any (implicit, always last)
              </li>
            </ol>
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-semibold">Available rules</h4>
            <ul className="space-y-1">
              {CATALOG.filter((r) => !active.includes(r.id)).map((r) => (
                <li key={r.id} className="flex items-center gap-2 rounded-md border border-border px-2 py-1 font-mono text-xs">
                  <span className="flex-1">{ruleText(r)}</span>
                  <Button variant="secondary" size="sm" aria-label={`Add rule: ${ruleText(r)}`} onClick={() => setActive((prev) => [...prev, r.id])}>
                    <Plus className="h-3 w-3" /> Add
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <table className="w-full text-sm">
          <caption className="mb-1 text-left text-xs text-muted">Traffic tests, re-run every time the rules change</caption>
          <thead>
            <tr className="border-b border-border text-left text-muted">
              <th scope="col" className="py-1">Traffic</th>
              <th scope="col">Required</th>
              <th scope="col">Result</th>
              <th scope="col" className="hidden sm:table-cell">Decided by</th>
            </tr>
          </thead>
          <tbody>
            {TESTS.map((t, i) => {
              const r = results[i];
              const ok = r.action === t.want;
              const ruleIndex = r.ruleId ? active.indexOf(r.ruleId) + 1 : null;
              return (
                <tr key={t.label} className="border-b border-border align-top">
                  <th scope="row" className="py-1.5 text-left font-normal">
                    {t.label}
                    {!ok && <span className="block text-xs text-muted">{t.why}</span>}
                  </th>
                  <td>{t.want}</td>
                  <td className={ok ? "text-success" : "font-semibold text-danger"}>
                    {r.action} {ok ? "✓" : "✗"}
                  </td>
                  <td className="hidden text-muted sm:table-cell">{ruleIndex ? `rule ${ruleIndex}` : "implicit deny"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className={cn("text-sm font-medium", passed === TESTS.length && "text-success")} role="status">
          {passed} of {TESTS.length} tests behave as required.
          {passed === TESTS.length && " The rule set allows only what the business needs, and the block rule sits above the allow rule it overrides."}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            onClick={() => {
              setSubmitted(passed);
              report({ right: passed, total: TESTS.length });
            }}
          >
            Submit rule set
          </Button>
          <span className="text-xs text-muted" role="status">
            {submitted === null
              ? "Submit when the tests behave as required. As a lab task, the first rule set you submit is the one that is graded."
              : `Submitted with ${submitted} of ${TESTS.length} tests behaving as required.`}
          </span>
        </div>
      </section>

      <Sorter task="defense-controls"
        prompt="Which control fits the need best?"
        buckets={["EDR", "MDM", "WAF", "NAC", "WIPS"]}
        items={[
          { text: "Detect a script encrypting files on a laptop, show what it did, and isolate the laptop from the network", answer: 0, why: "Endpoint detection and response records endpoint activity, detects malicious behavior and lets analysts respond, including isolating the host." },
          { text: "Enforce a screen lock and encryption on company phones, and wipe one that's lost", answer: 1, why: "Mobile device management enforces policy on phones and tablets and can lock or wipe them remotely." },
          { text: "Block SQL injection and cross-site scripting in requests to a public web application", answer: 2, why: "A web application firewall inspects HTTP at Layer 7 and blocks application attacks." },
          { text: "Refuse a switch port to any device until it authenticates and passes a patch and antivirus check", answer: 3, why: "Network access control with 802.1X and posture checks admits only authenticated, compliant devices." },
          { text: "Spot a rogue access point broadcasting the office Wi-Fi name", answer: 4, why: "A wireless intrusion prevention system monitors the airwaves for rogue and evil-twin access points." },
          { text: "Make hotel-style guests accept terms on a web page before they get internet access", answer: 3, why: "A captive portal is a form of network access control for guest networks." },
        ]}
      />
    </div>
  );
}
