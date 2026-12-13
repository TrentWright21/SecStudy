"use client";
import { CheckCircle2, CircleDashed, XCircle } from "lucide-react";
import { Card, CardHeader } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { readinessBenchmarks, type Verdict } from "@/lib/readiness/readiness";

export const VERDICT_LABEL: Record<Verdict, string> = { met: "Met", "not-met": "Not met", "no-data": "Not measurable yet" };

/** The mark for a verdict: an icon with its meaning as the accessible name, so the color never carries it alone. */
export function VerdictIcon({ verdict, className = "h-5 w-5" }: { verdict: Verdict; className?: string }) {
  return verdict === "met" ? (
    <CheckCircle2 className={`${className} text-success`} aria-label={VERDICT_LABEL.met} />
  ) : verdict === "not-met" ? (
    <XCircle className={`${className} text-danger`} aria-label={VERDICT_LABEL["not-met"]} />
  ) : (
    <CircleDashed className={`${className} text-muted`} aria-label={VERDICT_LABEL["no-data"]} />
  );
}

function Row({ verdict, title, detail }: { verdict: Verdict; title: string; detail: string }) {
  return (
    <li className="flex gap-3 px-5 py-4" data-verdict={verdict}>
      <span className="mt-0.5 shrink-0">
        <VerdictIcon verdict={verdict} />
      </span>
      <div>
        <p className="font-medium">{title}</p>
        <p className="mt-0.5 text-sm text-muted">{detail}</p>
      </div>
    </li>
  );
}

/**
 * The readiness benchmarks, computed from the learner's own work by
 * `readinessBenchmarks` (lib/readiness/readiness.ts). They are this app's
 * conservative preparation checks, not CompTIA criteria, and none of them is
 * a scaled score or a chance of passing. Shown on the Exam Readiness page and
 * in the Day 60 readiness review.
 */
export function ReadinessBenchmarks() {
  const state = useStore((s) => s.state);
  const now = useNow();
  const rows = readinessBenchmarks(state, now);
  return (
    <Card data-testid="readiness-benchmarks">
      <CardHeader title="Benchmarks" />
      <ul className="divide-y divide-border">
        {rows.map((b) => (
          <Row key={b.id} verdict={b.verdict} title={b.title} detail={b.detail} />
        ))}
      </ul>
    </Card>
  );
}
