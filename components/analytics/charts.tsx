"use client";
/** The Analytics charts drawn with Recharts. Each takes rows from lib/analytics and draws them; none computes a figure of its own. */
import { Bar, BarChart, CartesianGrid, Line, LineChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { AccuracyRow, DayMinutes, DomainMastery, ExamPoint, ReviewDay, WeekRow } from "@/lib/analytics/analytics";
import { shortDay } from "@/lib/analytics/weekly-report";
import type { PbqOutcome } from "@/lib/pbq/stats";
import type { WeekAccuracy } from "@/lib/readiness/readiness";
import { PBQ_BY_ID } from "@/lib/content";
import { formatDate, localDate } from "@/lib/scheduling/dates";
import { ChartTip, QUIET, REFERENCE_GUTTER, SERIES_1, SERIES_2, axisStyle, baselineStyle, crosshair, dotStyle, duration, gridStyle, hoverBand, referenceLabel, referenceStyle } from "./chart-kit";

const margin = { top: 12, right: 8, bottom: 0, left: 0 };
const pctTick = (v: number) => `${v}%`;
const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

/** Timed study per date. `target` draws the planned minutes a day as a reference line. */
export function MinutesChart({ days, target }: { days: DayMinutes[]; target?: number }) {
  const rows = days.map((d) => ({ ...d, label: formatDate(d.date) }));
  return (
    <div className="h-56" role="img" aria-label="Column chart of timed study minutes per date. The table view has the same numbers.">
      <ResponsiveContainer>
        <BarChart data={rows} margin={target === undefined ? margin : { ...margin, right: REFERENCE_GUTTER }}>
          <CartesianGrid {...gridStyle} />
          <XAxis dataKey="label" {...baselineStyle} interval="preserveStartEnd" minTickGap={28} />
          <YAxis {...axisStyle} width={34} allowDecimals={false} />
          <Tooltip cursor={hoverBand} isAnimationActive={false} content={<ChartTip<DayMinutes> render={(d) => ({ title: shortDay(d.date), rows: [{ value: duration(d.minutes), name: "timed study", color: SERIES_1 }] })} />} />
          {target !== undefined && <ReferenceLine y={target} {...referenceStyle} ifOverflow="extendDomain" label={referenceLabel(`Planned ${target} min`)} />}
          <Bar dataKey="minutes" fill={SERIES_1} radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Per week: dates the plan asked for (gray, as context) against dates with anything recorded. */
export function WeeksChart({ weeks }: { weeks: WeekRow[] }) {
  const rows = weeks.map((w) => ({ ...w, label: formatDate(w.weekStart) }));
  return (
    <div className="h-56" role="img" aria-label="Column chart of planned days and days studied per week. The table view has the same numbers.">
      <ResponsiveContainer>
        <BarChart data={rows} margin={margin} barGap={2}>
          <CartesianGrid {...gridStyle} />
          <XAxis dataKey="label" {...baselineStyle} interval="preserveStartEnd" minTickGap={28} />
          <YAxis {...axisStyle} width={34} allowDecimals={false} domain={[0, 7]} ticks={[0, 1, 2, 3, 4, 5, 6, 7]} />
          <Tooltip
            cursor={hoverBand}
            isAnimationActive={false}
            content={
              <ChartTip<WeekRow>
                render={(w) => ({
                  title: `Week of ${shortDay(w.weekStart)}${w.inProgress ? " (so far)" : ""}`,
                  rows: [
                    { value: plural(w.studied, "day"), name: "studied", color: SERIES_1 },
                    { value: plural(w.planned, "day"), name: "planned", color: QUIET },
                  ],
                  note: `${plural(w.completed, "study day")} completed, ${duration(w.minutes)} on the timer.`,
                })}
              />
            }
          />
          <Bar dataKey="planned" fill={QUIET} radius={[4, 4, 0, 0]} maxBarSize={18} isAnimationActive={false} />
          <Bar dataKey="studied" fill={SERIES_1} radius={[4, 4, 0, 0]} maxBarSize={18} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Accuracy for a handful of named groups (domains, difficulty levels, confidence levels). A group with no answers draws no bar. */
export function AccuracyColumns({ rows, short, label }: { rows: AccuracyRow[]; short?: (r: AccuracyRow) => string; label: string }) {
  const data = rows.map((r) => ({ ...r, tick: short ? short(r) : r.label }));
  return (
    <div className="h-56" role="img" aria-label={`${label} The table view has the same numbers.`}>
      <ResponsiveContainer>
        <BarChart data={data} margin={margin}>
          <CartesianGrid {...gridStyle} />
          <XAxis dataKey="tick" {...baselineStyle} interval={0} />
          <YAxis {...axisStyle} width={38} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={pctTick} />
          <Tooltip
            cursor={hoverBand}
            isAnimationActive={false}
            content={
              <ChartTip<AccuracyRow>
                render={(r) => ({
                  title: r.label,
                  rows: r.n ? [{ value: `${r.pct}%`, name: "credit earned", color: SERIES_1 }] : [],
                  note: r.n ? `${r.correct} of ${plural(r.n, "answer")} fully correct.` : "No answers here.",
                })}
              />
            }
          />
          <Bar dataKey="pct" fill={SERIES_1} radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Mastery by domain as a radar: five spokes, 0 at the centre and 100 at the rim. A domain with no score sits at the centre. */
export function MasteryRadar({ domains }: { domains: DomainMastery[] }) {
  const rows = domains.map((d) => ({ ...d, axis: `${d.domainId}.0`, value: d.score ?? 0 }));
  return (
    <div className="h-64" role="img" aria-label="Radar chart of mastery by domain. The list beside it has the same numbers.">
      <ResponsiveContainer>
        <RadarChart data={rows} outerRadius="72%">
          <PolarGrid stroke="var(--border)" />
          <PolarAngleAxis dataKey="axis" tick={{ fill: "var(--muted)", fontSize: 12 }} />
          <PolarRadiusAxis domain={[0, 100]} tickCount={5} tick={false} axisLine={false} />
          <Tooltip
            isAnimationActive={false}
            content={
              <ChartTip<DomainMastery>
                render={(d) => ({
                  title: `${d.domainId}.0 ${d.name}`,
                  rows: d.score === null ? [] : [{ value: `${d.score}%`, name: "mastery", color: SERIES_1 }],
                  note: d.score === null ? "No objective scored yet." : `${d.covered} of ${plural(d.total, "objective")} scored.`,
                })}
              />
            }
          />
          <Radar dataKey="value" stroke={SERIES_1} strokeWidth={2} fill={SERIES_1} fillOpacity={0.1} dot={dotStyle(SERIES_1)} isAnimationActive={false} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

interface DotProps {
  cx?: number;
  cy?: number;
  index?: number;
}

/** Mock exam results in order. A filled dot is the first sitting of a form; a ring is a repeat, whose questions had been seen. */
export function ExamTrendChart({ points, benchmark }: { points: ExamPoint[]; benchmark?: number }) {
  const rows = points.map((p) => ({ ...p, label: `#${p.n} ${formatDate(p.date)}` }));
  return (
    <div className="h-56" role="img" aria-label="Line chart of the share of questions fully correct on each mock exam. The table view has the same numbers.">
      <ResponsiveContainer>
        <LineChart data={rows} margin={{ ...margin, right: benchmark === undefined ? 16 : REFERENCE_GUTTER, left: 4 }}>
          <CartesianGrid {...gridStyle} />
          <XAxis dataKey="label" {...baselineStyle} interval="preserveStartEnd" minTickGap={16} padding={{ left: 16, right: 16 }} />
          <YAxis {...axisStyle} width={38} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={pctTick} />
          <Tooltip
            cursor={crosshair}
            isAnimationActive={false}
            content={
              <ChartTip<ExamPoint>
                render={(p) => ({
                  title: `${p.title}, ${shortDay(p.date)}`,
                  rows: p.pct === null ? [] : [{ value: `${p.pct}%`, name: "fully correct", color: SERIES_1 }],
                  note: `${p.total ? `${p.correct} of ${plural(p.total, "question")}. ` : "No question on this topic. "}${p.firstSitting ? "First sitting of this form." : "A repeat: these questions had been seen."}`,
                })}
              />
            }
          />
          {benchmark !== undefined && <ReferenceLine y={benchmark} {...referenceStyle} label={referenceLabel(`Benchmark ${benchmark}%`)} />}
          <Line
            dataKey="pct"
            stroke={SERIES_1}
            strokeWidth={2}
            connectNulls
            isAnimationActive={false}
            activeDot={{ r: 5, fill: SERIES_1, stroke: "var(--surface)", strokeWidth: 2 }}
            dot={(p: DotProps) => {
              const row = p.index === undefined ? undefined : rows[p.index];
              if (!row || row.pct === null || p.cx === undefined || p.cy === undefined) return <g key={p.index} />;
              return row.firstSitting ? (
                <circle key={p.index} cx={p.cx} cy={p.cy} r={4} fill={SERIES_1} stroke="var(--surface)" strokeWidth={2} />
              ) : (
                <circle key={p.index} cx={p.cx} cy={p.cy} r={4} fill="var(--surface)" stroke={SERIES_1} strokeWidth={2} />
              );
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

interface PbqRow {
  n: number;
  exam: number | null;
  guided: number | null;
  title: string;
  date: string;
  first: boolean;
}

export function pbqRows(outcomes: PbqOutcome[]): PbqRow[] {
  return outcomes.map((o, i) => {
    const pct = Math.round(o.fraction * 100);
    return { n: i + 1, exam: o.mode === "exam" ? pct : null, guided: o.mode === "guided" ? pct : null, title: PBQ_BY_ID.get(o.pbqId)?.title ?? o.pbqId, date: localDate(o.submittedAt), first: o.first };
  });
}

/** Share of points earned on each PBQ submitted, in order. Exam mode and guided practice are two series. */
export function PbqChart({ outcomes }: { outcomes: PbqOutcome[] }) {
  const rows = pbqRows(outcomes);
  return (
    <div className="h-56" role="img" aria-label="Line chart of the share of points earned on each performance-based question, in order. The table view has the same numbers.">
      <ResponsiveContainer>
        <LineChart data={rows} margin={{ ...margin, right: 16, left: 4 }}>
          <CartesianGrid {...gridStyle} />
          <XAxis dataKey="n" {...baselineStyle} allowDecimals={false} interval="preserveStartEnd" minTickGap={16} padding={{ left: 16, right: 16 }} />
          <YAxis {...axisStyle} width={38} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={pctTick} />
          <Tooltip
            cursor={crosshair}
            isAnimationActive={false}
            content={
              <ChartTip<PbqRow>
                render={(d) => ({
                  title: `${d.title}, ${shortDay(d.date)}`,
                  rows: [d.exam !== null ? { value: `${d.exam}%`, name: "of points, exam mode", color: SERIES_1 } : { value: `${d.guided}%`, name: "of points, guided practice", color: SERIES_2 }],
                  note: d.first ? "First attempt at this PBQ." : "A repeat: the solution had been seen.",
                })}
              />
            }
          />
          <Line dataKey="exam" stroke={SERIES_1} strokeWidth={2} connectNulls isAnimationActive={false} dot={dotStyle(SERIES_1)} />
          <Line dataKey="guided" stroke={SERIES_2} strokeWidth={2} connectNulls isAnimationActive={false} dot={dotStyle(SERIES_2)} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Flashcard reviews per date. */
export function ReviewsChart({ days }: { days: ReviewDay[] }) {
  const rows = days.map((d) => ({ ...d, label: formatDate(d.date) }));
  return (
    <div className="h-56" role="img" aria-label="Column chart of flashcard reviews per date. The table view has the same numbers.">
      <ResponsiveContainer>
        <BarChart data={rows} margin={margin}>
          <CartesianGrid {...gridStyle} />
          <XAxis dataKey="label" {...baselineStyle} interval="preserveStartEnd" minTickGap={28} />
          <YAxis {...axisStyle} width={34} allowDecimals={false} />
          <Tooltip
            cursor={hoverBand}
            isAnimationActive={false}
            content={<ChartTip<ReviewDay> render={(d) => ({ title: shortDay(d.date), rows: [{ value: String(d.reviews), name: d.reviews === 1 ? "review" : "reviews", color: SERIES_1 }], note: `${d.repeat} of cards seen before.` })} />}
          />
          <Bar dataKey="reviews" fill={SERIES_1} radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Share recalled per date, on its own scale: only cards that had been seen before can test recall. */
export function RecallChart({ days, benchmark }: { days: ReviewDay[]; benchmark: number }) {
  const rows = days.map((d) => ({ ...d, label: formatDate(d.date) }));
  return (
    <div className="h-56" role="img" aria-label="Line chart of the share of flashcards recalled per date. The table view has the same numbers.">
      <ResponsiveContainer>
        <LineChart data={rows} margin={{ ...margin, right: REFERENCE_GUTTER, left: 4 }}>
          <CartesianGrid {...gridStyle} />
          <XAxis dataKey="label" {...baselineStyle} interval="preserveStartEnd" minTickGap={28} padding={{ left: 8, right: 8 }} />
          <YAxis {...axisStyle} width={38} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={pctTick} />
          <Tooltip
            cursor={crosshair}
            isAnimationActive={false}
            content={
              <ChartTip<ReviewDay>
                render={(d) => ({
                  title: shortDay(d.date),
                  rows: d.recallPct === null ? [] : [{ value: `${d.recallPct}%`, name: "recalled", color: SERIES_1 }],
                  note: d.repeat ? `${d.recalled} of ${plural(d.repeat, "card")} seen before.` : "No card seen before was reviewed.",
                })}
              />
            }
          />
          <ReferenceLine y={benchmark} {...referenceStyle} label={referenceLabel(`Benchmark ${benchmark}%`)} />
          <Line dataKey="recallPct" stroke={SERIES_1} strokeWidth={2} connectNulls isAnimationActive={false} dot={dotStyle(SERIES_1)} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Credit on first attempts per week. A week with no first attempt has no point, and the line breaks there. */
export function WeeklyUnseenChart({ weeks, benchmark }: { weeks: WeekAccuracy[]; benchmark: number }) {
  const rows = weeks.map((w) => ({ ...w, label: formatDate(w.weekStart) }));
  return (
    <div className="h-56" role="img" aria-label="Line chart of credit earned on first attempts at questions, per week. The table view has the same numbers.">
      <ResponsiveContainer>
        <LineChart data={rows} margin={{ ...margin, right: REFERENCE_GUTTER, left: 4 }}>
          <CartesianGrid {...gridStyle} />
          <XAxis dataKey="label" {...baselineStyle} interval="preserveStartEnd" minTickGap={28} padding={{ left: 16, right: 16 }} />
          <YAxis {...axisStyle} width={38} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={pctTick} />
          <Tooltip
            cursor={crosshair}
            isAnimationActive={false}
            content={
              <ChartTip<WeekAccuracy>
                render={(w) => ({
                  title: `Week of ${shortDay(w.weekStart)}`,
                  rows: w.pct === null ? [] : [{ value: `${w.pct}%`, name: "credit on first attempts", color: SERIES_1 }],
                  note: w.n ? `${plural(w.n, "first attempt")}.` : "No first attempts this week.",
                })}
              />
            }
          />
          <ReferenceLine y={benchmark} {...referenceStyle} label={referenceLabel(`Benchmark ${benchmark}%`)} />
          <Line dataKey="pct" stroke={SERIES_1} strokeWidth={2} isAnimationActive={false} dot={dotStyle(SERIES_1)} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
