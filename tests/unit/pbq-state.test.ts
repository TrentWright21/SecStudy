import { describe, expect, it } from "vitest";
import { PBQ_BY_ID, PBQS } from "@/lib/content";
import { computeMastery, PBQ_WEIGHT_EACH, PBQ_WEIGHT_MAX } from "@/lib/mastery/mastery";
import { scorePbq } from "@/lib/pbq/score";
import { historyFor, PBQ_BENCHMARK, pbqBenchmark, pbqOutcomes, pickWeakestPbqs, summarizeByFormat, unseenExamOutcomes } from "@/lib/pbq/stats";
import { answerPbq, discardPbq, notePbqCheck, openPbq, revealPbqHint, startPbq, submitPbq, tickPbq } from "@/lib/state/actions";
import { assessmentInProgress, masteryAll, PBQ_EXAM_ACTIVE_MS, pbqExamInProgress, pbqReadiness, pbqResults } from "@/lib/state/derived";
import { initialState } from "@/lib/state/initial";
import { SCHEMA_VERSION, type AppState, type QuestionAttempt } from "@/lib/state/types";
import { exportState, importState, parseStoredState } from "@/lib/storage/migrate";
import type { PbqMode } from "@/lib/pbq/schema";
import { modelResponse, modelResponses } from "../helpers/pbq";

const t0 = new Date("2027-02-10T18:00:00Z");
const at = (min: number) => new Date(t0.getTime() + min * 60_000);

const CERT = "pbq-1-001"; // form + match + select
const FIREWALL = "pbq-4-003"; // firewall + form
const RISK = "pbq-5-001"; // two forms with number fields

/** Start a PBQ, enter the model answer for the listed parts (all by default) and submit it. */
function sit(s: AppState, pbqId: string, mode: PbqMode, id: string, minute: number, parts?: string[]): AppState {
  const pbq = PBQ_BY_ID.get(pbqId)!;
  s = startPbq(s, { pbqId, mode, id }, at(minute));
  for (const p of pbq.parts) if (!parts || parts.includes(p.id)) s = answerPbq(s, { attemptId: id, partId: p.id, response: modelResponse(p), ms: 20_000 }, at(minute + 1));
  return submitPbq(s, id, 5_000, at(minute + 2));
}

describe("PBQ attempts", () => {
  it("starts with every part as the learner will find it, which earns nothing if submitted untouched", () => {
    let s = startPbq(initialState(t0), { pbqId: FIREWALL, mode: "exam", id: "a1" }, t0);
    const a = openPbq(s, FIREWALL)!;
    const pbq = PBQ_BY_ID.get(FIREWALL)!;
    expect(a).toMatchObject({ id: "a1", mode: "exam", hints: [], checks: 0, activeMs: 0, submittedAt: null });
    expect(Object.keys(a.responses)).toEqual(pbq.parts.map((p) => p.id));
    const rules = pbq.parts[0];
    expect(rules.kind === "firewall" && a.responses[rules.id]).toEqual({ kind: "firewall", rules: rules.kind === "firewall" ? rules.initial : [] });
    s = submitPbq(s, "a1", 1_000, at(1));
    // The starting rules already meet four of eight requirements, but an untouched table is not an answer.
    expect(pbqResults(s)[0]).toMatchObject({ earned: 0, fraction: 0 });
  });

  it("resumes an unfinished attempt in the same mode and replaces one in the other mode", () => {
    let s = startPbq(initialState(t0), { pbqId: CERT, mode: "guided", id: "g1" }, t0);
    s = revealPbqHint(s, "g1", "cause", at(1));
    const same = startPbq(s, { pbqId: CERT, mode: "guided", id: "g2" }, at(2));
    expect(same).toBe(s);
    const other = startPbq(s, { pbqId: CERT, mode: "exam", id: "e1" }, at(3));
    expect(other.pbqs.map((x) => x.id)).toEqual(["e1"]);
    expect(openPbq(other, CERT)).toMatchObject({ mode: "exam", hints: [] });
    expect(startPbq(s, { pbqId: "pbq-9-999", mode: "exam" }, at(4))).toBe(s);
  });

  it("stores answers, drops anything the part does not offer and adds up time on screen", () => {
    let s = startPbq(initialState(t0), { pbqId: CERT, mode: "exam", id: "a1" }, t0);
    s = answerPbq(s, { attemptId: "a1", partId: "fix", response: { kind: "match", map: { t1: "san", t2: "no-such-option", zz: "renew" } }, ms: 12_000 }, at(1));
    expect(openPbq(s, CERT)!.responses.fix).toEqual({ kind: "match", map: { t1: "san" } });
    // A response of the wrong kind, or for a part that does not exist, changes nothing.
    expect(answerPbq(s, { attemptId: "a1", partId: "fix", response: { kind: "select", picked: ["x"] } }, at(2))).toBe(s);
    expect(answerPbq(s, { attemptId: "a1", partId: "nope", response: { kind: "match", map: {} } }, at(2))).toBe(s);
    s = tickPbq(s, "a1", 8_000, at(3));
    expect(tickPbq(s, "a1", 0, at(3))).toBe(s);
    s = submitPbq(s, "a1", 5_000, at(4));
    expect(s.pbqs[0]).toMatchObject({ activeMs: 25_000, submittedAt: at(4).toISOString() });
  });

  it("refuses hints and checks in exam mode and records them in guided practice", () => {
    let exam = startPbq(initialState(t0), { pbqId: CERT, mode: "exam", id: "e1" }, t0);
    expect(revealPbqHint(exam, "e1", "cause", at(1))).toBe(exam);
    expect(notePbqCheck(exam, "e1", at(1))).toBe(exam);
    exam = submitPbq(exam, "e1", 0, at(2));
    expect(pbqResults(exam)[0]).toMatchObject({ hints: 0, checks: 0 });

    let guided = startPbq(initialState(t0), { pbqId: CERT, mode: "guided", id: "g1" }, t0);
    guided = revealPbqHint(guided, "g1", "cause", at(1));
    guided = revealPbqHint(guided, "g1", "cause", at(1));
    expect(revealPbqHint(guided, "g1", "not-a-part", at(1))).toBe(guided);
    guided = notePbqCheck(notePbqCheck(guided, "g1", at(2)), "g1", at(3));
    expect(openPbq(guided, CERT)).toMatchObject({ hints: ["cause"], checks: 2 });
  });

  it("locks a submitted attempt and keeps it when asked to discard", () => {
    let s = sit(initialState(t0), CERT, "exam", "a1", 0);
    const done = s;
    expect(answerPbq(s, { attemptId: "a1", partId: "fix", response: { kind: "match", map: {} } }, at(9))).toBe(done);
    expect(submitPbq(s, "a1", 1, at(9))).toBe(done);
    expect(discardPbq(s, "a1", at(9))).toBe(done);
    s = startPbq(s, { pbqId: CERT, mode: "exam", id: "a2" }, at(10));
    expect(s.pbqs).toHaveLength(2);
    s = discardPbq(s, "a2", at(11));
    expect(s.pbqs.map((x) => x.id)).toEqual(["a1"]);
  });

  it("gives partial credit part by part", () => {
    const s = sit(initialState(t0), CERT, "exam", "a1", 0, ["cause", "fix"]);
    const pbq = PBQ_BY_ID.get(CERT)!;
    const o = pbqResults(s)[0];
    const possible = pbq.parts.reduce((n, p) => n + p.points, 0);
    const unanswered = pbq.parts.find((p) => p.id !== "cause" && p.id !== "fix")!;
    expect(o).toMatchObject({ possible, earned: possible - unanswered.points, ms: 45_000 });
    expect(o.fraction).toBeCloseTo((possible - unanswered.points) / possible);
  });

  it("accepts typed amounts with a currency sign and thousands separators", () => {
    const pbq = PBQ_BY_ID.get(RISK)!;
    const math = pbq.parts[0];
    let s = startPbq(initialState(t0), { pbqId: RISK, mode: "exam", id: "r1" }, t0);
    s = answerPbq(s, { attemptId: "r1", partId: math.id, response: { kind: "form", values: { sle: "$36,000", aro: "0.25", ale: "9000", ale2: "3,000", saved: "5000" } } }, at(1));
    s = submitPbq(s, "r1", 0, at(2));
    const r = scorePbq(pbq, s.pbqs[0].responses);
    expect(r.parts[0].units.map((u) => u.ok)).toEqual([true, true, true, true, false]);
    expect(r.parts[0].earned).toBeCloseTo(4);
  });
});

describe("PBQ results and readiness", () => {
  it("marks only the first submitted attempt at a PBQ as unseen, in either mode", () => {
    let s = sit(initialState(t0), CERT, "guided", "g1", 0);
    s = sit(s, CERT, "exam", "e1", 10);
    s = sit(s, FIREWALL, "exam", "e2", 20);
    const outcomes = pbqResults(s);
    expect(outcomes.map((o) => [o.attemptId, o.first])).toEqual([
      ["g1", true],
      ["e1", false],
      ["e2", true],
    ]);
    expect(unseenExamOutcomes(outcomes).map((o) => o.attemptId)).toEqual(["e2"]);
    expect(historyFor(outcomes, CERT)).toMatchObject({ attempts: 2, bestExamPct: 100 });
    expect(historyFor(outcomes, CERT).lastGuided?.attemptId).toBe("g1");
    expect(summarizeByFormat(outcomes).map((f) => [f.format, f.count])).toEqual([
      ["certificate", 2],
      ["firewall", 1],
    ]);
  });

  it("needs eight unseen exam-mode PBQs averaging 80% before the benchmark is met", () => {
    expect(pbqReadiness(initialState(t0))).toMatchObject({ verdict: "no-data", counted: 0, averagePct: null });
    let s = initialState(t0);
    const ids = PBQS.slice(0, PBQ_BENCHMARK.minPbqs).map((p) => p.id);
    ids.slice(0, -1).forEach((id, i) => (s = sit(s, id, "exam", `e${i}`, i * 10)));
    expect(pbqReadiness(s)).toMatchObject({ verdict: "not-met", counted: PBQ_BENCHMARK.minPbqs - 1, averagePct: 100 });
    s = sit(s, ids.at(-1)!, "exam", "last", 200);
    expect(pbqReadiness(s)).toMatchObject({ verdict: "met", counted: PBQ_BENCHMARK.minPbqs, averagePct: 100 });
    // Guided attempts and repeats never count.
    let guided = initialState(t0);
    ids.forEach((id, i) => (guided = sit(guided, id, "guided", `g${i}`, i * 10)));
    ids.forEach((id, i) => (guided = sit(guided, id, "exam", `e${i}`, 300 + i * 10)));
    expect(pbqReadiness(guided)).toMatchObject({ verdict: "no-data", counted: 0 });
  });

  it("does not meet the benchmark on low scores however many PBQs were sat", () => {
    let s = initialState(t0);
    PBQS.slice(0, 9).forEach((p, i) => {
      s = startPbq(s, { pbqId: p.id, mode: "exam", id: `e${i}` }, at(i * 10));
      s = answerPbq(s, { attemptId: `e${i}`, partId: p.parts[0].id, response: modelResponse(p.parts[0]) }, at(i * 10 + 1));
      s = submitPbq(s, `e${i}`, 0, at(i * 10 + 2));
    });
    const b = pbqBenchmark(pbqResults(s));
    expect(b.counted).toBe(9);
    expect(b.averagePct).toBeLessThan(PBQ_BENCHMARK.thresholdPct);
    expect(b.verdict).toBe("not-met");
  });

  it("leaves out attempts at a PBQ that no longer exists", () => {
    const s = sit(initialState(t0), CERT, "exam", "e1", 0);
    const ghost = { ...s.pbqs[0], id: "x", pbqId: "pbq-9-999" };
    expect(pbqOutcomes([...s.pbqs, ghost], PBQ_BY_ID)).toHaveLength(1);
  });

  it("keeps PBQ results out of question attempts", () => {
    const s = sit(initialState(t0), CERT, "exam", "e1", 0);
    expect(s.attempts).toEqual([]);
  });
});

describe("an exam-mode PBQ in progress", () => {
  it("counts as an assessment until it is submitted or left alone for 20 minutes", () => {
    let s = startPbq(initialState(t0), { pbqId: CERT, mode: "exam", id: "e1" }, t0);
    expect(pbqExamInProgress(s, at(5))?.id).toBe("e1");
    expect(assessmentInProgress(s, at(5))).toBe(true);
    expect(assessmentInProgress(s, new Date(t0.getTime() + PBQ_EXAM_ACTIVE_MS + 1))).toBe(false);
    s = tickPbq(s, "e1", 1_000, at(19));
    expect(assessmentInProgress(s, at(30))).toBe(true);
    s = submitPbq(s, "e1", 0, at(31));
    expect(assessmentInProgress(s, at(32))).toBe(false);
  });

  it("does not treat guided practice as an assessment", () => {
    const s = startPbq(initialState(t0), { pbqId: CERT, mode: "guided", id: "g1" }, t0);
    expect(assessmentInProgress(s, at(1))).toBe(false);
  });
});

describe("PBQs for a weakest-objectives block", () => {
  const scores = new Map<string, number | null>([
    ["1.3", 90],
    ["2.5", 40],
    ["3.2", 70],
    ["3.3", 75],
  ]);
  const pool = PBQS.filter((p) => ["pbq-1-001", "pbq-2-001", "pbq-3-001", "pbq-3-002"].includes(p.id));

  it("serves PBQs never submitted before, weakest objective first", () => {
    expect(pickWeakestPbqs({ pbqs: pool, attempts: [], scoreByObjective: scores, count: 2 })).toEqual(["pbq-2-001", "pbq-3-001"]);
  });

  it("counts an objective with no score as the weakest", () => {
    expect(pickWeakestPbqs({ pbqs: pool, attempts: [], scoreByObjective: new Map([...scores, ["3.3", null]]), count: 1 })).toEqual(["pbq-3-002"]);
  });

  it("puts PBQs submitted before behind unseen ones", () => {
    const s = sit(initialState(t0), "pbq-2-001", "exam", "e1", 0);
    expect(pickWeakestPbqs({ pbqs: pool, attempts: s.pbqs, scoreByObjective: scores, count: 4 })).toEqual(["pbq-3-001", "pbq-3-002", "pbq-1-001", "pbq-2-001"]);
  });

  it("keeps a PBQ started in this sitting on the list", () => {
    const since = at(60).toISOString();
    let s = sit(initialState(t0), "pbq-2-001", "exam", "e1", 0);
    s = startPbq(s, { pbqId: "pbq-1-001", mode: "exam", id: "now" }, at(61));
    expect(pickWeakestPbqs({ pbqs: pool, attempts: s.pbqs, scoreByObjective: scores, count: 2, since })).toEqual(["pbq-1-001", "pbq-3-001"]);
    s = submitPbq(s, "now", 0, at(62));
    expect(pickWeakestPbqs({ pbqs: pool, attempts: s.pbqs, scoreByObjective: scores, count: 2, since })).toEqual(["pbq-1-001", "pbq-3-001"]);
  });

  it("leaves a PBQ reserved for an exam-mode set alone until it has been submitted once", () => {
    const reserved = new Set(["pbq-2-001", "pbq-3-001"]);
    expect(pickWeakestPbqs({ pbqs: pool, attempts: [], scoreByObjective: scores, count: 4, reserved })).toEqual(["pbq-3-002", "pbq-1-001"]);
    const s = sit(initialState(t0), "pbq-2-001", "exam", "e1", 0);
    expect(pickWeakestPbqs({ pbqs: pool, attempts: s.pbqs, scoreByObjective: scores, count: 4, reserved })).toEqual(["pbq-3-002", "pbq-1-001", "pbq-2-001"]);
  });
});

describe("PBQs in mastery", () => {
  const attempt = (i: number, correct: boolean): QuestionAttempt => ({
    id: `a${i}`,
    questionId: `q-1-3-${String(i).padStart(3, "0")}`,
    objectiveId: "1.3",
    at: at(-60).toISOString(),
    selected: ["a"],
    correct,
    score: correct ? 1 : 0,
    confidence: "medium",
    ms: 30_000,
    firstAttempt: true,
    difficulty: "intermediate",
    context: "quiz",
  });
  const half = Array.from({ length: 8 }, (_, i) => attempt(i, i % 2 === 0));
  const base = { objectiveId: "1.3", attempts: half, cards: [], reviews: [], lessonStarted: true, now: t0 };

  it("moves the score toward the PBQ result by a small, capped share", () => {
    expect(computeMastery(base).score).toBe(50);
    const one = computeMastery({ ...base, pbqs: [{ fraction: 1, at: t0.toISOString(), first: true }] });
    expect(one.score).toBe(Math.round(100 * ((1 - PBQ_WEIGHT_EACH) * 0.5 + PBQ_WEIGHT_EACH)));
    expect(one.pbq).toEqual({ count: 1, averagePct: 100, weightPct: 10 });
    expect(one.reasons.join(" ")).toContain("Exam-mode PBQs on this objective: 100% across 1");
    const many = computeMastery({ ...base, pbqs: Array.from({ length: 5 }, () => ({ fraction: 1, at: t0.toISOString(), first: true })) });
    expect(many.score).toBe(Math.round(100 * ((1 - PBQ_WEIGHT_MAX) * 0.5 + PBQ_WEIGHT_MAX)));
    const low = computeMastery({ ...base, pbqs: [{ fraction: 0, at: t0.toISOString(), first: true }] });
    expect(low.score).toBe(45);
  });

  it("never produces a score from PBQs alone", () => {
    const r = computeMastery({ ...base, attempts: [], pbqs: [{ fraction: 1, at: t0.toISOString(), first: true }] });
    expect(r.score).toBeNull();
    expect(r.level).toBe("introduced");
    expect(r.pbq).toBeUndefined();
  });

  it("uses exam-mode results only, for every objective the PBQ exercises", () => {
    let s = sit(initialState(t0), FIREWALL, "guided", "g1", 0);
    const objectives = PBQ_BY_ID.get(FIREWALL)!.objectiveIds;
    s = { ...s, attempts: objectives.flatMap((o, k) => half.map((a, i) => ({ ...a, id: `${o}-${i}`, questionId: `q-${o.replace(".", "-")}-${String(k * 10 + i).padStart(3, "0")}`, objectiveId: o }))) };
    const before = masteryAll(s, at(5));
    expect(before.filter((m) => m.pbq)).toEqual([]);
    s = sit(s, FIREWALL, "exam", "e1", 10);
    const after = masteryAll(s, at(15));
    expect(after.filter((m) => m.pbq).map((m) => m.objectiveId)).toEqual([...objectives].sort());
    for (const o of objectives) expect(after.find((m) => m.objectiveId === o)!.score!).toBeGreaterThan(before.find((m) => m.objectiveId === o)!.score!);
  });
});

describe("PBQ storage", () => {
  it("migrates a version 2 progress file by adding an empty PBQ list", () => {
    const v2: Record<string, unknown> = { ...initialState(t0), schemaVersion: 2 };
    delete v2.pbqs;
    const s = parseStoredState(v2);
    expect(s.schemaVersion).toBe(SCHEMA_VERSION);
    expect(s.pbqs).toEqual([]);
  });

  it("migrates a version 1 progress file through both steps", () => {
    const v1: Record<string, unknown> = { ...initialState(t0), schemaVersion: 1 };
    delete v1.pbqs;
    delete v1.exams;
    const s = parseStoredState(v1);
    expect(s).toMatchObject({ schemaVersion: SCHEMA_VERSION, exams: [], pbqs: [] });
  });

  it("keeps finished and unfinished attempts through export and import", () => {
    let s = sit(initialState(t0), CERT, "guided", "g1", 0);
    s = startPbq(s, { pbqId: FIREWALL, mode: "exam", id: "e1" }, at(10));
    const rules = PBQ_BY_ID.get(FIREWALL)!.parts[0];
    s = answerPbq(s, { attemptId: "e1", partId: rules.id, response: modelResponses(PBQ_BY_ID.get(FIREWALL)!)[rules.id], ms: 9_000 }, at(11));
    const back = importState(exportState(s, at(12)));
    expect(back.pbqs).toEqual(s.pbqs);
    expect(pbqResults(back)).toEqual(pbqResults(s));
  });
});
