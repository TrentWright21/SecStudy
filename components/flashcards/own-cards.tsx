"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Card, CardBody, CardHeader, cn } from "@/components/ui";
import { topicLabel } from "@/lib/content";
import {
  addCustomCard,
  deleteCustomCard,
  updateCustomCard,
} from "@/lib/state/actions";
import { useStore } from "@/lib/state/store";
import { formatDate, localDate } from "@/lib/scheduling/dates";
import { CardHistoryView } from "./card-details";
import { CustomCardForm } from "./custom-card-form";

const clip = (text: string, max: number) =>
  text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;

/**
 * The learner's own flashcards on the Flashcards page: write one, edit one,
 * delete one. A new card joins the deck at once and is due straight away.
 */
export function OwnCards({ highlight }: { highlight?: string | null }) {
  const cards = useStore((s) => s.state.customCards);
  const srs = useStore((s) => s.state.srs);
  const apply = useStore((s) => s.apply);
  const [writing, setWriting] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  // A link to this section (#own-cards, or a search hit on one of these cards) lands on it: the page is drawn
  // after the saved progress loads, which is too late for the browser's own jump to the anchor.
  const wanted = Boolean(highlight && cards.some((c) => c.id === highlight));
  useEffect(() => {
    if (wanted || window.location.hash === "#own-cards")
      ref.current?.scrollIntoView({ block: "start" });
  }, [wanted]);

  return (
    <div id="own-cards" ref={ref} className="scroll-mt-20">
      <Card data-testid="own-cards">
        <CardHeader
          title={`Your own cards (${cards.length})`}
          description="Cards you write yourself or make from a question. They are scheduled like every other card, but they are your own text, so they never count toward mastery or the readiness benchmarks."
          action={
            !writing && (
              <Button
                size="sm"
                variant="secondary"
                className="shrink-0 whitespace-nowrap"
                onClick={() => setWriting(true)}
                data-testid="write-card"
              >
                <Plus className="h-4 w-4" /> Write a card
              </Button>
            )
          }
        />
        <CardBody className="space-y-4">
          {writing && (
            <div className="rounded-lg border border-border p-3">
              <CustomCardForm
                initial={{
                  front: "",
                  back: "",
                  note: "",
                  objectiveId: null,
                  questionId: null,
                }}
                saveLabel="Add to my deck"
                onCancel={() => setWriting(false)}
                onSave={(input) => {
                  apply((s, now) => addCustomCard(s, input, now).state);
                  setWriting(false);
                }}
              />
            </div>
          )}
          {cards.length === 0 && !writing ? (
            <p className="text-sm text-muted">
              None yet. Write one here, or use &quot;Make a flashcard from this
              question&quot; under any question&apos;s explanation, for example
              on the{" "}
              <Link href="/weak-areas" className="text-accent hover:underline">
                Weak Areas
              </Link>{" "}
              page.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {[...cards].reverse().map((c) => {
                const st = srs[c.id];
                return (
                  <li
                    key={c.id}
                    className={cn(
                      "space-y-2 py-3 text-sm",
                      highlight === c.id && "-mx-2 rounded-lg bg-accent/10 px-2",
                    )}
                    data-testid="own-card"
                    data-card-id={c.id}
                  >
                    {editing === c.id ? (
                      <CustomCardForm
                        initial={c}
                        saveLabel="Save changes"
                        onCancel={() => setEditing(null)}
                        onSave={(input) => {
                          apply((s, now) =>
                            updateCustomCard(s, c.id, input, now),
                          );
                          setEditing(null);
                        }}
                      />
                    ) : (
                      <>
                        <div className="flex flex-wrap items-start gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="font-medium">{clip(c.front, 200)}</p>
                            <p className="text-muted">{clip(c.back, 200)}</p>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditing(c.id)}
                            aria-label={`Edit card: ${clip(c.front, 60)}`}
                          >
                            <Pencil className="h-4 w-4" /> Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeleting(c.id)}
                            aria-label={`Delete card: ${clip(c.front, 60)}`}
                          >
                            <Trash2 className="h-4 w-4" /> Delete
                          </Button>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                          {c.objectiveId ? (
                            <Badge>{topicLabel(c.objectiveId)}</Badge>
                          ) : (
                            <Badge>No topic</Badge>
                          )}
                          {c.questionId && <Badge>From a question</Badge>}
                          {st && (
                            <span>
                              Next: {formatDate(localDate(st.due))} ·{" "}
                              {st.reps} review{st.reps === 1 ? "" : "s"} ·{" "}
                              {st.lapses} lapse{st.lapses === 1 ? "" : "s"}
                            </span>
                          )}
                        </div>
                        {st && st.reps > 0 && (
                          <details className="text-sm">
                            <summary className="cursor-pointer text-xs text-muted hover:text-text">
                              Review history
                            </summary>
                            <div className="mt-2">
                              <CardHistoryView cardId={c.id} />
                            </div>
                          </details>
                        )}
                        {deleting === c.id && (
                          <div
                            className="flex flex-wrap items-center gap-2 rounded-lg bg-danger/10 px-3 py-2"
                            role="alertdialog"
                            aria-label="Delete this card?"
                          >
                            <span>
                              Delete this card and its review schedule? This
                              cannot be undone.
                            </span>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                apply((s, now) =>
                                  deleteCustomCard(s, c.id, now),
                                );
                                setDeleting(null);
                              }}
                              data-testid="confirm-delete-card"
                            >
                              Yes, delete it
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setDeleting(null)}
                            >
                              Keep it
                            </Button>
                          </div>
                        )}
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
