import { describe, expect, it } from "vitest";
import { LAB_BY_ID } from "@/lib/content";
import { gradeLab } from "@/lib/labs/score";
import { labRecord } from "@/lib/labs/stats";
import { discardLab, openLab, recordLabTask, revealLabHint, revealLabSolution } from "@/lib/state/actions";
import { assessmentInProgress, masteryAll, mockExamBenchmark, pbqReadiness } from "@/lib/state/derived";
import { initialState } from "@/lib/state/initial";
import { SCHEMA_VERSION, type AppState } from "@/lib/state/types";
import { exportState, importState, parseStoredState } from "@/lib/storage/migrate";

const t0 = new Date("2027-02-10T18:00:00Z");
const at = (min: number) => new Date(t0.getTime() + min * 60_000);

const TWO = "lab-1-003"; // change-order (pass mark 75) and change-elements
const ONE = "lab-1-001"; // cia-classify only

const report = (s: AppState, labId: string, attemptId: string, taskId: string, right: number, total: number, minute: number, context: "labs" | "session" = "labs") =>
  recordLabTask(s, { labId, attemptId, taskId, context, right, total }, at(minute));

describe("lab attempts", () => {
  it("has the labs these tests rely on", () => {
    expect(LAB_BY_ID.get(TWO)?.tasks.map((t) => t.id)).toEqual(["change-order", "change-elements"]);
    expect(LAB_BY_ID.get(ONE)?.tasks.map((t) => t.id)).toEqual(["cia-classify"]);
  });

  it("creates an attempt when the first task is graded and finishes it when the last one is", () => {
    let s = initialState(t0);
    expect(s.labs).toEqual([]);
    s = report(s, TWO, "a1", "change-order", 8, 8, 1);
    expect(s.labs).toHaveLength(1);
    expect(s.labs[0]).toMatchObject({ id: "a1", labId: TWO, context: "labs", hints: [], revealed: [], startedAt: at(1).toISOString(), finishedAt: null });
    expect(s.labs[0].results["change-order"]).toEqual({ right: 8, total: 8, retries: 0, at: at(1).toISOString() });
    expect(openLab(s, TWO)?.id).toBe("a1");
    s = report(s, TWO, "a1", "change-elements", 5, 6, 3);
    expect(s.labs[0].finishedAt).toBe(at(3).toISOString());
    expect(openLab(s, TWO)).toBeUndefined();
    expect(gradeLab(LAB_BY_ID.get(TWO)!, s.labs[0])).toMatchObject({ complete: true, passed: true });
    expect(labRecord(LAB_BY_ID.get(TWO)!, s.labs)).toMatchObject({ status: "passed", passedAt: at(3).toISOString() });
  });

  it("keeps the first result of a task and counts later tries as retries", () => {
    let s = report(initialState(t0), TWO, "a1", "change-order", 2, 8, 1);
    s = report(s, TWO, "a1", "change-order", 8, 8, 2);
    s = report(s, TWO, "a1", "change-order", 8, 8, 3);
    expect(s.labs[0].results["change-order"]).toEqual({ right: 2, total: 8, retries: 2, at: at(1).toISOString() });
    expect(s.labs[0].updatedAt).toBe(at(3).toISOString());
    // Finishing the lab and trying a task again afterwards still only counts a retry.
    s = report(s, TWO, "a1", "change-elements", 6, 6, 4);
    s = report(s, TWO, "a1", "change-elements", 0, 6, 5);
    expect(s.labs[0].results["change-elements"]).toMatchObject({ right: 6, total: 6, retries: 1 });
    expect(s.labs[0].finishedAt).toBe(at(4).toISOString());
    expect(gradeLab(LAB_BY_ID.get(TWO)!, s.labs[0])).toMatchObject({ complete: true, passed: false, met: 1 });
  });

  it("drops reports that make no sense", () => {
    const s0 = initialState(t0);
    expect(report(s0, "lab-9-999", "a1", "change-order", 1, 1, 1)).toBe(s0);
    expect(report(s0, TWO, "a1", "no-such-task", 1, 1, 1)).toBe(s0);
    expect(report(s0, TWO, "a1", "cia-classify", 1, 1, 1)).toBe(s0);
    expect(report(s0, TWO, "", "change-order", 1, 1, 1)).toBe(s0);
    expect(report(s0, TWO, "a1", "change-order", 9, 8, 1)).toBe(s0);
    expect(report(s0, TWO, "a1", "change-order", -1, 8, 1)).toBe(s0);
    expect(report(s0, TWO, "a1", "change-order", 1, 0, 1)).toBe(s0);
    expect(report(s0, TWO, "a1", "change-order", 1.5, 8, 1)).toBe(s0);
    expect(report(s0, TWO, "a1", "change-order", 1, 501, 1)).toBe(s0);
  });

  it("does not let one run write into another lab's attempt", () => {
    let s = report(initialState(t0), TWO, "a1", "change-order", 8, 8, 1);
    const before = s;
    s = report(s, ONE, "a1", "cia-classify", 9, 9, 2);
    expect(s).toBe(before);
  });

  it("replaces an unfinished attempt when a new run of the same lab starts, and keeps finished ones", () => {
    let s = report(initialState(t0), TWO, "a1", "change-order", 8, 8, 1);
    s = report(s, ONE, "b1", "cia-classify", 9, 9, 2); // another lab, finished
    s = report(s, TWO, "a2", "change-elements", 6, 6, 3);
    expect(s.labs.map((a) => a.id)).toEqual(["b1", "a2"]);
    s = report(s, TWO, "a2", "change-order", 8, 8, 4); // a2 finished
    s = report(s, TWO, "a3", "change-order", 1, 8, 5);
    expect(s.labs.map((a) => a.id)).toEqual(["b1", "a2", "a3"]);
    expect(labRecord(LAB_BY_ID.get(TWO)!, s.labs)).toMatchObject({ status: "passed" });
    expect(labRecord(LAB_BY_ID.get(TWO)!, s.labs).open?.attempt.id).toBe("a3");
  });

  it("records the context the work was done in", () => {
    const s = report(initialState(t0), ONE, "a1", "cia-classify", 9, 9, 1, "session");
    expect(s.labs[0].context).toBe("session");
  });

  it("records hints once, and solutions only when opened before the task is graded", () => {
    const ref = (taskId: string, attemptId = "a1") => ({ labId: TWO, attemptId, taskId, context: "labs" as const });
    let s = revealLabHint(initialState(t0), ref("change-order"), at(1));
    expect(s.labs[0]).toMatchObject({ id: "a1", hints: ["change-order"], revealed: [], results: {} });
    const again = revealLabHint(s, ref("change-order"), at(2));
    expect(again).toBe(s);
    s = revealLabSolution(s, ref("change-elements"), at(3));
    expect(s.labs[0].revealed).toEqual(["change-elements"]);
    s = report(s, TWO, "a1", "change-order", 8, 8, 4);
    const afterGrading = revealLabSolution(s, ref("change-order"), at(5));
    expect(afterGrading).toBe(s);
    s = report(s, TWO, "a1", "change-elements", 6, 6, 6);
    const g = gradeLab(LAB_BY_ID.get(TWO)!, s.labs[0]);
    expect(g).toMatchObject({ complete: true, passed: false, met: 1, hintsUsed: 1 });
    expect(g.tasks.map((t) => [t.task.id, t.reached, t.met, t.revealed])).toEqual([
      ["change-order", true, true, false],
      ["change-elements", true, false, true],
    ]);
    // A finished attempt is history: no more hints or solutions are recorded in it.
    const frozen = revealLabHint(s, ref("change-elements"), at(7));
    expect(frozen).toBe(s);
    expect(revealLabHint(s, { labId: TWO, attemptId: "a1", taskId: "nope", context: "labs" }, at(7))).toBe(s);
  });

  it("discards an unfinished attempt and never a finished one", () => {
    let s = report(initialState(t0), TWO, "a1", "change-order", 8, 8, 1);
    expect(discardLab(s, "missing", at(2))).toBe(s);
    const gone = discardLab(s, "a1", at(2));
    expect(gone.labs).toEqual([]);
    s = report(s, TWO, "a1", "change-elements", 6, 6, 3);
    expect(discardLab(s, "a1", at(4))).toBe(s);
  });

  it("does not feed objective mastery or the readiness benchmarks, and never switches the tutor off", () => {
    const s0 = initialState(t0);
    let s = report(s0, ONE, "a1", "cia-classify", 9, 9, 1);
    s = report(s, TWO, "a2", "change-order", 8, 8, 2);
    s = report(s, TWO, "a2", "change-elements", 6, 6, 3);
    expect(masteryAll(s, at(5))).toEqual(masteryAll(s0, at(5)));
    expect(pbqReadiness(s)).toEqual(pbqReadiness(s0));
    expect(mockExamBenchmark(s)).toEqual(mockExamBenchmark(s0));
    expect(assessmentInProgress(report(s, TWO, "a3", "change-order", 1, 8, 4), at(5))).toBe(false);
  });
});

describe("lab storage", () => {
  it("is at schema version 4 with an empty lab list to start with", () => {
    expect(SCHEMA_VERSION).toBe(4);
    expect(initialState(t0).labs).toEqual([]);
  });

  it("migrates a version 3 progress file by adding an empty lab list", () => {
    const v3: Record<string, unknown> = { ...initialState(t0), schemaVersion: 3 };
    delete v3.labs;
    const s = parseStoredState(v3);
    expect(s.schemaVersion).toBe(SCHEMA_VERSION);
    expect(s.labs).toEqual([]);
  });

  it("migrates a version 1 progress file through every step", () => {
    const v1: Record<string, unknown> = { ...initialState(t0), schemaVersion: 1 };
    delete v1.labs;
    delete v1.pbqs;
    delete v1.exams;
    expect(parseStoredState(v1)).toMatchObject({ schemaVersion: SCHEMA_VERSION, exams: [], pbqs: [], labs: [] });
  });

  it("keeps finished and unfinished attempts through export and import", () => {
    let s = report(initialState(t0), ONE, "a1", "cia-classify", 7, 9, 1, "session");
    s = revealLabHint(s, { labId: TWO, attemptId: "a2", taskId: "change-order", context: "labs" }, at(2));
    s = report(s, TWO, "a2", "change-order", 6, 8, 3);
    const back = importState(exportState(s, at(4)));
    expect(back.labs).toEqual(s.labs);
    expect(back.labs.map((a) => a.finishedAt === null)).toEqual([false, true]);
  });

  it("rejects a progress file whose lab result is impossible", () => {
    const s = report(initialState(t0), ONE, "a1", "cia-classify", 7, 9, 1);
    const bad = JSON.parse(exportState(s, at(2)));
    bad.state.labs[0].results["cia-classify"].right = 12;
    expect(() => importState(JSON.stringify(bad))).toThrow(/failed validation/);
  });
});
