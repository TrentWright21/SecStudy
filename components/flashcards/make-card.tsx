"use client";
import { useState } from "react";
import Link from "next/link";
import { Layers } from "lucide-react";
import { Button } from "@/components/ui";
import { QUESTION_BY_ID } from "@/lib/content";
import { addCustomCard } from "@/lib/state/actions";
import { cardDraftFromQuestion, customCardForQuestion } from "@/lib/state/cards";
import { useStore } from "@/lib/state/store";
import { CustomCardForm } from "./custom-card-form";

/**
 * "Make a flashcard from this question": shown wherever a question is on
 * screen with its explanation. It opens a draft (stem, correct answer,
 * explanation) for the learner to edit; saving adds the card to the deck, due
 * at once. A question has at most one such card.
 */
export function MakeCardFromQuestion({ questionId }: { questionId: string }) {
  const apply = useStore((s) => s.apply);
  const existing = useStore((s) => customCardForQuestion(s.state, questionId));
  const [open, setOpen] = useState(false);
  const q = QUESTION_BY_ID.get(questionId);
  if (!q) return null;

  if (existing) {
    return (
      <p className="text-xs text-muted" data-testid="card-made" role="status">
        You have a flashcard made from this question. It is in your deck.{" "}
        <Link href="/flashcards#own-cards" className="text-accent hover:underline">
          Your own cards
        </Link>
      </p>
    );
  }
  if (!open) {
    return (
      <Button size="sm" variant="ghost" onClick={() => setOpen(true)} data-testid="make-card">
        <Layers className="h-4 w-4" /> Make a flashcard from this question
      </Button>
    );
  }
  const draft = cardDraftFromQuestion(q);
  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <p className="mb-2 text-sm font-medium">New flashcard: edit the draft, then save</p>
      <CustomCardForm
        initial={draft}
        saveLabel="Add to my deck"
        warning={draft.needsRewrite ? "This question refers to an exhibit, which a card cannot show. Rewrite the front so that it makes sense by itself." : undefined}
        onCancel={() => setOpen(false)}
        onSave={(input) => {
          apply((s, now) => addCustomCard(s, input, now).state);
          setOpen(false);
        }}
      />
    </div>
  );
}
