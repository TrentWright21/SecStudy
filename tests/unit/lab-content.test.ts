import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DIAGRAM_NAMES } from "@/components/diagrams/names";
import { CURRICULUM, LAB_BY_COMPONENT, LAB_BY_ID, LABS, LESSON_BY_ID, coverageFor } from "@/lib/content";
import { MAX_MESSAGE_CHARS } from "@/lib/ai/request";
import { labProblems, labSetProblems } from "@/lib/labs/integrity";
import { LabSchema } from "@/lib/labs/schema";
import { labTutorPrompt } from "@/lib/labs/tutor";
import { currentBundle } from "@/lib/validation/bundle";
import { validateContent } from "@/lib/validation/validate";

const DIAGRAMS = join(process.cwd(), "components", "diagrams");
const read = (file: string) => readFileSync(join(DIAGRAMS, file), "utf8");

/** Which source file each simulation lives in, read from the registry's imports. */
function componentFiles(): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of read("registry.tsx").matchAll(/import \{([^}]+)\} from "\.\/([a-z0-9-]+)";/g)) {
    for (const name of m[1].split(",").map((n) => n.trim()).filter(Boolean)) out.set(name, `${m[2]}.tsx`);
  }
  return out;
}

/** The task ids a simulation file reports under: the `task` prop of a kit part, or one of the lab hooks. */
function wiredTasks(file: string): string[] {
  const source = read(file);
  return [...source.matchAll(/\btask="([a-z0-9-]+)"/g), ...source.matchAll(/\buse(?:LabTask|FirstTries|FirstResults)\(\s*"([a-z0-9-]+)"/g)].map((m) => m[1]);
}

/**
 * Simulations with no lab. The first three only demonstrate something and have nothing to grade. PacketJourney is the
 * exercise of the prerequisite lesson (Day 3): it scores itself on screen, but a lab belongs to an exam objective and
 * a prerequisite lesson has none.
 */
const DEMOS = ["AaaFlow", "EncryptionDemo", "HashSignatureDemo", "PacketJourney"];

describe("lab content", () => {
  it("meets the target of at least 30 labs, across every domain", () => {
    expect(LABS.length).toBeGreaterThanOrEqual(30);
    const byDomain = Object.fromEntries(["1", "2", "3", "4", "5"].map((d) => [d, LABS.filter((l) => l.id[4] === d).length]));
    expect(byDomain).toEqual({ "1": 5, "2": 10, "3": 8, "4": 12, "5": 6 });
    expect(LABS.map((l) => l.id)).toEqual([...LABS.map((l) => l.id)].sort());
  });

  it("has only labs that pass the schema and the integrity checks", () => {
    for (const lab of LABS) {
      expect(LabSchema.safeParse(lab).success, lab.id).toBe(true);
      expect(labProblems(lab), lab.id).toEqual([]);
      expect(lab.examVersion, lab.id).toBe("SY0-801");
      expect(lab.status, lab.id).toBe("authored");
    }
    expect(labSetProblems(LABS)).toEqual([]);
  });

  it("is reported by the content validator with no errors", () => {
    const report = validateContent(currentBundle());
    expect(report.errors).toEqual([]);
    expect(report.labs.total).toBe(LABS.length);
    expect(report.labs.tasks).toBe(LABS.reduce((n, l) => n + l.tasks.length, 0));
    expect(report.labs.simulationsWithoutLab).toEqual(DEMOS);
  });

  it("ties every lab to a lesson that shows its simulation and teaches its objectives", () => {
    for (const lab of LABS) {
      const lesson = LESSON_BY_ID.get(lab.lessonId);
      expect(lesson, lab.id).toBeDefined();
      expect(lesson!.visuals.map((v) => v.component), lab.id).toContain(lab.component);
      for (const o of lab.objectiveIds) expect(lesson!.objectiveIds, `${lab.id} ${o}`).toContain(o);
      for (const src of lab.sourceIds) expect(lesson!.sourceIds, `${lab.id} ${src}`).toContain(src);
      // The lesson is on the plan, so the lab is reached in a study day as well as from the Labs page.
      expect(CURRICULUM.some((d) => d.blocks.some((b) => b.ref === lab.lessonId)), lab.id).toBe(true);
    }
  });

  it("gives every graded simulation exactly one lab", () => {
    expect([...LAB_BY_COMPONENT.keys()].sort()).toEqual(DIAGRAM_NAMES.filter((n) => !DEMOS.includes(n)).sort());
    expect(LAB_BY_ID.size).toBe(LABS.length);
  });

  it("covers every kind of lab the specification gives as an example", () => {
    const examples: [string, string][] = [
      ["Configuring simulated firewall rules", "FirewallRulesLab"],
      ["Identifying phishing indicators", "InboxTriage"],
      ["Interpreting synthetic security logs", "EndpointLogHunt"],
      ["Analyzing authentication failures", "AuthFailureLab"],
      ["Classifying security incidents", "CiaTriadClassifier"],
      ["Configuring role-based access permissions", "AccessControlLab"],
      ["Building a segmented network", "SegmentationLab"],
      ["Reviewing fictional vulnerability scan results", "ScanReviewLab"],
      ["Prioritizing vulnerabilities", "PriorityLab"],
      ["Matching security controls to threats", "ControlGrid"],
      ["Examining simulated packet captures", "PacketCaptureLab"],
      ["Identifying certificate problems", "CertChain"],
      ["Investigating suspicious user behavior", "InvestigationTimelineLab"],
      ["Evaluating cloud security configurations", "SharedResponsibility"],
      ["Practicing incident response decisions", "RansomwareDecisionLab"],
      ["Calculating risk exposure", "RiskTreatmentLab"],
      ["Selecting appropriate disaster recovery strategies", "DrStrategyLab"],
      ["Identifying insecure software deployment configurations", "PipelineReview"],
    ];
    for (const [example, component] of examples) expect(LAB_BY_COMPONENT.get(component), example).toBeDefined();
  });

  it("lists each lab under its objectives in the coverage matrix", () => {
    for (const lab of LABS) for (const o of lab.objectiveIds) expect(coverageFor(o).labs.map((l) => l.id), `${lab.id} ${o}`).toContain(lab.id);
    expect(coverageFor("1.1").labs.every((l) => l.objectiveIds.includes("1.1"))).toBe(true);
  });

  it("keeps the tutor walk-through message inside the tutor's limit for every lab", () => {
    for (const lab of LABS) {
      const p = labTutorPrompt(lab);
      expect(p.length, lab.id).toBeLessThanOrEqual(MAX_MESSAGE_CHARS);
      for (const t of lab.tasks) expect(p.includes(t.solution) || p.includes(t.hint), `${lab.id} ${t.id}`).toBe(false);
    }
  });
});

describe("lab wiring", () => {
  const files = componentFiles();

  it("knows the source file of every simulation", () => {
    for (const name of DIAGRAM_NAMES) expect(files.get(name), name).toBeDefined();
  });

  it("has, in each simulation file, exactly the task ids its labs grade", () => {
    const byFile = new Map<string, string[]>();
    for (const lab of LABS) {
      const file = files.get(lab.component)!;
      byFile.set(file, [...(byFile.get(file) ?? []), ...lab.tasks.map((t) => t.id)]);
    }
    for (const [file, expected] of byFile) expect(wiredTasks(file).sort(), file).toEqual([...expected].sort());
  });

  it("reports nothing from simulations that have no lab, or from the shared kit", () => {
    for (const name of DEMOS) expect(wiredTasks(files.get(name)!), name).toEqual([]);
    expect(wiredTasks("kit.tsx")).toEqual([]);
  });

  it("uses each task id in one place only", () => {
    const all = [...new Set(files.values())].flatMap((f) => wiredTasks(f));
    expect(all.length).toBe(new Set(all).size);
    expect(all.length).toBe(LABS.reduce((n, l) => n + l.tasks.length, 0));
  });
});
