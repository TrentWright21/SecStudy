"use client";
/**
 * Shared pieces for the Analytics charts: the card every chart sits in (with a
 * table view of the same numbers), the tooltip, the legend and the axis style.
 * Colors come from the chart tokens in app/globals.css.
 */
import { useState, type ReactNode } from "react";
import { Table2, ChartNoAxesColumn } from "lucide-react";
import { Card, CardBody, CardHeader, cn } from "@/components/ui";

export const SERIES_1 = "var(--chart-1)";
export const SERIES_2 = "var(--chart-2)";
export const QUIET = "var(--chart-quiet)";

/** Axis text in the muted ink, no tick marks; the baseline is a hairline one step off the surface. */
export const axisStyle = { tick: { fill: "var(--muted)", fontSize: 11 }, tickLine: false, axisLine: false } as const;
export const baselineStyle = { tick: { fill: "var(--muted)", fontSize: 11 }, tickLine: false, axisLine: { stroke: "var(--chart-axis)" } } as const;
export const gridStyle = { stroke: "var(--border)", vertical: false } as const;
/** The band that marks the hovered category on a bar chart. */
export const hoverBand = { fill: "var(--surface-2)" } as const;
/** The hairline that marks the hovered position on a line chart. */
export const crosshair = { stroke: "var(--chart-axis)", strokeWidth: 1 } as const;
/** A target or benchmark: dashed, in the muted ink, never a series color. */
export const referenceStyle = { stroke: "var(--muted)", strokeDasharray: "6 4", strokeWidth: 1.5 } as const;
/** The line's name and number, set in the gutter to the right of the plot so it never sits on a mark. Give the chart REFERENCE_GUTTER of right margin. */
export const referenceLabel = (value: string) => ({ value, position: "right" as const, fill: "var(--muted)", fontSize: 11 });
export const REFERENCE_GUTTER = 88;
/** Dots carry a ring in the surface color so they stay readable where they cross a line. */
export const dotStyle = (color: string) => ({ r: 4, fill: color, stroke: "var(--surface)", strokeWidth: 2 });

export interface TableSpec {
  head: string[];
  rows: (string | number)[][];
}

/** The same numbers as the chart, as a table. Every chart has one, so no value is reachable only by hovering. */
export function DataTable({ head, rows, caption }: TableSpec & { caption: string }) {
  return (
    <div className="relative max-h-72 overflow-auto rounded-lg border border-border" role="region" aria-label={`${caption}, table`} tabIndex={0}>
      <table className="w-full text-left text-xs">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 bg-surface-2 text-muted">
          <tr>
            {head.map((h, i) => (
              <th key={h} scope="col" className={cn("px-3 py-1.5 font-medium", i > 0 && "text-right")}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-border">
              {r.map((c, j) =>
                j === 0 ? (
                  <th key={j} scope="row" className="px-3 py-1.5 font-normal text-text">
                    {c}
                  </th>
                ) : (
                  <td key={j} className="px-3 py-1.5 text-right text-text">
                    {c}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * A chart in its card. `scope` says in one line which filters the chart
 * follows. `empty` replaces the chart when there is nothing to draw. `table`
 * adds a button that swaps the chart for the same numbers as a table.
 */
export function ChartCard({
  title,
  description,
  scope,
  table,
  empty,
  legend,
  children,
  className,
  testId,
}: {
  title: string;
  description?: ReactNode;
  scope?: string;
  table?: TableSpec;
  empty?: ReactNode;
  legend?: ReactNode;
  children?: ReactNode;
  className?: string;
  testId?: string;
}) {
  const [showTable, setShowTable] = useState(false);
  const canTable = !empty && table && table.rows.length > 0;
  return (
    <Card className={className} data-testid={testId}>
      <CardHeader
        title={title}
        description={description}
        action={
          canTable ? (
            <button
              type="button"
              aria-label={`${showTable ? "Show chart" : "Show table"}: ${title}`}
              onClick={() => setShowTable((v) => !v)}
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] font-medium text-muted hover:bg-surface-2 hover:text-text"
            >
              {showTable ? <ChartNoAxesColumn className="h-3.5 w-3.5" aria-hidden /> : <Table2 className="h-3.5 w-3.5" aria-hidden />}
              {showTable ? "Chart" : "Table"}
            </button>
          ) : undefined
        }
      />
      <CardBody>
        {empty ? (
          <p className="text-sm text-muted">{empty}</p>
        ) : showTable && table ? (
          <DataTable {...table} caption={title} />
        ) : (
          <>
            {legend}
            {children}
          </>
        )}
        {scope && <p className="mt-3 text-[11px] text-muted">{scope}</p>}
      </CardBody>
    </Card>
  );
}

/** Names the series of a chart with two or more. The swatch mirrors the mark: a block for bars, a stroke for lines. */
export function Legend({ items }: { items: { name: string; color: string; mark?: "bar" | "line" | "ring" }[] }) {
  return (
    <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
      {items.map((i) => (
        <li key={i.name} className="inline-flex items-center gap-1.5">
          {i.mark === "line" ? (
            <span aria-hidden className="h-0.5 w-4 rounded-full" style={{ background: i.color }} />
          ) : i.mark === "ring" ? (
            <span aria-hidden className="h-2.5 w-2.5 rounded-full border-2 bg-surface" style={{ borderColor: i.color }} />
          ) : (
            <span aria-hidden className="h-2.5 w-2.5 rounded-sm" style={{ background: i.color }} />
          )}
          {i.name}
        </li>
      ))}
    </ul>
  );
}

export interface TipSpec {
  title: string;
  rows: { value: string; name: string; color?: string }[];
  note?: string;
}

/**
 * Tooltip body for every chart. The value leads and the series name follows;
 * a short stroke of the series color keys each row.
 * Use as `<Tooltip content={<ChartTip render={(d: Row) => ...} />} />`: the chart passes in what is hovered.
 */
export function ChartTip<T>({ active, payload, render }: { active?: boolean; payload?: ReadonlyArray<{ payload?: unknown }>; render: (datum: T) => TipSpec | null }) {
  const datum = payload?.[0]?.payload as T | undefined;
  if (!active || datum === undefined) return null;
  const spec = render(datum);
  if (!spec) return null;
  return (
    <div className="max-w-64 rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-lg">
      <p className="text-muted">{spec.title}</p>
      <ul className="mt-1 space-y-0.5">
        {spec.rows.map((r) => (
          <li key={r.name} className="flex items-center gap-2">
            {r.color && <span aria-hidden className="h-0.5 w-3 shrink-0 rounded-full" style={{ background: r.color }} />}
            <span className="font-semibold tabular-nums text-text">{r.value}</span>
            <span className="text-muted">{r.name}</span>
          </li>
        ))}
      </ul>
      {spec.note && <p className="mt-1 text-muted">{spec.note}</p>}
    </div>
  );
}

/** A headline number with its label and one line of context. */
export function StatTile({ label, value, detail, testId }: { label: string; value: string; detail?: string; testId?: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface px-4 py-3" data-testid={testId}>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-text">{value}</p>
      {detail && <p className="mt-0.5 text-xs text-muted">{detail}</p>}
    </div>
  );
}

/** Minutes as "1 h 25 min", or "45 min" under an hour. */
export function duration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}
