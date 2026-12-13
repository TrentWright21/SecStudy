"use client";
import { useMemo, useState } from "react";
import { Play, X } from "lucide-react";
import { Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader } from "@/components/ui";
import { QuestionSet, type SetSummary } from "@/components/learning/question-set";
import { BLUEPRINT, PREREQUISITES, QUESTIONS, isPrerequisite, topicLabel } from "@/lib/content";
import { useStore } from "@/lib/state/store";

type Status = "all" | "unanswered" | "missed";
const DIFFS = ["foundational", "intermediate", "advanced", "exam"] as const;

/**
 * Practice bank. Draws only from the practice and lesson-check pools: the
 * diagnostic pool is kept for the baseline, and the mock pool is reserved
 * for full practice exams so their questions stay unseen.
 *
 * Prerequisite questions (Day 3's networking refresher) are in the bank but
 * apart: "All domains" means the five exam domains, and the prerequisite
 * questions are served only when their own entry is chosen, so a mixed set
 * never contains a question that is not on an exam objective.
 */
const BANK = QUESTIONS.filter((q) => q.pool === "practice" || q.pool === "lesson-check");
const PREREQUISITE_COUNT = BANK.filter((q) => isPrerequisite(q.objectiveId)).length;
const PREREQUISITE_DOMAIN = "0";

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export default function QuestionsPage() {
  const attempts = useStore((s) => s.state.attempts);
  const [domain, setDomain] = useState("all");
  const [objective, setObjective] = useState("all");
  const [diff, setDiff] = useState("all");
  const [status, setStatus] = useState<Status>("all");
  const [count, setCount] = useState(10);
  const [run, setRun] = useState<{ ids: string[]; mode: "feedback" | "exam"; key: number } | null>(null);
  const [summary, setSummary] = useState<SetSummary | null>(null);

  const lastById = useMemo(() => {
    const m = new Map<string, boolean>();
    for (const a of attempts) m.set(a.questionId, a.correct);
    return m;
  }, [attempts]);

  const filtered = BANK.filter(
    (q) =>
      (domain === "all" ? !isPrerequisite(q.objectiveId) : q.domain === domain) &&
      (objective === "all" || q.objectiveId === objective) &&
      (diff === "all" || q.difficulty === diff) &&
      (status === "all" || (status === "unanswered" ? !lastById.has(q.id) : lastById.get(q.id) === false)),
  );
  const objectives = domain === PREREQUISITE_DOMAIN ? PREREQUISITES : BLUEPRINT.objectives.filter((o) => domain === "all" || o.id.startsWith(domain + "."));

  if (run) {
    return (
      <div className="max-w-3xl space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Practice set ({run.mode === "exam" ? "exam mode" : "feedback mode"})</h1>
          <Button variant="ghost" onClick={() => setRun(null)}>
            <X className="h-4 w-4" /> End set
          </Button>
        </div>
        {summary ? (
          <Card>
            <CardHeader
              title={`Score: ${summary.correct} of ${summary.total} correct`}
              description={
                Object.keys(summary.byObjective).every(isPrerequisite)
                  ? "Every answer was saved. Prerequisite questions are not on an exam objective, so they do not change mastery, readiness or weak areas."
                  : "Every answer was saved and feeds your mastery and weak-area views."
              }
            />
            <CardBody>
              <ul className="space-y-1 text-sm">
                {Object.entries(summary.byObjective).map(([o, v]) => (
                  <li key={o}>
                    {topicLabel(o, "Objective ")}: {Math.round((v.score / v.n) * 100)}% across {v.n} question(s)
                  </li>
                ))}
              </ul>
              <Button className="mt-4" onClick={() => setRun(null)}>
                Back to the bank
              </Button>
            </CardBody>
          </Card>
        ) : (
          <QuestionSet key={run.key} questionIds={run.ids} mode={run.mode} context="quiz" onComplete={setSummary} />
        )}
      </div>
    );
  }

  const start = (mode: "feedback" | "exam") => {
    setSummary(null);
    setRun({ ids: shuffle(filtered).slice(0, count).map((q) => q.id), mode, key: Date.now() });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Question Bank"
        description={`${BANK.length - PREREQUISITE_COUNT} original practice questions on the exam objectives${PREREQUISITE_COUNT ? `, and ${PREREQUISITE_COUNT} prerequisite questions kept apart from them` : ""}. Mock-exam questions are held back so full exams stay unseen.`}
      />
      <Card>
        <CardBody className="grid gap-3 pt-5 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-sm">
            Domain
            <select className="input mt-1" value={domain} onChange={(e) => { setDomain(e.target.value); setObjective("all"); }}>
              <option value="all">All domains</option>
              {BLUEPRINT.domains.map((d) => (
                <option key={d.id} value={d.id}>{d.id}. {d.name}</option>
              ))}
              {PREREQUISITE_COUNT > 0 && <option value={PREREQUISITE_DOMAIN}>Prerequisites (not on the exam)</option>}
            </select>
          </label>
          <label className="text-sm">
            Objective
            <select className="input mt-1" value={objective} onChange={(e) => setObjective(e.target.value)}>
              <option value="all">{domain === PREREQUISITE_DOMAIN ? "All prerequisite topics" : "All objectives"}</option>
              {objectives.map((o) => (
                <option key={o.id} value={o.id}>{isPrerequisite(o.id) ? o.title : `${o.id} ${o.title.slice(0, 40)}`}</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Difficulty
            <select className="input mt-1" value={diff} onChange={(e) => setDiff(e.target.value)}>
              <option value="all">Any</option>
              {DIFFS.map((d) => (<option key={d} value={d}>{d}</option>))}
            </select>
          </label>
          <label className="text-sm">
            Show
            <select className="input mt-1" value={status} onChange={(e) => setStatus(e.target.value as Status)}>
              <option value="all">All questions</option>
              <option value="unanswered">Never answered</option>
              <option value="missed">Missed last time</option>
            </select>
          </label>
          <label className="text-sm">
            Set size
            <input type="number" className="input mt-1" min={1} max={90} value={count} onChange={(e) => setCount(Math.max(1, Math.min(90, Number(e.target.value) || 1)))} />
          </label>
        </CardBody>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        <Button disabled={filtered.length === 0} onClick={() => start("feedback")}>
          <Play className="h-4 w-4" /> Practice with feedback
        </Button>
        <Button variant="secondary" disabled={filtered.length === 0} onClick={() => start("exam")}>
          Timed-style (no feedback until the end)
        </Button>
        <span className="text-sm text-muted">{filtered.length} matching, set uses {Math.min(count, filtered.length)}</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No questions match these filters">
          Loosen a filter to see more questions.
        </EmptyState>
      ) : (
        <Card>
          <ul className="divide-y divide-border">
            {filtered.map((q) => (
              <li key={q.id} className="flex flex-wrap items-center gap-2 px-5 py-3 text-sm">
                <Badge>{topicLabel(q.objectiveId)}</Badge>
                <Badge>{q.difficulty}</Badge>
                {q.type === "multiple" && <Badge>multiple response</Badge>}
                {lastById.has(q.id) && <Badge color={lastById.get(q.id) ? "#34d399" : "#f87171"}>{lastById.get(q.id) ? "last: correct" : "last: missed"}</Badge>}
                <span className="min-w-0 flex-1 truncate text-muted">{q.stem}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
