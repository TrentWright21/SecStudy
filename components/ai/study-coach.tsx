"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, Loader2 } from "lucide-react";
import { Button, Card, CardBody, CardHeader } from "@/components/ui";
import { RichText } from "@/components/learning/rich-text";
import { useAiStatus } from "@/hooks/use-ai-status";
import { useNow } from "@/hooks/use-now";
import { streamTutor } from "@/lib/ai/client";
import { LEARNER_SUMMARY_PARTS, learnerSummary } from "@/lib/ai/learner-summary";
import { newId, saveTutorChat, setTutorShareProgress } from "@/lib/state/actions";
import { assessmentInProgress } from "@/lib/state/derived";
import { useStore } from "@/lib/state/store";
import { localDate, toISODate } from "@/lib/scheduling/dates";

const QUESTION = "What should I focus on in today's study session, and why?";

/**
 * The study coach on the dashboard (spec section 18): one short piece of AI advice for today,
 * made from the learner's progress summary. It is asked for by pressing the button, never on
 * its own, because each request can cost money. The answer is saved, so it is still there when
 * the dashboard is opened again the same day. With the tutor off, the card says so and points
 * to the rule-based next step, which never needs AI.
 */
export function StudyCoach() {
  const status = useAiStatus();
  const now = useNow();
  const apply = useStore((s) => s.apply);
  const share = useStore((s) => s.state.tutor.shareProgress);
  const blocked = useStore((s) => assessmentInProgress(s.state, now));
  const saved = useStore((s) => s.state.tutor.chats.findLast((c) => c.place === "coach"));
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);

  // Today's saved advice is the first reply of the coach conversation, when it was asked today.
  const todays = saved && localDate(saved.createdAt) === toISODate(now) ? saved.turns.find((t) => t.role === "assistant")?.content : undefined;
  const shown = busy || text ? text : (todays ?? "");

  const ask = async () => {
    if (busy) return;
    const state = useStore.getState().state;
    const at = new Date();
    setBusy(true);
    setError(null);
    setText("");
    let reply = "";
    const controller = new AbortController();
    abort.current = controller;
    try {
      await streamTutor(
        { mode: "coach", message: QUESTION, learner: learnerSummary(state, at), ...(assessmentInProgress(state, at) ? { examMode: true } : {}) },
        (chunk) => {
          reply += chunk;
          setText(reply);
        },
        controller.signal,
      );
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError((e as Error).message || "The coach request failed.");
    } finally {
      setBusy(false);
      if (reply) {
        const turns = [
          { role: "user" as const, content: QUESTION },
          { role: "assistant" as const, content: reply },
        ];
        apply((s, when) => saveTutorChat(s, { id: newId(), place: "coach", turns }, when));
      }
    }
  };

  return (
    <Card data-testid="study-coach">
      <CardHeader title="Study coach" description="Optional AI advice for today, made from your progress. The plan above never depends on it." />
      <CardBody className="space-y-3 text-sm">
        {status === null ? (
          <p className="text-muted">Checking whether the AI tutor is on…</p>
        ) : !status.enabled ? (
          <p className="text-muted" data-testid="coach-off">
            <Bot className="mr-1 inline h-4 w-4" aria-hidden />
            The AI coach is off, so it has nothing to say here. Your next step above is chosen by fixed rules from your record and needs no AI.{" "}
            <Link href="/settings" className="text-accent underline">
              Tutor status
            </Link>
          </p>
        ) : blocked ? (
          <p className="text-muted">The coach is off while a mock exam or an exam-mode PBQ is in progress.</p>
        ) : !share ? (
          <div className="space-y-2" data-testid="coach-needs-sharing">
            <p className="text-muted">The coach works from your progress summary, and sharing it with the AI provider is turned off.</p>
            <Button size="sm" variant="secondary" onClick={() => apply((s, at) => setTutorShareProgress(s, true, at))}>
              Turn sharing on
            </Button>
          </div>
        ) : (
          <>
            {shown ? (
              <div className="rounded-lg border border-border bg-surface-2 p-3" aria-live="polite" aria-busy={busy} data-testid="coach-advice">
                <RichText text={shown} className="prose-lesson" />
                <p className="mt-2 text-[11px] text-muted">
                  AI-generated from your progress summary{todays && !text ? ", asked earlier today" : ""}. It can be wrong, and it is advice, not a prediction of your exam
                  result.
                </p>
              </div>
            ) : (
              busy && <p className="text-muted">Thinking…</p>
            )}
            {error && (
              <p className="text-danger" role="alert">
                {error}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2">
              {/* Not `disabled` while it works: a disabled button drops the keyboard's focus to the top of the page. */}
              <Button size="sm" variant="secondary" onClick={() => void ask()} aria-disabled={busy} className={busy ? "opacity-60" : undefined}>
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Bot className="h-3.5 w-3.5" aria-hidden />}
                {shown ? "Ask again" : "Ask the coach what to focus on today"}
              </Button>
              {saved && todays && !busy && (
                <Link href={`/tutor?chat=${encodeURIComponent(saved.id)}`} className="text-accent underline">
                  Continue in the tutor
                </Link>
              )}
            </div>
            <p className="text-xs text-muted" data-testid="coach-sent">
              Pressing the button sends your progress summary to {status.provider} ({status.model}): {LEARNER_SUMMARY_PARTS}. No name and no full history.
              {status.usage ? ` It uses one of your ${status.usage.remaining} requests left today.` : ""}
            </p>
          </>
        )}
      </CardBody>
    </Card>
  );
}
