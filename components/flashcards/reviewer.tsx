"use client";
import { useEffect, useMemo, useState } from "react";
import { Bookmark, BookmarkCheck, RotateCcw } from "lucide-react";
import { Badge, Button, Kbd, cn } from "@/components/ui";
import { topicColor, topicLabel } from "@/lib/content";
import { deckCard } from "@/lib/state/cards";
import { useStore } from "@/lib/state/store";
import { reviewCard, toggleCardBookmark } from "@/lib/state/actions";
import { newCardState, previewIntervals, type RatingName } from "@/lib/srs/fsrs";
import { CardHistoryView, CardNote } from "./card-details";

const RATINGS: { name: RatingName; label: string; key: string; cls: string }[] = [
  { name: "again", label: "Again", key: "1", cls: "border-danger/50 hover:bg-danger/10" },
  { name: "hard", label: "Hard", key: "2", cls: "border-warning/50 hover:bg-warning/10" },
  { name: "good", label: "Good", key: "3", cls: "border-success/50 hover:bg-success/10" },
  { name: "easy", label: "Easy", key: "4", cls: "border-accent/50 hover:bg-accent/10" },
];

/**
 * Reviews a fixed queue of card IDs. "Again" puts the card back at the end of
 * this session's queue so it is seen again before finishing.
 * Keyboard: Space/Enter flips, 1-4 rate.
 * Once the answer is showing, the learner's own note on the card and the
 * card's review history sit under the rating buttons.
 */
export function FlashcardReviewer({ cardIds, onDone }: { cardIds: string[]; onDone?: (reviewed: number) => void }) {
  const apply = useStore((s) => s.apply);
  const srs = useStore((s) => s.state.srs);
  const customCards = useStore((s) => s.state.customCards);
  const [queue, setQueue] = useState<string[]>(cardIds);
  const [flipped, setFlipped] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const id = queue[0];
  const card = id ? deckCard({ customCards }, id) : undefined;
  const state = id ? srs[id] : undefined;
  const intervals = useMemo(() => (id ? previewIntervals(state ?? newCardState(id, new Date()), new Date()) : null), [id, state]);

  const rate = (r: RatingName) => {
    if (!id) return;
    apply((s, now) => reviewCard(s, id, r, now));
    setReviewed((n) => n + 1);
    setFlipped(false);
    // "Again" puts the card back at the end. The queue is worked out here, not inside a state updater,
    // so that telling the page the queue is finished never happens while this component is rendering.
    const rest = queue.slice(1);
    const next = r === "again" ? [...rest, id] : rest;
    setQueue(next);
    if (next.length === 0) onDone?.(reviewed + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) return;
      if (!card) return;
      if (e.key === " " || e.key === "Enter") {
        if (t?.tagName === "BUTTON" || t?.tagName === "SUMMARY") return;
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && ["1", "2", "3", "4"].includes(e.key)) {
        rate(RATINGS[Number(e.key) - 1].name);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!card) {
    return (
      <div className="rounded-xl border border-dashed border-border p-8 text-center" role="status">
        <p className="font-medium">{reviewed ? `Done: ${reviewed} review${reviewed === 1 ? "" : "s"} recorded.` : "No cards in this queue."}</p>
        <p className="mt-1 text-sm text-muted">Each card&apos;s next review date was scheduled with FSRS.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="flashcard" data-card-id={card.id}>
      <div className="flex items-center justify-between text-xs text-muted">
        <span>{queue.length} left in this queue</span>
        <span className="hidden gap-1 sm:flex">
          <Kbd>Space</Kbd> flip · <Kbd>1</Kbd>-<Kbd>4</Kbd> rate
        </span>
      </div>
      <button
        onClick={() => setFlipped((f) => !f)}
        className="relative flex min-h-56 w-full flex-col items-center justify-center rounded-xl border border-border bg-surface p-8 text-center transition-colors hover:bg-surface-2"
        aria-pressed={flipped}
      >
        <div className="absolute left-4 top-3 flex gap-1.5">
          {card.objectiveId && <Badge color={topicColor(card.objectiveId)}>{topicLabel(card.objectiveId)}</Badge>}
          <Badge>{card.custom ? "your card" : card.kind}</Badge>
        </div>
        <p className={card.front.length > 220 ? "whitespace-pre-line text-base font-medium" : "whitespace-pre-line text-lg font-medium"}>{card.front}</p>
        {flipped ? (
          <div className="mt-5 border-t border-border pt-5">
            <p className="whitespace-pre-line text-base">{card.back}</p>
            {card.note && <p className="mt-2 whitespace-pre-line text-sm text-muted">{card.note}</p>}
          </div>
        ) : (
          <p className="mt-5 text-xs text-muted">Recall the answer, then flip</p>
        )}
      </button>
      <div className="flex items-center gap-2">
        {flipped ? (
          <div className="grid flex-1 grid-cols-4 gap-2" role="group" aria-label="Rate your recall">
            {RATINGS.map((r) => (
              <button key={r.name} onClick={() => rate(r.name)} className={cn("rounded-lg border px-2 py-2 text-sm", r.cls)}>
                <span className="block font-medium">{r.label}</span>
                <span className="block text-[11px] text-muted">{intervals?.[r.name]}</span>
              </button>
            ))}
          </div>
        ) : (
          <Button className="flex-1 justify-center" onClick={() => setFlipped(true)}>
            <RotateCcw className="h-4 w-4" /> Show answer
          </Button>
        )}
        {state && (
          <Button variant="ghost" size="icon" onClick={() => apply((s, now) => toggleCardBookmark(s, card.id, now))} aria-label={state.bookmarked ? "Remove bookmark" : "Bookmark card"}>
            {state.bookmarked ? <BookmarkCheck className="h-4 w-4 text-accent" /> : <Bookmark className="h-4 w-4" />}
          </Button>
        )}
      </div>
      {flipped && state && (
        <div className="space-y-3 border-t border-border pt-3" data-testid="card-extras">
          {/* One of the learner's own cards already carries their note, edited with the card. */}
          {!card.custom && <CardNote key={card.id} cardId={card.id} />}
          <details className="group text-sm">
            <summary className="cursor-pointer text-muted hover:text-text">Review history</summary>
            <div className="mt-2">
              <CardHistoryView cardId={card.id} />
            </div>
          </details>
        </div>
      )}
    </div>
  );
}
