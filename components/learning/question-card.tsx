"use client";
import { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { Badge, Button, cn } from "@/components/ui";
import type { Question } from "@/lib/content/schemas";
import { scoreAnswer } from "@/lib/scoring/scoring";
import { orderChoices } from "@/lib/scoring/choice-order";
import { topicColor, topicLabel } from "@/lib/content";
import { AskTutor } from "@/components/ai/ask-tutor";
import { MakeCardFromQuestion } from "@/components/flashcards/make-card";
import { AttachNote } from "@/components/notes/attach-note";
import { inPracticeBank } from "@/lib/quiz/builder";
import { BookmarkQuestion } from "./bookmark-question";

export interface QuestionResult {
  selected: string[];
  ms: number;
  confidence: "low" | "medium" | "high" | null;
}

/**
 * One question. In "feedback" mode it reveals the answer, explanation and a
 * rationale for every choice after submission. In "exam" mode it only reports
 * the selection to the parent and shows nothing.
 */
export function QuestionCard({
  q,
  mode,
  onSubmit,
  initial,
  index,
  total,
  salt = 0,
}: {
  q: Question;
  mode: "feedback" | "exam";
  onSubmit: (r: QuestionResult) => void;
  initial?: string[];
  index?: number;
  total?: number;
  /** Varies the choice order between attempts; the parent passes the number of earlier attempts. */
  salt?: number;
}) {
  const [selected, setSelected] = useState<string[]>(initial ?? []);
  const [confidence, setConfidence] = useState<QuestionResult["confidence"]>(null);
  const [submitted, setSubmitted] = useState(false);
  // Shuffled once per mount, so the order can't change while the question is on screen.
  const [choices] = useState(() => orderChoices(q.id, q.choices, salt));
  // Remounted per question (keyed by id), so the clock starts on mount.
  const started = useRef(0);
  const need = q.type === "multiple" ? q.correct.length : 1;

  useEffect(() => {
    started.current = Date.now();
  }, []);

  const toggle = (id: string) => {
    if (submitted && mode === "feedback") return;
    setSelected((s) => (q.type === "single" ? [id] : s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const submit = () => {
    setSubmitted(true);
    onSubmit({ selected, ms: Date.now() - started.current, confidence });
  };

  const result = submitted ? scoreAnswer(q, selected) : null;

  return (
    <div className="space-y-4" data-testid="question" data-question-id={q.id}>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
        {index !== undefined && total !== undefined && <span>Question {index + 1} of {total}</span>}
        <Badge color={topicColor(q.objectiveId)}>{topicLabel(q.objectiveId, "Obj. ")}</Badge>
        <Badge>{q.difficulty}</Badge>
        {q.type === "multiple" && <Badge color="#a78bfa">Choose {need}</Badge>}
        {inPracticeBank(q) && <BookmarkQuestion questionId={q.id} className="ml-auto" />}
      </div>
      <p className="text-[15px] font-medium leading-relaxed">{q.stem}</p>
      {q.exhibit && (
        <pre tabIndex={0} className="overflow-x-auto rounded-lg border border-border bg-surface-2 p-3 font-mono text-xs leading-relaxed" aria-label="Exhibit">
          {q.exhibit}
        </pre>
      )}
      <ChoiceList q={q} choices={choices} selected={selected} onToggle={toggle} reveal={submitted && mode === "feedback"} />

      {!submitted || mode === "exam" ? (
        <div className="flex flex-wrap items-center gap-3">
          {!submitted && (
            <div className="flex items-center gap-1 text-xs text-muted" role="group" aria-label="Confidence">
              Confidence:
              {(["low", "medium", "high"] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setConfidence(c)}
                  aria-pressed={confidence === c}
                  className={cn("rounded px-2 py-0.5", confidence === c ? "bg-surface-2 text-text" : "hover:text-text")}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
          <Button onClick={submit} disabled={selected.length === 0 || (mode === "exam" && submitted)} className="ml-auto">
            {mode === "exam" ? (submitted ? "Saved" : "Save answer") : "Check answer"}
          </Button>
        </div>
      ) : (
        <div className={cn("rounded-lg border p-4 text-sm", result?.correct ? "border-success/40 bg-success/5" : "border-danger/40 bg-danger/5")} role="status">
          <p className="font-medium">
            {result?.correct ? "Correct." : result && result.score > 0 ? `Partially correct (${Math.round(result.score * 100)}% credit).` : "Not quite."}
          </p>
          <p className="mt-1 text-muted">{q.explanation}</p>
          {!result?.correct && (
            <div className="mt-3">
              <AskTutor mode="explain-mistake" questionId={q.id} selected={selected} label="Explain my mistake" />
            </div>
          )}
          <div className="mt-3 space-y-2">
            <MakeCardFromQuestion questionId={q.id} />
            <AttachNote questionId={q.id} />
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * The answer choices of one question, in the order given. With `reveal` the
 * key is marked and every choice shows its rationale. Shared by practice
 * questions and mock exams.
 */
export function ChoiceList({
  q,
  choices,
  selected,
  onToggle,
  reveal,
}: {
  q: Question;
  choices: Question["choices"];
  selected: string[];
  onToggle: (id: string) => void;
  reveal: boolean;
}) {
  return (
    <div role={q.type === "single" ? "radiogroup" : "group"} aria-label="Answer choices" className="space-y-2">
      {choices.map((c, position) => {
        const picked = selected.includes(c.id);
        const isKey = q.correct.includes(c.id);
        const show = reveal;
        return (
          <div key={c.id}>
            <button
              role={q.type === "single" ? "radio" : "checkbox"}
              aria-checked={picked}
              onClick={() => onToggle(c.id)}
              className={cn(
                "flex w-full items-start gap-3 rounded-lg border p-3 text-left text-sm transition-colors",
                !show && (picked ? "border-accent bg-accent/10" : "border-border hover:bg-surface-2"),
                show && isKey && "border-success/60 bg-success/10",
                show && picked && !isKey && "border-danger/60 bg-danger/10",
                show && !picked && !isKey && "border-border opacity-70",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border text-[11px] font-semibold uppercase",
                  q.type === "single" ? "rounded-full" : "rounded",
                  picked ? "border-accent" : "border-border",
                )}
              >
                {show && isKey ? <Check className="h-3 w-3 text-success" /> : show && picked ? <X className="h-3 w-3 text-danger" /> : String.fromCharCode(97 + position)}
              </span>
              <span>{c.text}</span>
            </button>
            {show && <p className={cn("ml-8 mt-1 text-xs", isKey ? "text-success" : "text-muted")}>{c.rationale}</p>}
          </div>
        );
      })}
    </div>
  );
}
