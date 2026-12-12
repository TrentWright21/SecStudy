import { describe, expect, it } from "vitest";
import { labProblems, labSetProblems } from "@/lib/labs/integrity";
import { LAB_PASS_PCT, LabAttemptSchema, LabSchema, LabTaskResultSchema, passMark, type Lab, type LabAttempt } from "@/lib/labs/schema";
import { flagResult, gradeLab, pctOf, taskFraction } from "@/lib/labs/score";
import { LAB_STATUS_LABEL, labRecord, labsForObjective, summarizeLabs } from "@/lib/labs/stats";
import { LAB_TUTOR_PROMPT_MAX, labTutorPrompt } from "@/lib/labs/tutor";

const task = (id: string, extra: object = {}) => ({
  id,
  title: `Task ${id}`,
  criterion: "Sort every item into the right group.",
  hint: `Think about what each item in ${id} is for before you sort it.`,
  solution: `The items in ${id} are sorted by what they do, which is the idea the lesson builds on throughout.`,
  ...extra,
});

const lab = (extra: Partial<Lab> = {}): Lab =>
  LabSchema.parse({
    id: "lab-1-900",
    examVersion: "SY0-801",
    title: "A lab used only by the tests",
    summary: "Two tasks, one with its own pass mark.",
    scenario: "A fictional company asks you to complete two short tasks so that the grading rules can be checked from end to end.",
    objective: "Show how tasks are graded and how a lab is passed.",
    objectiveIds: ["1.1"],
    lessonId: "les-1-1-cia",
    component: "CiaTriadClassifier",
    difficulty: "foundational",
    estimatedMinutes: 5,
    tasks: [task("alpha"), task("beta", { passPct: 100 })],
    sourceIds: ["comptia-secplus-v8-objectives"],
    status: "authored",
    ...extra,
  });

const result = (right: number, total: number, retries = 0) => ({ right, total, retries, at: "2027-02-10T18:00:00.000Z" });

const attempt = (id: string, results: LabAttempt["results"], extra: Partial<LabAttempt> = {}): LabAttempt =>
  LabAttemptSchema.parse({
    id,
    labId: "lab-1-900",
    context: "labs",
    results,
    hints: [],
    revealed: [],
    startedAt: "2027-02-10T18:00:00.000Z",
    updatedAt: "2027-02-10T18:05:00.000Z",
    finishedAt: Object.keys(results).length === 2 ? "2027-02-10T18:05:00.000Z" : null,
    ...extra,
  });

describe("lab schema", () => {
  it("uses the default pass mark unless a task sets its own", () => {
    const l = lab();
    expect(LAB_PASS_PCT).toBe(80);
    expect(passMark(l.tasks[0])).toBe(80);
    expect(passMark(l.tasks[1])).toBe(100);
  });

  it("rejects a result with more right than there were checks", () => {
    expect(LabTaskResultSchema.safeParse(result(3, 2)).success).toBe(false);
    expect(LabTaskResultSchema.safeParse(result(2, 2)).success).toBe(true);
    expect(LabTaskResultSchema.safeParse(result(0, 0)).success).toBe(false);
  });

  it("rejects a lab id outside the lab-D-NNN pattern and a simulation that does not exist", () => {
    expect(LabSchema.safeParse({ ...lab(), id: "lab-6-001" }).success).toBe(false);
    expect(LabSchema.safeParse({ ...lab(), id: "pbq-1-001" }).success).toBe(false);
    expect(LabSchema.safeParse({ ...lab(), component: "NoSuchSimulation" }).success).toBe(false);
  });
});

describe("lab grading", () => {
  it("grades nothing as nothing", () => {
    const g = gradeLab(lab(), null);
    expect(g).toMatchObject({ graded: 0, met: 0, total: 2, fraction: 0, complete: false, passed: false, hintsUsed: 0 });
    expect(g.tasks.every((t) => t.result === null && !t.met && !t.reached)).toBe(true);
  });

  it("meets a task at its pass mark and not just below it", () => {
    const l = lab();
    // 4 of 5 is exactly 80%; 7 of 9 is 77%.
    expect(gradeLab(l, attempt("a", { alpha: result(4, 5) })).tasks[0]).toMatchObject({ reached: true, met: true });
    expect(gradeLab(l, attempt("a", { alpha: result(7, 9) })).tasks[0]).toMatchObject({ reached: false, met: false });
    // The second task needs every check right.
    expect(gradeLab(l, attempt("a", { beta: result(6, 7) })).tasks[1]).toMatchObject({ reached: false, met: false });
    expect(gradeLab(l, attempt("a", { beta: result(7, 7) })).tasks[1]).toMatchObject({ reached: true, met: true });
  });

  it("treats a pass mark of 66 as two right out of three", () => {
    const l = lab({ tasks: [task("alpha", { passPct: 66 })] });
    expect(gradeLab(l, { results: { alpha: result(2, 3) }, hints: [], revealed: [] }).passed).toBe(true);
    expect(gradeLab(l, { results: { alpha: result(1, 3) }, hints: [], revealed: [] }).passed).toBe(false);
  });

  it("passes the lab only when every task is met in the same attempt", () => {
    const l = lab();
    const partly = gradeLab(l, attempt("a", { alpha: result(5, 5) }));
    expect(partly).toMatchObject({ graded: 1, met: 1, complete: false, passed: false });
    const failed = gradeLab(l, attempt("a", { alpha: result(5, 5), beta: result(3, 4) }));
    expect(failed).toMatchObject({ graded: 2, met: 1, complete: true, passed: false });
    expect(failed.fraction).toBeCloseTo((1 + 0.75) / 2);
    expect(gradeLab(l, attempt("a", { alpha: result(4, 5), beta: result(4, 4) }))).toMatchObject({ met: 2, complete: true, passed: true });
  });

  it("does not count a task whose solution was opened before it was graded, and does not mind a hint", () => {
    const l = lab();
    const hinted = gradeLab(l, attempt("a", { alpha: result(5, 5), beta: result(2, 2) }, { hints: ["alpha", "beta"] }));
    expect(hinted).toMatchObject({ passed: true, hintsUsed: 2 });
    const revealed = gradeLab(l, attempt("a", { alpha: result(5, 5), beta: result(2, 2) }, { revealed: ["beta"] }));
    expect(revealed.tasks[1]).toMatchObject({ reached: true, met: false, revealed: true });
    expect(revealed).toMatchObject({ met: 1, complete: true, passed: false });
  });

  it("ignores results for tasks the lab does not have", () => {
    const g = gradeLab(lab(), { results: { alpha: result(5, 5), gone: result(1, 1) }, hints: ["gone"], revealed: ["gone"] });
    expect(g).toMatchObject({ graded: 1, total: 2, hintsUsed: 0 });
  });

  it("keeps fractions between 0 and 1 and rounds percentages down", () => {
    expect(taskFraction(null)).toBe(0);
    expect(taskFraction({ right: 3, total: 4 })).toBe(0.75);
    expect(taskFraction({ right: 9, total: 4 })).toBe(1);
    expect(pctOf(0.799)).toBe(79);
    expect(pctOf(0.8)).toBe(80);
    expect(pctOf(2 / 3)).toBe(66);
    expect(pctOf(1)).toBe(100);
  });

  it("scores a line review as findings found less lines flagged wrongly", () => {
    expect(flagResult(7, 0, 7)).toEqual({ right: 7, total: 7 });
    expect(flagResult(6, 1, 7)).toEqual({ right: 5, total: 7 });
    // Flagging every line finds everything and earns nothing.
    expect(flagResult(7, 12, 7)).toEqual({ right: 0, total: 7 });
    expect(flagResult(0, 0, 7)).toEqual({ right: 0, total: 7 });
    expect(flagResult(0, 0, 0)).toEqual({ right: 0, total: 1 });
  });
});

describe("lab records", () => {
  const l = lab();
  const pass = (id: string, when: string) => attempt(id, { alpha: result(5, 5), beta: result(2, 2) }, { startedAt: when, finishedAt: when });
  const fail = (id: string, when: string, alpha = 1) => attempt(id, { alpha: result(alpha, 5), beta: result(2, 2) }, { startedAt: when, finishedAt: when });
  const open = (id: string, when: string) => attempt(id, { alpha: result(5, 5) }, { startedAt: when });

  it("moves from new to in progress to completed to passed", () => {
    expect(labRecord(l, [])).toMatchObject({ status: "new", open: null, finished: [], best: null, passedAt: null });
    expect(labRecord(l, [open("a", "2027-02-10T10:00:00.000Z")])).toMatchObject({ status: "in-progress", finished: [] });
    const done = labRecord(l, [fail("a", "2027-02-10T10:00:00.000Z")]);
    expect(done).toMatchObject({ status: "completed", passedAt: null, open: null });
    expect(done.best?.grade.met).toBe(1);
    const passed = labRecord(l, [fail("a", "2027-02-10T10:00:00.000Z"), pass("b", "2027-02-11T10:00:00.000Z"), open("c", "2027-02-12T10:00:00.000Z")]);
    expect(passed).toMatchObject({ status: "passed", passedAt: "2027-02-11T10:00:00.000Z" });
    expect(passed.finished.map((r) => r.attempt.id)).toEqual(["a", "b"]);
    expect(passed.open?.attempt.id).toBe("c");
    expect(passed.first?.attempt.id).toBe("a");
    expect(passed.last?.attempt.id).toBe("b");
    expect(passed.best?.attempt.id).toBe("b");
  });

  it("stays passed after a later attempt goes worse, and picks the best by tasks met and then share right", () => {
    const r = labRecord(l, [pass("a", "2027-02-10T10:00:00.000Z"), fail("b", "2027-02-11T10:00:00.000Z")]);
    expect(r).toMatchObject({ status: "passed", passedAt: "2027-02-10T10:00:00.000Z" });
    expect(r.last?.attempt.id).toBe("b");
    const two = labRecord(l, [fail("a", "2027-02-10T10:00:00.000Z", 1), fail("b", "2027-02-11T10:00:00.000Z", 3)]);
    expect(two.best?.attempt.id).toBe("b");
  });

  it("ignores attempts at other labs and reads attempts in start order whatever order they are stored in", () => {
    const other = { ...pass("z", "2027-02-09T10:00:00.000Z"), labId: "lab-2-001" };
    const r = labRecord(l, [other, pass("b", "2027-02-11T10:00:00.000Z"), fail("a", "2027-02-10T10:00:00.000Z")]);
    expect(r.finished.map((x) => x.attempt.id)).toEqual(["a", "b"]);
    expect(r.first?.grade.passed).toBe(false);
  });

  it("no longer counts an attempt as finished when the lab has since gained a task", () => {
    const grown = lab({ tasks: [task("alpha"), task("beta"), task("gamma")] });
    expect(labRecord(grown, [pass("a", "2027-02-10T10:00:00.000Z")])).toMatchObject({ status: "new", finished: [] });
  });

  it("summarizes a set of labs", () => {
    const second = lab({ id: "lab-1-901", title: "A second lab used only by the tests", component: "ControlGrid" });
    const third = lab({ id: "lab-2-900", title: "A third lab used only by the tests", component: "CvssBuilder", objectiveIds: ["2.2", "1.1"] });
    const attempts = [pass("a", "2027-02-10T10:00:00.000Z"), { ...fail("b", "2027-02-10T11:00:00.000Z"), labId: "lab-1-901" }, { ...pass("c", "2027-02-11T11:00:00.000Z"), labId: "lab-1-901" }];
    expect(summarizeLabs([l, second, third], attempts)).toEqual({ total: 3, passed: 2, completed: 0, inProgress: 0, notStarted: 1, passedFirstTime: 1 });
    expect(summarizeLabs([l, second, third], [])).toEqual({ total: 3, passed: 0, completed: 0, inProgress: 0, notStarted: 3, passedFirstTime: 0 });
    const forObjective = labsForObjective("1.1", [l, second, third], attempts);
    expect(forObjective.labs.map((x) => x.id)).toEqual(["lab-1-900", "lab-1-901", "lab-2-900"]);
    expect(forObjective.passed).toBe(2);
    expect(labsForObjective("2.2", [l, second, third], attempts)).toMatchObject({ passed: 0 });
  });

  it("has wording for every status", () => {
    expect(Object.keys(LAB_STATUS_LABEL).sort()).toEqual(["completed", "in-progress", "new", "passed"]);
  });
});

describe("lab integrity checks", () => {
  it("accepts a sound lab", () => {
    expect(labProblems(lab())).toEqual([]);
    expect(labSetProblems([lab(), lab({ id: "lab-1-901", title: "Another lab used only by the tests", component: "ControlGrid", tasks: [task("gamma")] })])).toEqual([]);
  });

  it("finds an id that names the wrong domain, repeated ids and a hint that is the solution", () => {
    expect(labProblems(lab({ objectiveIds: ["2.1"] }))).toEqual(["id says domain 1 but the first objective is 2.1"]);
    expect(labProblems(lab({ objectiveIds: ["1.1", "1.1"] }))).toEqual(["objective 1.1 is listed twice"]);
    expect(labProblems(lab({ tasks: [task("alpha"), task("alpha", { title: "Another title" })] }))).toEqual(["duplicate task id alpha"]);
    expect(labProblems(lab({ tasks: [task("alpha"), task("beta", { title: "TASK ALPHA" })] }))).toEqual(['two tasks are titled "task alpha"']);
    const same = "This sentence is long enough to be both a hint and a solution, which is exactly the problem being tested.";
    expect(labProblems(lab({ tasks: [task("alpha", { hint: same, solution: same })] }))).toEqual(["task alpha: the hint is the same text as the solution"]);
  });

  it("finds ids, titles, simulations and task ids used by two labs", () => {
    const problems = labSetProblems([lab(), lab()]);
    expect(problems).toContain("duplicate lab id lab-1-900");
    expect(problems).toContain('duplicate lab title: "a lab used only by the tests"');
    expect(problems).toContain("simulation CiaTriadClassifier is used by two labs");
    expect(problems).toContain("task id alpha is used by two labs");
  });
});

describe("tutor walk-through prompt", () => {
  it("carries the scenario and the tasks, never a hint or a solution, and stays under the message limit", () => {
    const l = lab();
    const p = labTutorPrompt(l);
    expect(p).toContain(l.title);
    expect(p).toContain(l.scenario);
    for (const t of l.tasks) {
      expect(p).toContain(t.title);
      expect(p).not.toContain(t.hint);
      expect(p).not.toContain(t.solution);
    }
    expect(p).toContain("Do not give me the answers");
    const long = lab({ scenario: "A fictional company. ".repeat(52).trim() });
    expect(labTutorPrompt(long).length).toBeLessThanOrEqual(LAB_TUTOR_PROMPT_MAX);
  });
});
