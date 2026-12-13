"use client";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { Badge, Button, Card, CardBody, PageHeader, ProgressBar } from "@/components/ui";
import { ChartCard, Legend, SERIES_1, StatTile } from "@/components/analytics/chart-kit";
import { ExamTrendChart, WeeklyUnseenChart } from "@/components/analytics/charts";
import { MasteryHeatmap } from "@/components/analytics/grids";
import { ReadinessBenchmarks, VERDICT_LABEL, VerdictIcon } from "@/components/readiness/benchmarks";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { analyticsWindow, examTrend, masteryCells } from "@/lib/analytics/analytics";
import { shortDay } from "@/lib/analytics/weekly-report";
import { mockExamBenchmark } from "@/lib/state/derived";
import { MASTERY_LABEL } from "@/lib/mastery/mastery";
import {
  READINESS_RULES,
  coverageSummary,
  domainReadiness,
  objectiveReadiness,
  overallReadiness,
  readinessBenchmarks,
  recommendedActions,
  studyAreas,
  unseenByWeek,
} from "@/lib/readiness/readiness";
import { BLUEPRINT } from "@/lib/content";
import { formatDate } from "@/lib/scheduling/dates";

const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;
const longDate = (d: string) => formatDate(d, { month: "short", day: "numeric", year: "numeric" });
/** Areas shown on this page; the Weak Areas page has the rest. */
const AREA_ROWS = 8;
const domainColor = (id: string) => BLUEPRINT.domains.find((d) => d.id === id)?.color;

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="space-y-3">
      <div>
        <h2 className="text-base font-semibold tracking-tight text-text">{title}</h2>
        {note && <p className="mt-0.5 max-w-3xl text-xs text-muted">{note}</p>}
      </div>
      {children}
    </section>
  );
}

export default function ReadinessPage() {
  const state = useStore((s) => s.state);
  const now = useNow();

  const benchmarks = readinessBenchmarks(state, now);
  const overall = overallReadiness(benchmarks);
  const actions = recommendedActions(state, now);
  const areas = studyAreas(state, now);
  const domains = domainReadiness(state, now);
  const objectives = objectiveReadiness(state, now);
  const cells = masteryCells(state, now, null);
  const cov = coverageSummary(state, now);
  const est = cov.estimate;
  const exams = examTrend(state, analyticsWindow(state, now, "all"), null);
  const mock = mockExamBenchmark(state);
  const weeks = unseenByWeek(state, now);
  const firstAttempts = weeks.reduce((n, w) => n + w.n, 0);

  const examLine =
    cov.daysToExam > 0 ? `${plural(cov.daysToExam, "day")} until your exam on ${longDate(cov.examDate)}` : cov.daysToExam === 0 ? `Your exam date is today, ${longDate(cov.examDate)}` : `Your exam date, ${longDate(cov.examDate)}, has passed`;

  return (
    <div className="space-y-8">
      <PageHeader title="Exam Readiness" description="Conservative preparation benchmarks computed from your own work. These are not CompTIA criteria." />

      <div className="space-y-4">
        <Card className="flex gap-3 p-4 text-sm text-muted">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
          <p>
            The real exam is scored on a {BLUEPRINT.scaleMin}-{BLUEPRINT.scaleMax} scale with {BLUEPRINT.passingScore} to pass, and CompTIA does not publish how
            raw answers map to that scale. This page never converts a practice percentage into a scaled score and never shows a probability of passing.
          </p>
        </Card>

        <Card data-testid="readiness-overall" data-state={overall.state}>
          <CardBody className="pt-5">
            <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
              <div className="min-w-0">
                <p className="text-xs text-muted">Overall</p>
                <p className="mt-1 text-3xl font-semibold tracking-tight text-text" data-testid="readiness-headline">
                  {overall.headline}
                </p>
                <p className="mt-1 max-w-2xl text-sm text-muted">{overall.detail}</p>
              </div>
              <p className="text-sm text-muted" data-testid="readiness-countdown">
                {examLine}.
              </p>
            </div>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3" aria-label="The six benchmarks">
              {benchmarks.map((b) => (
                <li key={b.id} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm" data-verdict={b.verdict}>
                  <VerdictIcon verdict={b.verdict} className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 flex-1 truncate text-text">{b.short}</span>
                  <span className="shrink-0 text-xs text-muted">{VERDICT_LABEL[b.verdict]}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">
              This is a count of the six checks below, each made on your own recorded work. It is not a score and does not predict a result.
            </p>
          </CardBody>
        </Card>
      </div>

      <ReadinessBenchmarks />

      <Section title="Recommended actions before exam day" note="Chosen by fixed rules from the figures on this page: the plan first, then one action for each benchmark that is not met or cannot be measured yet. None of them promises a result.">
        <Card data-testid="readiness-actions">
          <ol className="divide-y divide-border">
            {actions.map((a, i) => (
              <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5" data-action={a.id}>
                <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border text-xs tabular-nums text-muted">
                  {i + 1}
                </span>
                <p className="min-w-0 flex-1 basis-64 text-sm text-text">{a.text}</p>
                {a.link && (
                  <Link href={a.link.href} className="shrink-0">
                    <Button size="sm" variant="secondary">
                      {a.link.label} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Button>
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </Card>
      </Section>

      <Section
        title="Areas that need more study"
        note={`An objective is listed when the Weak Areas rule lists it, when it is one of the ${READINESS_RULES.examObjectives} missed most in your latest mock exam, or when it has been taught but fewer than ${READINESS_RULES.evidenceQuestions} different practice questions on it are answered. Each row says which.`}
      >
        <Card data-testid="readiness-areas">
          {areas.length === 0 ? (
            <CardBody className="pt-5">
              <p className="text-sm text-muted">
                {state.attempts.length === 0
                  ? "Nothing is listed yet, because no question has been answered. Areas appear here from your own answers."
                  : "Nothing is listed. No objective meets any of the three rules above on your work so far."}
              </p>
            </CardBody>
          ) : (
            <>
              <ul className="divide-y divide-border">
                {areas.slice(0, AREA_ROWS).map((a) => (
                  <li key={a.objectiveId} className="px-5 py-3.5" data-objective={a.objectiveId}>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge color={domainColor(a.domainId)}>{a.objectiveId}</Badge>
                      <span className="min-w-0 text-sm font-medium text-text">{a.title}</span>
                      <Badge>{MASTERY_LABEL[a.level]}</Badge>
                    </div>
                    <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-sm text-muted">
                      {a.reasons.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {a.lessonId && (
                        <Link href={`/modules/${a.lessonId}`}>
                          <Button size="sm" variant="secondary">
                            Review lesson
                          </Button>
                        </Link>
                      )}
                      <Link href={`/questions?objective=${a.objectiveId}`}>
                        <Button size="sm" variant="ghost">
                          Practice questions
                        </Button>
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
              {areas.length > AREA_ROWS && (
                <p className="border-t border-border px-5 py-3 text-xs text-muted">
                  {areas.length - AREA_ROWS} more {areas.length - AREA_ROWS === 1 ? "objective is" : "objectives are"} listed by these rules. The{" "}
                  <Link href="/weak-areas" className="text-accent hover:underline">
                    Weak Areas
                  </Link>{" "}
                  page has the full weak-area list.
                </p>
              )}
            </>
          )}
        </Card>
      </Section>

      <Section title="Readiness by domain" note={`Mastery is the evidence-weighted average of the domain's objectives, as it stands today. The benchmark asks for every domain at ${READINESS_RULES.domainPct}% or more.`}>
        <Card data-testid="readiness-domains">
          <div className="relative overflow-x-auto" role="region" aria-label="Readiness by exam domain, table" tabIndex={0}>
            <table className="w-full min-w-[720px] text-left text-sm">
              <caption className="sr-only">Readiness by exam domain</caption>
              <thead className="text-xs text-muted">
                <tr className="border-b border-border">
                  <th scope="col" className="px-5 py-2.5 font-medium">Domain</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Exam weight</th>
                  <th scope="col" className="w-48 px-3 py-2.5 font-medium">Mastery</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Objectives with enough evidence</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Latest mock exam</th>
                  <th scope="col" className="px-5 py-2.5 font-medium">Against {READINESS_RULES.domainPct}%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {domains.rows.map((d) => (
                  <tr key={d.domainId} data-verdict={d.verdict}>
                    <th scope="row" className="px-5 py-3 font-medium text-text">
                      {d.domainId}.0 {d.name}
                    </th>
                    <td className="px-3 py-3 tabular-nums text-muted">{d.weight}%</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <ProgressBar className="flex-1" value={d.score ?? 0} color={domainColor(d.domainId)} label={`Domain ${d.domainId} mastery`} />
                        <span className="w-20 shrink-0 text-xs tabular-nums text-muted">{d.score === null ? "no evidence" : `${d.score}%`}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 tabular-nums text-muted">
                      {d.evidenced} of {d.objectives}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 tabular-nums text-muted">{d.exam ? `${d.exam.pct}% (${d.exam.correct} of ${d.exam.total})` : "none yet"}</td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-muted">
                        <VerdictIcon verdict={d.verdict} className="h-4 w-4" />
                        {d.verdict === "met" ? "At or above" : d.verdict === "not-met" ? "Below" : "No evidence yet"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-border px-5 py-3 text-xs text-muted">
            {domains.exam
              ? `The mock exam column is the share of each domain's questions fully correct in ${domains.exam.title}, submitted ${longDate(domains.exam.date)}: your latest sitting, whether or not the form was new to you.`
              : "The mock exam column fills in once a full-length mock exam is submitted."}{" "}
            Enough evidence means {READINESS_RULES.evidenceQuestions} or more different practice questions answered on an objective, outside the diagnostic.
          </p>
        </Card>
      </Section>

      <Section title="Mastery by objective">
        <ChartCard
          title="Objective mastery"
          description="One cell per objective, one row per domain. A stronger color is a higher mastery score. The table view adds whether each objective has been taught and has enough evidence."
          scope="Shows mastery as it stands today, all 27 objectives."
          table={{
            head: ["Objective", "Level", "Mastery", "Different questions", "Taught", "Enough evidence"],
            rows: objectives.map((o) => [`${o.objectiveId} ${o.title}`, MASTERY_LABEL[o.level], o.score === null ? "no score yet" : `${o.score}%`, o.distinctQuestions, o.taught ? "Yes" : `Day ${o.days.join(", ")}`, o.evidenced ? "Yes" : "No"]),
          }}
          testId="readiness-objectives"
        >
          <MasteryHeatmap cells={cells} />
        </ChartCard>
      </Section>

      <Section title="Curriculum coverage" note="How much of the 60-day course is done. An objective counts as taught when every study day that teaches it is completed.">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" data-testid="readiness-coverage">
          <StatTile testId="coverage-days" label="Study days completed" value={`${cov.daysCompleted} of ${cov.totalDays}`} detail={est.remainingDays ? `${est.remainingDays} to go` : "the course is finished"} />
          <StatTile testId="coverage-lessons" label="Lessons finished" value={`${cov.lessonsCompleted} of ${cov.totalLessons}`} detail="exam lessons finished inside a study day" />
          <StatTile testId="coverage-taught" label="Objectives taught" value={`${cov.objectivesTaught} of ${cov.totalObjectives}`} detail="every day that teaches them is done" />
          <StatTile testId="coverage-evidence" label="Objectives with enough evidence" value={`${cov.objectivesEvidenced} of ${cov.totalObjectives}`} detail={`${READINESS_RULES.evidenceQuestions}+ different practice questions answered`} />
        </div>
        <p className="text-xs text-muted" data-testid="coverage-plan">
          {est.remainingDays === 0
            ? "All 60 study days are completed."
            : est.plan.date
              ? `As the plan is laid out now, the last study day falls on ${longDate(est.plan.date)}${
                  est.plan.daysBeforeExam === null ? "" : est.plan.daysBeforeExam > 0 ? `, ${plural(est.plan.daysBeforeExam, "day")} before your exam` : est.plan.daysBeforeExam === 0 ? ", the day of your exam" : `, ${plural(-est.plan.daysBeforeExam, "day")} after your exam date`
                }.`
              : "The plan has no date for the last study day."}{" "}
          <Link href="/analytics" className="text-accent hover:underline">
            Analytics
          </Link>{" "}
          has the pace you have kept and where it leads.
        </p>
      </Section>

      <Section title="Performance trends" note="Both charts cover your whole study period. Neither is turned into a scaled score.">
        <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
          <ChartCard
            title="Practice exam scores"
            description="Share of the 90 questions fully correct on each mock exam you submitted, in order."
            scope={`The line at ${mock.threshold}% is the readiness benchmark, which counts first sittings only.`}
            legend={
              <Legend
                items={[
                  { name: "First sitting of a form", color: SERIES_1 },
                  { name: "Repeat of a form (questions already seen)", color: SERIES_1, mark: "ring" },
                ]}
              />
            }
            table={{
              head: ["Sitting", "Date", "Fully correct", "Questions", "Sitting of this form"],
              rows: exams.map((p) => [`#${p.n} ${p.title}`, shortDay(p.date), `${p.pct ?? 0}% (${p.correct})`, p.total, p.firstSitting ? "First" : "Repeat"]),
            }}
            empty={exams.length === 0 ? "No mock exam submitted yet. They are scheduled for Days 52, 55 and 58, and all five are on the Practice Exams page." : undefined}
            testId="readiness-exams"
          >
            <ExamTrendChart points={exams} benchmark={mock.threshold} />
          </ChartCard>

          <ChartCard
            title="Unseen-question accuracy by week"
            description="Credit earned the first time you answered each question, outside the diagnostic. A week with no first attempt has no point."
            scope={`${plural(firstAttempts, "first attempt")} in all. The line at ${READINESS_RULES.unseenPct}% is the readiness benchmark, which also needs ${READINESS_RULES.unseenMin} first attempts.`}
            table={{
              head: ["Week of", "Credit on first attempts", "First attempts"],
              rows: weeks.map((w) => [shortDay(w.weekStart), w.pct === null ? "none" : `${w.pct}%`, w.n]),
            }}
            empty={weeks.length === 0 ? "Nothing to draw yet: no question has been answered for the first time outside the diagnostic." : undefined}
            testId="readiness-unseen"
          >
            <WeeklyUnseenChart weeks={weeks} benchmark={READINESS_RULES.unseenPct} />
          </ChartCard>
        </div>
      </Section>
    </div>
  );
}
