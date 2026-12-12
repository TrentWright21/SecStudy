"use client";
/**
 * Day 29 lab: choose a recovery strategy for four systems so each meets its
 * recovery time objective without exceeding the budget. Costs and recovery
 * times are illustrative teaching values, not market prices.
 */
import { useState } from "react";
import { Button, cn } from "@/components/ui";
import { Feedback, Sorter } from "./kit";
import { useLabTask } from "@/components/labs/lab-context";

interface Strategy {
  name: string;
  cost: number;
  hours: number;
  label: string;
  note: string;
}

const STRATEGIES: Strategy[] = [
  { name: "Backups only", cost: 0, hours: 24 * 30, label: "about a month", note: "No alternate site. Buy or rebuild hardware, then restore." },
  { name: "Cold site", cost: 10, hours: 24 * 7, label: "about a week", note: "Space, power and cooling only. Equipment must be brought in and installed." },
  { name: "Warm site", cost: 30, hours: 24, label: "about a day", note: "Partly equipped. Needs data restored and final setup." },
  { name: "Hot site", cost: 60, hours: 1, label: "about an hour", note: "Fully equipped and staffed, with near-current data." },
];

interface System {
  name: string;
  why: string;
  rtoHours: number;
  rtoLabel: string;
}

const SYSTEMS: System[] = [
  { name: "Card payment processing", why: "Every hour down loses sales and breaks contracts.", rtoHours: 1, rtoLabel: "1 hour" },
  { name: "Customer support portal", why: "Customers can phone instead for a short while.", rtoHours: 24, rtoLabel: "24 hours" },
  { name: "Internal knowledge wiki", why: "Annoying to lose, but staff can cope for a few days.", rtoHours: 24 * 7, rtoLabel: "7 days" },
  { name: "Archived sales reports", why: "Used once a quarter.", rtoHours: 24 * 30, rtoLabel: "30 days" },
];

const BUDGET = 100;

export function DrStrategyLab() {
  const [picks, setPicks] = useState<(number | null)[]>(SYSTEMS.map(() => null));
  const [checked, setChecked] = useState(false);

  const spent = picks.reduce<number>((sum, p) => sum + (p === null ? 0 : STRATEGIES[p].cost), 0);
  const allPicked = picks.every((p) => p !== null);
  const meets = SYSTEMS.map((s, i) => picks[i] !== null && STRATEGIES[picks[i] as number].hours <= s.rtoHours);
  const overspec = SYSTEMS.map((s, i) => {
    const p = picks[i];
    if (p === null || p === 0) return false;
    return STRATEGIES[p - 1].hours <= s.rtoHours;
  });
  const pass = allPicked && meets.every(Boolean) && spent <= BUDGET;
  // In a lab, the plan is graded when it is first checked: one point per system given the cheapest strategy that meets its RTO.
  const report = useLabTask("dr-plan", () =>
    SYSTEMS.map((sys) => {
      const best = STRATEGIES.find((st) => st.hours <= sys.rtoHours)!;
      return { text: `${sys.name} (RTO ${sys.rtoLabel})`, answer: best.name, why: `Recovers in ${best.label} for ${best.cost} units a year: the cheapest strategy that still meets the objective.` };
    }),
  );

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <p className="text-sm">
          Lakeside Outfitters (fictional) has a disaster recovery budget of <b>{BUDGET} units</b> a year. Pick a strategy for each system so
          every recovery time objective (RTO) is met without overspending.
        </p>
        <table className="w-full text-sm">
          <caption className="mb-1 text-left text-xs text-muted">Illustrative costs and recovery times for this exercise</caption>
          <thead>
            <tr className="border-b border-border text-left text-muted">
              <th scope="col" className="py-1">Strategy</th>
              <th scope="col">Yearly cost</th>
              <th scope="col">Typical recovery</th>
              <th scope="col" className="hidden sm:table-cell">What it is</th>
            </tr>
          </thead>
          <tbody>
            {STRATEGIES.map((s) => (
              <tr key={s.name} className="border-b border-border">
                <th scope="row" className="py-1 text-left font-medium">{s.name}</th>
                <td>{s.cost}</td>
                <td>{s.label}</td>
                <td className="hidden text-muted sm:table-cell">{s.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {SYSTEMS.map((s, i) => (
          <div key={s.name} className="space-y-2 rounded-md border border-border p-3">
            <p className="text-sm">
              <span className="font-medium">{s.name}</span> <span className="text-muted">RTO {s.rtoLabel}. {s.why}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {STRATEGIES.map((st, si) => (
                <Button
                  key={st.name}
                  variant="secondary"
                  aria-pressed={picks[i] === si}
                  className={cn(picks[i] === si && "border-accent")}
                  onClick={() => {
                    setChecked(false);
                    setPicks((prev) => prev.map((x, j) => (j === i ? si : x)));
                  }}
                >
                  {st.name}
                </Button>
              ))}
            </div>
            {checked && picks[i] !== null && (
              <Feedback
                ok={meets[i] && !overspec[i]}
                title={!meets[i] ? "Misses the RTO" : overspec[i] ? "Meets the RTO, but costs more than needed" : "Right-sized"}
                why={
                  !meets[i]
                    ? `${STRATEGIES[picks[i] as number].name} recovers in ${STRATEGIES[picks[i] as number].label}, longer than the ${s.rtoLabel} objective.`
                    : overspec[i]
                      ? "A cheaper strategy would still meet this objective. The money is needed elsewhere."
                      : "The cheapest strategy that still meets the objective."
                }
              />
            )}
          </div>
        ))}
        <p className={cn("text-sm font-medium", spent > BUDGET && "text-danger")} aria-live="polite">
          Budget used: {spent} of {BUDGET}
        </p>
        <Button
          onClick={() => {
            setChecked(true);
            report({ right: SYSTEMS.filter((_, i) => meets[i] && !overspec[i]).length, total: SYSTEMS.length });
          }}
          disabled={!allPicked}
        >
          Check my plan
        </Button>
        {checked && (
          <Feedback
            ok={pass}
            title={pass ? "Plan passes" : spent > BUDGET ? "Over budget" : "Plan doesn't meet every objective"}
            why={
              pass
                ? "Every system meets its RTO within budget. Spending follows business impact: the fastest, most expensive site only where an hour matters."
                : spent > BUDGET
                  ? "Not every system needs a hot site. Match each strategy to its RTO and spend only where downtime really hurts."
                  : "At least one system would take longer to recover than the business can tolerate. Check the ones marked above."
            }
          />
        )}
      </section>

      <Sorter task="redundancy-solutions"
        prompt="Which redundancy solution addresses this need?"
        buckets={["UPS", "Generator", "Load balancer", "Failover cluster"]}
        items={[
          { text: "Keep servers running for the few minutes between a power cut and backup power starting", answer: 0, why: "A UPS gives short-term battery power and a clean shutdown window." },
          { text: "Power the data center through a storm outage lasting two days", answer: 1, why: "Generators give long-term backup power, as long as there is fuel." },
          { text: "Spread web requests across six servers and stop sending traffic to one that fails", answer: 2, why: "A load balancer distributes traffic and removes unhealthy servers from the pool." },
          { text: "A database must keep running if its server dies, with a standby taking over automatically", answer: 3, why: "A cluster of nodes shares the workload's identity; a standby node takes over on failure (failover)." },
          { text: "Avoid data corruption from a split-second power flicker", answer: 0, why: "A UPS conditions power and bridges short interruptions." },
          { text: "Let one of three app servers be patched in the daytime without users noticing", answer: 2, why: "The load balancer drains the server and sends users to the other two." },
        ]}
      />
    </div>
  );
}
