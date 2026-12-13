"use client";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader } from "@/components/ui";
import { MakeCardFromQuestion } from "@/components/flashcards/make-card";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { weakAreas } from "@/lib/state/derived";
import { MASTERY_LABEL } from "@/lib/mastery/mastery";
import { BLUEPRINT, CURRICULUM, DOMAIN_BY_ID, LESSONS, OBJECTIVE_BY_ID, QUESTION_BY_ID, topicLabel } from "@/lib/content";

export default function WeakAreasPage() {
  const state = useStore((s) => s.state);
  const now = useNow();
  // Diagnostic misses are a signal even before mastery has enough evidence (see weakAreas).
  const rows = weakAreas(state, now);

  const lastByQ = new Map<string, (typeof state.attempts)[number]>();
  for (const a of state.attempts) lastByQ.set(a.questionId, a);
  const missed = [...lastByQ.values()].filter((a) => !a.correct && a.context !== "exam").reverse().slice(0, 15);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Weak Areas"
        description="Objectives where your own answers and reviews show gaps, ranked by gap size times the domain's exam weight. Nothing here is estimated without evidence."
      />
      {rows.length === 0 ? (
        <EmptyState title={state.attempts.length ? "No weak areas detected yet" : "No evidence yet"}>
          {state.attempts.length
            ? "Keep answering questions. Objectives appear here when accuracy drops, retention fades, or a diagnostic answer was wrong."
            : "Take the diagnostic (days 1 and 2) or answer practice questions to see where to focus."}
        </EmptyState>
      ) : (
        <Card>
          <CardHeader title="Focus list" description={`${rows.length} objective(s) need attention`} />
          <ul className="divide-y divide-border">
            {rows.map(({ m, weight, diag }) => {
              const o = OBJECTIVE_BY_ID.get(m.objectiveId)!;
              const lesson = LESSONS.find((l) => l.objectiveIds.includes(o.id));
              const day = CURRICULUM.find((d) => d.objectiveIds.includes(o.id) && d.lessonIds.length);
              return (
                <li key={o.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge color={DOMAIN_BY_ID.get(o.domain)?.color}>{o.id}</Badge>
                    <span className="font-medium">{o.title}</span>
                    <Badge>{MASTERY_LABEL[m.level]}</Badge>
                    <span className="text-xs text-muted">Domain weight {weight}%</span>
                  </div>
                  <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm text-muted">
                    {m.reasons.map((r) => (<li key={r}>{r}</li>))}
                    {diag && diag.wrong > 0 && <li>Diagnostic: {diag.wrong} of {diag.n} answered incorrectly</li>}
                  </ul>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {lesson ? (
                      <Link href={`/modules/${lesson.id}`}><Button size="sm" variant="secondary">Review lesson</Button></Link>
                    ) : (
                      <span className="text-xs text-muted">Lesson not written yet{day ? `; scheduled for day ${day.day}` : ""}.</span>
                    )}
                    <Link href={`/questions?objective=${o.id}`}><Button size="sm" variant="ghost">Practice questions</Button></Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <Card>
        <CardHeader title="Recently missed questions" description="Your latest answer to each question, when it was wrong. Exam-mode answers are excluded." />
        <CardBody>
          {missed.length === 0 ? (
            <p className="text-sm text-muted">None.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {missed.map((a) => {
                const q = QUESTION_BY_ID.get(a.questionId);
                return (
                  <li key={a.id} className="flex gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />
                    <div className="min-w-0 flex-1 space-y-1">
                      <p>
                        <Badge>{topicLabel(a.objectiveId)}</Badge> <span className="text-muted">{q ? (q.stem.length > 140 ? `${q.stem.slice(0, 139).trimEnd()}…` : q.stem) : a.questionId}</span>
                      </p>
                      {q && <MakeCardFromQuestion questionId={q.id} />}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardBody>
      </Card>
      <p className="text-xs text-muted">Weights from the official {BLUEPRINT.examVersion} objectives.</p>
    </div>
  );
}
