import { describe, expect, it } from "vitest";
import { BLUEPRINT, CURRICULUM, FLASHCARDS, FLASHCARD_BY_ID, LESSONS, LESSON_BY_ID, PREREQUISITES, REFERENCE_LIBRARY, REFERENCE_SECTIONS } from "@/lib/content";
import {
  buildLibrary,
  comparisonKey,
  filterSection,
  referenceProblems,
  searchLibrary,
  sectionCounts,
  sectionSize,
  sectionsForLesson,
  sectionsForTopic,
  type ReferenceContent,
  type ReferenceSectionInput,
} from "@/lib/reference/library";
import { currentBundle } from "@/lib/validation/bundle";
import { validateContent } from "@/lib/validation/validate";

const CONTENT: ReferenceContent = { lessons: LESSONS, flashcards: FLASHCARDS, curriculum: CURRICULUM };
const problems = (inputs: ReferenceSectionInput[]) => referenceProblems(inputs, CONTENT);
const section = (id: string) => REFERENCE_LIBRARY.find((s) => s.id === id)!;

/** A small, sound definition to break in each test. */
const SOUND: ReferenceSectionInput = {
  id: "sample",
  title: "Sample section",
  summary: "A sample section used by the tests of the rules.",
  picks: [{ lessonId: "les-1-1-controls", terms: ["Least privilege"], comparisons: ["Preventive ~ Deterring"] }],
  facts: { title: "Facts", cardIds: ["fc-1-1-016"] },
};

describe("the reference sections as written", () => {
  it("have nothing wrong with them", () => {
    expect(problems(REFERENCE_SECTIONS)).toEqual([]);
  });

  it("cover the twelve themes the spec lists, by id", () => {
    const ids = REFERENCE_LIBRARY.map((s) => s.id);
    for (const id of [
      "ports-protocols",
      "control-classifications",
      "encryption-hashing",
      "authentication-methods",
      "access-control-models",
      "network-security",
      "architecture",
      "incident-response",
      "risk-formulas",
      "cloud-models",
      "governance-compliance",
      "tool-comparisons",
    ])
      expect(ids).toContain(id);
  });

  it("give every lesson at least one section, so any lesson can open its part of the library", () => {
    for (const l of LESSONS) expect(sectionsForLesson(REFERENCE_LIBRARY, l.id).length, l.id).toBeGreaterThan(0);
  });

  it("draw on every exam objective and on the prerequisite topic", () => {
    for (const o of BLUEPRINT.objectives) expect(sectionsForTopic(REFERENCE_LIBRARY, o.id).length, o.id).toBeGreaterThan(0);
    for (const p of PREREQUISITES) expect(sectionsForTopic(REFERENCE_LIBRARY, p.id).length, p.id).toBeGreaterThan(0);
  });

  it("print only what a lesson or a flashcard says, word for word", () => {
    for (const s of REFERENCE_LIBRARY) {
      for (const t of s.terms) {
        const source = LESSON_BY_ID.get(t.lessonId)!.terminology.find((x) => x.term === t.term);
        expect(source?.definition, `${s.id}: ${t.term}`).toBe(t.definition);
      }
      for (const c of s.comparisons) {
        const source = LESSON_BY_ID.get(c.lessonId)!.confusions.find((x) => comparisonKey(x) === comparisonKey(c));
        expect(source?.distinction, `${s.id}: ${comparisonKey(c)}`).toBe(c.distinction);
      }
      for (const r of s.facts?.rows ?? []) {
        const card = FLASHCARD_BY_ID.get(r.cardId)!;
        expect([r.front, r.back, r.topicId]).toEqual([card.front, card.back, card.objectiveId]);
      }
    }
  });

  it("never show one term or one comparison twice in a section", () => {
    for (const s of REFERENCE_LIBRARY) {
      const terms = s.terms.map((t) => t.term.toLowerCase());
      expect(new Set(terms).size, s.id).toBe(terms.length);
      const pairs = s.comparisons.map((c) => comparisonKey(c).toLowerCase());
      expect(new Set(pairs).size, s.id).toBe(pairs.length);
    }
  });

  it("list the objectives of the lessons and cards a section draws on, and the day each lesson is taught", () => {
    const ports = section("ports-protocols");
    expect(ports.topicIds).toEqual(["0.1", "1.3", "1.1", "4.5", "4.4", "4.1"]);
    expect(ports.lessons[0]).toEqual({ id: "les-0-1-networking-foundations", title: LESSON_BY_ID.get("les-0-1-networking-foundations")!.title, day: 3 });
    expect(ports.facts?.rows.map((r) => r.cardId)).toContain("fc-4-5-010");
    for (const s of REFERENCE_LIBRARY) for (const l of s.lessons) expect(l.day, `${s.id}: ${l.id}`).not.toBeNull();
  });

  it("take a whole lesson when a pick names no terms, and nothing when it gives an empty list", () => {
    const crypto = section("encryption-hashing");
    const encryption = LESSON_BY_ID.get("les-1-3-encryption")!;
    expect(crypto.terms.filter((t) => t.lessonId === encryption.id).map((t) => t.term)).toEqual(encryption.terminology.map((t) => t.term));
    const controls = section("control-classifications");
    expect(controls.terms.some((t) => t.lessonId === "les-4-3-vuln-prioritization")).toBe(false);
    expect(controls.comparisons.filter((c) => c.lessonId === "les-4-3-vuln-prioritization").map(comparisonKey)).toEqual(["Compensating control ~ Exception"]);
  });

  it("keep the order a pick lists its terms in", () => {
    const first = REFERENCE_SECTIONS.find((s) => s.id === "ports-protocols")!.picks[0];
    expect(section("ports-protocols").terms.slice(0, first.terms!.length).map((t) => t.term)).toEqual(first.terms);
  });
});

describe("referenceProblems", () => {
  it("accepts the sound sample", () => {
    expect(problems([SOUND])).toEqual([]);
  });

  it("reports a lesson, term, comparison or flashcard that does not exist", () => {
    expect(problems([{ ...SOUND, picks: [{ lessonId: "les-9-9-nothing" }] }])).toContain("section sample: lesson les-9-9-nothing does not exist");
    expect(problems([{ ...SOUND, picks: [{ lessonId: "les-1-1-controls", terms: ["Most privilege"] }] }])).toContain('section sample: lesson les-1-1-controls has no term "Most privilege"');
    expect(problems([{ ...SOUND, picks: [{ lessonId: "les-1-1-controls", comparisons: ["Deterring ~ Preventive"] }] }])).toContain(
      'section sample: lesson les-1-1-controls has no comparison "Deterring ~ Preventive"',
    );
    expect(problems([{ ...SOUND, facts: { title: "Facts", cardIds: ["fc-9-9-999"] } }])).toContain("section sample: flashcard fc-9-9-999 does not exist");
  });

  it("reports a renamed term, which is how a lesson edit would otherwise drop a line from the library", () => {
    const renamed = LESSONS.map((l) => (l.id === "les-1-1-controls" ? { ...l, terminology: l.terminology.map((t) => (t.term === "Least privilege" ? { ...t, term: "Minimum privilege" } : t)) } : l));
    expect(referenceProblems([SOUND], { ...CONTENT, lessons: renamed })).toEqual(['section sample: lesson les-1-1-controls has no term "Least privilege"']);
  });

  it("reports the same term taken from two lessons, a lesson picked twice and a card listed twice", () => {
    // "Zero Trust" is a term of both lessons.
    const twoLessons = problems([{ ...SOUND, picks: [{ lessonId: "les-1-1-controls", terms: ["Zero Trust"], comparisons: [] }, { lessonId: "les-3-2-zero-trust-access", terms: ["Zero Trust"], comparisons: [] }] }]);
    expect(twoLessons).toEqual(['section sample: the term "Zero Trust" is listed twice']);
    const twice = problems([{ ...SOUND, picks: [SOUND.picks[0], { lessonId: "les-1-1-controls", terms: [], comparisons: [] }] }]);
    expect(twice).toContain("section sample: lesson les-1-1-controls is picked twice");
    expect(problems([{ ...SOUND, facts: { title: "Facts", cardIds: ["fc-1-1-016", "fc-1-1-016"] } }])).toContain("section sample: flashcard fc-1-1-016 is listed twice");
  });

  it("reports two sections with one id or one title, and a section that would be empty", () => {
    expect(problems([SOUND, { ...SOUND, title: "Another title" }])).toContain("section sample: the id is used twice");
    expect(problems([SOUND, { ...SOUND, id: "sample-two", title: "SAMPLE SECTION" }])).toContain('section sample-two: the title "SAMPLE SECTION" is used twice');
    expect(problems([{ id: "sample", title: "Sample section", summary: SOUND.summary, picks: [{ lessonId: "les-1-1-controls", terms: [], comparisons: [] }] }])).toContain(
      "section sample: nothing is picked, so the section would be empty",
    );
  });

  it("reports a definition that breaks the shape (a bad id, a summary too short)", () => {
    const found = problems([{ ...SOUND, id: "Bad Id", summary: "Short." }]);
    expect(found).toHaveLength(1);
    expect(found[0]).toMatch(/^section Bad Id: /);
  });
});

describe("content validation", () => {
  const bundle = currentBundle();

  it("counts the library in its report", () => {
    const report = validateContent(bundle).reference;
    expect(report.sections).toBe(REFERENCE_LIBRARY.length);
    expect(report.terms).toBe(REFERENCE_LIBRARY.reduce((n, s) => n + s.terms.length, 0));
    expect(report.topics).toBe(BLUEPRINT.objectives.length + PREREQUISITES.length);
  });

  it("fails on a section that names a term its lesson does not have", () => {
    const broken = [{ ...SOUND, picks: [{ lessonId: "les-1-1-controls", terms: ["Most privilege"] }] }, ...REFERENCE_SECTIONS];
    expect(validateContent({ ...bundle, referenceSections: broken }).errors).toContain('reference section sample: lesson les-1-1-controls has no term "Most privilege"');
  });

  it("fails when a lesson belongs to no section", () => {
    const without = REFERENCE_SECTIONS.filter((s) => s.id !== "incident-response" && s.id !== "tool-comparisons");
    const errors = validateContent({ ...bundle, referenceSections: without }).errors;
    expect(errors).toContain("reference: lesson les-4-7-ir-prep-investigation belongs to no section");
    expect(errors).toContain("reference: lesson les-4-7-ir-containment-post belongs to no section");
  });

  it("does not check the library of a bundle that has none", () => {
    const report = validateContent({ ...bundle, referenceSections: undefined });
    expect(report.errors.filter((e) => e.startsWith("reference"))).toEqual([]);
    expect(report.reference.sections).toBe(0);
  });
});

describe("finding things", () => {
  it("lists the sections of a lesson and of an objective in library order", () => {
    expect(sectionsForLesson(REFERENCE_LIBRARY, "les-4-5-access-control").map((s) => s.id)).toEqual(["authentication-methods", "access-control-models"]);
    expect(sectionsForTopic(REFERENCE_LIBRARY, "5.2").map((s) => s.id)).toEqual(["risk-formulas"]);
    expect(sectionsForLesson(REFERENCE_LIBRARY, "les-9-9-nothing")).toEqual([]);
  });

  it("searches titles, terms, comparisons and quick facts, ignoring case", () => {
    expect(searchLibrary(REFERENCE_LIBRARY, "")).toHaveLength(REFERENCE_LIBRARY.length);
    expect(searchLibrary(REFERENCE_LIBRARY, "  ")).toHaveLength(REFERENCE_LIBRARY.length);
    // A port number is only on a quick-fact card.
    expect(searchLibrary(REFERENCE_LIBRARY, "3389").map((s) => s.id)).toEqual(["ports-protocols"]);
    expect(searchLibrary(REFERENCE_LIBRARY, "honeytoken").map((s) => s.id)).toEqual(["network-security"]);
    expect(searchLibrary(REFERENCE_LIBRARY, "CLOUD MODELS").map((s) => s.id)).toContain("cloud-models");
    expect(searchLibrary(REFERENCE_LIBRARY, "no such thing anywhere")).toEqual([]);
  });

  it("narrows a section to the matching lines", () => {
    const ports = section("ports-protocols");
    expect(filterSection(ports, "")).toBe(ports);
    const ldap = filterSection(ports, "ldap");
    expect(ldap.terms.map((t) => t.term)).toEqual(["LDAP"]);
    expect(ldap.facts?.rows.map((r) => r.cardId)).toEqual(["fc-4-5-010"]);
    expect(ldap.comparisons).toEqual([]);
    const nothing = filterSection(ports, "no such thing anywhere");
    expect(sectionSize(nothing)).toBe(0);
    expect(nothing.facts).toBeNull();
  });

  it("keeps the whole section when only its title matches", () => {
    const risk = section("risk-formulas");
    expect(filterSection(risk, "recovery metrics")).toBe(risk);
  });

  it("says how big a section is, leaving out a part it does not have", () => {
    const ports = section("ports-protocols");
    expect(sectionCounts(ports)).toBe(`${ports.facts!.rows.length} quick facts · ${ports.terms.length} terms · ${ports.comparisons.length} comparisons`);
    expect(sectionCounts(section("access-control-models"))).not.toContain("quick fact");
    expect(sectionCounts(section("attacks-indicators"))).toMatch(/^1 quick fact · /);
    expect(sectionSize(ports)).toBe(ports.facts!.rows.length + ports.terms.length + ports.comparisons.length);
  });
});

describe("buildLibrary", () => {
  it("leaves out what does not resolve instead of throwing, so a page still renders while the validator reports it", () => {
    const [built] = buildLibrary([{ ...SOUND, picks: [{ lessonId: "les-1-1-controls", terms: ["Least privilege", "Most privilege"], comparisons: [] }, { lessonId: "les-9-9-nothing" }], facts: { title: "Facts", cardIds: ["fc-9-9-999"] } }], CONTENT);
    expect(built.terms.map((t) => t.term)).toEqual(["Least privilege"]);
    expect(built.lessons.map((l) => l.id)).toEqual(["les-1-1-controls"]);
    expect(built.facts).toBeNull();
  });
});
