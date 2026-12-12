/**
 * Performance-based questions (PBQs): content schema and stored responses.
 *
 * A PBQ is a scenario with one to four parts. Each part is one of five
 * interaction kinds, which together cover the simulation formats the app
 * offers (see PBQ_FORMAT_LABEL):
 *
 *   match     assign one option to every slot: drag-and-drop matching, tool
 *             selection, placing controls or devices in network zones
 *   order     put steps in sequence: incident response sequencing
 *   select    pick the items that apply: remediation actions, log lines
 *   form      set fields from lists or type numbers: risk assessment,
 *             certificate troubleshooting, access control settings
 *   firewall  edit an ordered rule table, graded by what the rules do
 *
 * The schema is structural. Checks that need more than one field (an answer
 * key that names a missing option, a firewall whose model solution fails its
 * own requirements) are in integrity.ts. Scoring is in score.ts.
 */
import { z } from "zod";
import { ContentStatusSchema, DifficultySchema, ExamVersionSchema, ObjectiveIdSchema } from "@/lib/content/schemas";

const Key = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, "lowercase letters, digits and hyphens");

export const PbqFormatSchema = z.enum([
  "matching",
  "topology",
  "command",
  "firewall",
  "placement",
  "log-analysis",
  "ir-sequencing",
  "remediation",
  "risk",
  "certificate",
  "access-control",
  "tool-selection",
]);
export type PbqFormat = z.infer<typeof PbqFormatSchema>;

export const PBQ_FORMAT_LABEL: Record<PbqFormat, string> = {
  matching: "Drag-and-drop matching",
  topology: "Network topology configuration",
  command: "Command output interpretation",
  firewall: "Firewall configuration",
  placement: "Security control placement",
  "log-analysis": "Log analysis",
  "ir-sequencing": "Incident response sequencing",
  remediation: "Remediation selection",
  risk: "Risk assessment",
  certificate: "Certificate troubleshooting",
  "access-control": "Access control configuration",
  "tool-selection": "Security tool selection",
};

const OptionSchema = z.object({ id: Key, label: z.string().min(1) });

const partBase = {
  id: Key,
  /** What the learner must do in this part. */
  prompt: z.string().min(10),
  points: z.number().int().min(1).max(10),
  /** Shown on request in guided practice. Never shown in exam mode before submission. */
  hint: z.string().min(10),
  /** Shown after submission. */
  explanation: z.string().min(30),
};

export const MatchPartSchema = z.object({
  ...partBase,
  kind: z.literal("match"),
  options: z.array(OptionSchema).min(2).max(12),
  /** true: one option can fill several slots (sorting into groups). false: each option is used at most once (pairing). */
  reuse: z.boolean(),
  /** When present the slots are drawn inside these zones, left to right, as a simple network diagram. */
  zones: z.array(z.object({ id: Key, label: z.string().min(1), note: z.string().optional() })).min(2).max(6).optional(),
  slots: z
    .array(
      z.object({
        id: Key,
        label: z.string().min(1),
        detail: z.string().optional(),
        zone: Key.optional(),
        /** Every option that is a right answer for this slot. More than one means several end states are valid. */
        accept: z.array(Key).min(1),
        why: z.string().min(15),
      }),
    )
    .min(2)
    .max(12),
});
export type MatchPart = z.infer<typeof MatchPartSchema>;

export const OrderPartSchema = z.object({
  ...partBase,
  kind: z.literal("order"),
  items: z
    .array(
      z.object({
        id: Key,
        text: z.string().min(3),
        /** Position in the sequence, 1 first. Items that share a rank may come in either order. */
        rank: z.number().int().min(1),
        why: z.string().min(15),
      }),
    )
    .min(3)
    .max(10),
});
export type OrderPart = z.infer<typeof OrderPartSchema>;

export const SelectPartSchema = z.object({
  ...partBase,
  kind: z.literal("select"),
  /** list: actions or statements. lines: lines of a log or configuration file, shown in a fixed-width font. */
  display: z.enum(["list", "lines"]),
  /** When set, the task says how many to choose and the screen allows no more. */
  pick: z.number().int().min(1).optional(),
  items: z.array(z.object({ id: Key, text: z.string().min(1), correct: z.boolean(), why: z.string().min(10) })).min(3).max(24),
});
export type SelectPart = z.infer<typeof SelectPartSchema>;

const fieldBase = { id: Key, label: z.string().min(1), detail: z.string().optional(), why: z.string().min(15) };

export const FormFieldSchema = z.discriminatedUnion("type", [
  z.object({ ...fieldBase, type: z.literal("choice"), options: z.array(OptionSchema).min(2).max(10), accept: z.array(Key).min(1) }),
  z.object({
    ...fieldBase,
    type: z.literal("number"),
    answer: z.number(),
    /** The typed value is right when it is within this distance of the answer. */
    tolerance: z.number().min(0),
    /** Shown before the box, for example "$". */
    prefix: z.string().max(4).optional(),
    /** Shown after the box, for example "per year". */
    unit: z.string().max(20).optional(),
  }),
]);
export type FormField = z.infer<typeof FormFieldSchema>;

export const FormPartSchema = z.object({
  ...partBase,
  kind: z.literal("form"),
  fields: z.array(FormFieldSchema).min(1).max(10),
});
export type FormPart = z.infer<typeof FormPartSchema>;

export const FirewallRuleSchema = z.object({
  id: z.string().min(1).max(40),
  action: z.enum(["allow", "deny"]),
  /** A network object id, or "any". */
  src: z.string().min(1).max(40),
  dst: z.string().min(1).max(40),
  port: z.union([z.number().int().min(1).max(65535), z.literal("any")]),
});
export type FirewallRule = z.infer<typeof FirewallRuleSchema>;

export const FirewallPartSchema = z.object({
  ...partBase,
  kind: z.literal("firewall"),
  /** Named networks and hosts that a rule can use as source or destination. "any" is always available. */
  objects: z.array(OptionSchema).min(2).max(8),
  /** Ports a rule can name. "any" is always available. */
  ports: z.array(z.object({ port: z.number().int().min(1).max(65535), label: z.string().min(1) })).min(1).max(8),
  /** The rule table as the learner finds it. */
  initial: z.array(FirewallRuleSchema).max(8),
  maxRules: z.number().int().min(1).max(8),
  /** The requirements. Each is a connection that must be allowed or denied; the rules are graded only by these. */
  tests: z
    .array(
      z.object({
        id: Key,
        label: z.string().min(10),
        src: Key,
        dst: Key,
        port: z.number().int().min(1).max(65535),
        expect: z.enum(["allow", "deny"]),
        why: z.string().min(15),
      }),
    )
    .min(2)
    .max(10),
  /** One rule table that meets every requirement. Shown after submission as an example, not as the only answer. */
  solution: z.array(FirewallRuleSchema).min(1).max(8),
});
export type FirewallPart = z.infer<typeof FirewallPartSchema>;

export const PbqPartSchema = z.discriminatedUnion("kind", [MatchPartSchema, OrderPartSchema, SelectPartSchema, FormPartSchema, FirewallPartSchema]);
export type PbqPart = z.infer<typeof PbqPartSchema>;

export const PbqSchema = z.object({
  id: z.string().regex(/^pbq-[1-5]-[0-9]{3}$/, "id like pbq-4-001"),
  examVersion: ExamVersionSchema,
  title: z.string().min(5),
  format: PbqFormatSchema,
  /** Objectives the task exercises. The first is the main one and its domain is the digit in the id. */
  objectiveIds: z.array(ObjectiveIdSchema).min(1).max(4),
  difficulty: DifficultySchema,
  estimatedMinutes: z.number().int().min(2).max(20),
  /** The situation, in plain prose. Fictional organizations only. */
  scenario: z.string().min(60),
  /** Fixed-width exhibits every part can refer to: command output, a certificate, a rule table. */
  exhibits: z.array(z.object({ title: z.string().min(1), text: z.string().min(10) })).max(3).optional(),
  parts: z.array(PbqPartSchema).min(1).max(4),
  /** Step-by-step walk-through, shown after submission. */
  solution: z.array(z.string().min(20)).min(2),
  /** Lessons that teach what the task needs. */
  lessonIds: z.array(z.string()).min(1),
  sourceIds: z.array(z.string()).min(1),
  status: ContentStatusSchema,
});
export type Pbq = z.infer<typeof PbqSchema>;

export const PbqModeSchema = z.enum(["guided", "exam"]);
export type PbqMode = z.infer<typeof PbqModeSchema>;

/**
 * A named list of PBQs that a study day runs. An empty list means the set is
 * planned but not written, and the day says so instead of showing a stand-in.
 */
export const PbqSetSchema = z.object({
  id: z.string().regex(/^pbq-set-[a-z0-9-]+$/),
  title: z.string().min(3),
  mode: PbqModeSchema,
  pbqIds: z.array(z.string()),
});
export type PbqSet = z.infer<typeof PbqSetSchema>;

/** The block ref that asks for PBQs chosen from the learner's weakest objectives. */
export const PBQ_WEAKEST_REF = "pbq-weakest";

// ---------------------------------------------------------------------------
// Stored responses: what the learner has entered for one part.
// ---------------------------------------------------------------------------

export const PbqResponseSchema = z.discriminatedUnion("kind", [
  /** slot id -> option id */
  z.object({ kind: z.literal("match"), map: z.record(z.string(), z.string()) }),
  /** item ids, first to last */
  z.object({ kind: z.literal("order"), order: z.array(z.string()) }),
  z.object({ kind: z.literal("select"), picked: z.array(z.string()) }),
  /** field id -> option id, or the text typed into a number box */
  z.object({ kind: z.literal("form"), values: z.record(z.string(), z.string()) }),
  z.object({ kind: z.literal("firewall"), rules: z.array(FirewallRuleSchema) }),
]);
export type PbqResponse = z.infer<typeof PbqResponseSchema>;
export type PbqResponses = Record<string, PbqResponse>;
