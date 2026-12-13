"use client";
import { useId, useState } from "react";
import { Button } from "@/components/ui";
import { BLUEPRINT, PREREQUISITES } from "@/lib/content";
import { customCardProblems, type CustomCardInput } from "@/lib/state/cards";
import { CUSTOM_CARD_LIMITS } from "@/lib/state/types";

/**
 * The form for one of the learner's own flashcards: front, back, an optional
 * note and an optional topic. It reports what stops the card being saved and
 * calls `onSave` only with text that can be.
 */
export function CustomCardForm({
  initial,
  onSave,
  onCancel,
  saveLabel = "Save card",
  warning,
}: {
  initial: CustomCardInput;
  onSave: (input: CustomCardInput) => void;
  onCancel?: () => void;
  saveLabel?: string;
  /** Shown above the fields, for example when the draft needs rewriting. */
  warning?: string;
}) {
  const uid = useId();
  const [front, setFront] = useState(initial.front);
  const [back, setBack] = useState(initial.back);
  const [note, setNote] = useState(initial.note ?? "");
  const [objectiveId, setObjectiveId] = useState(initial.objectiveId ?? "");
  const [problems, setProblems] = useState<string[]>([]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const input: CustomCardInput = { front, back, note, objectiveId: objectiveId || null, questionId: initial.questionId ?? null };
    const found = customCardProblems(input);
    setProblems(found);
    if (found.length === 0) onSave(input);
  };

  const count = (text: string, max: number) => (
    <span className={text.trim().length > max ? "text-danger" : "text-muted"}>
      {text.trim().length} / {max}
    </span>
  );

  return (
    <form onSubmit={submit} className="space-y-3 text-sm" data-testid="custom-card-form">
      {warning && <p className="rounded-lg bg-warning/10 px-3 py-2 text-warning">{warning}</p>}
      <div>
        <label htmlFor={`${uid}-front`} className="flex justify-between font-medium">
          Front (the question) {count(front, CUSTOM_CARD_LIMITS.front)}
        </label>
        <textarea id={`${uid}-front`} className="input mt-1 min-h-20 w-full" value={front} onChange={(e) => setFront(e.target.value)} />
      </div>
      <div>
        <label htmlFor={`${uid}-back`} className="flex justify-between font-medium">
          Back (the answer) {count(back, CUSTOM_CARD_LIMITS.back)}
        </label>
        <textarea id={`${uid}-back`} className="input mt-1 min-h-16 w-full" value={back} onChange={(e) => setBack(e.target.value)} />
      </div>
      <div>
        <label htmlFor={`${uid}-note`} className="flex justify-between font-medium">
          Note, shown under the answer (optional) {count(note, CUSTOM_CARD_LIMITS.note)}
        </label>
        <textarea id={`${uid}-note`} className="input mt-1 min-h-16 w-full" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <div>
        <label htmlFor={`${uid}-topic`} className="font-medium">
          Topic (optional, for filtering)
        </label>
        <select id={`${uid}-topic`} className="input mt-1 w-full" value={objectiveId} onChange={(e) => setObjectiveId(e.target.value)}>
          <option value="">No topic</option>
          {BLUEPRINT.objectives.map((o) => (
            <option key={o.id} value={o.id}>
              {o.id} {o.title.length > 70 ? `${o.title.slice(0, 69).trimEnd()}…` : o.title}
            </option>
          ))}
          {PREREQUISITES.map((p) => (
            <option key={p.id} value={p.id}>
              Prerequisite: {p.title}
            </option>
          ))}
        </select>
      </div>
      {problems.length > 0 && (
        <ul className="list-disc space-y-0.5 pl-5 text-danger" role="alert" data-testid="custom-card-problems">
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm">
          {saveLabel}
        </Button>
        {onCancel && (
          <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
