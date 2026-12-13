"use client";
import { useMemo, useState } from "react";
import { StickyNote } from "lucide-react";
import { Button } from "@/components/ui";
import { cardHistory } from "@/lib/state/cards";
import { setCardNote } from "@/lib/state/actions";
import { useStore } from "@/lib/state/store";
import { CARD_NOTE_LIMIT } from "@/lib/state/types";
import { formatDate } from "@/lib/scheduling/dates";

const RATING_LABEL = { again: "Again", hard: "Hard", good: "Good", easy: "Easy" } as const;
/** Reviews listed before "Show all". */
const HISTORY_SHOWN = 8;

/**
 * The learner's personal note on a card in their deck: shown, added, changed
 * or removed. Nothing is drawn for a card that is not in the deck yet, because
 * the note is kept with the card's schedule.
 */
export function CardNote({ cardId }: { cardId: string }) {
  const apply = useStore((s) => s.apply);
  const inDeck = useStore((s) => cardId in s.state.srs);
  const note = useStore((s) => s.state.srs[cardId]?.note ?? "");
  const [draft, setDraft] = useState<string | null>(null);
  if (!inDeck) return null;
  const fieldId = `card-note-${cardId}`;

  if (draft === null) {
    return note ? (
      <div data-testid="card-note" className="rounded-lg border border-border bg-surface-2/50 px-3 py-2 text-left text-sm">
        <p className="text-xs text-muted">Your note</p>
        <p className="mt-0.5 whitespace-pre-line">{note}</p>
        <Button size="sm" variant="ghost" className="-ml-2 mt-1" onClick={() => setDraft(note)}>
          Edit note
        </Button>
      </div>
    ) : (
      <Button size="sm" variant="ghost" onClick={() => setDraft("")} data-testid="add-card-note">
        <StickyNote className="h-4 w-4" aria-hidden /> Add a note
      </Button>
    );
  }

  const save = (text: string) => {
    apply((s, now) => setCardNote(s, cardId, text, now));
    setDraft(null);
  };
  return (
    <form
      className="space-y-2 text-left"
      onSubmit={(e) => {
        e.preventDefault();
        save(draft);
      }}
    >
      <label htmlFor={fieldId} className="block text-xs text-muted">
        Your note on this card
      </label>
      <textarea id={fieldId} autoFocus rows={3} maxLength={CARD_NOTE_LIMIT} className="input min-h-20" value={draft} onChange={(e) => setDraft(e.target.value)} />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" type="submit">
          Save note
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setDraft(null)}>
          Cancel
        </Button>
        {note && (
          <Button size="sm" variant="ghost" onClick={() => save("")}>
            Remove note
          </Button>
        )}
        <span className="ml-auto text-xs tabular-nums text-muted">
          {draft.length} / {CARD_NOTE_LIMIT}
        </span>
      </div>
    </form>
  );
}

/** Every review of one card, newest first: when, how it was rated, and the recall predicted just before. */
export function CardHistoryView({ cardId }: { cardId: string }) {
  const reviewLog = useStore((s) => s.state.reviewLog);
  const history = useMemo(() => cardHistory({ reviewLog }, cardId), [reviewLog, cardId]);
  const [all, setAll] = useState(false);
  const total = history.reviews.length;
  if (total === 0) return <p className="text-left text-sm text-muted" data-testid="card-history">No reviews of this card yet.</p>;
  const shown = all ? history.reviews : history.reviews.slice(0, HISTORY_SHOWN);
  const first = history.reviews[total - 1];
  return (
    <div className="space-y-2 text-left text-sm" data-testid="card-history">
      <p className="text-muted">
        Reviewed {total} time{total === 1 ? "" : "s"} since {formatDate(first.date, { month: "short", day: "numeric", year: "numeric" })}; rated Again {history.again} time
        {history.again === 1 ? "" : "s"}.
      </p>
      <div className="relative overflow-x-auto rounded-lg border border-border" role="region" aria-label="Review history, table" tabIndex={0}>
        <table className="w-full text-left text-xs">
          <thead className="text-muted">
            <tr className="border-b border-border">
              <th scope="col" className="px-3 py-1.5 font-medium">Date</th>
              <th scope="col" className="px-3 py-1.5 font-medium">Rated</th>
              <th scope="col" className="px-3 py-1.5 font-medium">Predicted recall before</th>
              <th scope="col" className="px-3 py-1.5 font-medium">Since the review before</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {shown.map((r) => (
              <tr key={r.at}>
                <td className="whitespace-nowrap px-3 py-1.5">{formatDate(r.date, { month: "short", day: "numeric", year: "numeric" })}</td>
                <td className="px-3 py-1.5">{RATING_LABEL[r.rating]}</td>
                <td className="px-3 py-1.5 tabular-nums">{r.retrievability === null ? "First review" : `${Math.round(r.retrievability * 100)}%`}</td>
                <td className="px-3 py-1.5 tabular-nums">{r.daysSincePrevious === null ? "" : r.daysSincePrevious === 0 ? "Same day" : `${r.daysSincePrevious} day${r.daysSincePrevious === 1 ? "" : "s"}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {total > HISTORY_SHOWN && (
        <Button size="sm" variant="ghost" onClick={() => setAll((x) => !x)}>
          {all ? `Show the latest ${HISTORY_SHOWN}` : `Show all ${total}`}
        </Button>
      )}
    </div>
  );
}
