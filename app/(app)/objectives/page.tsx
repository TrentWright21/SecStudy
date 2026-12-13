"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Info } from "lucide-react";
import { Badge, Card, PageHeader, ProgressBar, cn } from "@/components/ui";
import { BLUEPRINT, coverageFor, EXAM_FORM_OF_PBQ, FLASHCARDS, REFERENCE_LIBRARY } from "@/lib/content";
import { sectionsForTopic } from "@/lib/reference/library";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { masteryAll } from "@/lib/state/derived";
import { MASTERY_LABEL, type MasteryLevel } from "@/lib/mastery/mastery";
import { PBQ_FORMAT_LABEL } from "@/lib/pbq/schema";
import { practicePbqs } from "@/lib/pbq/stats";
import { LAB_STATUS_LABEL, labRecord } from "@/lib/labs/stats";
import { formatDate, localDate } from "@/lib/scheduling/dates";

const LEVEL_COLOR: Record<MasteryLevel, string> = {
  "not-started": "#6b7280",
  introduced: "#94a3b8",
  learning: "#f87171",
  developing: "#fbbf24",
  proficient: "#60a5fa",
  mastered: "#34d399",
  "review-needed": "#fb923c",
};

export default function ObjectivesPage() {
  const state = useStore((s) => s.state);
  const now = useNow();
  const mastery = new Map(masteryAll(state, now).map((m) => [m.objectiveId, m]));
  const [open, setOpen] = useState<string | null>(null);
  // PBQs that open a mock exam stay unnamed here until that exam has been sat.
  const openPbqs = new Set(practicePbqs([...EXAM_FORM_OF_PBQ.keys()].map((id) => ({ id })), EXAM_FORM_OF_PBQ, state.pbqs).map((p) => p.id));

  return (
    <div>
      <PageHeader
        title="Exam Objectives"
        description={`Every official ${BLUEPRINT.examVersion} objective with its content coverage and your mastery. Coverage counts come from the content files, mastery from your answers.`}
      />
      <Card className="mb-6 flex gap-3 p-4 text-sm text-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
        <p>
          Objective titles and weights were verified against CompTIA&apos;s V8 page and objectives PDF on 2026-12-11. Sub-topic terms were extracted from
          the PDF with an automated reader and should be spot-checked against the official document. Content status: <b>authored</b> means written but not yet
          independently reviewed; <b>validated</b> means reviewed; <b>missing</b> means not written yet.
        </p>
      </Card>
      {BLUEPRINT.domains.map((d) => (
        <section key={d.id} className="mb-8" aria-labelledby={`dom-${d.id}`}>
          <h2 id={`dom-${d.id}`} className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} aria-hidden />
            {d.id}.0 {d.name} <span className="font-normal text-muted">· {d.weight}% of exam</span>
          </h2>
          <Card className="divide-y divide-border">
            {BLUEPRINT.objectives.filter((o) => o.domain === d.id).map((o) => {
              const c = coverageFor(o.id);
              const m = mastery.get(o.id)!;
              const practice = c.questions.filter((q) => q.pool !== "diagnostic").length;
              const cardIds = new Set(FLASHCARDS.filter((f) => f.objectiveId === o.id).map((f) => f.id));
              const cardStates = Object.values(state.srs).filter((s) => cardIds.has(s.cardId));
              const lastReviewed = cardStates.map((s) => s.last_review).filter(Boolean).sort().pop();
              const nextReview = cardStates.map((s) => s.due).sort()[0];
              const isOpen = open === o.id;
              return (
                <div key={o.id} id={`obj-${o.id}`} className="scroll-mt-20">
                  <button
                    onClick={() => setOpen(isOpen ? null : o.id)}
                    aria-expanded={isOpen}
                    className="grid w-full grid-cols-[48px_1fr] items-center gap-3 px-4 py-3 text-left hover:bg-surface-2/50 md:grid-cols-[48px_1fr_120px_200px_20px]"
                  >
                    <span className="font-mono text-sm font-semibold">{o.id}</span>
                    <span className="text-sm">{o.title}</span>
                    <span className="hidden md:block">
                      <Badge color={LEVEL_COLOR[m.level]}>{MASTERY_LABEL[m.level]}{m.score !== null ? ` · ${m.score}%` : ""}</Badge>
                    </span>
                    <span className="hidden text-xs text-muted md:block">
                      {c.lessons.length} lesson · {practice} practice q · {c.flashcards.length} cards{c.pbqs.length ? ` · ${c.pbqs.length} PBQ` : ""}{c.labs.length ? ` · ${c.labs.length} ${c.labs.length === 1 ? "lab" : "labs"}` : ""}
                    </span>
                    <ChevronDown className={cn("hidden h-4 w-4 text-muted transition-transform md:block", isOpen && "rotate-180")} aria-hidden />
                  </button>
                  {isOpen && (
                    <div className="space-y-4 bg-surface-2/40 px-4 pb-4 pt-2 text-sm">
                      <div className="grid gap-3 md:grid-cols-4">
                        <div><p className="text-xs text-muted">Sub-topics with lessons</p><p>{c.subtopicsWithLessons} of {c.subtopicsTotal}</p><ProgressBar className="mt-1" value={c.subtopicsWithLessons} max={c.subtopicsTotal} label="Lesson coverage" color={d.color} /></div>
                        <div><p className="text-xs text-muted">Scheduled on days</p><p>{c.days.join(", ") || "Review days only"}</p></div>
                        <div><p className="text-xs text-muted">Last reviewed</p><p>{lastReviewed ? formatDate(localDate(lastReviewed)) : "Never"}</p></div>
                        <div><p className="text-xs text-muted">Next card review</p><p>{nextReview ? formatDate(localDate(nextReview)) : "No cards in deck"}</p></div>
                      </div>
                      <div>
                        <p className="text-xs text-muted">Why this mastery level</p>
                        <ul className="list-disc pl-5">{m.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
                        <p className="mt-1 text-xs text-muted">Evidence confidence {Math.round(m.confidence * 100)}%. Heuristic estimate, not a prediction of your exam score.</p>
                      </div>
                      <div>
                        <p className="mb-1 text-xs text-muted">Official sub-topics</p>
                        <ul className="space-y-1.5">
                          {o.subtopics.map((s) => (
                            <li key={s.id}>
                              <span className="font-medium">{s.heading}</span>
                              {s.terms.length > 0 && <span className="text-muted">: {s.terms.join(" · ")}</span>}
                              {c.lessons.some((l) => l.subtopicIds.includes(s.id)) ? <Badge className="ml-2" color="#34d399">lesson</Badge> : <Badge className="ml-2">no lesson yet</Badge>}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="mb-1 text-xs text-muted">Performance-based questions</p>
                        {c.pbqs.length ? (
                          <ul className="list-disc pl-5">
                            {c.pbqs.map((p) =>
                              !EXAM_FORM_OF_PBQ.has(p.id) || openPbqs.has(p.id) ? (
                                <li key={p.id}>
                                  <Link href={`/pbq#${p.id}`} className="text-accent hover:underline">{p.title}</Link>
                                  <span className="text-muted"> · {PBQ_FORMAT_LABEL[p.format]}</span>
                                </li>
                              ) : (
                                // A PBQ that opens a mock exam is not named until that exam has been sat.
                                <li key={p.id} className="text-muted" data-testid={`obj-pbq-held-${p.id}`}>
                                  One held back for {EXAM_FORM_OF_PBQ.get(p.id)?.title ?? "a mock exam"}. It is named here once you have sat that exam.
                                </li>
                              ),
                            )}
                          </ul>
                        ) : (
                          <p className="text-muted">None written for this objective yet.</p>
                        )}
                      </div>
                      <div data-testid={`obj-labs-${o.id}`}>
                        <p className="mb-1 text-xs text-muted">Labs</p>
                        {c.labs.length ? (
                          <ul className="list-disc pl-5">
                            {c.labs.map((l) => (
                              <li key={l.id}>
                                <Link href={`/labs?lab=${l.id}`} className="text-accent hover:underline">{l.title}</Link>
                                <span className="text-muted"> · {LAB_STATUS_LABEL[labRecord(l, state.labs).status]}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-muted">None written for this objective yet.</p>
                        )}
                      </div>
                      <div data-testid={`obj-reference-${o.id}`}>
                        <p className="mb-1 text-xs text-muted">Reference library</p>
                        <ul className="flex flex-wrap gap-x-4 gap-y-1">
                          {sectionsForTopic(REFERENCE_LIBRARY, o.id).map((r) => (
                            <li key={r.id}>
                              <Link href={`/reference?section=${r.id}#section`} className="text-accent hover:underline">{r.title}</Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <p className="text-xs text-muted">Source: CompTIA Security+ SY0-801 V8 Exam Objectives, document version 2.0.</p>
                    </div>
                  )}
                </div>
              );
            })}
          </Card>
        </section>
      ))}
    </div>
  );
}
