"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { Bot, Send, Square } from "lucide-react";
import { Button, Card, CardBody, CardHeader, PageHeader } from "@/components/ui";
import { RichText } from "@/components/learning/rich-text";
import { useAiStatus } from "@/hooks/use-ai-status";
import { streamTutor } from "@/lib/ai/client";
import { MAX_HISTORY, MAX_MESSAGE_CHARS, type TutorMode } from "@/lib/ai/request";
import { BLUEPRINT, EXAM_FORM_BY_ID, PBQ_BY_ID } from "@/lib/content";
import { useStore } from "@/lib/state/store";
import { PBQ_EXAM_ACTIVE_MS, assessmentInProgress, examBeingSat, pbqExamInProgress } from "@/lib/state/derived";
import { useNow } from "@/hooks/use-now";

const MODES: { id: TutorMode; label: string }[] = [
  { id: "teach", label: "Teach me" },
  { id: "beginner", label: "Explain like I'm new" },
  { id: "deep-dive", label: "Technical deep dive" },
  { id: "quiz", label: "Quiz me" },
  { id: "socratic", label: "Socratic" },
  { id: "scenario", label: "Scenario practice" },
  { id: "exam-coach", label: "Exam coach" },
];

type Turn = { role: "user" | "assistant"; content: string };

export default function TutorPage() {
  const status = useAiStatus();
  const [mode, setMode] = useState<TutorMode>("teach");
  const [objectiveId, setObjectiveId] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  const state = useStore((s) => s.state);
  const now = useNow();
  const exam = examBeingSat(state, now);
  const pbqExam = pbqExamInProgress(state, now);

  const send = async () => {
    const message = input.trim();
    if (!message || busy) return;
    const history = turns.slice(-MAX_HISTORY);
    setTurns((t) => [...t, { role: "user", content: message }, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    setError(null);
    abort.current = new AbortController();
    try {
      await streamTutor(
        // Read again at send time: the server refuses the request while an exam or an exam-mode PBQ is being sat.
        { mode, message, history, ...(objectiveId ? { objectiveId } : {}), ...(assessmentInProgress(useStore.getState().state, new Date()) ? { examMode: true } : {}) },
        (chunk) =>
          setTurns((t) => {
            const c = [...t];
            c[c.length - 1] = { role: "assistant", content: c[c.length - 1].content + chunk };
            return c;
          }),
        abort.current.signal,
      );
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError((e as Error).message || "The tutor request failed.");
      setTurns((t) => (t.at(-1)?.content === "" ? t.slice(0, -1) : t));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-4">
      <PageHeader title="AI Tutor" description="Optional. Answers are grounded in this app's verified lesson content and can still be wrong; check them against the lesson and sources." />
      {status === null ? (
        <p className="text-sm text-muted">Checking tutor status…</p>
      ) : !status.enabled ? (
        <Card>
          <CardHeader title="The tutor is turned off" description="Every lesson, quiz and flashcard works without it." />
          <CardBody className="space-y-2 text-sm text-muted">
            <p>{status.reason}</p>
            <p>
              To enable it on your own machine, follow the &quot;Optional AI tutor&quot; steps in the README: put your provider settings in <code>.env.local</code>{" "}
              and restart the dev server. Keys stay on the server and are never typed into this app.
            </p>
          </CardBody>
        </Card>
      ) : exam ? (
        <Card data-testid="tutor-exam-block">
          <CardHeader title="The tutor is off during a mock exam" description={`${EXAM_FORM_BY_ID.get(exam.formId)?.title ?? "A mock exam"} is in progress.`} />
          <CardBody className="space-y-2 text-sm text-muted">
            <p>
              A mock exam is only useful if you sit it without help, so the tutor does not answer until the exam is submitted
              {exam.mode === "split" ? " or paused" : ""}.
            </p>
            <Link href="/exams" className="text-accent hover:underline">
              Go to the exam
            </Link>
          </CardBody>
        </Card>
      ) : pbqExam ? (
        <Card data-testid="tutor-pbq-block">
          <CardHeader title="The tutor is off during an exam-mode PBQ" description={`${PBQ_BY_ID.get(pbqExam.pbqId)?.title ?? "A PBQ"} is in progress.`} />
          <CardBody className="space-y-2 text-sm text-muted">
            <p>
              Exam mode gives no hints, so the tutor does not answer until the PBQ is submitted. It also comes back {PBQ_EXAM_ACTIVE_MS / 60_000} minutes after your
              last change, in case you left the PBQ unfinished.
            </p>
            <Link href="/pbq" className="text-accent hover:underline">
              Go to the PBQ page
            </Link>
          </CardBody>
        </Card>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <select className="input w-auto" aria-label="Tutor mode" value={mode} onChange={(e) => setMode(e.target.value as TutorMode)}>
              {MODES.map((m) => (<option key={m.id} value={m.id}>{m.label}</option>))}
            </select>
            <select className="input w-auto max-w-xs" aria-label="Focus objective" value={objectiveId} onChange={(e) => setObjectiveId(e.target.value)}>
              <option value="">Any objective</option>
              {BLUEPRINT.objectives.map((o) => (<option key={o.id} value={o.id}>{o.id} {o.title.slice(0, 50)}</option>))}
            </select>
            <span className="self-center text-xs text-muted">{status.provider} · {status.model} · up to {status.maxRequestsPerDay} requests/day</span>
          </div>
          <Card>
            <CardBody className="min-h-64 space-y-4 pt-5">
              {turns.length === 0 && <p className="text-sm text-muted">Ask about any Security+ topic. Pick an objective to ground the answer in that lesson&apos;s content.</p>}
              {turns.map((t, i) => (
                <div key={i} className={t.role === "user" ? "ml-auto max-w-[85%] rounded-lg bg-accent/15 p-3 text-sm" : "flex gap-2 text-sm"}>
                  {t.role === "assistant" && <Bot className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />}
                  <div className="prose-lesson min-w-0">{t.content ? <RichText text={t.content} /> : <span className="text-muted">Thinking…</span>}</div>
                </div>
              ))}
              {error && <p className="text-sm text-danger" role="alert">{error}</p>}
            </CardBody>
          </Card>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <textarea
              className="input min-h-12 flex-1"
              aria-label="Message the tutor"
              maxLength={MAX_MESSAGE_CHARS}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
            />
            {busy ? (
              <Button variant="secondary" onClick={() => abort.current?.abort()} aria-label="Stop"><Square className="h-4 w-4" /></Button>
            ) : (
              <Button type="submit" disabled={!input.trim()} aria-label="Send"><Send className="h-4 w-4" /></Button>
            )}
          </form>
        </>
      )}
    </div>
  );
}
