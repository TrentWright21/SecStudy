"use client";
/**
 * How a simulation tells the lab it is running in what the learner scored.
 *
 * A graded part of a simulation calls `useLabTask("task-id")` and, when the
 * learner completes it, hands over "right of total". A simulation shown
 * outside a lab (no host above it) behaves exactly as before: the calls do
 * nothing.
 *
 * A part may also register its answer key. The lab shows it under the written
 * solution, so the detailed solution always matches what the simulation
 * actually grades.
 */
import { createContext, useCallback, useContext, useEffect, useRef } from "react";

/** One line of a task's answer key. */
export interface LabKeyItem {
  text: string;
  answer: string;
  why?: string;
}

export interface LabTaskReport {
  right: number;
  total: number;
}

export interface LabHost {
  report(taskId: string, result: LabTaskReport): void;
  register(taskId: string, key: LabKeyItem[]): void;
}

const LabHostContext = createContext<LabHost | null>(null);
export const LabHostProvider = LabHostContext.Provider;

/**
 * Returns the function a graded part calls when the learner completes it.
 * `key`, when given, is read once after the part mounts.
 */
export function useLabTask(taskId: string | undefined, key?: () => LabKeyItem[]): (result: LabTaskReport) => void {
  const host = useContext(LabHostContext);
  const keyRef = useRef(key);
  useEffect(() => {
    if (host && taskId && keyRef.current) host.register(taskId, keyRef.current());
  }, [host, taskId]);
  return useCallback(
    (result: LabTaskReport) => {
      if (host && taskId) host.report(taskId, result);
    },
    [host, taskId],
  );
}

/**
 * Registers a task's answer key without grading anything. For a graded part
 * that is not on screen from the start (it appears after an earlier step), so
 * that its key is still listed with the lab's solutions. The part itself
 * reports the result when it is shown.
 */
export function useLabKey(taskId: string, key: () => LabKeyItem[]): void {
  const host = useContext(LabHostContext);
  const keyRef = useRef(key);
  useEffect(() => {
    if (host) host.register(taskId, keyRef.current());
  }, [host, taskId]);
}

/**
 * For parts made of several items that are each checked on their own, where
 * an item can be worth more than one point (a form with eight fields, say) and
 * can be checked again after feedback. The first result for each item is the
 * one that counts. Call the returned function with every result; it reports
 * the sums once, when all `count` items have had a first result.
 */
export function useFirstResults(taskId: string | undefined, count: number, key?: () => LabKeyItem[]): (item: string | number, right: number, total: number) => void {
  const report = useLabTask(taskId, key);
  const firsts = useRef(new Map<string | number, LabTaskReport>());
  const sent = useRef(false);
  return useCallback(
    (item: string | number, right: number, total: number) => {
      if (firsts.current.has(item)) return;
      firsts.current.set(item, { right, total });
      if (!sent.current && firsts.current.size >= count) {
        sent.current = true;
        const all = [...firsts.current.values()];
        report({ right: all.reduce((n, r) => n + r.right, 0), total: all.reduce((n, r) => n + r.total, 0) });
      }
    },
    [report, count],
  );
}

/**
 * For parts that give feedback on each item as it is answered and let the
 * learner change an answer afterwards: the first answer to each item is the
 * one that counts. Call the returned function with every answer; it reports
 * once, when all `count` items have had a first answer.
 */
export function useFirstTries(taskId: string | undefined, count: number, key?: () => LabKeyItem[]): (item: string | number, ok: boolean) => void {
  const first = useFirstResults(taskId, count, key);
  return useCallback((item: string | number, ok: boolean) => first(item, ok ? 1 : 0, 1), [first]);
}
