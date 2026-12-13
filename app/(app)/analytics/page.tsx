"use client";
import { useState } from "react";
import { EmptyState, PageHeader, cn } from "@/components/ui";
import { AccuracyColumns, ExamTrendChart, MasteryRadar, MinutesChart, PbqChart, RecallChart, ReviewsChart, WeeksChart, pbqRows } from "@/components/analytics/charts";
import { ChartCard, Legend, QUIET, SERIES_1, SERIES_2, StatTile, duration } from "@/components/analytics/chart-kit";
import { AccuracyMeters, DayStrip, MasteryHeatmap, MissedTable, TimeBars, dayStatusLabel } from "@/components/analytics/grids";
import { WeeklyReportCard } from "@/components/analytics/weekly-report-card";
import {
  ALL,
  DEFAULT_ANALYTICS_FILTER,
  PACE_WINDOW_DAYS,
  RANGES,
  accuracyByConcept,
  accuracyByDifficulty,
  accuracyByDomain,
  accuracyByObjective,
  analyticsWindow,
  cleanFilter,
  completionEstimate,
  dailyCompletion,
  domainMastery,
  examTrend,
  filterObjectiveIds,
  flashcardReviews,
  masteryCells,
  missedConcepts,
  overallAccuracy,
  pbqTrend,
  scopedAttempts,
  studyMinutesByDay,
  studyTimeByTopic,
  topicFilterLabel,
  weeklyConsistency,
  type AnalyticsFilter,
} from "@/lib/analytics/analytics";
import { REPORT_RULES, shortDay } from "@/lib/analytics/weekly-report";
import { BLUEPRINT } from "@/lib/content";
import { MASTERY_LABEL } from "@/lib/mastery/mastery";
import { calibration, mockExamBenchmark } from "@/lib/state/derived";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { formatDate } from "@/lib/scheduling/dates";

const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;
/** Concepts drawn inside one objective; the table view lists the rest. */
const CONCEPT_ROWS = 18;
const longDate = (d: string) => formatDate(d, { month: "short", day: "numeric", year: "numeric" });

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="space-y-3">
      <div>
        <h2 className="text-base font-semibold tracking-tight text-text">{title}</h2>
        {note && <p className="mt-0.5 text-xs text-muted">{note}</p>}
      </div>
      {/* min-w-0: a wide table scrolls inside its card instead of stretching the page on a phone. */}
      <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">{children}</div>
    </section>
  );
}

function Filters({ filter, onChange, summary }: { filter: AnalyticsFilter; onChange: (f: AnalyticsFilter) => void; summary: string }) {
  const objectives = BLUEPRINT.objectives.filter((o) => filter.domain === ALL || o.domain === filter.domain);
  const changed = filter.range !== DEFAULT_ANALYTICS_FILTER.range || filter.domain !== ALL || filter.objective !== ALL;
  return (
    <div className="rounded-xl border border-border bg-surface px-4 py-3" data-testid="analytics-filters">
      <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
        <div>
          <p id="analytics-range-label" className="mb-1 text-xs text-muted">
            Date range
          </p>
          <div role="group" aria-labelledby="analytics-range-label" className="inline-flex overflow-hidden rounded-lg border border-border">
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                aria-pressed={filter.range === r.id}
                onClick={() => onChange({ ...filter, range: r.id })}
                className={cn("h-10 whitespace-nowrap px-2.5 text-xs font-medium sm:px-3 sm:text-sm", filter.range === r.id ? "bg-accent-solid text-accent-fg" : "text-muted hover:bg-surface-2 hover:text-text")}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        <div className="w-56 max-w-full">
          <label htmlFor="analytics-domain" className="mb-1 block text-xs text-muted">
            Exam domain
          </label>
          <select id="analytics-domain" className="input" value={filter.domain} onChange={(e) => onChange({ ...filter, domain: e.target.value, objective: ALL })}>
            <option value={ALL}>All domains</option>
            {BLUEPRINT.domains.map((d) => (
              <option key={d.id} value={d.id}>
                {d.id}.0 {d.name}
              </option>
            ))}
          </select>
        </div>
        <div className="w-72 max-w-full">
          <label htmlFor="analytics-objective" className="mb-1 block text-xs text-muted">
            Objective
          </label>
          <select id="analytics-objective" className="input" value={filter.objective} onChange={(e) => onChange({ ...filter, objective: e.target.value })}>
            <option value={ALL}>{filter.domain === ALL ? "All objectives" : `All of domain ${filter.domain}.0`}</option>
            {objectives.map((o) => (
              <option key={o.id} value={o.id}>
                {o.id} {o.title}
              </option>
            ))}
          </select>
        </div>
        {changed && (
          <button type="button" onClick={() => onChange(DEFAULT_ANALYTICS_FILTER)} className="h-10 rounded-lg px-3 text-sm font-medium text-muted hover:bg-surface-2 hover:text-text">
            Reset
          </button>
        )}
      </div>
      <p className="mt-2 text-xs text-muted" data-testid="filter-summary">
        {summary}
      </p>
    </div>
  );
}

export default function AnalyticsPage() {
  const state = useStore((s) => s.state);
  const now = useNow();
  const [chosen, setFilter] = useState<AnalyticsFilter>(DEFAULT_ANALYTICS_FILTER);

  const hasAny = state.sessions.length || state.attempts.length || state.reviewLog.length || state.pbqs.some((p) => p.submittedAt) || state.exams.some((e) => e.submittedAt);
  if (!hasAny) {
    return (
      <div>
        <PageHeader title="Analytics" description="Charts built only from your own recorded activity." />
        <EmptyState title="No activity yet">Complete a study session, answer questions or review flashcards and your charts will appear here.</EmptyState>
      </div>
    );
  }

  const filter = cleanFilter(chosen);
  const w = analyticsWindow(state, now, filter.range);
  const ids = filterObjectiveIds(filter);
  const topic = topicFilterLabel(filter);
  const rangeLabel = RANGES.find((r) => r.id === filter.range)!.label.toLowerCase();
  const span = `${longDate(w.from)} to ${longDate(w.to)} (${plural(w.dates.length, "day")})`;
  /** The line under a chart that says which filters it follows. */
  const scoped = (extra = "") => `Shows ${rangeLabel}${topic ? `, ${topic}` : ", all topics"}.${extra ? ` ${extra}` : ""}`;
  const rangeOnly = (why: string) => `Shows ${rangeLabel}. ${why}`;

  // Study time and consistency
  const minutes = studyMinutesByDay(state, now, w, ids);
  const totalMinutes = minutes.reduce((n, d) => n + d.minutes, 0);
  const weeks = weeklyConsistency(state, now, w);
  const daily = dailyCompletion(state, now, w);
  const time = studyTimeByTopic(state, now, w, filter);

  // Mastery (as it stands now)
  const domains = domainMastery(state, now);
  const cells = masteryCells(state, now, ids);

  // Questions
  const attempts = scopedAttempts(state, w, ids);
  const overall = overallAccuracy(attempts);
  const byDomain = accuracyByDomain(attempts);
  const byTopic = filter.objective !== ALL ? accuracyByConcept(attempts, filter.objective) : accuracyByObjective(attempts, ids);
  const byDifficulty = accuracyByDifficulty(attempts);
  const calib = calibration(attempts);
  const calibRows = calib.levels.map((l) => ({ id: l.level, label: { low: "Low confidence", medium: "Medium confidence", high: "High confidence" }[l.level], n: l.n, correct: l.correct, pct: l.n ? Math.round((l.correct / l.n) * 100) : null }));
  const missed = missedConcepts(attempts, 10);

  // Mock exams, PBQs, flashcards
  const exams = examTrend(state, w, ids);
  const benchmark = mockExamBenchmark(state);
  const pbqs = pbqTrend(state, w, ids);
  const pbqTable = pbqRows(pbqs);
  const reviews = flashcardReviews(state, w, ids);

  // Pace
  const pace = completionEstimate(state, now);

  // The question cards change places with the topic filter, so that each row of the grid stays full.
  // Each card has a key and they are rendered as one list, so a card keeps its own chart-or-table
  // choice when it moves; without keys the card that took its place inherited the choice.
  const mode: "all" | "domain" | "objective" = filter.objective !== ALL ? "objective" : filter.domain !== ALL ? "domain" : "all";
  const accuracyTable = (first: string, rows: typeof byDomain) => ({ head: [first, "Credit", "Answers", "Fully correct"], rows: rows.map((r) => [r.label, r.pct === null ? "no answers" : `${r.pct}%`, r.n, r.correct]) });
  const noAnswers = overall.n === 0 ? "No answers in this range and topic." : undefined;
  const domainCard = (
    <ChartCard key="domain" title="Accuracy by domain" scope={scoped()} table={accuracyTable("Domain", byDomain)} empty={noAnswers} testId="chart-accuracy-domain">
      <AccuracyColumns rows={byDomain} short={(r) => `${r.id}.0`} label="Column chart of accuracy in each of the five domains." />
    </ChartCard>
  );
  const difficultyCard = (
    <ChartCard key="difficulty" title="Accuracy by difficulty" scope={scoped()} table={accuracyTable("Difficulty", byDifficulty)} empty={noAnswers} testId="chart-accuracy-difficulty">
      <AccuracyColumns rows={byDifficulty} label="Column chart of accuracy by question difficulty." />
    </ChartCard>
  );
  const topicCard = (
    <ChartCard
      key="topic"
      className={mode === "domain" ? undefined : "lg:col-span-2"}
      title={mode === "objective" ? `Accuracy by concept in ${filter.objective}` : "Accuracy by objective"}
      description={
        mode === "objective"
          ? `Concepts are the topics the question bank files each question under.${byTopic.length > CONCEPT_ROWS ? ` The ${CONCEPT_ROWS} with the most answers are drawn; the table view lists all ${byTopic.length}.` : ""}`
          : undefined
      }
      scope={scoped()}
      table={accuracyTable(mode === "objective" ? "Concept" : "Objective", byTopic)}
      empty={noAnswers}
      testId="chart-accuracy-topic"
    >
      <AccuracyMeters rows={mode === "objective" ? byTopic.slice(0, CONCEPT_ROWS) : byTopic} columns={mode === "all" ? 2 : mode === "objective" ? 3 : 1} />
    </ChartCard>
  );
  const calibrationCard = (
    <ChartCard
      key="calibration"
      title="Confidence calibration"
      description="How often you were fully correct at each confidence level you marked."
      scope={scoped(`${calib.unmarked} of ${plural(overall.n, "answer")} had no confidence marked.`)}
      table={{ head: ["Confidence", "Fully correct", "Answers"], rows: calibRows.map((r) => [r.label, r.pct === null ? "no answers" : `${r.pct}%`, r.n]) }}
      empty={calibRows.every((r) => r.n === 0) ? "No answer in this range and topic has a confidence level marked." : undefined}
      testId="chart-calibration"
    >
      <AccuracyColumns rows={calibRows} short={(r) => r.label.replace(" confidence", "")} label="Column chart of the share fully correct at each confidence level." />
    </ChartCard>
  );
  const missedCard = (
    <ChartCard
      key="missed"
      className={mode === "objective" ? "lg:col-span-2" : undefined}
      title="Frequently missed concepts"
      description="The concepts with the most answers that were not fully correct."
      scope={scoped("The ten most missed are listed.")}
      empty={missed.length === 0 ? (overall.n === 0 ? "No answers in this range and topic." : "No missed answer in this range and topic.") : undefined}
      testId="chart-missed"
    >
      <MissedTable rows={missed} />
    </ChartCard>
  );

  const questionCards =
    mode === "all"
      ? [domainCard, difficultyCard, topicCard, calibrationCard, missedCard]
      : mode === "domain"
        ? [topicCard, difficultyCard, calibrationCard, missedCard]
        : [difficultyCard, calibrationCard, topicCard, missedCard];

  return (
    <div className="space-y-8">
      <PageHeader title="Analytics" description="Charts built only from your own recorded activity. Nothing here is estimated beyond the rules printed under each chart, and no figure predicts an exam score." />

      <div className="space-y-4">
        <Filters filter={filter} onChange={setFilter} summary={`${span}${topic ? `, ${topic}` : ", all topics"}. Each chart says under it which of these filters it follows.`} />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5" data-testid="analytics-stats">
          <StatTile testId="stat-time" label="Timed study" value={duration(totalMinutes)} detail={topic ? `share for ${topic}` : `over ${plural(w.dates.length, "day")}`} />
          <StatTile testId="stat-days" label="Planned days completed" value={daily.rate === null ? "none yet" : `${daily.rate}%`} detail={`${daily.completed} of ${plural(daily.planned, "planned day")}`} />
          <StatTile testId="stat-answers" label="Questions answered" value={String(overall.n)} detail={overall.pct === null ? "no answers" : `${overall.pct}% credit, ${overall.correct} fully correct`} />
          <StatTile testId="stat-reviews" label="Flashcard reviews" value={String(reviews.reviews)} detail={reviews.recallPct === null ? "no card seen before" : `${reviews.recallPct}% recalled of ${reviews.repeat} seen before`} />
          <StatTile
            testId="stat-assessments"
            label="Mock exams submitted"
            value={String(exams.length)}
            detail={`${exams.length ? `last one ${exams.at(-1)!.pct ?? 0}% fully correct; ` : ""}${plural(pbqs.length, "PBQ")} submitted`}
          />
        </div>
      </div>

      <WeeklyReportCard state={state} now={now} />

      <Section
        title="Study time and consistency"
        note="Time is what the study-day timer recorded. Practice from the Question Bank or the flashcards page outside a study day is not timed. The timer keeps time per study day, so a day's time is split evenly between the objectives that day teaches."
      >
        <ChartCard
          title="Study minutes per day"
          scope={scoped(topic ? "Only the share of each study day that falls to the chosen topic." : "")}
          table={{ head: ["Date", "Minutes"], rows: minutes.map((d) => [shortDay(d.date), d.minutes]) }}
          empty={totalMinutes === 0 ? "No timed study in this range and topic." : undefined}
          testId="chart-minutes"
        >
          <MinutesChart days={minutes} target={topic ? undefined : state.settings.minutesPerDay} />
        </ChartCard>

        <ChartCard
          title="Weekly consistency"
          description="Days with anything recorded against days your plan asked for, per week."
          scope={rangeOnly("Weeks run Monday to Sunday, and a week the range touches is shown whole, up to today. Planned days use your current study days in Settings. Not narrowed by topic.")}
          legend={
            <Legend
              items={[
                { name: "Planned days", color: QUIET },
                { name: "Days studied", color: SERIES_1 },
              ]}
            />
          }
          table={{
            head: ["Week of", "Planned days", "Days studied", "Study days completed", "Minutes"],
            rows: weeks.map((x) => [`${shortDay(x.weekStart)}${x.inProgress ? " (so far)" : ""}`, x.planned, x.studied, x.completed, x.minutes]),
          }}
          testId="chart-weeks"
        >
          <WeeksChart weeks={weeks} />
        </ChartCard>

        <ChartCard
          title="Daily completion"
          description={
            daily.rate === null
              ? "No planned day has passed in this range yet."
              : `A study day was completed on ${daily.completed} of ${plural(daily.planned, "planned day")}: ${daily.rate}%. Today is left out until its study day is done.`
          }
          scope={rangeOnly("Not narrowed by topic.")}
          table={{ head: ["Date", "Status", "Study days completed"], rows: daily.days.map((d) => [shortDay(d.date), dayStatusLabel(d.status), d.completedDays.length ? d.completedDays.map((n) => `Day ${n}`).join(", ") : ""]) }}
          testId="chart-daily"
        >
          <DayStrip days={daily.days} />
        </ChartCard>

        <ChartCard
          title={filter.objective !== ALL ? "Study time on this objective" : filter.domain !== ALL ? "Study time by objective" : "Study time by domain"}
          scope={scoped()}
          table={{ head: ["Topic", "Minutes"], rows: time.map((r) => [r.label, r.minutes]) }}
          empty={time.every((r) => r.minutes === 0) ? "No timed study in this range and topic." : undefined}
          testId="chart-time"
        >
          {time.length === 1 ? (
            <p className="text-sm text-text">
              <span className="text-2xl font-semibold tracking-tight">{duration(time[0].minutes)}</span> <span className="text-muted">on study days that teach {time[0].label}.</span>
            </p>
          ) : (
            <TimeBars rows={time} />
          )}
        </ChartCard>
      </Section>

      <Section title="Mastery" note="Mastery is an estimate of where each objective stands today, so the date range does not apply to these two.">
        <ChartCard title="Domain mastery" description="0 at the centre, 100 at the rim, a ring every 25. A domain with no scored objective sits at the centre." scope="Shows today, all five domains." testId="chart-radar">
          <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <MasteryRadar domains={domains} />
            <ul className="space-y-2 text-xs" data-testid="radar-list">
              {domains.map((d) => (
                <li key={d.domainId} className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 text-text">
                    {d.domainId}.0 {d.name}
                  </span>
                  <span className="shrink-0 tabular-nums text-muted">{d.score === null ? "no score yet" : `${d.score}% (${d.covered} of ${d.total} scored)`}</span>
                </li>
              ))}
            </ul>
          </div>
        </ChartCard>

        <ChartCard
          title="Objective mastery"
          description="One cell per objective, one row per domain. A stronger color is a higher mastery score."
          scope={`Shows today${topic ? `, ${topic}` : ", all objectives"}.`}
          table={{ head: ["Objective", "Level", "Mastery", "Different questions"], rows: cells.map((c) => [`${c.objectiveId} ${c.title}`, MASTERY_LABEL[c.level], c.score === null ? "no score yet" : `${c.score}%`, c.distinctQuestions]) }}
          testId="chart-heatmap"
        >
          <MasteryHeatmap cells={cells} />
        </ChartCard>
      </Section>

      <Section
        title="Question accuracy"
        note="Every answer counts here: lesson checks, quizzes, study days, the diagnostic and submitted mock exams. Accuracy is credit earned, so a half-right multiple-response answer counts as half. Day 3's prerequisite questions are on no exam objective and are left out."
      >
        {questionCards}
      </Section>

      <Section title="Mock exams and performance-based questions">
        <ChartCard
          title="Practice exam scores"
          description={`The share of questions fully correct on each submitted mock exam${topic ? `, counting only questions on ${topic}` : ""}. A raw percentage, not CompTIA's scaled score: the two cannot be converted.`}
          scope={scoped(topic ? "" : `The line at ${benchmark.threshold}% is the readiness benchmark for first sittings.`)}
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
            rows: exams.map((p) => [`#${p.n} ${p.title}`, shortDay(p.date), p.pct === null ? "none on this topic" : `${p.pct}% (${p.correct})`, p.total, p.firstSitting ? "First" : "Repeat"]),
          }}
          empty={exams.length === 0 ? "No mock exam submitted in this range. The first is on Day 52; all five are on the Practice Exams page." : undefined}
          testId="chart-exams"
        >
          <ExamTrendChart points={exams} benchmark={topic ? undefined : benchmark.threshold} />
        </ChartCard>

        <ChartCard
          title="Performance-based question results"
          description="Share of points earned on each PBQ you submitted, in order. None of this feeds the question accuracy charts."
          scope={scoped(topic ? "PBQs that exercise the chosen topic." : "")}
          legend={
            <Legend
              items={[
                { name: "Exam mode", color: SERIES_1, mark: "line" },
                { name: "Guided practice", color: SERIES_2, mark: "line" },
              ]}
            />
          }
          table={{ head: ["#", "PBQ", "Date", "Mode", "Points earned", "Attempt"], rows: pbqTable.map((r) => [r.n, r.title, shortDay(r.date), r.exam !== null ? "Exam" : "Guided", `${r.exam ?? r.guided}%`, r.first ? "First" : "Repeat"]) }}
          empty={pbqs.length === 0 ? "No PBQ submitted in this range and topic. The first PBQ set is on Day 11, and the PBQ page has more." : undefined}
          testId="pbq-trend"
        >
          <PbqChart outcomes={pbqs} />
        </ChartCard>
      </Section>

      <Section
        title="Flashcards"
        note={topic ? "With a topic chosen, only the course's cards on that topic are counted." : "With no topic chosen, your own cards and the Day 3 prerequisite cards are counted too."}
      >
        <ChartCard
          title="Flashcard reviews per day"
          scope={scoped()}
          table={{ head: ["Date", "Reviews", "Of cards seen before"], rows: reviews.days.map((d) => [shortDay(d.date), d.reviews, d.repeat]) }}
          empty={reviews.reviews === 0 ? "No flashcard review in this range and topic." : undefined}
          testId="chart-reviews"
        >
          <ReviewsChart days={reviews.days} />
        </ChartCard>

        <ChartCard
          title="Flashcard retention"
          description="The share of cards you recalled (any rating but Again), counting only cards you had seen before: a card's first review tests nothing."
          scope={scoped(`The line at ${REPORT_RULES.recallPct}% is the readiness benchmark.`)}
          table={{ head: ["Date", "Recalled", "Cards seen before"], rows: reviews.days.filter((d) => d.repeat > 0).map((d) => [shortDay(d.date), `${d.recallPct}% (${d.recalled})`, d.repeat]) }}
          empty={reviews.repeat === 0 ? "No card you had seen before was reviewed in this range and topic." : undefined}
          testId="chart-recall"
        >
          <RecallChart days={reviews.days} benchmark={REPORT_RULES.recallPct} />
        </ChartCard>
      </Section>

      <Section title="Pace" note="When the 60 study days will be done. These two follow no filter: they describe the whole plan.">
        <ChartCard title="Estimated completion date" testId="chart-pace" className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatTile label="Study days completed" value={`${pace.completedDays} of ${pace.totalDays}`} detail={pace.remainingDays ? `${pace.remainingDays} to go` : "all done"} testId="pace-done" />
            <StatTile
              label={pace.remainingDays ? "Last study day on the current plan" : "Last study day completed"}
              value={pace.plan.date ? longDate(pace.plan.date) : "not scheduled"}
              detail={
                pace.plan.daysBeforeExam === null
                  ? undefined
                  : pace.plan.daysBeforeExam >= 0
                    ? `${plural(pace.plan.daysBeforeExam, "day")} before your exam on ${longDate(pace.examDate)}`
                    : `${plural(-pace.plan.daysBeforeExam, "day")} after your exam on ${longDate(pace.examDate)}`
              }
              testId="pace-plan"
            />
            <StatTile
              label={`At your pace over the last ${PACE_WINDOW_DAYS} days`}
              value={pace.remainingDays === 0 ? "done" : pace.pace.date ? longDate(pace.pace.date) : "no pace yet"}
              detail={
                pace.remainingDays === 0
                  ? undefined
                  : pace.pace.date
                    ? `${plural(pace.pace.completedInWindow, "study day")} in ${PACE_WINDOW_DAYS} days, ${pace.pace.perWeek} a week: ${
                        pace.pace.daysBeforeExam! >= 0 ? `${plural(pace.pace.daysBeforeExam!, "day")} before your exam` : `${plural(-pace.pace.daysBeforeExam!, "day")} after your exam`
                      }`
                    : `No study day completed in the last ${PACE_WINDOW_DAYS} days, so there is no pace to carry forward.`
              }
              testId="pace-projection"
            />
          </div>
          <p className="mt-3 text-sm text-muted" data-testid="pace-message">
            {pace.plan.message}
          </p>
          <p className="mt-2 text-[11px] text-muted">
            The plan date is where the schedule puts the last study day still to do. The pace date carries forward the number of study days you completed in the last {PACE_WINDOW_DAYS} days at the same rate. Neither is a
            prediction of exam readiness.
          </p>
        </ChartCard>
      </Section>
    </div>
  );
}
