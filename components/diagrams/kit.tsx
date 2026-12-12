"use client";
/**
 * Reusable, data-driven interactive exercises. Lesson-specific visuals in
 * exercises.tsx feed them content; each still teaches one named skill.
 *
 * Sorter, Sequencer and LineFlagger take an optional `task`: the id of the lab
 * task they grade. Inside a lab they report the learner's result under that
 * id and register their answer key (components/labs/lab-context.tsx). Outside
 * a lab the prop does nothing.
 */
import { useState } from "react";
import { ArrowDown, ArrowUp, Check, ChevronLeft, ChevronRight, RotateCcw, X } from "lucide-react";
import { Button, cn } from "@/components/ui";
import { useLabTask, type LabKeyItem } from "@/components/labs/lab-context";
import { flagResult } from "@/lib/labs/score";

// ------------------------------------------------------------------ Sorter

export interface SorterItem {
  text: string;
  /** Index into buckets. */
  answer: number;
  why: string;
  /** Optional labelled facts shown under the text, for items that read like a case file. */
  facts?: [label: string, value: string][];
}

/** Assign each item to one bucket, with feedback after every choice. */
export function Sorter({ buckets, items, prompt, target = 80, task }: { buckets: string[]; items: SorterItem[]; prompt: string; target?: number; task?: string }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const report = useLabTask(task, () => items.map((it) => ({ text: it.text, answer: buckets[it.answer], why: it.why })));
  const done = i >= items.length;
  const item = items[i];

  const choose = (b: number) => {
    if (pick !== null) return;
    setPick(b);
    const next = { right: score.right + (b === item.answer ? 1 : 0), total: score.total + 1 };
    setScore(next);
    // The last answer completes the pass through the items; that pass is what a lab grades.
    if (next.total === items.length) report(next);
  };
  const restart = () => {
    setI(0);
    setPick(null);
    setScore({ right: 0, total: 0 });
  };

  if (done) return <Score score={score} target={target} onRestart={restart} />;

  return (
    <div className="space-y-4">
      <Progress i={i} n={items.length} score={score} />
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{prompt}</p>
      {item.facts ? (
        <div className="space-y-3 rounded-lg bg-surface-2 p-4 text-sm">
          <p className="font-medium">{item.text}</p>
          <dl className="grid gap-x-3 gap-y-1 text-xs sm:grid-cols-[9rem_1fr]">
            {item.facts.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : (
        <p className="rounded-lg bg-surface-2 p-4 text-sm font-medium">{item.text}</p>
      )}
      <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={prompt}>
        {buckets.map((b, k) => {
          const state = pick === null ? null : k === item.answer ? true : pick === k ? false : null;
          return (
            <button
              key={b}
              role="radio"
              aria-checked={pick === k}
              disabled={pick !== null}
              onClick={() => choose(k)}
              className={cn(
                "rounded-md border px-3 py-2 text-left text-sm transition-colors",
                state === true && "border-success/60 bg-success/15",
                state === false && "border-danger/60 bg-danger/10",
                state === null && "border-border hover:bg-surface-2 disabled:opacity-70",
              )}
            >
              {b}
            </button>
          );
        })}
      </div>
      {pick !== null && (
        <div className="space-y-3">
          <Feedback ok={pick === item.answer} title={buckets[item.answer]} why={item.why} />
          <Button
            onClick={() => {
              setI((x) => x + 1);
              setPick(null);
            }}
          >
            {i + 1 === items.length ? "See score" : "Next"}
          </Button>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Sequencer

export interface SequenceStep {
  text: string;
  why: string;
}

function shuffled(n: number): number[] {
  // Deterministic rotation-and-swap so the start order is never already correct.
  const a = Array.from({ length: n }, (_, k) => k);
  const out = a.map((_, k) => a[(k * 3 + 1) % n]);
  return new Set(out).size === n ? out : a.reverse();
}

/** Put steps in the correct order using up/down buttons (keyboard-accessible). */
export function Sequencer({ steps, prompt, task }: { steps: SequenceStep[]; prompt: string; task?: string }) {
  const [order, setOrder] = useState<number[]>(() => shuffled(steps.length));
  const [checked, setChecked] = useState(false);
  const report = useLabTask(task, () => steps.map((st, k) => ({ text: st.text, answer: `Step ${k + 1}`, why: st.why })));
  const move = (pos: number, d: -1 | 1) => {
    const j = pos + d;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[pos], next[j]] = [next[j], next[pos]];
    setOrder(next);
    setChecked(false);
  };
  const right = order.filter((s, pos) => s === pos).length;

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{prompt}</p>
      <ol className="space-y-2">
        {order.map((s, pos) => {
          const ok = checked ? s === pos : null;
          return (
            <li
              key={s}
              className={cn(
                "flex items-start gap-2 rounded-lg border p-2.5 text-sm",
                ok === true && "border-success/60 bg-success/10",
                ok === false && "border-danger/50 bg-danger/5",
                ok === null && "border-border",
              )}
            >
              <span className="mt-0.5 w-5 shrink-0 text-center font-mono text-xs text-muted">{pos + 1}</span>
              <div className="min-w-0 flex-1">
                <p>{steps[s].text}</p>
                {checked && ok && <p className="mt-1 text-xs text-muted">{steps[s].why}</p>}
              </div>
              <div className="flex shrink-0 flex-col">
                <button aria-label={`Move "${steps[s].text}" up`} onClick={() => move(pos, -1)} disabled={pos === 0} className="rounded p-0.5 text-muted hover:text-text disabled:opacity-30">
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button aria-label={`Move "${steps[s].text}" down`} onClick={() => move(pos, 1)} disabled={pos === order.length - 1} className="rounded p-0.5 text-muted hover:text-text disabled:opacity-30">
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          onClick={() => {
            setChecked(true);
            report({ right, total: steps.length });
          }}
        >
          Check order
        </Button>
        <Button variant="ghost" onClick={() => { setOrder(shuffled(steps.length)); setChecked(false); }}>
          <RotateCcw className="h-4 w-4" /> Reset
        </Button>
        {checked && (
          <span role="status" className={cn("text-sm", right === steps.length ? "text-success" : "text-muted")}>
            {right === steps.length ? "All steps in the right order." : `${right} of ${steps.length} in the right position. Green steps are placed correctly; keep moving the others.`}
          </span>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Stepper

export interface Step {
  title: string;
  body: string;
  /** Optional short label shown in the lane diagram, e.g. "Client -> Server". */
  lane?: string;
}

/** Step through a process one stage at a time. */
export function Stepper({ steps }: { steps: Step[] }) {
  const [i, setI] = useState(0);
  const s = steps[i];
  return (
    <div className="space-y-4">
      <ol className="flex flex-wrap gap-1.5" aria-label="Steps">
        {steps.map((st, k) => (
          <li key={st.title}>
            <button
              onClick={() => setI(k)}
              aria-current={k === i ? "step" : undefined}
              className={cn("rounded-md border px-2 py-1 text-xs", k === i ? "border-accent bg-accent/15 text-text" : k < i ? "border-border text-text" : "border-border text-muted")}
            >
              {k + 1}. {st.title}
            </button>
          </li>
        ))}
      </ol>
      <div className="rounded-lg border border-border p-4" aria-live="polite">
        {s.lane && <p className="mb-1 font-mono text-xs text-accent">{s.lane}</p>}
        <p className="font-medium">{s.title}</p>
        <p className="mt-1 text-sm text-muted">{s.body}</p>
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => setI((x) => Math.max(0, x - 1))} disabled={i === 0}>
          <ChevronLeft className="h-4 w-4" /> Back
        </Button>
        <Button size="sm" onClick={() => setI((x) => Math.min(steps.length - 1, x + 1))} disabled={i === steps.length - 1}>
          Next <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ shared bits

function Progress({ i, n, score }: { i: number; n: number; score: { right: number; total: number } }) {
  return (
    <div className="flex items-center justify-between text-xs text-muted">
      <span>
        {i + 1} of {n}
      </span>
      <span>
        Score {score.right}/{score.total}
      </span>
    </div>
  );
}

export function Feedback({ ok, title, why }: { ok: boolean; title: string; why: string }) {
  return (
    <p className="flex items-start gap-2 text-sm" role="status">
      {ok ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden /> : <X className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden />}
      <span>
        <b>{title}.</b> {why}
      </span>
    </p>
  );
}

function Score({ score, target, onRestart }: { score: { right: number; total: number }; target: number; onRestart: () => void }) {
  const pct = Math.round((score.right / Math.max(1, score.total)) * 100);
  return (
    <div className="rounded-lg border border-border p-6 text-center" role="status">
      <p className="text-lg font-semibold">
        {score.right} of {score.total} correct ({pct}%)
      </p>
      <p className="mt-1 text-sm text-muted">{pct >= target ? `You met the ${target}% target.` : `The target is ${target}%. Review the lesson and try again.`}</p>
      <Button variant="secondary" className="mt-4" onClick={onRestart}>
        <RotateCcw className="h-4 w-4" /> Start over
      </Button>
    </div>
  );
}

// ------------------------------------------------------------------ LineFlagger

export interface FlagLine {
  text: string;
  finding?: { title: string; category: string; fix: string };
}

/** Click the lines of a file or log that matter, then compare with the expected findings. */
/** The answer key of a line review: every line with a finding, and why. */
export function flagKey(lines: FlagLine[], fixLabel = "Fix"): LabKeyItem[] {
  return lines.flatMap((l, i) => (l.finding ? [{ text: `Line ${i + 1}: ${l.text.trim()}`, answer: l.finding.title, why: `${fixLabel}: ${l.finding.fix}` }] : []));
}

export function LineFlagger({ lines: LINES, intro, fixLabel = "Fix", task }: { lines: FlagLine[]; intro: string; fixLabel?: string; task?: string }) {
  const FINDINGS = LINES.map((l, i) => (l.finding ? i : -1)).filter((i) => i >= 0);
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [checked, setChecked] = useState(false);
  const report = useLabTask(task, () => flagKey(LINES, fixLabel));

  const toggle = (i: number) => {
    if (checked) return;
    setFlagged((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  };
  const found = FINDINGS.filter((i) => flagged.has(i)).length;
  const falsePos = [...flagged].filter((i) => !LINES[i].finding).length;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">{intro} There are {FINDINGS.length} to find.</p>
      <ol className="overflow-x-auto rounded-lg border border-border bg-surface-2 p-2 font-mono text-xs">
        {LINES.map((l, i) => {
          const isFlagged = flagged.has(i);
          const reveal = checked && (l.finding || isFlagged);
          return (
            <li key={i}>
              <button
                type="button"
                aria-pressed={isFlagged}
                onClick={() => toggle(i)}
                className={cn(
                  "flex w-full gap-3 rounded px-2 py-0.5 text-left",
                  !checked && isFlagged && "bg-warning/20",
                  !checked && !isFlagged && "hover:bg-surface",
                  checked && l.finding && isFlagged && "bg-success/15",
                  checked && l.finding && !isFlagged && "bg-danger/15",
                  checked && !l.finding && isFlagged && "bg-warning/20",
                )}
              >
                <span className="w-5 shrink-0 select-none text-right text-muted">{i + 1}</span>
                <span className="whitespace-pre">{l.text}</span>
              </button>
              {reveal && l.finding && (
                <div className="mb-1 ml-10 mt-0.5 rounded bg-surface p-2 font-sans text-xs">
                  <b>{l.finding.title}</b> · <span className="text-muted">{l.finding.category}</span>
                  <p className="mt-0.5">{fixLabel}: {l.finding.fix}</p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {!checked ? (
        <Button
          onClick={() => {
            setChecked(true);
            report(flagResult(found, falsePos, FINDINGS.length));
          }}
          disabled={flagged.size === 0}
        >
          Check my review
        </Button>
      ) : (
        <div className="space-y-2">
          <Feedback
            ok={found === FINDINGS.length && falsePos === 0}
            title={`${found} of ${FINDINGS.length} found${falsePos ? `, ${falsePos} line${falsePos > 1 ? "s" : ""} flagged that ${falsePos > 1 ? "are" : "is"} fine` : ""}`}
            why="Green: found. Red: missed. Amber: flagged but acceptable. Each finding shows its category and what it means."
          />
          <Button variant="secondary" onClick={() => { setFlagged(new Set()); setChecked(false); }}>Try again</Button>
        </div>
      )}
    </div>
  );
}
