"use client";
import Link from "next/link";
import { ArrowRight, CalendarClock, Clock, Flame, Layers, PlayCircle, Target } from "lucide-react";
import { Badge, Button, Card, CardBody, CardHeader, ProgressBar, ProgressRing } from "@/components/ui";
import { StudyCoach } from "@/components/ai/study-coach";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { BLUEPRINT, CURRICULUM, DOMAIN_BY_ID, OBJECTIVE_BY_ID } from "@/lib/content";
import {
  examSittings,
  daysUntilExam,
  dueCardIds,
  masteryAll,
  masteryByDomain,
  minutesByDay,
  recentActivity,
  scheduleFor,
  streak,
  totalStudyMs,
} from "@/lib/state/derived";
import { activeSession } from "@/lib/state/actions";
import { coverageSummary, overallReadiness, practiceExamAverage, readinessBenchmarks } from "@/lib/readiness/readiness";
import { MASTERY_LABEL } from "@/lib/mastery/mastery";
import { formatDate, toISODate } from "@/lib/scheduling/dates";

function Stat({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 text-xs text-muted">
        {icon}
        {label}
      </div>
      <div className="mt-2 text-2xl font-semibold tabular-nums tracking-tight">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-muted">{sub}</div>}
    </Card>
  );
}

export default function DashboardPage() {
  const state = useStore((s) => s.state);
  const now = useNow();
  const sched = scheduleFor(state, now);
  const today = toISODate(now);
  const todays = sched.byDate.get(today)?.filter((d) => d.status !== "completed") ?? [];
  const current = sched.nextDay ? CURRICULUM.find((d) => d.day === sched.nextDay)! : null;
  const open = activeSession(state);
  const mastery = masteryAll(state, now);
  const domains = masteryByDomain(mastery);
  const due = dueCardIds(state, now).length;
  const hours = totalStudyMs(state, now) / 3_600_000;
  const examAverage = practiceExamAverage(state);
  const readiness = overallReadiness(readinessBenchmarks(state, now));
  const coverage = coverageSummary(state, now);
  const completedCount = sched.days.filter((d) => d.status === "completed").length;
  const week = minutesByDay(state, now, 7);
  const scored = mastery.filter((m) => m.score !== null).sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const lastExam = examSittings(state).at(-1);
  const activity = recentActivity(state);
  const milestones = sched.days
    .filter((d) => d.status !== "completed")
    .map((d) => ({ ...d, c: CURRICULUM.find((x) => x.day === d.templateDay)! }))
    .filter((d) => d.c.blocks.some((b) => b.kind === "exam" || b.kind === "diagnostic") || d.c.title.includes("cumulative review"))
    .slice(0, 4);
  const firstName = state.profile.displayName.split(" ")[0];

  let next: { text: string; href: string; why: string };
  if (open) next = { text: `Resume day ${open.templateDay}`, href: "/today", why: "You have an unfinished session; your place and time are saved." };
  else if (current) next = { text: `Start day ${current.day}: ${current.title}`, href: "/today", why: current.learningObjective };
  else next = { text: "Review exam readiness", href: "/readiness", why: "All 60 days are complete." };
  if (!open && due >= 20) next = { text: `Review ${due} due flashcards`, href: "/flashcards", why: "A large review backlog is building; clearing it protects retention." };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">{now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
          <h1 className="text-2xl font-semibold tracking-tight">{firstName ? `Welcome back, ${firstName}` : "Welcome back"}</h1>
        </div>
        <Link href="/today">
          <Button size="lg">
            <PlayCircle className="h-5 w-5" /> {open ? "Resume today's session" : "Start today's session"}
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={<CalendarClock className="h-3.5 w-3.5" />} label="Days until exam" value={Math.max(0, daysUntilExam(state, now))} sub={formatDate(state.settings.examDate, { month: "long", day: "numeric", year: "numeric" })} />
        <Stat icon={<Target className="h-3.5 w-3.5" />} label="Current study day" value={current ? `${current.day} / 60` : "Done"} sub={`${completedCount} day(s) completed`} />
        <Stat icon={<Clock className="h-3.5 w-3.5" />} label="Hours studied" value={hours.toFixed(1)} sub={`of ~${(sched.totalPlannedMinutes / 60).toFixed(0)} planned`} />
        <Stat icon={<Flame className="h-3.5 w-3.5" />} label="Study streak" value={`${streak(state, now)} day${streak(state, now) === 1 ? "" : "s"}`} sub="Counts your chosen study days" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Today" description={sched.message} />
          <CardBody>
            {todays.length === 0 && !open ? (
              <p className="text-sm text-muted">
                Nothing scheduled today{current ? `. Your next session is day ${current.day}, and you can start it early.` : "."}
              </p>
            ) : (
              <ul className="space-y-3">
                {(open ? [{ templateDay: open.templateDay }] : todays).map((d) => {
                  const c = CURRICULUM.find((x) => x.day === d.templateDay)!;
                  return (
                    <li key={c.day} className="rounded-lg border border-border p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge>Day {c.day}</Badge>
                        {c.objectiveIds.slice(0, 3).map((o) => (
                          <Badge key={o} color={DOMAIN_BY_ID.get(o[0] as "1")?.color}>{o}</Badge>
                        ))}
                        {c.extended && <Badge color="#fbbf24">Extended day</Badge>}
                      </div>
                      <p className="mt-2 font-medium">{c.title}</p>
                      <p className="mt-1 text-sm text-muted">{c.learningObjective}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5 text-xs text-muted">
                        {c.blocks.map((b, i) => (
                          <span key={i} className="rounded bg-surface-2 px-2 py-0.5">
                            {b.minutes}m · {b.title}
                          </span>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            <div className="mt-4 flex items-start gap-3 rounded-lg bg-accent/10 p-3 text-sm">
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
              <div>
                <Link href={next.href} className="font-medium text-text hover:underline">
                  Recommended next: {next.text}
                </Link>
                <p className="text-xs text-muted">{next.why}</p>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Progress" description="Computed from your activity only" />
          <CardBody className="flex flex-col items-center gap-4">
            <ProgressRing value={(completedCount / 60) * 100} size={120} stroke={10} label="Curriculum completion">
              <span className="text-2xl font-semibold tabular-nums">{Math.round((completedCount / 60) * 100)}%</span>
              <span className="text-[11px] text-muted">of 60 days</span>
            </ProgressRing>
            <dl className="grid w-full grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-surface-2 p-2.5">
                <dt className="text-xs text-muted">Flashcards due</dt>
                <dd className="text-lg font-semibold tabular-nums">{due}</dd>
              </div>
              <div className="rounded-lg bg-surface-2 p-2.5">
                <dt className="text-xs text-muted">Latest mock exam</dt>
                <dd className="text-lg font-semibold">{lastExam ? `${lastExam.pctCorrect}% correct` : "No exams yet"}</dd>
              </div>
              <div className="rounded-lg bg-surface-2 p-2.5" data-testid="dash-exam-average">
                <dt className="text-xs text-muted">Mock exam average</dt>
                <dd>
                  <span className="text-lg font-semibold tabular-nums">{examAverage.pct === null ? "None yet" : `${examAverage.pct}%`}</span>
                  <span className="block text-[11px] text-muted">{examAverage.pct === null ? "first sittings only" : `fully correct, over ${examAverage.sittings} first sitting${examAverage.sittings === 1 ? "" : "s"}`}</span>
                </dd>
              </div>
              <div className="rounded-lg bg-surface-2 p-2.5" data-testid="dash-readiness">
                <dt className="text-xs text-muted">Readiness benchmarks</dt>
                <dd>
                  <span className="text-lg font-semibold tabular-nums">
                    {readiness.met} of {readiness.total} met
                  </span>
                  <Link href="/readiness" className="block text-[11px] text-muted hover:text-text">
                    A count of checks, not a prediction. Details →
                  </Link>
                </dd>
              </div>
              <div className="col-span-2 rounded-lg bg-surface-2 p-2.5" data-testid="dash-coverage">
                <dt className="text-xs text-muted">Objectives taught</dt>
                <dd className="text-sm">
                  {coverage.objectivesTaught} of {coverage.totalObjectives}
                  <span className="text-xs text-muted"> · {coverage.objectivesEvidenced} with enough practice evidence</span>
                  <ProgressBar className="mt-1.5" value={coverage.objectivesTaught} max={coverage.totalObjectives} label="Objectives taught" />
                </dd>
              </div>
            </dl>
          </CardBody>
        </Card>
      </div>

      <StudyCoach />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Domain mastery" description="Weighted by exam percentage. Blank until you have answered enough questions." />
          <CardBody className="space-y-3">
            {domains.map(({ domain, score, covered, total }) => (
              <div key={domain.id}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>
                    <span className="mr-2 inline-block h-2 w-2 rounded-full" style={{ background: domain.color }} aria-hidden />
                    {domain.id}.0 {domain.name} <span className="text-xs text-muted">({domain.weight}%)</span>
                  </span>
                  <span className="tabular-nums text-muted">{score === null ? "No data" : `${score}%`} · {covered}/{total} obj.</span>
                </div>
                <ProgressBar value={score ?? 0} color={domain.color} label={`Domain ${domain.id} mastery`} />
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Strongest and weakest" />
          <CardBody className="space-y-3 text-sm">
            {scored.length < 2 ? (
              <p className="text-muted">Answer questions in at least two objectives to see this. The diagnostic on days 1-2 fills it in.</p>
            ) : (
              <>
                <div>
                  <p className="text-xs text-muted">Strongest</p>
                  {scored.slice(0, 2).map((m) => (
                    <p key={m.objectiveId} className="truncate">
                      {m.objectiveId} {OBJECTIVE_BY_ID.get(m.objectiveId)?.title} <span className="text-muted">· {m.score}%</span>
                    </p>
                  ))}
                </div>
                <div>
                  <p className="text-xs text-muted">Weakest</p>
                  {scored.slice(-2).reverse().map((m) => (
                    <p key={m.objectiveId} className="truncate">
                      {m.objectiveId} {OBJECTIVE_BY_ID.get(m.objectiveId)?.title} <span className="text-muted">· {MASTERY_LABEL[m.level]}</span>
                    </p>
                  ))}
                </div>
              </>
            )}
            <Link href="/weak-areas" className="block text-xs text-muted hover:text-text">All weak areas →</Link>
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader title="This week" description="Minutes studied per day" />
          <CardBody>
            <div className="flex h-28 items-end gap-2" role="img" aria-label={`Minutes studied over the last 7 days: ${week.map((w) => w.minutes).join(", ")}`}>
              {week.map((w) => {
                const max = Math.max(state.settings.minutesPerDay, ...week.map((x) => x.minutes));
                return (
                  <div key={w.date} className="flex flex-1 flex-col items-center gap-1">
                    <div className="flex w-full flex-1 items-end">
                      <div className="w-full rounded-t bg-accent/80" style={{ height: `${(w.minutes / max) * 100}%`, minHeight: w.minutes ? 3 : 0 }} />
                    </div>
                    <span className="text-[10px] text-muted">{new Date(w.date + "T12:00").toLocaleDateString(undefined, { weekday: "narrow" })}</span>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Upcoming milestones" />
          <CardBody>
            <ul className="space-y-2 text-sm">
              {milestones.map((m) => (
                <li key={m.templateDay} className="flex justify-between gap-2">
                  <span className="truncate">{m.c.title}</span>
                  <span className="shrink-0 text-muted">{formatDate(m.date)}</span>
                </li>
              ))}
              {!milestones.length && <li className="text-muted">No milestones left.</li>}
            </ul>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Recent activity" />
          <CardBody>
            {activity.length ? (
              <ul className="space-y-2 text-sm">
                {activity.map((a, i) => (
                  <li key={i} className="flex justify-between gap-2">
                    <span className="truncate">{a.text}</span>
                    <span className="shrink-0 text-muted">{formatDate(a.date)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="flex items-center gap-2 text-sm text-muted">
                <Layers className="h-4 w-4" /> No activity yet. Your first session will show up here.
              </p>
            )}
          </CardBody>
        </Card>
      </div>
      <p className="text-center text-xs text-muted">
        {BLUEPRINT.examVersion} · {BLUEPRINT.objectives.length} objectives · Progress is stored only in this browser. Export a backup from Settings.
      </p>
    </div>
  );
}
