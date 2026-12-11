"use client";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Badge, Card, PageHeader, cn } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { CURRICULUM, DOMAIN_BY_ID, LESSON_BY_ID } from "@/lib/content";
import { scheduleFor } from "@/lib/state/derived";
import { formatDate, toISODate } from "@/lib/scheduling/dates";

const PHASES: Record<string, string> = {
  diagnostic: "Diagnostic and foundations",
  domain1: "Domain 1: General Security Concepts",
  domain2: "Domain 2: Threats, Vulnerabilities, and Attacks",
  domain3: "Domain 3: Security Architecture",
  domain4: "Domain 4: Security Operations",
  domain5: "Domain 5: Security Program Management and Oversight",
  review: "Review, PBQs and mock exams",
};

export default function RoadmapPage() {
  const state = useStore((s) => s.state);
  const now = useNow();
  const sched = scheduleFor(state, now);
  const today = toISODate(now);
  const byDay = new Map(sched.days.map((d) => [d.templateDay, d]));
  const phases = [...new Set(CURRICULUM.map((d) => d.phase))];

  return (
    <div>
      <PageHeader
        title="60-Day Roadmap"
        description="Dates are recalculated from today whenever you finish or miss a day. Your exam date never moves on its own."
      />
      <Card className={cn("mb-6 p-4 text-sm", sched.overloaded && "border-warning/50")} role="status">
        <p className={sched.overloaded ? "text-warning" : "text-muted"}>{sched.message}</p>
        {sched.overloaded && (
          <p className="mt-1 text-muted">
            Change the exam date or study days in <Link className="text-accent hover:underline" href="/settings">Settings</Link>.
          </p>
        )}
      </Card>
      <div className="space-y-8">
        {phases.map((p) => (
          <section key={p} aria-labelledby={`ph-${p}`}>
            <h2 id={`ph-${p}`} className="mb-3 text-sm font-semibold text-muted">{PHASES[p]}</h2>
            <ol className="space-y-2">
              {CURRICULUM.filter((d) => d.phase === p).map((d) => {
                const s = byDay.get(d.day);
                const authored = d.lessonIds.length === 0 || d.lessonIds.every((id) => LESSON_BY_ID.has(id));
                return (
                  <li key={d.day}>
                    <Link href={`/today?day=${d.day}`} className="block">
                      <Card className={cn("flex items-start gap-4 p-3 transition-colors hover:bg-surface-2", s?.date === today && "border-accent/60")}>
                        <div className="w-14 shrink-0 text-center">
                          <div className="text-xs text-muted">Day</div>
                          <div className="text-lg font-semibold tabular-nums">{d.day}</div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-medium">{d.title}</span>
                            {d.objectiveIds.slice(0, 4).map((o) => (
                              <Badge key={o} color={DOMAIN_BY_ID.get(o[0] as "1")?.color}>{o}</Badge>
                            ))}
                            {d.extended && <Badge color="#fbbf24">Extended</Badge>}
                            {!authored && <Badge>Lesson planned</Badge>}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-sm text-muted">{d.learningObjective}</p>
                        </div>
                        <div className="shrink-0 text-right text-xs">
                          <div className="flex items-center justify-end gap-1 text-muted">
                            <CalendarDays className="h-3.5 w-3.5" /> {s ? formatDate(s.date, { weekday: "short", month: "short", day: "numeric" }) : "-"}
                          </div>
                          <div className={cn("mt-1", s?.status === "completed" ? "text-success" : s?.status === "missed-rescheduled" ? "text-warning" : s?.status === "today" ? "text-accent" : "text-muted")}>
                            {s?.status === "completed" ? "Done" : s?.status === "missed-rescheduled" ? "Rescheduled" : s?.status === "today" ? "Today" : "Upcoming"}
                          </div>
                        </div>
                      </Card>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
