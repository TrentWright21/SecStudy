import { describe, expect, it } from "vitest";
import { CURRICULUM, EXAM_FORM_OF_PBQ, LESSON_BY_ID, OBJECTIVE_BY_ID, PBQ_BY_ID, PBQ_SET_BY_ID, PBQ_SETS, PBQS } from "@/lib/content";
import { pbqProblems } from "@/lib/pbq/integrity";
import { initialResponse, isAnswered } from "@/lib/pbq/response";
import { PBQ_FORMAT_LABEL, PBQ_WEAKEST_REF, PbqSchema, PbqSetSchema, type Pbq, type PbqFormat } from "@/lib/pbq/schema";
import { scorePbq } from "@/lib/pbq/score";
import { currentBundle } from "@/lib/validation/bundle";
import { validateContent } from "@/lib/validation/validate";
import { modelResponses } from "../helpers/pbq";

const ids = PBQS.map((p) => p.id);

describe("written PBQs", () => {
  it("covers every simulation format the app offers", () => {
    const formats = Object.keys(PBQ_FORMAT_LABEL) as PbqFormat[];
    expect(formats.filter((f) => !PBQS.some((p) => p.format === f))).toEqual([]);
  });

  it("lists PBQs in id order with no duplicates", () => {
    expect(ids).toEqual([...new Set(ids)].sort());
  });

  it.each(ids)("%s is well formed and its answer key is consistent", (id) => {
    const pbq = PBQ_BY_ID.get(id)!;
    expect(PbqSchema.safeParse(pbq).error?.issues ?? []).toEqual([]);
    expect(pbqProblems(pbq)).toEqual([]);
  });

  it.each(ids)("%s: the answer key earns every point and an untouched attempt earns none", (id) => {
    const pbq = PBQ_BY_ID.get(id)!;
    const model = modelResponses(pbq);
    for (const part of pbq.parts) expect(isAnswered(pbq.id, part, model[part.id]), `part ${part.id} model answer differs from the starting state`).toBe(true);
    const full = scorePbq(pbq, model);
    expect(full.earned).toBeCloseTo(full.possible);
    expect(full.parts.flatMap((p) => p.units.filter((u) => !u.ok).map((u) => `${p.partId}:${u.id}`))).toEqual([]);
    const untouched = scorePbq(pbq, Object.fromEntries(pbq.parts.map((p) => [p.id, initialResponse(pbq.id, p)])));
    expect(untouched.earned).toBe(0);
    expect(untouched.unanswered).toHaveLength(pbq.parts.length);
  });

  it.each(ids)("%s uses fictional organizations and reserved addresses only", (id) => {
    const text = JSON.stringify(PBQ_BY_ID.get(id));
    // Hostnames must sit under .example, and public addresses must come from the documentation ranges.
    const hosts = text.match(/\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|io|co)\b/gi) ?? [];
    expect(hosts).toEqual([]);
    const addresses = text.match(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g) ?? [];
    const allowed = (a: string) => a.startsWith("10.") || a.startsWith("203.0.113.") || a.startsWith("198.51.100.") || a.startsWith("192.0.2.");
    expect(addresses.filter((a) => !allowed(a))).toEqual([]);
  });

  it("gives every select part and choice field at least one wrong answer to rule out", () => {
    for (const pbq of PBQS) {
      for (const part of pbq.parts) {
        if (part.kind === "select") expect(part.items.some((i) => !i.correct), `${pbq.id} ${part.id}`).toBe(true);
        if (part.kind === "form") for (const f of part.fields) if (f.type === "choice") expect(f.options.length - f.accept.length, `${pbq.id} ${part.id} ${f.id}`).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it("does not always list the right option first in a choice field", () => {
    const fields = PBQS.flatMap((p) => p.parts.flatMap((part) => (part.kind === "form" ? part.fields.flatMap((f) => (f.type === "choice" ? [f] : [])) : [])));
    const first = fields.filter((f) => f.accept.includes(f.options[0].id)).length;
    // Options are shown in file order, so the key must be spread across positions.
    expect(first / fields.length).toBeLessThan(0.4);
  });
});

describe("PBQ sets and study days", () => {
  it("has well-formed sets that only name written PBQs, each on one set", () => {
    const seen = new Set<string>();
    for (const set of PBQ_SETS) {
      expect(PbqSetSchema.safeParse(set).success).toBe(true);
      for (const id of set.pbqIds) {
        expect(PBQ_BY_ID.has(id), `${set.id} names ${id}`).toBe(true);
        expect(seen.has(id), `${id} is on two sets`).toBe(false);
        seen.add(id);
      }
    }
  });

  it("gives every PBQ block in the plan a written set or the weakest-objectives picker", () => {
    const blocks = CURRICULUM.flatMap((d) => d.blocks.filter((b) => b.kind === "pbq").map((b) => ({ day: d.day, ref: b.ref })));
    expect(blocks.map((b) => b.day)).toEqual([11, 22, 31, 44, 51, 54, 56, 57]);
    for (const b of blocks) {
      if (b.ref === PBQ_WEAKEST_REF) continue;
      expect(PBQ_SET_BY_ID.get(b.ref ?? "")?.pbqIds.length ?? 0, `day ${b.day}`).toBeGreaterThan(0);
    }
  });

  it("runs the domain review sets as guided practice and the later sets in exam mode", () => {
    const mode = (day: number) => PBQ_SET_BY_ID.get(CURRICULUM.find((d) => d.day === day)!.blocks.find((b) => b.kind === "pbq")!.ref!)!.mode;
    expect([11, 22, 31, 44].map(mode)).toEqual(["guided", "guided", "guided", "guided"]);
    expect([51, 54, 57].map(mode)).toEqual(["exam", "exam", "exam"]);
  });

  it("has enough exam-mode PBQs on sets to reach the readiness benchmark", () => {
    const examSetPbqs = PBQ_SETS.filter((s) => s.mode === "exam").flatMap((s) => s.pbqIds);
    expect(examSetPbqs.length).toBeGreaterThanOrEqual(8);
  });

  it("only links PBQs to lessons that exist", () => {
    for (const p of PBQS) for (const l of p.lessonIds) expect(LESSON_BY_ID.has(l), `${p.id} -> ${l}`).toBe(true);
  });

  it("leaves every objective a PBQ that is open for practice, not only ones held back for a mock exam", () => {
    const open = PBQS.filter((p) => !EXAM_FORM_OF_PBQ.has(p.id));
    const without = [...OBJECTIVE_BY_ID.keys()].filter((id) => !open.some((p) => p.objectiveIds.includes(id)));
    expect(without).toEqual([]);
  });
});

describe("PBQ content validation", () => {
  const b = currentBundle();
  const report = validateContent(b);
  const withPbq = (change: (p: Pbq) => Pbq, id = "pbq-1-001") => validateContent({ ...b, pbqs: b.pbqs!.map((p) => (p.id === id ? change(p) : p)) });

  it("passes the written PBQs and reports them", () => {
    expect(report.errors).toEqual([]);
    expect(report.pbq.total).toBe(PBQS.length);
    expect(report.pbq.byFormat.every((f) => f.count > 0)).toBe(true);
    expect(report.pbq.sets.find((s) => s.setId === "pbq-set-workshop")).toMatchObject({ mode: "exam", days: [51] });
    expect(report.warnings.filter((w) => w.includes("pbq"))).toEqual([]);
  });

  it("rejects an answer key that names an option the part does not offer", () => {
    const r = withPbq((p) => ({
      ...p,
      parts: p.parts.map((part) => (part.kind === "match" ? { ...part, slots: part.slots.map((s, i) => (i === 0 ? { ...s, accept: ["nothing-like-this"] } : s)) } : part)),
    }));
    expect(r.errors.join("\n")).toMatch(/pbq pbq-1-001: .*accepted option nothing-like-this is not offered/);
  });

  it("rejects a firewall task whose model rules fail its own requirements", () => {
    const r = withPbq(
      (p) => ({ ...p, parts: p.parts.map((part) => (part.kind === "firewall" ? { ...part, solution: part.initial } : part)) }),
      "pbq-4-003",
    );
    expect(r.errors.join("\n")).toMatch(/pbq pbq-4-003: .*the model solution fails requirement/);
  });

  it("rejects a PBQ that cites an unknown source or lesson, or the wrong domain", () => {
    expect(withPbq((p) => ({ ...p, sourceIds: ["no-such-source"] })).errors).toContain("pbq pbq-1-001: unknown source no-such-source");
    expect(withPbq((p) => ({ ...p, lessonIds: ["les-9-9-nothing"] })).errors).toContain("pbq pbq-1-001: unknown lesson les-9-9-nothing");
    expect(withPbq((p) => ({ ...p, objectiveIds: ["2.5"] })).errors.join("\n")).toMatch(/pbq pbq-1-001: id says domain 1 but the first objective is 2\.5/);
  });

  it("rejects a PBQ whose shape is wrong", () => {
    const r = withPbq((p) => ({ ...p, scenario: "Too short." }));
    expect(r.errors.some((e) => e.startsWith("pbq pbq-1-001: scenario"))).toBe(true);
  });

  it("rejects a study day that runs a PBQ before its lesson is taught", () => {
    // pbq-4-001 needs the Day 41 and 42 lessons; putting it on the Day 11 set is an error.
    const sets = b.pbqSets!.map((s) => (s.id === "pbq-set-domain-1" ? { ...s, pbqIds: [...s.pbqIds, "pbq-4-001"] } : s.id === "pbq-set-domain-4" ? { ...s, pbqIds: s.pbqIds.filter((id) => id !== "pbq-4-001") } : s));
    const r = validateContent({ ...b, pbqSets: sets });
    expect(r.errors.join("\n")).toMatch(/day 11: pbq pbq-4-001 needs lesson les-4-7-ir-prep-investigation, which is not taught until day \d+/);
  });

  it("rejects sets that name a missing PBQ or share one, and a block that names a missing set", () => {
    const missing = validateContent({ ...b, pbqSets: b.pbqSets!.map((s, i) => (i === 0 ? { ...s, pbqIds: [...s.pbqIds, "pbq-1-999"] } : s)) });
    expect(missing.errors).toContain("pbq set pbq-set-domain-1: unknown pbq pbq-1-999");
    const shared = validateContent({ ...b, pbqSets: b.pbqSets!.map((s) => (s.id === "pbq-set-day-57" ? { ...s, pbqIds: [...s.pbqIds, "pbq-4-006"] } : s)) });
    expect(shared.errors).toContain("pbq pbq-4-006 is on two sets (pbq-set-day-54 and pbq-set-day-57)");
    const gone = validateContent({ ...b, pbqSets: b.pbqSets!.filter((s) => s.id !== "pbq-set-workshop") });
    expect(gone.errors).toContain("day 51: PBQ block names unknown set pbq-set-workshop");
  });

  it("reports the PBQs that open mock exams apart from the ones free for practice", () => {
    expect(report.pbq.onExamForms).toBe(15);
    expect(report.pbq.unassigned).toBe(PBQS.length - 15 - PBQ_SETS.flatMap((x) => x.pbqIds).length);
    expect(report.examForms.map((f) => f.pbqIds.length)).toEqual([3, 3, 3, 3, 3]);
    expect(report.examForms.every((f) => f.ready && f.pbqMinutes > 0 && f.pbqMinutes <= 30)).toBe(true);
  });

  it("rejects an exam PBQ that a study day could run first, that opens two exams, or that shares a domain with another on its form", () => {
    const forms = b.examForms!;
    const withForms = (change: (f: (typeof forms)[number]) => (typeof forms)[number]) => validateContent({ ...b, examForms: forms.map(change) });
    // pbq-1-003 is on the Day 51 workshop set.
    expect(withForms((f) => (f.id === "mock-1" ? { ...f, pbqIds: ["pbq-1-003", ...f.pbqIds.slice(1)] } : f)).errors).toContain(
      "pbq pbq-1-003 opens exam form mock-1 and is also on set pbq-set-workshop",
    );
    const mock1First = forms[0].pbqIds[0];
    expect(withForms((f) => (f.id === "mock-2" ? { ...f, pbqIds: [mock1First, ...f.pbqIds.slice(1)] } : f)).errors).toContain(
      `pbq ${mock1First} is used by two exam forms (mock-1 and mock-2)`,
    );
    // pbq-2-004 is free for practice and from the same domain as mock exam 1's first PBQ (pbq-2-007).
    expect(withForms((f) => (f.id === "mock-1" ? { ...f, pbqIds: [f.pbqIds[0], "pbq-2-004", f.pbqIds[2]] } : f)).errors).toContain(
      "exam form mock-1: two of its performance-based questions are from domain 2",
    );
  });

  it("warns when a form's PBQs would take more than a third of the exam", () => {
    const long = validateContent({ ...b, pbqs: b.pbqs!.map((p) => (b.examForms![0].pbqIds.includes(p.id) ? { ...p, estimatedMinutes: 11 } : p)) });
    expect(long.errors).toEqual([]);
    expect(long.warnings).toContain("exam form mock-1: its performance-based questions are estimated at 33 minutes, more than a third of the 90-minute exam");
  });

  it("warns about a set with nothing written, without failing", () => {
    const r = validateContent({ ...b, pbqSets: b.pbqSets!.map((s) => (s.id === "pbq-set-day-57" ? { ...s, pbqIds: [] } : s)) });
    expect(r.errors).toEqual([]);
    expect(r.warnings).toContain("pbq set pbq-set-day-57: no PBQs written yet");
  });

  it("still validates a bundle that has no PBQs at all, where no exam form can be ready", () => {
    const { pbqs: _pbqs, pbqSets: _sets, ...rest } = b;
    void _pbqs;
    void _sets;
    const r = validateContent({ ...rest, examForms: rest.examForms!.map((f) => ({ ...f, pbqIds: [] })) });
    expect(r.errors).toEqual([]);
    expect(r.pbq).toMatchObject({ total: 0, sets: [], unassigned: 0, onExamForms: 0 });
    expect(r.examForms.every((f) => !f.ready)).toBe(true);
    expect(r.warnings).toContain("exam form mock-1: 0 of 3 performance-based questions chosen");
    // A form that names PBQs the bundle does not have is an error, not a silent gap.
    expect(validateContent(rest).errors).toContain("exam form mock-1: performance-based question pbq-2-007 does not exist");
  });
});
