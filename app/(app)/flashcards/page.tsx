"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Badge, Button, Card, CardBody, CardHeader, PageHeader, cn } from "@/components/ui";
import { FlashcardReviewer } from "@/components/flashcards/reviewer";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { dueCardIds } from "@/lib/state/derived";
import { BLUEPRINT, FLASHCARDS, FLASHCARD_BY_ID, isPrerequisite, topicLabel } from "@/lib/content";
import { introduceCards } from "@/lib/state/actions";
import { currentRetrievability } from "@/lib/srs/fsrs";
import { formatDate } from "@/lib/scheduling/dates";

function FlashcardsInner() {
  const params = useSearchParams();
  const state = useStore((s) => s.state);
  const apply = useStore((s) => s.apply);
  const now = useNow();
  const [mode, setMode] = useState<"due" | "browse" | null>(params.get("card") ? "browse" : null);
  const [domain, setDomain] = useState<string>("all");
  const due = dueCardIds(state, now);
  const dueFiltered = due.filter((id) => domain === "all" || FLASHCARD_BY_ID.get(id)?.objectiveId.startsWith(domain + "."));
  const [queue, setQueue] = useState<string[] | null>(null);
  const inDeck = Object.keys(state.srs).length;
  const reviewed = Object.values(state.srs).filter((c) => c.reps > 0);
  const rs = reviewed.map((c) => currentRetrievability(c, now)).filter((x): x is number => x !== null);
  const difficult = Object.values(state.srs).filter((c) => c.lapses >= 2 || c.difficulty > 7).map((c) => c.cardId);
  const highlight = params.get("card");

  return (
    <div>
      <PageHeader title="Flashcards" description="Spaced repetition with FSRS (target 90% recall). Cards join your deck when you finish the lesson that introduces them." />
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card className="p-4"><p className="text-xs text-muted">Due now</p><p className="text-2xl font-semibold">{due.length}</p></Card>
        <Card className="p-4"><p className="text-xs text-muted">In your deck</p><p className="text-2xl font-semibold">{inDeck} <span className="text-sm text-muted">/ {FLASHCARDS.length} written</span></p></Card>
        <Card className="p-4"><p className="text-xs text-muted">Avg. predicted recall</p><p className="text-2xl font-semibold">{rs.length ? `${Math.round((rs.reduce((a, b) => a + b, 0) / rs.length) * 100)}%` : "No data"}</p></Card>
        <Card className="p-4"><p className="text-xs text-muted">Reviews logged</p><p className="text-2xl font-semibold">{state.reviewLog.length}</p></Card>
      </div>

      {queue ? (
        <Card>
          <CardBody className="pt-5">
            <FlashcardReviewer key={queue.join("|")} cardIds={queue} />
            <Button variant="ghost" className="mt-4" onClick={() => setQueue(null)}>Back</Button>
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader title="Review" />
            <CardBody className="flex flex-wrap items-center gap-3">
              <select value={domain} onChange={(e) => setDomain(e.target.value)} aria-label="Filter by domain" className="h-10 rounded-lg border border-border bg-surface-2 px-3 text-sm">
                <option value="all">All domains</option>
                {BLUEPRINT.domains.map((d) => <option key={d.id} value={d.id}>{d.id}.0 {d.name}</option>)}
                {FLASHCARDS.some((f) => isPrerequisite(f.objectiveId)) && <option value="0">Prerequisites (not on the exam)</option>}
              </select>
              <Button onClick={() => setQueue(dueFiltered)} disabled={!dueFiltered.length}>Review {dueFiltered.length} due</Button>
              <Button variant="secondary" onClick={() => setQueue(difficult)} disabled={!difficult.length}>Difficult cards ({difficult.length})</Button>
              <Button variant="secondary" onClick={() => setQueue(Object.values(state.srs).filter((c) => c.bookmarked).map((c) => c.cardId))}>Bookmarked</Button>
              <Button variant="ghost" onClick={() => setMode(mode === "browse" ? null : "browse")}>{mode === "browse" ? "Hide all cards" : "Browse all cards"}</Button>
            </CardBody>
          </Card>
          {mode === "browse" && (
            <Card>
              <CardHeader title="All written cards" description="Add any card to your deck early to start reviewing it." />
              <CardBody>
                <ul className="divide-y divide-border">
                  {FLASHCARDS.map((f) => {
                    const st = state.srs[f.id];
                    return (
                      <li key={f.id} className={cn("flex flex-wrap items-center gap-3 py-2.5 text-sm", highlight === f.id && "bg-accent/10")}>
                        <Badge>{topicLabel(f.objectiveId)}</Badge>
                        <span className="min-w-0 flex-1"><span className="font-medium">{f.front}</span> <span className="text-muted">· {f.back}</span></span>
                        {st ? (
                          <span className="text-xs text-muted">Next: {formatDate(st.due.slice(0, 10))} · {st.reps} reviews · {st.lapses} lapses</span>
                        ) : (
                          <Button size="sm" variant="secondary" onClick={() => apply((s, t) => introduceCards(s, [f.id], t))}>Add to deck</Button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </CardBody>
            </Card>
          )}
          <p className="text-xs text-muted">
            Custom cards and cards created from missed questions are planned for Phase 5. {FLASHCARDS.length} cards are written so far, toward a target of 300-400.
          </p>
        </div>
      )}
    </div>
  );
}

export default function FlashcardsPage() {
  return <Suspense><FlashcardsInner /></Suspense>;
}
