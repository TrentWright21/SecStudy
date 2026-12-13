"use client";
import { useState } from "react";
import { ArrowLeft, Info } from "lucide-react";
import { Badge, Button, Card, CardBody, EmptyState, PageHeader } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { DOMAIN_BY_ID, EXAM_FORM_OF_PBQ, PBQS, PBQ_BY_ID } from "@/lib/content";
import { PBQ_FORMAT_LABEL, type PbqFormat, type PbqMode } from "@/lib/pbq/schema";
import { historyFor, practicePbqs, summarize, summarizeByFormat, unseenExamOutcomes } from "@/lib/pbq/stats";
import { discardPbq, openPbq, startPbq } from "@/lib/state/actions";
import { pbqReadiness, pbqResults } from "@/lib/state/derived";
import { PbqPlayer } from "@/components/pbq/pbq-player";
import { PbqReview } from "@/components/pbq/pbq-review";

type View = { kind: "list" } | { kind: "play"; attemptId: string } | { kind: "review"; attemptId: string };

export default function PbqPage() {
  const state = useStore((s) => s.state);
  const apply = useStore((s) => s.apply);
  const [view, setView] = useState<View>({ kind: "list" });
  const [format, setFormat] = useState<PbqFormat | "all">("all");

  const outcomes = pbqResults(state);
  const unseen = summarize(unseenExamOutcomes(outcomes));
  const guided = summarize(outcomes.filter((o) => o.mode === "guided"));
  const benchmark = pbqReadiness(state);
  // PBQs that open a mock exam stay off this page until that exam has been sat.
  const available = practicePbqs(PBQS, EXAM_FORM_OF_PBQ, state.pbqs);
  const held = PBQS.length - available.length;
  const formats = [...new Set(available.map((p) => p.format))];
  const byFormat = summarizeByFormat(unseenExamOutcomes(outcomes));
  const shown = available.filter((p) => format === "all" || p.format === format);

  const begin = (pbqId: string, mode: PbqMode) => {
    apply((s, t) => startPbq(s, { pbqId, mode }, t));
    const attempt = openPbq(useStore.getState().state, pbqId);
    if (attempt) setView({ kind: "play", attemptId: attempt.id });
  };

  const back = (
    <button onClick={() => setView({ kind: "list" })} className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-text" data-testid="pbq-back">
      <ArrowLeft className="h-4 w-4" /> All PBQs
    </button>
  );

  if (view.kind === "play") {
    const attempt = state.pbqs.find((x) => x.id === view.attemptId);
    const pbq = attempt ? PBQ_BY_ID.get(attempt.pbqId) : undefined;
    return (
      <div className="max-w-3xl">
        <h1 className="sr-only">Performance-Based Questions</h1>
        {back}
        <PbqPlayer key={view.attemptId} attemptId={view.attemptId} />
        {attempt?.submittedAt && pbq && (
          <div className="mt-6 flex flex-wrap gap-2 border-t border-border pt-4">
            <Button variant="secondary" onClick={() => setView({ kind: "list" })}>
              Back to all PBQs
            </Button>
            <Button variant="ghost" onClick={() => begin(pbq.id, attempt.mode)} data-testid="pbq-again">
              Try it again
            </Button>
          </div>
        )}
      </div>
    );
  }

  if (view.kind === "review") {
    return (
      <div className="max-w-3xl">
        <h1 className="sr-only">Performance-Based Questions</h1>
        {back}
        <PbqReview attemptId={view.attemptId} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Performance-Based Questions"
        description="Simulation-style tasks: matching, ordering, log and command reading, firewall rules, placement, risk figures and more. All original, with fictional organizations."
      />

      {PBQS.length === 0 ? (
        <EmptyState title="No PBQs have been written yet">They will appear here as they are written.</EmptyState>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Card>
              <CardBody className="pt-4">
                <p className="text-xs uppercase tracking-wide text-muted">Exam mode, first attempts</p>
                <p className="mt-1 text-2xl font-semibold" data-testid="pbq-stat-exam">
                  {unseen.averagePct === null ? "No data" : `${unseen.averagePct}%`}
                </p>
                <p className="text-xs text-muted">
                  {unseen.count === 0
                    ? "Average share of points on PBQs you had not seen before."
                    : `Average share of points across ${unseen.count} ${unseen.count === 1 ? "PBQ" : "PBQs"} you had not seen before; ${unseen.full} with full marks.`}
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="pt-4">
                <p className="text-xs uppercase tracking-wide text-muted">Guided practice</p>
                <p className="mt-1 text-2xl font-semibold">{guided.averagePct === null ? "No data" : `${guided.averagePct}%`}</p>
                <p className="text-xs text-muted">
                  {guided.count === 0 ? "Guided attempts have hints and checks, so they are kept apart." : `Across ${guided.count} guided ${guided.count === 1 ? "attempt" : "attempts"}. Kept apart from exam mode.`}
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="pt-4">
                <p className="text-xs uppercase tracking-wide text-muted">Readiness benchmark</p>
                <p className="mt-1 text-2xl font-semibold">{benchmark.verdict === "met" ? "Met" : benchmark.verdict === "not-met" ? "Not yet" : "No data"}</p>
                <p className="text-xs text-muted">
                  {benchmark.thresholdPct}%+ average on first exam-mode attempts at {benchmark.minPbqs} or more PBQs. {benchmark.counted} counted so far.
                </p>
              </CardBody>
            </Card>
          </div>

          {byFormat.length > 0 && (
            <Card>
              <CardBody className="pt-4">
                <p className="text-xs uppercase tracking-wide text-muted">Exam mode, first attempts, by format</p>
                <ul className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                  {byFormat.map((f) => (
                    <li key={f.format} className="flex justify-between gap-3">
                      <span>{PBQ_FORMAT_LABEL[f.format]}</span>
                      <span className="tabular-nums text-muted">
                        {f.averagePct}% · {f.count} {f.count === 1 ? "PBQ" : "PBQs"}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          )}

          <p className="flex items-start gap-2 text-xs text-muted">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            CompTIA does not publish how many performance-based questions an exam has or exactly how they are scored, so nothing here predicts either. Partial credit follows this
            app&apos;s own rules, shown with every result. PBQ results are tracked separately from multiple-choice results.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm text-muted" htmlFor="pbq-format">
              Format
            </label>
            <select
              id="pbq-format"
              value={format}
              onChange={(e) => setFormat(e.target.value as PbqFormat | "all")}
              className="h-9 rounded-md border border-border bg-surface px-2 text-sm outline-none focus:border-accent"
            >
              <option value="all">All formats ({available.length})</option>
              {formats.map((f) => (
                <option key={f} value={f}>
                  {PBQ_FORMAT_LABEL[f]} ({available.filter((p) => p.format === f).length})
                </option>
              ))}
            </select>
          </div>

          {held > 0 && (
            <p className="text-sm text-muted" data-testid="pbq-held">
              {held} more {held === 1 ? "PBQ is" : "PBQs are"} held back for the mock exams, three to an exam, so that you meet them there unseen. Each one appears here
              once you have sat its exam.
            </p>
          )}

          <ul className="space-y-3">
            {shown.map((pbq) => {
              const open = openPbq(state, pbq.id);
              const h = historyFor(outcomes, pbq.id);
              const last = [h.lastExam, h.lastGuided].filter((o) => o !== null).sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1))[0];
              return (
                <li key={pbq.id} id={pbq.id} className="scroll-mt-20">
                  <Card data-testid={`pbq-card-${pbq.id}`}>
                    <CardBody className="space-y-3 pt-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge>{PBQ_FORMAT_LABEL[pbq.format]}</Badge>
                        {pbq.objectiveIds.map((o) => (
                          <Badge key={o} color={DOMAIN_BY_ID.get(o[0] as "1")?.color}>
                            Obj. {o}
                          </Badge>
                        ))}
                        <Badge>{pbq.difficulty}</Badge>
                        {EXAM_FORM_OF_PBQ.has(pbq.id) && <Badge color="#fbbf24">From {EXAM_FORM_OF_PBQ.get(pbq.id)!.title}</Badge>}
                        <span className="text-xs text-muted">
                          about {pbq.estimatedMinutes} min · {pbq.parts.length} {pbq.parts.length === 1 ? "part" : "parts"}
                        </span>
                      </div>
                      <div>
                        <h2 className="font-semibold">{pbq.title}</h2>
                        <p className="mt-0.5 text-sm text-muted" data-testid={`pbq-status-${pbq.id}`}>
                          {h.attempts === 0
                            ? "Not attempted yet."
                            : [
                                h.lastExam ? `Exam mode: last ${Math.round(h.lastExam.fraction * 100)}%, best ${h.bestExamPct}%.` : null,
                                h.lastGuided ? `Guided: last ${Math.round(h.lastGuided.fraction * 100)}%.` : null,
                              ]
                                .filter(Boolean)
                                .join(" ")}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {open ? (
                          <>
                            <Button size="sm" onClick={() => setView({ kind: "play", attemptId: open.id })} data-testid={`pbq-resume-${pbq.id}`}>
                              Resume ({open.mode === "exam" ? "exam mode" : "guided practice"})
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => apply((s, t) => discardPbq(s, open.id, t))}>
                              Discard this attempt
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button variant="secondary" size="sm" onClick={() => begin(pbq.id, "guided")} data-testid={`pbq-guided-${pbq.id}`}>
                              Guided practice
                            </Button>
                            <Button size="sm" onClick={() => begin(pbq.id, "exam")} data-testid={`pbq-exam-${pbq.id}`}>
                              Exam mode
                            </Button>
                          </>
                        )}
                        {last && (
                          <Button variant="ghost" size="sm" onClick={() => setView({ kind: "review", attemptId: last.attemptId })} data-testid={`pbq-last-${pbq.id}`}>
                            Last result
                          </Button>
                        )}
                      </div>
                    </CardBody>
                  </Card>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
