"use client";
/**
 * Day 30: RPO/RTO timeline. Set how often backups run and how long recovery
 * takes, and see worst-case data loss and downtime against the objectives.
 * Then calculate MTBF, MTTR and availability from an outage log.
 */
import { useState } from "react";
import { cn } from "@/components/ui";
import { recoveryCheck, reliability } from "@/lib/resilience/metrics";
import { Sorter } from "./kit";

const SCENARIOS = [
  { name: "Order database", rpo: 1, rto: 4, note: "Losing more than an hour of orders means refunds and angry customers." },
  { name: "Staff file share", rpo: 24, rto: 24, note: "A day's lost work is painful but acceptable." },
  { name: "Clinic appointment system", rpo: 4, rto: 8, note: "Reception can run on paper for one shift." },
];
const INTERVALS = [1, 4, 12, 24];

function fmt(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export function RecoveryTimeline() {
  const [si, setSi] = useState(0);
  const [interval, setIntervalH] = useState(24);
  const [recovery, setRecovery] = useState(12);
  const [period, setPeriod] = useState(1000);
  const [failures, setFailures] = useState(4);
  const [repair, setRepair] = useState(20);

  const s = SCENARIOS[si];
  const check = recoveryCheck(interval, recovery, s.rpo, s.rto);
  // Timeline: last backup at 0, failure at `interval` (worst case), restored at interval + recovery.
  const total = interval + recovery;
  const failPct = (interval / total) * 100;

  const validRel = period > 0 && failures >= 0 && repair >= 0 && repair <= period;
  const rel = validRel ? reliability({ periodHours: period, failures, repairHours: repair }) : null;

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="System">
          {SCENARIOS.map((sc, i) => (
            <button
              key={sc.name}
              type="button"
              aria-pressed={i === si}
              onClick={() => setSi(i)}
              className={cn("rounded-md border px-3 py-1.5 text-sm", i === si ? "border-accent bg-accent/10" : "border-border")}
            >
              {sc.name}
            </button>
          ))}
        </div>
        <p className="text-sm">
          <b>{s.name}</b>: RPO {s.rpo} h, RTO {s.rto} h. <span className="text-muted">{s.note}</span>
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium">Backup every {interval} hour{interval === 1 ? "" : "s"}</span>
            <input
              type="range"
              min={0}
              max={INTERVALS.length - 1}
              step={1}
              value={INTERVALS.indexOf(interval)}
              onChange={(e) => setIntervalH(INTERVALS[Number(e.target.value)])}
              className="mt-2 w-full accent-[var(--color-accent)]"
              aria-valuetext={`every ${interval} hours`}
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium">Recovery takes {recovery} hour{recovery === 1 ? "" : "s"}</span>
            <input
              type="range"
              min={1}
              max={48}
              step={1}
              value={recovery}
              onChange={(e) => setRecovery(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--color-accent)]"
              aria-valuetext={`${recovery} hours`}
            />
          </label>
        </div>
        <div aria-hidden className="space-y-1">
          <div className="flex h-8 overflow-hidden rounded-md border border-border text-xs">
            <div className={cn("flex items-center justify-center", check.meetsRpo ? "bg-success/20" : "bg-danger/20")} style={{ width: `${failPct}%` }}>
              data at risk
            </div>
            <div className={cn("flex items-center justify-center", check.meetsRto ? "bg-success/20" : "bg-danger/20")} style={{ width: `${100 - failPct}%` }}>
              downtime
            </div>
          </div>
          <div className="relative h-5 text-xs text-muted">
            <span className="absolute left-0">last backup</span>
            <span className="absolute -translate-x-1/2" style={{ left: `${failPct}%` }}>
              failure
            </span>
            <span className="absolute right-0">restored</span>
          </div>
        </div>
        <ul className="space-y-1 text-sm" aria-live="polite">
          <li className={check.meetsRpo ? "text-success" : "text-danger"}>
            Worst-case data loss: {check.worstDataLossHours} h. {check.meetsRpo ? `Meets the ${s.rpo} h RPO.` : `Misses the ${s.rpo} h RPO: back up more often (or replicate).`}
          </li>
          <li className={check.meetsRto ? "text-success" : "text-danger"}>
            Downtime: {recovery} h. {check.meetsRto ? `Meets the ${s.rto} h RTO.` : `Misses the ${s.rto} h RTO: recover faster (warmer site, automation, practiced restores).`}
          </li>
        </ul>
        <p className="text-xs text-muted">
          RPO looks backward from the failure (how much data can be lost); RTO looks forward (how long until service is back). The worst
          case for data loss is a failure just before the next backup.
        </p>
      </section>

      <section className="space-y-3">
        <h4 className="font-semibold">MTBF, MTTR and availability calculator</h4>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-sm">
            Period observed (hours)
            <input type="number" min={1} value={period} onChange={(e) => setPeriod(Number(e.target.value))} className="mt-1 w-full rounded-md border border-border bg-surface px-2 py-1" />
          </label>
          <label className="block text-sm">
            Number of failures
            <input type="number" min={0} value={failures} onChange={(e) => setFailures(Number(e.target.value))} className="mt-1 w-full rounded-md border border-border bg-surface px-2 py-1" />
          </label>
          <label className="block text-sm">
            Total repair time (hours)
            <input type="number" min={0} value={repair} onChange={(e) => setRepair(Number(e.target.value))} className="mt-1 w-full rounded-md border border-border bg-surface px-2 py-1" />
          </label>
        </div>
        <div className="rounded-md border border-border p-3 text-sm" aria-live="polite">
          {!rel ? (
            <p className="text-danger">Enter a period above zero, with repair time no longer than the period.</p>
          ) : rel.mtbfHours === null || rel.mttrHours === null ? (
            <p>No failures in the period: availability 100%. MTBF and MTTR can&apos;t be calculated without at least one failure.</p>
          ) : (
            <dl className="grid gap-1 sm:grid-cols-[14rem_1fr]">
              <dt className="text-muted">MTBF = uptime ÷ failures</dt>
              <dd>
                ({period} − {repair}) ÷ {failures} = <b>{fmt(rel.mtbfHours)} h</b>
              </dd>
              <dt className="text-muted">MTTR = repair time ÷ failures</dt>
              <dd>
                {repair} ÷ {failures} = <b>{fmt(rel.mttrHours)} h</b>
              </dd>
              <dt className="text-muted">Availability = MTBF ÷ (MTBF + MTTR)</dt>
              <dd>
                <b>{(rel.availability * 100).toFixed(2)}%</b>
              </dd>
            </dl>
          )}
        </div>
      </section>

      <Sorter task="recovery-metrics"
        prompt="Which metric or term is being described?"
        buckets={["RTO", "RPO", "MTTR", "MTBF"]}
        items={[
          { text: "The business says the order system must be back within four hours of an outage", answer: 0, why: "Recovery time objective: the target maximum time to restore service." },
          { text: "The business can accept losing at most 15 minutes of transactions", answer: 1, why: "Recovery point objective: the maximum acceptable data loss, measured in time." },
          { text: "On average it takes the team three hours to fix a failed storage array", answer: 2, why: "Mean time to repair: average time to restore a failed component." },
          { text: "A model of disk drive runs for 100,000 hours on average before failing", answer: 3, why: "Mean time between failures: average operating time between failures; a reliability measure." },
          { text: "This number decides how often backups or replication must run", answer: 1, why: "The RPO sets the maximum gap between recovery points." },
          { text: "This number decides whether a cold, warm or hot site is needed", answer: 0, why: "The RTO sets how fast recovery must be, which drives the site choice." },
        ]}
      />
    </div>
  );
}
