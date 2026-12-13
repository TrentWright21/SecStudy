"use client";
import { Info } from "lucide-react";
import { Card, CardBody, CardHeader, PageHeader, ProgressBar } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { masteryAll, masteryByDomain, scheduleFor } from "@/lib/state/derived";
import { ReadinessBenchmarks } from "@/components/readiness/benchmarks";
import { BLUEPRINT } from "@/lib/content";

export default function ReadinessPage() {
  const state = useStore((s) => s.state);
  const now = useNow();
  const mastery = masteryAll(state, now);
  const domains = masteryByDomain(mastery);
  const sched = scheduleFor(state, now);
  const doneDays = sched.days.filter((d) => d.status === "completed").length;

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Exam Readiness" description="Conservative preparation benchmarks computed from your own work. These are not CompTIA criteria." />

      <Card className="flex gap-3 p-4 text-sm text-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
        <p>
          The real exam is scored on a {BLUEPRINT.scaleMin}-{BLUEPRINT.scaleMax} scale with {BLUEPRINT.passingScore} to pass, and CompTIA does not publish how
          raw answers map to that scale. This page never converts a practice percentage into a scaled score and never shows a probability of passing.
        </p>
      </Card>

      <ReadinessBenchmarks />

      <Card>
        <CardHeader title="Domain mastery" description="Evidence-weighted average of objective mastery. Blank means no evidence yet." />
        <CardBody className="space-y-3">
          {domains.map((d) => (
            <div key={d.domain.id}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{d.domain.id}.0 {d.domain.name} <span className="text-muted">({d.domain.weight}%)</span></span>
                <span className="text-muted">{d.score === null ? "no evidence" : `${d.score}% · ${d.covered}/${d.total} objectives`}</span>
              </div>
              <ProgressBar value={d.score ?? 0} color={d.domain.color} label={`Domain ${d.domain.id} mastery`} />
            </div>
          ))}
        </CardBody>
      </Card>
      <p className="text-xs text-muted">Curriculum progress: {doneDays} of 60 days completed.</p>
    </div>
  );
}
