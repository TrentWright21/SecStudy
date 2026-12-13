"use client";
/** The weekly progress report: figures for one week and the sentences lib/analytics/weekly-report.ts chose from them. */
import { useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { REPORT_RULES, reportText, shortDay, weeklyReport, type ReportLine } from "@/lib/analytics/weekly-report";
import type { AppState } from "@/lib/state/types";
import { Card, CardBody, cn } from "@/components/ui";
import { duration } from "./chart-kit";

function Lines({ title, lines, none, testId }: { title: string; lines: ReportLine[]; none: string; testId: string }) {
  return (
    <section aria-label={title} data-testid={testId}>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">{title}</h3>
      {lines.length ? (
        <ul className="mt-2 space-y-2 text-sm text-text">
          {lines.map((l) => (
            <li key={l.text} className="leading-snug">
              {l.text}
              {l.link && (
                <>
                  {" "}
                  <Link href={l.link.href} className="whitespace-nowrap text-accent hover:underline">
                    {l.link.label}
                  </Link>
                </>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted">{none}</p>
      )}
    </section>
  );
}

export function WeeklyReportCard({ state, now }: { state: AppState; now: Date }) {
  const [weeksBack, setWeeksBack] = useState(0);
  const [copied, setCopied] = useState(false);
  const r = weeklyReport(state, now, weeksBack);
  const f = r.figures;
  const figures: { label: string; value: string; detail: string }[] = [
    { label: "Timed study", value: duration(f.minutes), detail: `${duration(f.plannedMinutes)} planned${r.inProgress ? " so far" : ""}` },
    { label: "Study days completed", value: String(f.daysCompleted.length), detail: `${f.plannedDates} planned${r.inProgress ? " so far" : ""}` },
    { label: "Questions answered", value: String(f.answers), detail: f.accuracyPct === null ? "no answers" : `${f.accuracyPct}% credit` },
    { label: "Flashcard reviews", value: String(f.reviews), detail: f.recallPct === null ? "no card seen before" : `${f.recallPct}% recalled of ${f.repeatReviews}` },
  ];
  if (f.exams.length) figures.push({ label: "Mock exams", value: String(f.exams.length), detail: f.exams.map((e) => `${e.pct ?? 0}% fully correct`).join(", ") });
  if (f.pbqs) figures.push({ label: "PBQs submitted", value: String(f.pbqs), detail: `${f.pbqAveragePct ?? 0}% of points on average` });

  async function copy() {
    try {
      await navigator.clipboard.writeText(reportText(r));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Card data-testid="weekly-report">
      {/* Its own header: on a phone the week switch drops under the title instead of squeezing it. */}
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-4">
        <div className="min-w-[14rem] flex-1">
          <h2 className="text-sm font-semibold text-text">Weekly progress report</h2>
          <p className="mt-0.5 text-xs text-muted">
            {shortDay(r.weekStart)} to {shortDay(r.weekEnd)}
            {r.inProgress ? `, in progress: counted through ${shortDay(r.through)}` : ""}. Written by fixed rules from your record, not by the AI tutor.
          </p>
        </div>
        {
          <div className="flex shrink-0 flex-wrap gap-2">
            <div role="group" aria-label="Week" className="inline-flex overflow-hidden rounded-md border border-border text-[11px] font-medium">
              {[
                { back: 0, label: "This week" },
                { back: 1, label: "Last week" },
              ].map((o) => (
                <button
                  key={o.back}
                  type="button"
                  aria-pressed={weeksBack === o.back}
                  onClick={() => setWeeksBack(o.back)}
                  className={cn("px-2.5 py-1", weeksBack === o.back ? "bg-accent-solid text-accent-fg" : "text-muted hover:bg-surface-2 hover:text-text")}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={copy} className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] font-medium text-muted hover:bg-surface-2 hover:text-text">
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
              {copied ? "Copied" : "Copy as text"}
            </button>
          </div>
        }
      </div>
      <CardBody>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4" data-testid="report-figures">
          {figures.map((x) => (
            <div key={x.label}>
              <dt className="text-xs text-muted">{x.label}</dt>
              <dd className="mt-0.5 text-lg font-semibold tracking-tight text-text">{x.value}</dd>
              <dd className="text-xs text-muted">{x.detail}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 grid gap-6 border-t border-border pt-4 md:grid-cols-2">
          <Lines title="Achievements" lines={r.achievements} none={r.empty ? "Nothing recorded in this week." : "None of the report's achievement rules was met this week."} testId="report-achievements" />
          <Lines title="Missed goals" lines={r.missedGoals} none={f.plannedDates ? "None. Every goal the plan set for this week was met." : "No planned day has passed in this week yet."} testId="report-missed" />
          <Lines
            title="Weak areas"
            lines={r.weakAreas}
            none={`No objective had ${REPORT_RULES.weakMinAnswers} or more answers under ${REPORT_RULES.weakBelowPct}% credit this week.`}
            testId="report-weak"
          />
          <Lines title="Recommended adjustments" lines={r.adjustments} none="None." testId="report-adjustments" />
        </div>
        <p className="mt-4 text-[11px] text-muted">
          Rules: a week runs Monday to Sunday. A planned day is one of your study days in Settings, from your start date on. A weak area is an objective with {REPORT_RULES.weakMinAnswers}{" "}
          or more answers in the week and under {REPORT_RULES.weakBelowPct}% credit. Accuracy counts as an achievement from {REPORT_RULES.accuracyMinAnswers} answers at {REPORT_RULES.accuracyPct}%, recall from{" "}
          {REPORT_RULES.recallMinReviews} repeat reviews at {REPORT_RULES.recallPct}%.
        </p>
      </CardBody>
    </Card>
  );
}
