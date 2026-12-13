"use client";
/** The Analytics views drawn in plain HTML: bar lists, the objective heatmap and the day-by-day strip. */
import { useState } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { MASTERY_STEP_LABELS, type AccuracyRow, type DayRow, type DayStatus, type MasteryCell, type MissedConcept, type TimeRow } from "@/lib/analytics/analytics";
import { shortDay } from "@/lib/analytics/weekly-report";
import { BLUEPRINT } from "@/lib/content";
import { MASTERY_LABEL } from "@/lib/mastery/mastery";
import { formatDate, localDate, weekday } from "@/lib/scheduling/dates";
import { cn } from "@/components/ui";
import { SERIES_1, duration } from "./chart-kit";

const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

/** Horizontal bars on one baseline, one row per topic, each with its value at the end. */
export function TimeBars({ rows }: { rows: TimeRow[] }) {
  const max = Math.max(1, ...rows.map((r) => r.minutes));
  return (
    <ul className="space-y-2.5" data-testid="time-bars">
      {rows.map((r) => (
        <li key={r.id} className="text-xs">
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate text-text" title={r.label}>
              {r.label}
            </span>
            <span className="shrink-0 tabular-nums text-muted">{duration(r.minutes)}</span>
          </div>
          <div className="mt-1 h-2">{r.minutes > 0 && <div className="h-full rounded-r-[4px]" style={{ width: `${Math.max(1, (r.minutes / max) * 100)}%`, background: SERIES_1 }} />}</div>
        </li>
      ))}
    </ul>
  );
}

/**
 * One meter per row, each against 100%. The track is a faint step of the
 * bar's own color; a row with no answers shows an empty track and says so.
 */
export function AccuracyMeters({ rows, columns = 1 }: { rows: AccuracyRow[]; columns?: 1 | 2 | 3 }) {
  return (
    <ul className={cn("gap-x-8", columns >= 2 && "sm:columns-2", columns === 3 && "xl:columns-3")} data-testid="accuracy-meters">
      {rows.map((r) => (
        <li key={r.id} className="mb-2.5 break-inside-avoid text-xs">
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate text-text" title={r.label}>
              {r.label}
            </span>
            <span className="shrink-0 tabular-nums text-muted">{r.pct === null ? "no answers" : `${r.pct}% of ${r.n}`}</span>
          </div>
          <div
            className="mt-1 h-2 overflow-hidden rounded-full"
            style={{ background: "color-mix(in srgb, var(--chart-1) 16%, transparent)" }}
            role="meter"
            aria-label={r.label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={r.pct ?? 0}
            aria-valuetext={r.pct === null ? "no answers" : `${r.pct}% credit over ${plural(r.n, "answer")}`}
          >
            {r.pct !== null && r.pct > 0 && <div className="h-full rounded-full" style={{ width: `${r.pct}%`, background: SERIES_1 }} />}
          </div>
        </li>
      ))}
    </ul>
  );
}

function cellText(c: MasteryCell): string {
  const score = c.score === null ? "no score yet" : `mastery ${c.score}%`;
  return `${c.objectiveId} ${c.title}: ${MASTERY_LABEL[c.level]}, ${score}, ${plural(c.distinctQuestions, "different question")} answered.`;
}

/**
 * Mastery of every objective as a grid: one row per domain, one cell per
 * objective, darker (lighter in dark mode) for a higher score. A cell with no
 * score is neutral. Pointing at or tabbing to a cell prints its details below.
 */
export function MasteryHeatmap({ cells }: { cells: MasteryCell[] }) {
  const [active, setActive] = useState<MasteryCell | null>(null);
  const domains = BLUEPRINT.domains.filter((d) => cells.some((c) => c.domainId === d.id));
  return (
    <div data-testid="mastery-heatmap">
      <div className="space-y-2">
        {domains.map((d) => (
          <div key={d.id} className="flex items-start gap-3">
            <span className="w-8 shrink-0 pt-2 text-xs tabular-nums text-muted" title={d.name}>
              {d.id}.0
            </span>
            <ul className="flex flex-wrap gap-[2px]" aria-label={`Domain ${d.id}.0 ${d.name}`}>
              {cells
                .filter((c) => c.domainId === d.id)
                .map((c) => (
                  <li key={c.objectiveId}>
                    <Link
                      href={`/objectives#obj-${c.objectiveId}`}
                      aria-label={cellText(c)}
                      data-step={c.step}
                      onMouseEnter={() => setActive(c)}
                      onFocus={() => setActive(c)}
                      className={cn(
                        "relative flex h-9 w-11 items-center justify-center rounded-[4px] text-xs font-semibold tabular-nums hover:brightness-110",
                        c.step === 0 && "border border-border bg-surface-2 font-normal text-muted",
                      )}
                      style={c.step ? { background: `var(--seq-${c.step})`, color: `var(--seq-ink-${c.step})` } : undefined}
                    >
                      {c.objectiveId}
                      {c.level === "review-needed" && <RotateCcw aria-hidden className="absolute right-0.5 top-0.5 h-2.5 w-2.5" />}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-3 min-h-8 text-xs text-muted" aria-live="polite" data-testid="heatmap-readout">
        {active ? cellText(active) : "Point at a cell, or tab to it, for the objective's details. A cell opens the objective."}
      </p>
      <ul className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted" aria-label="Color scale">
        {MASTERY_STEP_LABELS.map((label, step) => (
          <li key={label} className="inline-flex items-center gap-1.5">
            <span aria-hidden className={cn("h-3 w-3 rounded-[3px]", step === 0 && "border border-border bg-surface-2")} style={step ? { background: `var(--seq-${step})` } : undefined} />
            {label}
          </li>
        ))}
        <li className="inline-flex items-center gap-1.5">
          <RotateCcw aria-hidden className="h-3 w-3" />
          Review needed
        </li>
      </ul>
    </div>
  );
}

const STATUS_LABEL: Record<DayStatus, string> = {
  completed: "Study day completed",
  studied: "Studied, no study day completed",
  missed: "Planned, nothing recorded",
  pending: "Today, not completed yet",
  extra: "Studied on a day off",
  rest: "Day off",
};
const STATUS_ORDER: DayStatus[] = ["completed", "studied", "missed", "pending", "extra", "rest"];

/** How a date's cell is drawn. Each status differs by shape as well as color, so none rests on color alone. */
function Swatch({ status, className }: { status: DayStatus; className?: string }) {
  const base = cn("inline-block h-3.5 w-3.5 rounded-[3px]", className);
  if (status === "completed") return <span aria-hidden className={base} style={{ background: SERIES_1 }} />;
  if (status === "studied") return <span aria-hidden className={base} style={{ background: `linear-gradient(135deg, ${SERIES_1} 50%, color-mix(in srgb, var(--chart-1) 22%, transparent) 50%)` }} />;
  if (status === "missed") return <span aria-hidden className={cn(base, "border-[1.5px] border-muted")} />;
  if (status === "pending") return <span aria-hidden className={cn(base, "border-[1.5px] border-dashed")} style={{ borderColor: SERIES_1 }} />;
  if (status === "extra")
    return (
      <span aria-hidden className={cn(base, "flex items-center justify-center bg-surface-2")}>
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: SERIES_1 }} />
      </span>
    );
  return <span aria-hidden className={cn(base, "bg-surface-2")} />;
}

export function dayText(d: DayRow): string {
  const days = d.completedDays.length ? ` (Day ${d.completedDays.join(", ")})` : "";
  return `${shortDay(d.date)}: ${STATUS_LABEL[d.status]}${days}.`;
}

/**
 * Every date in the range as a small square, one column per week with Monday
 * at the top. The table view lists the same dates; pointing at a square
 * prints its date and status below.
 */
export function DayStrip({ days }: { days: DayRow[] }) {
  const [active, setActive] = useState<DayRow | null>(null);
  const weeks: (DayRow | null)[][] = [];
  for (const d of days) {
    const row = (weekday(d.date) + 6) % 7;
    if (row === 0 || weeks.length === 0) weeks.push(Array.from({ length: 7 }, () => null));
    weeks.at(-1)![row] = d;
  }
  const present = new Set(days.map((d) => d.status));
  // A month's name stands over the first column that starts in it, as long as the next name is at least three columns on.
  const month = (week: (DayRow | null)[]) => formatDate(week.find((d) => d !== null)!.date, { month: "short" });
  const monthLabels = weeks.map((week, i) => (i === 0 || month(week) !== month(weeks[i - 1]) ? month(week) : ""));
  for (let i = 0, last = -3; i < monthLabels.length; i++) {
    if (!monthLabels[i]) continue;
    if (i - last < 3) monthLabels[last] = "";
    last = i;
  }
  return (
    <div data-testid="day-strip">
      <div className="flex gap-2 overflow-x-auto pb-1" role="img" aria-label="Grid of dates showing which planned days were completed. The table view lists every date.">
        <div className="flex shrink-0 flex-col gap-[3px] pt-5 text-[10px] leading-[14px] text-muted" aria-hidden>
          {["Mon", "", "Wed", "", "Fri", "", "Sun"].map((l, i) => (
            <span key={i} className="h-3.5">
              {l}
            </span>
          ))}
        </div>
        {weeks.map((week, i) => {
          const first = week.find((d) => d !== null)!;
          return (
            <div key={first.date} className="flex shrink-0 flex-col gap-[3px]">
              <span className="h-4 w-3.5 whitespace-nowrap text-[10px] text-muted">{monthLabels[i]}</span>
              {week.map((d, row) =>
                d ? (
                  <span key={d.date} data-status={d.status} onMouseEnter={() => setActive(d)} className="block h-3.5 w-3.5">
                    <Swatch status={d.status} className="block" />
                  </span>
                ) : (
                  <span key={row} className="block h-3.5 w-3.5" />
                ),
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-2 min-h-4 text-xs text-muted" data-testid="day-readout">
        {active ? dayText(active) : "Point at a square for its date."}
      </p>
      <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted" aria-label="Key">
        {STATUS_ORDER.filter((s) => present.has(s)).map((s) => (
          <li key={s} className="inline-flex items-center gap-1.5">
            <Swatch status={s} />
            {STATUS_LABEL[s]}
          </li>
        ))}
      </ul>
    </div>
  );
}

export const dayStatusLabel = (s: DayStatus) => STATUS_LABEL[s];

/** The concepts missed most often, with a link to practice the objective's missed questions. */
export function MissedTable({ rows }: { rows: MissedConcept[] }) {
  return (
    <div className="relative overflow-x-auto" data-testid="missed-concepts" role="region" aria-label="Concepts missed most often, table" tabIndex={0}>
      <table className="w-full text-left text-xs">
        <thead className="text-muted">
          <tr>
            <th scope="col" className="py-1.5 pr-3 font-medium">
              Concept
            </th>
            <th scope="col" className="px-3 py-1.5 font-medium">
              Objective
            </th>
            <th scope="col" className="px-3 py-1.5 text-right font-medium">
              Missed
            </th>
            <th scope="col" className="px-3 py-1.5 text-right font-medium">
              Answers
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-1.5 text-right font-medium">
              Last missed
            </th>
            <th scope="col" className="py-1.5 pl-3 font-medium">
              <span className="sr-only">Practice</span>
            </th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map((c) => (
            <tr key={`${c.objectiveId}|${c.topic}`} className="border-t border-border">
              <th scope="row" className="py-1.5 pr-3 font-normal text-text">
                {c.topic}
              </th>
              <td className="px-3 py-1.5 text-muted">{c.objectiveId}</td>
              <td className="px-3 py-1.5 text-right text-text">{c.misses}</td>
              <td className="px-3 py-1.5 text-right text-muted">{c.attempts}</td>
              <td className="whitespace-nowrap px-3 py-1.5 text-right text-muted">{formatDate(localDate(c.lastMissedAt))}</td>
              <td className="py-1.5 pl-3 text-right">
                <Link href={`/questions?objective=${c.objectiveId}&show=missed`} className="whitespace-nowrap text-accent hover:underline">
                  Practice<span className="sr-only"> missed questions on {c.objectiveId}</span>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
