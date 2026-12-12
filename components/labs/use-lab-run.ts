"use client";
/**
 * Binds one run of a lab to the store: what the simulation reports becomes a
 * lab attempt, and the attempt's grade is read back for the screen.
 *
 * A run picks up the lab's unfinished attempt when there is one. Otherwise no
 * attempt exists until the learner does something that is worth recording (a
 * task graded, a hint or a solution opened).
 */
import { useCallback, useMemo, useRef, useState } from "react";
import { useStore } from "@/lib/state/store";
import { discardLab, newId, openLab, recordLabTask, revealLabHint, revealLabSolution } from "@/lib/state/actions";
import type { Lab, LabAttempt, LabContext } from "@/lib/labs/schema";
import { gradeLab, type LabGrade } from "@/lib/labs/score";
import type { LabHost, LabKeyItem } from "./lab-context";

export interface LabRunState {
  /** Hand this to LabHostProvider around the simulation. */
  host: LabHost;
  attempt: LabAttempt | null;
  grade: LabGrade;
  /** Answer keys the simulation registered, by task id. */
  keys: Record<string, LabKeyItem[]>;
  /** Changes when the simulation has to start again from scratch; use it as the simulation's React key. */
  simKey: number;
  openHint: (taskId: string) => void;
  /** Call when a solution is shown. Recorded only while the task has no result. */
  openSolution: (taskId: string) => void;
  /** Start a new run. An unfinished attempt is thrown away; a finished one stays as history. */
  restart: () => void;
}

export function useLabRun(lab: Lab, context: LabContext): LabRunState {
  const apply = useStore((s) => s.apply);
  const attempts = useStore((s) => s.state.labs);
  const [runId, setRunId] = useState<string | null>(() => openLab(useStore.getState().state, lab.id)?.id ?? null);
  const idRef = useRef(runId);
  const [simKey, setSimKey] = useState(0);
  const [keys, setKeys] = useState<Record<string, LabKeyItem[]>>({});

  // Only ever called from event handlers, so making an id here is fine.
  const ensureId = useCallback(() => {
    if (!idRef.current) {
      idRef.current = newId();
      setRunId(idRef.current);
    }
    return idRef.current;
  }, []);

  const host = useMemo<LabHost>(
    () => ({
      report(taskId, result) {
        const attemptId = ensureId();
        apply((s, t) => recordLabTask(s, { labId: lab.id, attemptId, taskId, context, right: result.right, total: result.total }, t));
      },
      register(taskId, key) {
        setKeys((k) => (k[taskId] ? k : { ...k, [taskId]: key }));
      },
    }),
    [apply, context, ensureId, lab.id],
  );

  const openHint = useCallback(
    (taskId: string) => {
      const attemptId = ensureId();
      apply((s, t) => revealLabHint(s, { labId: lab.id, attemptId, taskId, context }, t));
    },
    [apply, context, ensureId, lab.id],
  );

  const openSolution = useCallback(
    (taskId: string) => {
      const attemptId = ensureId();
      apply((s, t) => revealLabSolution(s, { labId: lab.id, attemptId, taskId, context }, t));
    },
    [apply, context, ensureId, lab.id],
  );

  const restart = useCallback(() => {
    const id = idRef.current;
    if (id) apply((s, t) => discardLab(s, id, t));
    idRef.current = null;
    setRunId(null);
    setSimKey((k) => k + 1);
  }, [apply]);

  const attempt = (runId && attempts.find((a) => a.id === runId)) || null;
  const grade = useMemo(() => gradeLab(lab, attempt), [lab, attempt]);

  return { host, attempt, grade, keys, simKey, openHint, openSolution, restart };
}
