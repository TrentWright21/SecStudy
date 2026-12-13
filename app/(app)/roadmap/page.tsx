"use client";
import { useState } from "react";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Badge, Button, Card, PageHeader, cn } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { CURRICULUM, DOMAIN_BY_ID, LESSON_BY_ID } from "@/lib/content";
import { clearReschedule, completedDays, rescheduleDay } from "@/lib/state/actions";
import { scheduleFor } from "@/lib/state/derived";
import { addDays, formatDate, toISODate, weekday } from "@/lib/scheduling/dates";
import { rescheduleProblem, type Schedule, type ScheduledDay } from "@/lib/scheduling/schedule";

const PHASES: Record<string, string> = {
  diagnostic: "Diagnostic and foundations",
  domain1: "Domain 1: General Security Concepts",
  domain2: "Domain 2: Threats, Vulnerabilities, and Attacks",
  domain3: "Domain 3: Security Architecture",
  domain4: "Domain 4: Security Operations",
  domain5: "Domain 5: Security Program Management and Oversight",
  review: "Review, PBQs and mock exams",
};

const LONG_DATE = { weekday: "long", month: "long", day: "numeric" } as const;

/**
 * The form that moves one study day to a date chosen by hand, or gives it back
 * to the automatic plan. The rules for a date are rescheduleProblem's.
 */
function MoveDay({ scheduled, sched, onClose }: { scheduled: ScheduledDay; sched: Schedule; onClose: () => void }) {
  const state = useStore((s) => s.state);
  const apply = useStore((s) => s.apply);
  const now = useNow();
  const today = toISODate(now);
  const day = scheduled.templateDay;
  const [date, setDate] = useState(scheduled.date < today ? today : scheduled.date);
  const problem = rescheduleProblem({ curriculum: CURRICULUM, completed: completedDays(state), examDate: state.settings.examDate, today, day, date });
  const unchanged = scheduled.manual && date === scheduled.date;
  // Things worth knowing that do not stop the move.
  const notes: string[] = [];
  if (!problem) {
    if (!state.settings.studyDays.includes(weekday(date))) notes.push(`${formatDate(date, { weekday: "long" })} is not one of your study days. The day will be put there anyway.`);
    const alsoMoved = (sched.byDate.get(date) ?? []).filter((d) => d.manual && d.templateDay !== day);
    if (alsoMoved.length) notes.push(`You also moved day ${alsoMoved.map((d) => d.templateDay).join(" and day ")} to that date, so it will hold more than one session.`);
  }
  const fieldId = `move-day-${day}`;

  return (
    <form
      className="mt-3 space-y-2 border-t border-border pt-3 text-sm"
      data-testid="move-day-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (problem || unchanged) return;
        apply((s, t) => rescheduleDay(s, day, date, t));
        onClose();
      }}
    >
      <div className="flex flex-wrap items-end gap-2">
        <div>
          <label htmlFor={fieldId} className="mb-1 block text-xs text-muted">
            Move day {day} to
          </label>
          <input id={fieldId} type="date" className="input w-44" min={today} max={addDays(state.settings.examDate, -1)} value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <Button size="sm" type="submit" disabled={Boolean(problem) || unchanged}>
          Move day {day}
        </Button>
        {scheduled.manual && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              apply((s, t) => clearReschedule(s, day, t));
              onClose();
            }}
          >
            Back to the automatic plan
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
      </div>
      {problem && (
        <p className="text-warning" role="alert">
          {problem}
        </p>
      )}
      {notes.map((n) => (
        <p key={n} className="text-muted">
          {n}
        </p>
      ))}
      <p className="text-xs text-muted">The other days are spread again over the dates that are left. Nothing is skipped, and your exam date does not move.</p>
    </form>
  );
}

export default function RoadmapPage() {
  const state = useStore((s) => s.state);
  const now = useNow();
  const [moving, setMoving] = useState<number | null>(null);
  const sched = scheduleFor(state, now);
  const today = toISODate(now);
  const byDay = new Map(sched.days.map((d) => [d.templateDay, d]));
  const phases = [...new Set(CURRICULUM.map((d) => d.phase))];

  return (
    <div>
      <PageHeader
        title="60-Day Roadmap"
        description="Dates are recalculated from today whenever you finish or miss a day. You can also move a day to a date yourself. Your exam date never moves on its own."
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
                  <li key={d.day} data-testid={`roadmap-day-${d.day}`}>
                    <Card className={cn("p-3", s?.date === today && "border-accent/60")}>
                      <div className="flex flex-wrap items-start gap-x-2">
                      <Link href={`/today?day=${d.day}`} className="-m-1 flex min-w-0 flex-1 basis-full items-start gap-4 rounded-lg p-1 transition-colors hover:bg-surface-2 sm:basis-0">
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
                            {s?.manual && <Badge>Moved by you</Badge>}
                            {!authored && <Badge>Lesson planned</Badge>}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-sm text-muted">{d.learningObjective}</p>
                        </div>
                        <div className="shrink-0 text-right text-xs">
                          <div className="flex items-center justify-end gap-1 text-muted" title={s ? formatDate(s.date, LONG_DATE) : undefined}>
                            <CalendarDays className="h-3.5 w-3.5" /> {s ? formatDate(s.date, { weekday: "short", month: "short", day: "numeric" }) : "-"}
                          </div>
                          <div className={cn("mt-1", s?.status === "completed" ? "text-success" : s?.status === "missed-rescheduled" ? "text-warning" : s?.status === "today" ? "text-accent" : "text-muted")}>
                            {s?.status === "completed" ? "Done" : s?.status === "missed-rescheduled" ? "Rescheduled" : s?.status === "today" ? "Today" : "Upcoming"}
                          </div>
                        </div>
                      </Link>
                      {s && s.status !== "completed" && (
                        <Button size="sm" variant="ghost" className="ml-auto shrink-0" aria-expanded={moving === d.day} aria-label={`Move day ${d.day}: choose a date`} onClick={() => setMoving(moving === d.day ? null : d.day)}>
                          Move
                        </Button>
                      )}
                      </div>
                      {s && moving === d.day && s.status !== "completed" && <MoveDay key={s.date} scheduled={s} sched={sched} onClose={() => setMoving(null)} />}
                    </Card>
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
