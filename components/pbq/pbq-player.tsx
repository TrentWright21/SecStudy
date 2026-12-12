"use client";
import { useEffect, useRef, useState } from "react";
import { Lightbulb, Timer } from "lucide-react";
import { Badge, Button, Card, CardBody } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { PBQ_BY_ID } from "@/lib/content";
import type { PbqResponse } from "@/lib/pbq/schema";
import { scorePbq } from "@/lib/pbq/score";
import { answerPbq, notePbqCheck, revealPbqHint, submitPbq, tickPbq } from "@/lib/state/actions";
import type { Reveal } from "./parts";
import { PartEditor, PbqBrief, formatDuration } from "./brief";
import { PbqReview } from "./pbq-review";

/** Wall-clock milliseconds. Called only from event handlers and effects, never while rendering. */
const nowMs = () => Date.now();

/**
 * One PBQ attempt on screen. Guided attempts offer a hint and a check per
 * part. Exam attempts show neither and give no feedback until submission.
 * When the attempt is submitted this shows the review, unless `onSubmitted`
 * is given, in which case the parent decides what comes next.
 */
export function PbqPlayer({ attemptId, onSubmitted, position }: { attemptId: string; onSubmitted?: (attemptId: string) => void; position?: string }) {
  const attempt = useStore((s) => s.state.pbqs.find((x) => x.id === attemptId));
  const apply = useStore((s) => s.apply);
  const flush = useStore((s) => s.flush);
  const now = useNow(1000);
  // When the task came on screen, or when time was last saved. Null while the tab is hidden.
  const [since, setSince] = useState<number | null>(nowMs);
  const sinceRef = useRef<number | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    sinceRef.current = since;
  }, [since]);

  /** Time on screen since the last save; restarts the count. */
  const take = () => {
    const t = nowMs();
    const d = sinceRef.current === null ? 0 : Math.max(0, t - sinceRef.current);
    sinceRef.current = t;
    setSince(t);
    return d;
  };

  useEffect(() => {
    const save = () => {
      const d = sinceRef.current === null ? 0 : Math.max(0, nowMs() - sinceRef.current);
      if (d > 0) useStore.getState().apply((s, t) => tickPbq(s, attemptId, d, t));
    };
    const onVisibility = () => {
      if (document.hidden) {
        save();
        sinceRef.current = null;
        setSince(null);
      } else {
        sinceRef.current = nowMs();
        setSince(sinceRef.current);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      save();
    };
  }, [attemptId]);

  const pbq = attempt ? PBQ_BY_ID.get(attempt.pbqId) : undefined;
  if (!attempt || !pbq) return <p className="text-sm text-warning">This PBQ attempt could not be found.</p>;
  if (attempt.submittedAt) return <PbqReview attemptId={attempt.id} />;

  const guided = attempt.mode === "guided";
  const result = scorePbq(pbq, attempt.responses);
  const elapsed = attempt.activeMs + (since === null ? 0 : Math.max(0, now.getTime() - since));
  const unanswered = pbq.parts.map((p, i) => (result.unanswered.includes(p.id) ? i + 1 : 0)).filter(Boolean);

  const change = (partId: string, response: PbqResponse) => {
    const ms = take();
    apply((s, t) => answerPbq(s, { attemptId, partId, response, ms }, t));
    setChecked((c) => (c[partId] ? { ...c, [partId]: false } : c));
    setConfirming(false);
  };

  const submit = () => {
    const ms = take();
    apply((s, t) => submitPbq(s, attemptId, ms, t));
    onSubmitted?.(attemptId);
    void flush();
  };

  return (
    <div className="space-y-5" data-testid="pbq-player" data-pbq-id={pbq.id} data-mode={attempt.mode}>
      <PbqBrief pbq={pbq}>
        <Badge color={guided ? "#34d399" : "#fbbf24"}>{guided ? "Guided practice" : "Exam mode"}</Badge>
        {position && <span className="text-xs text-muted">{position}</span>}
      </PbqBrief>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums" title="Time on this task">
          <Timer className="h-3.5 w-3.5" aria-hidden /> {formatDuration(elapsed)}
        </span>
        <span>Suggested time: about {pbq.estimatedMinutes} minutes. The clock is a guide and never cuts you off.</span>
      </div>
      <p className="rounded-lg border border-border bg-surface-2/50 p-3 text-sm text-muted" data-testid="pbq-mode-note">
        {guided
          ? "Guided practice: each part has a hint, and you can check a part as often as you like before you submit. The full solution appears after you submit."
          : "Exam mode: no hints and no feedback until you submit. Partial credit is given for the parts you get right."}
      </p>

      {pbq.parts.map((part, i) => {
        const partResult = result.parts[i];
        const isChecked = guided && !!checked[part.id];
        const hintOpen = guided && attempt.hints.includes(part.id);
        const reveal: Reveal | null = isChecked ? { ok: new Map(partResult.units.map((u) => [u.id, u.ok])), answers: false } : null;
        return (
          <Card key={part.id} data-testid={`pbq-part-${part.id}`}>
            <CardBody className="space-y-3 pt-4">
              <p className="text-xs uppercase tracking-wide text-muted">
                Part {i + 1} of {pbq.parts.length} · {part.points} {part.points === 1 ? "point" : "points"}
              </p>
              <p className="text-[15px] font-medium leading-relaxed">{part.prompt}</p>
              <PartEditor part={part} response={attempt.responses[part.id]} onChange={(r) => change(part.id, r)} locked={false} reveal={reveal} />
              {guided && (
                <div className="space-y-2 border-t border-border pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      data-testid={`pbq-check-${part.id}`}
                      onClick={() => {
                        setChecked((c) => ({ ...c, [part.id]: true }));
                        apply((s, t) => notePbqCheck(s, attemptId, t));
                      }}
                    >
                      Check this part
                    </Button>
                    <Button variant="ghost" size="sm" data-testid={`pbq-hint-button-${part.id}`} disabled={hintOpen} onClick={() => apply((s, t) => revealPbqHint(s, attemptId, part.id, t))}>
                      <Lightbulb className="h-4 w-4" /> {hintOpen ? "Hint shown" : "Show hint"}
                    </Button>
                    {isChecked && (
                      <span className="text-sm" role="status" data-testid={`pbq-check-result-${part.id}`}>
                        {partResult.answered ? partResult.summary : "Nothing entered yet."}
                      </span>
                    )}
                  </div>
                  {hintOpen && (
                    <p className="rounded-lg bg-surface-2 p-3 text-sm" data-testid={`pbq-hint-${part.id}`}>
                      <b>Hint.</b> {part.hint}
                    </p>
                  )}
                </div>
              )}
            </CardBody>
          </Card>
        );
      })}

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
        {confirming ? (
          <div className="flex flex-wrap items-center gap-3" role="alert">
            <p className="text-sm text-warning">
              {unanswered.length === 1 ? `Part ${unanswered[0]} has` : `Parts ${unanswered.join(", ")} have`} no answer yet and would earn nothing. Submit anyway?
            </p>
            <Button variant="danger" size="sm" onClick={submit} data-testid="pbq-submit-confirm">
              Submit anyway
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setConfirming(false)}>
              Keep working
            </Button>
          </div>
        ) : (
          <Button onClick={() => (unanswered.length ? setConfirming(true) : submit())} data-testid="pbq-submit">
            Submit answer
          </Button>
        )}
      </div>
    </div>
  );
}
