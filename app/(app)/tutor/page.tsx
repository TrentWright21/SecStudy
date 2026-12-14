"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button, Card, CardBody, CardHeader, PageHeader } from "@/components/ui";
import { RichText } from "@/components/learning/rich-text";
import { TutorChat, type ChatStarter } from "@/components/ai/tutor-chat";
import { useAiStatus } from "@/hooks/use-ai-status";
import { BLUEPRINT, EXAM_FORM_BY_ID, LESSON_BY_ID, PBQ_BY_ID } from "@/lib/content";
import { clearTutorChats, deleteTutorChat, newId } from "@/lib/state/actions";
import { useStore } from "@/lib/state/store";
import { PBQ_EXAM_ACTIVE_MS, examBeingSat, pbqExamInProgress } from "@/lib/state/derived";
import type { TutorChat as SavedChat } from "@/lib/state/types";
import { formatDate, localDate } from "@/lib/scheduling/dates";
import { useNow } from "@/hooks/use-now";

const STARTERS: ChatStarter[] = [
  { label: "What should I study first?", mode: "coach", message: "Looking at my progress, what should I study first, and why?" },
  { label: "Make flashcards on this objective", mode: "flashcards", message: "Write flashcards on the objective in focus." },
  { label: "Review my attached note", mode: "review-note", message: "Review the note I attached: correct anything wrong and add what is missing.", needsNote: true },
];

/** Where a saved conversation was held, in words. */
function placeLabel(c: SavedChat): string {
  if (c.place === "coach") return "Study coach";
  if (c.place === "lesson") return `Lesson: ${LESSON_BY_ID.get(c.lessonId ?? "")?.title ?? "a lesson"}`;
  return c.objectiveId ? `Tutor page, objective ${c.objectiveId}` : "Tutor page";
}

function TutorInner() {
  const status = useAiStatus();
  const params = useSearchParams();
  const state = useStore((s) => s.state);
  const apply = useStore((s) => s.apply);
  const now = useNow();
  const exam = examBeingSat(state, now);
  const pbqExam = pbqExamInProgress(state, now);
  const linkedId = params.get("chat");
  // The conversation in the chat box: a saved one being continued, or a new one. `key` remakes the box when it changes.
  const [open, setOpen] = useState<{ key: string; chat?: SavedChat }>(() => {
    const chat = state.tutor.chats.find((c) => c.id === linkedId);
    return chat ? { key: chat.id, chat } : { key: "new" };
  });
  const [objectiveId, setObjectiveId] = useState(open.chat?.objectiveId ?? "");
  const [confirmClear, setConfirmClear] = useState(false);
  // A link to a conversation can arrive while this page is already open (the dashboard's coach card).
  const [linked, setLinked] = useState(linkedId);
  if (linkedId !== linked) {
    setLinked(linkedId);
    const chat = state.tutor.chats.find((c) => c.id === linkedId);
    if (chat) {
      setOpen({ key: chat.id, chat });
      setObjectiveId(chat.objectiveId ?? "");
    }
  }

  const resume = (chat: SavedChat) => {
    setOpen({ key: newId(), chat });
    setObjectiveId(chat.objectiveId ?? "");
    document.getElementById("tutor-message")?.focus();
  };
  const saved = [...state.tutor.chats].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const usable = status?.enabled && !exam && !pbqExam;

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
            <Link href="/exams" className="text-accent underline">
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
            <Link href="/pbq" className="text-accent underline">
              Go to the PBQ page
            </Link>
          </CardBody>
        </Card>
      ) : (
        <TutorChat
          key={open.key}
          place={open.chat?.place ?? "page"}
          lessonId={open.chat?.lessonId ?? undefined}
          objectiveId={objectiveId || undefined}
          resume={open.chat}
          starters={STARTERS}
          inputId="tutor-message"
          emptyText="Ask about any Security+ topic. Pick an objective to ground the answer in that lesson's content."
          controls={
            <>
              <select className="input w-auto max-w-full sm:max-w-xs" aria-label="Focus objective" value={objectiveId} onChange={(e) => setObjectiveId(e.target.value)}>
                <option value="">Any objective</option>
                {BLUEPRINT.objectives.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.id} {o.title.slice(0, 50)}
                  </option>
                ))}
              </select>
              <span className="self-center text-xs text-muted">
                {status.provider} · {status.model}
              </span>
            </>
          }
        />
      )}

      {saved.length > 0 && (
        <Card data-testid="saved-chats">
          <CardHeader
            title="Saved conversations"
            description={`The ${saved.length === 1 ? "one conversation" : `${saved.length} conversations`} kept in your record on this computer, newest first. The oldest are dropped past 20.`}
            action={
              confirmClear ? (
                <span className="flex shrink-0 gap-2">
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      apply(clearTutorChats);
                      setConfirmClear(false);
                      setOpen({ key: newId() });
                    }}
                  >
                    Delete all {saved.length}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirmClear(false)}>
                    Keep them
                  </Button>
                </span>
              ) : (
                <Button size="sm" variant="ghost" onClick={() => setConfirmClear(true)}>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete all
                </Button>
              )
            }
          />
          <CardBody>
            <ul className="space-y-2">
              {saved.map((c) => (
                <li key={c.id}>
                  <details className="rounded-lg border border-border bg-surface-2 px-3 py-2">
                    <summary className="cursor-pointer text-sm">
                      {c.title}
                      <span className="mt-0.5 block text-xs text-muted">
                        {placeLabel(c)} · {formatDate(localDate(c.updatedAt))} · {c.turns.length} message{c.turns.length === 1 ? "" : "s"}
                      </span>
                    </summary>
                    <div className="mt-3 space-y-3 border-t border-border pt-3 text-sm">
                      {c.turns.map((t, i) => (
                        <div key={i}>
                          <p className="text-xs font-medium text-muted">{t.role === "user" ? "You" : "Tutor"}</p>
                          <RichText text={t.content} className="prose-lesson" />
                        </div>
                      ))}
                      <div className="flex flex-wrap gap-2">
                        {usable && (
                          <Button size="sm" variant="secondary" onClick={() => resume(c)}>
                            Continue this conversation
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            apply((s, at) => deleteTutorChat(s, c.id, at));
                            if (open.chat?.id === c.id) setOpen({ key: newId() });
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete
                        </Button>
                      </div>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

export default function TutorPage() {
  return (
    <Suspense>
      <TutorInner />
    </Suspense>
  );
}
