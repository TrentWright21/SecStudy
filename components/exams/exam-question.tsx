"use client";
import { useState } from "react";
import { Badge } from "@/components/ui";
import type { Question } from "@/lib/content/schemas";
import { orderChoices } from "@/lib/scoring/choice-order";
import { topicColor, topicLabel } from "@/lib/content";
import { ChoiceList } from "@/components/learning/question-card";
import { MakeCardFromQuestion } from "@/components/flashcards/make-card";
import { AttachNote } from "@/components/notes/attach-note";

/**
 * One mock exam question. While the exam is open it shows only what the real
 * exam would: the stem, any exhibit and the choices. A click saves the answer
 * at once; there is no feedback. In review it reveals the key, a rationale for
 * every choice, the explanation and the objective.
 *
 * `seed` is the attempt id, so the choice order is stable for one sitting and
 * different on a retake. Mount with key={q.id}.
 */
export function ExamQuestion({
  q,
  seed,
  selected,
  onChange,
  review = false,
}: {
  q: Question;
  seed: string;
  selected: string[];
  onChange?: (selected: string[]) => void;
  review?: boolean;
}) {
  const [choices] = useState(() => orderChoices(q.id, q.choices, seed));
  const need = q.correct.length;

  const toggle = (id: string) => {
    if (review || !onChange) return;
    if (q.type === "single") onChange([id]);
    else onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  };

  return (
    <div className="space-y-4" data-testid="exam-question" data-question-id={q.id}>
      {(review || q.type === "multiple") && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          {review && <Badge color={topicColor(q.objectiveId)}>{topicLabel(q.objectiveId, "Obj. ")}</Badge>}
          {review && <Badge>{q.topic}</Badge>}
          {q.type === "multiple" && <Badge color="#a78bfa">Choose {need}</Badge>}
        </div>
      )}
      <p className="text-[15px] font-medium leading-relaxed">{q.stem}</p>
      {q.exhibit && (
        <pre tabIndex={0} className="overflow-x-auto rounded-lg border border-border bg-surface-2 p-3 font-mono text-xs leading-relaxed" aria-label="Exhibit">
          {q.exhibit}
        </pre>
      )}
      <ChoiceList q={q} choices={choices} selected={selected} onToggle={toggle} reveal={review} />
      {review && (
        <div className="rounded-lg border border-border bg-surface-2 p-4 text-sm">
          {selected.length === 0 && <p className="mb-1 font-medium text-warning">You left this question unanswered.</p>}
          <p className="text-muted">{q.explanation}</p>
          <div className="mt-3 space-y-2">
            <MakeCardFromQuestion questionId={q.id} />
            <AttachNote questionId={q.id} />
          </div>
        </div>
      )}
    </div>
  );
}
