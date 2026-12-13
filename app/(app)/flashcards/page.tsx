"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Badge, Button, Card, CardBody, CardHeader, PageHeader, cn } from "@/components/ui";
import { FlashcardReviewer } from "@/components/flashcards/reviewer";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { dueCardIds } from "@/lib/state/derived";
import { BLUEPRINT, FLASHCARDS, isPrerequisite, topicLabel } from "@/lib/content";
import { OwnCards } from "@/components/flashcards/own-cards";
import { CardHistoryView, CardNote } from "@/components/flashcards/card-details";
import { deckCard, isCustomCardId } from "@/lib/state/cards";
import { introduceCards } from "@/lib/state/actions";
import { currentRetrievability } from "@/lib/srs/fsrs";
import { formatDate, localDate } from "@/lib/scheduling/dates";

function FlashcardsInner() {
  const params = useSearchParams();
  const state = useStore((s) => s.state);
  const apply = useStore((s) => s.apply);
  const tick = useNow();
  // The clock ticks every 30 seconds. A card added since the last tick is due from the moment it was added, so the
  // page never reads the deck against a time earlier than its last change.
  const now = new Date(Math.max(tick.getTime(), Date.parse(state.updatedAt)));
  const highlight = params.get("card");
  // A link to a written card opens the list of written cards; a link to one of the learner's own goes to that section.
  const [mode, setMode] = useState<"due" | "browse" | null>(highlight && !isCustomCardId(highlight) ? "browse" : null);
  const [domain, setDomain] = useState<string>("all");
  // The written card whose note and review history are open in the list.
  const [details, setDetails] = useState<string | null>(highlight && !isCustomCardId(highlight) ? highlight : null);
  const due = dueCardIds(state, now);
  // "own" picks the learner's own cards; a domain also picks any of them filed under one of its objectives.
  const inFilter = (id: string) => domain === "all" || (domain === "own" ? isCustomCardId(id) : Boolean(deckCard(state, id)?.objectiveId?.startsWith(domain + ".")));
  const dueFiltered = due.filter(inFilter);
  const [queue, setQueue] = useState<string[] | null>(null);
  // A link to a written card can arrive while this page is already open (a search result): show that card then too.
  const [linked, setLinked] = useState(highlight);
  if (highlight !== linked) {
    setLinked(highlight);
    if (highlight && !isCustomCardId(highlight)) {
      setMode("browse");
      setDetails(highlight);
      setQueue(null);
    }
  }
  const linkedRow = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (highlight && !isCustomCardId(highlight)) linkedRow.current?.scrollIntoView({ block: "center" });
  }, [highlight]);
  const own = state.customCards.length;
  const inDeck = Object.keys(state.srs).filter((id) => !isCustomCardId(id)).length;
  const reviewed = Object.values(state.srs).filter((c) => c.reps > 0);
  const rs = reviewed.map((c) => currentRetrievability(c, now)).filter((x): x is number => x !== null);
  const difficult = Object.values(state.srs).filter((c) => c.lapses >= 2 || c.difficulty > 7).map((c) => c.cardId);

  return (
    <div>
      <PageHeader title="Flashcards" description="Spaced repetition with FSRS (target 90% recall). Cards join your deck when you finish the lesson that introduces them." />
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card className="p-4"><p className="text-xs text-muted">Due now</p><p className="text-2xl font-semibold">{due.length}</p></Card>
        <Card className="p-4"><p className="text-xs text-muted">In your deck</p><p className="text-2xl font-semibold">{inDeck} <span className="text-sm text-muted">/ {FLASHCARDS.length} written</span></p>{own > 0 && <p className="text-xs text-muted" data-testid="own-count">plus {own} of your own</p>}</Card>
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
              <select value={domain} onChange={(e) => setDomain(e.target.value)} aria-label="Filter by domain" className="h-10 max-w-full rounded-lg border border-border bg-surface-2 px-3 text-sm">
                <option value="all">All domains</option>
                {BLUEPRINT.domains.map((d) => <option key={d.id} value={d.id}>{d.id}.0 {d.name}</option>)}
                {FLASHCARDS.some((f) => isPrerequisite(f.objectiveId)) && <option value="0">Prerequisites (not on the exam)</option>}
                {own > 0 && <option value="own">Your own cards</option>}
              </select>
              <Button onClick={() => setQueue(dueFiltered)} disabled={!dueFiltered.length}>Review {dueFiltered.length} due</Button>
              <Button variant="secondary" onClick={() => setQueue(difficult)} disabled={!difficult.length}>Difficult cards ({difficult.length})</Button>
              <Button variant="secondary" onClick={() => setQueue(Object.values(state.srs).filter((c) => c.bookmarked).map((c) => c.cardId))}>Bookmarked</Button>
              <Button variant="ghost" onClick={() => setMode(mode === "browse" ? null : "browse")}>{mode === "browse" ? "Hide all cards" : "Browse all cards"}</Button>
            </CardBody>
          </Card>
          {mode === "browse" && (
            <Card>
              <CardHeader title="All written cards" description="Add any card to your deck early to start reviewing it. A card in your deck can carry a note of your own and shows its review history." />
              <CardBody>
                <ul className="divide-y divide-border">
                  {FLASHCARDS.map((f) => {
                    const st = state.srs[f.id];
                    return (
                      <li key={f.id} ref={highlight === f.id ? linkedRow : undefined} className={cn("py-2.5 text-sm", highlight === f.id && "-mx-2 rounded-lg bg-accent/10 px-2")} data-testid="written-card" data-card-id={f.id}>
                        <div className="flex flex-wrap items-center gap-3">
                          <Badge>{topicLabel(f.objectiveId)}</Badge>
                          <span className="min-w-48 flex-1"><span className="font-medium">{f.front}</span> <span className="text-muted">· {f.back}</span></span>
                          {st ? (
                            <>
                              {st.note && <Badge>Has your note</Badge>}
                              <span className="text-xs text-muted">Next: {formatDate(localDate(st.due))} · {st.reps} reviews · {st.lapses} lapses</span>
                              <Button size="sm" variant="ghost" aria-expanded={details === f.id} onClick={() => setDetails(details === f.id ? null : f.id)}>
                                {details === f.id ? "Hide" : "Note and history"}
                              </Button>
                            </>
                          ) : (
                            <Button size="sm" variant="secondary" onClick={() => apply((s, t) => introduceCards(s, [f.id], t))}>Add to deck</Button>
                          )}
                        </div>
                        {st && details === f.id && (
                          <div className="mt-2 space-y-3 rounded-lg border border-border p-3" data-testid="card-details">
                            <CardNote cardId={f.id} />
                            <CardHistoryView cardId={f.id} />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </CardBody>
            </Card>
          )}
          <OwnCards highlight={highlight} />
          <p className="text-xs text-muted">{FLASHCARDS.length} cards are written for the course. Your own cards are counted apart from them.</p>
        </div>
      )}
    </div>
  );
}

export default function FlashcardsPage() {
  return <Suspense><FlashcardsInner /></Suspense>;
}
