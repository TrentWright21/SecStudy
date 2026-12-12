"use client";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardBody, CardHeader, EmptyState, PageHeader } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { minutesByDay, pbqResults, totalStudyMs } from "@/lib/state/derived";
import { BLUEPRINT, PBQ_BY_ID } from "@/lib/content";
import { addDays, toISODate } from "@/lib/scheduling/dates";

const axis = { stroke: "var(--muted)", fontSize: 11, tickLine: false, axisLine: false } as const;
const tip = { contentStyle: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--text)", fontSize: 12 } };

export default function AnalyticsPage() {
  const state = useStore((s) => s.state);
  const now = useNow();
  const minutes = minutesByDay(state, now, 30).map((d) => ({ ...d, label: d.date.slice(5) }));

  const byDomain = BLUEPRINT.domains.map((d) => {
    const a = state.attempts.filter((x) => x.objectiveId.startsWith(d.id + "."));
    return { name: `${d.id}.0`, accuracy: a.length ? Math.round((a.reduce((s, x) => s + x.score, 0) / a.length) * 100) : 0, n: a.length, color: d.color };
  });

  const today = toISODate(now);
  const reviews = Array.from({ length: 30 }, (_, i) => {
    const date = addDays(today, i - 29);
    const logs = state.reviewLog.filter((r) => r.at.slice(0, 10) === date);
    return { label: date.slice(5), reviews: logs.length, recalled: logs.length ? Math.round((logs.filter((r) => r.rating > 1).length / logs.length) * 100) : null };
  });

  const calib = (["low", "medium", "high"] as const).map((c) => {
    const a = state.attempts.filter((x) => x.confidence === c);
    return { name: c, accuracy: a.length ? Math.round((a.filter((x) => x.correct).length / a.length) * 100) : 0, n: a.length };
  });

  // PBQs in the order they were submitted. Kept apart from question accuracy: nothing above reads these.
  const pbqs = pbqResults(state).map((o, i) => {
    const pct = Math.round(o.fraction * 100);
    return { n: i + 1, exam: o.mode === "exam" ? pct : null, guided: o.mode === "guided" ? pct : null, title: PBQ_BY_ID.get(o.pbqId)?.title ?? o.pbqId, date: o.submittedAt.slice(0, 10), first: o.first };
  });

  const hasAny = state.sessions.length || state.attempts.length || state.reviewLog.length || pbqs.length;
  if (!hasAny) {
    return (
      <div>
        <PageHeader title="Analytics" description="Charts built only from your own recorded activity." />
        <EmptyState title="No activity yet">Complete a study session, answer questions or review flashcards and your charts will appear here.</EmptyState>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description={`Charts built only from your own recorded activity. ${(totalStudyMs(state, now) / 3_600_000).toFixed(1)} hours studied, ${state.attempts.length} answers, ${state.reviewLog.length} flashcard reviews.`}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Study minutes, last 30 days" />
          <CardBody className="h-64">
            <ResponsiveContainer>
              <BarChart data={minutes}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" {...axis} interval={4} />
                <YAxis {...axis} width={30} />
                <Tooltip {...tip} />
                <Bar dataKey="minutes" fill="var(--accent)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Accuracy by domain" description="Partial credit included. Bars at 0 with n=0 have no answers yet." />
          <CardBody className="h-64">
            <ResponsiveContainer>
              <BarChart data={byDomain}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" {...axis} />
                <YAxis {...axis} width={30} domain={[0, 100]} />
                <Tooltip {...tip} formatter={(v, _n, p) => [`${v}% (n=${(p.payload as { n: number }).n})`, "Accuracy"]} />
                <Bar dataKey="accuracy" fill="var(--accent)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Flashcard reviews and recall rate" description="Recall = share of reviews not rated Again." />
          <CardBody className="h-64">
            <ResponsiveContainer>
              <LineChart data={reviews}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" {...axis} interval={4} />
                <YAxis yAxisId="l" {...axis} width={30} />
                <YAxis yAxisId="r" orientation="right" {...axis} width={30} domain={[0, 100]} />
                <Tooltip {...tip} />
                <Line yAxisId="l" dataKey="reviews" stroke="var(--accent)" dot={false} />
                <Line yAxisId="r" dataKey="recalled" stroke="var(--success)" dot={false} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Confidence calibration" description="How often you were right at each confidence level you chose." />
          <CardBody className="h-64">
            <ResponsiveContainer>
              <BarChart data={calib}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" {...axis} />
                <YAxis {...axis} width={30} domain={[0, 100]} />
                <Tooltip {...tip} formatter={(v, _n, p) => [`${v}% (n=${(p.payload as { n: number }).n})`, "Correct"]} />
                <Bar dataKey="accuracy" fill="var(--warning)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
        <Card className="lg:col-span-2" data-testid="pbq-trend">
          <CardHeader
            title="Performance-based question results"
            description="Share of points earned on each PBQ you submitted, in order. Exam mode and guided practice are drawn separately, and none of this feeds the question accuracy charts."
          />
          <CardBody className="h-64">
            {pbqs.length === 0 ? (
              <p className="text-sm text-muted">No PBQ submitted yet. The first PBQ set is on Day 11, and every PBQ is on the PBQ page.</p>
            ) : (
              <ResponsiveContainer>
                <LineChart data={pbqs}>
                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="n" {...axis} allowDecimals={false} />
                  <YAxis {...axis} width={30} domain={[0, 100]} />
                  <Tooltip
                    {...tip}
                    labelFormatter={(_l, items) => {
                      const d = items?.[0]?.payload as { title: string; date: string; first: boolean } | undefined;
                      return d ? `${d.title} (${d.date}${d.first ? ", first attempt" : ", repeat"})` : "";
                    }}
                    formatter={(v, name) => [`${v}%`, name === "exam" ? "Exam mode" : "Guided practice"]}
                  />
                  <Line dataKey="exam" name="exam" stroke="var(--accent)" strokeWidth={2} dot connectNulls />
                  <Line dataKey="guided" name="guided" stroke="var(--success)" strokeWidth={2} dot connectNulls />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
