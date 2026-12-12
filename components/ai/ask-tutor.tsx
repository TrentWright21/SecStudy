"use client";
import { useRef, useState } from "react";
import { Bot, Loader2 } from "lucide-react";
import { Button } from "@/components/ui";
import { useAiStatus } from "@/hooks/use-ai-status";
import { useStore } from "@/lib/state/store";
import { assessmentInProgress } from "@/lib/state/derived";
import { streamTutor } from "@/lib/ai/client";
import type { TutorMode } from "@/lib/ai/request";
import { RichText } from "@/components/learning/rich-text";

/**
 * Contextual "Explain this" / "Explain my mistake" button. Shows an honest
 * disabled state when the tutor is not configured.
 */
export function AskTutor({
  mode,
  label,
  lessonId,
  objectiveId,
  questionId,
  selected,
  prompt,
}: {
  mode: TutorMode;
  label: string;
  lessonId?: string;
  objectiveId?: string;
  questionId?: string;
  selected?: string[];
  prompt?: string;
}) {
  const status = useAiStatus();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  const inExam = useStore((s) => assessmentInProgress(s.state, new Date()));

  if (status?.enabled && inExam) {
    return (
      <p className="text-xs text-muted">
        <Bot className="mr-1 inline h-3.5 w-3.5" aria-hidden />
        The AI tutor is off while a mock exam or an exam-mode PBQ is in progress.
      </p>
    );
  }

  if (status && !status.enabled) {
    return (
      <p className="text-xs text-muted">
        <Bot className="mr-1 inline h-3.5 w-3.5" aria-hidden />
        AI tutor unavailable: {status.reason} The explanation above is complete without it.
      </p>
    );
  }

  const run = async () => {
    setBusy(true);
    setError(null);
    setText("");
    abort.current = new AbortController();
    try {
      const message =
        prompt ??
        (mode === "explain-mistake"
          ? "I got this question wrong. Help me understand the distinction I missed."
          : "Explain this concept in a different way than the lesson did.");
      // Read again at send time: the server refuses the request while an exam or an exam-mode PBQ is being sat.
      const examMode = assessmentInProgress(useStore.getState().state, new Date());
      await streamTutor({ mode, message, lessonId, objectiveId, questionId, selected, ...(examMode ? { examMode } : {}) }, (t) => setText((x) => x + t), abort.current.signal);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <Button size="sm" variant="secondary" onClick={run} disabled={!status || busy}>
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Bot className="h-3.5 w-3.5" />} {label}
      </Button>
      {error && <p className="text-xs text-danger">{error}</p>}
      {text && (
        <div className="rounded-lg border border-border bg-surface-2 p-3" aria-live="polite">
          <RichText text={text} className="prose-lesson text-sm" />
          <p className="mt-2 text-[11px] text-muted">AI-generated. Check it against the lesson and its sources.</p>
        </div>
      )}
    </div>
  );
}
