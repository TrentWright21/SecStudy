/**
 * The learner's progress summary that can go with a tutor request (spec section 20).
 *
 * The browser sends only ids and numbers, never free text, and the server turns them into
 * sentences with the app's own titles and question text. So the summary cannot carry
 * instructions, and it stays small: no name, no dates, no full history.
 */
import { z } from "zod";
import { EXAM_FORM_BY_ID, OBJECTIVE_BY_ID, QUESTION_BY_ID } from "@/lib/content";
import { MASTERY_LABEL, MASTERY_LEVELS } from "@/lib/mastery/mastery";

export const LEARNER_LIMITS = { weak: 5, missed: 5, exams: 5, taught: 40 } as const;

const objectiveId = z.string().regex(/^[1-5]\.[1-9]$/);
const contentId = z.string().max(80).regex(/^[a-z0-9.-]+$/i);
const percent = z.number().int().min(0).max(100);

export const LearnerSummarySchema = z
  .object({
    /** The study day up next, or null once all 60 are done. */
    studyDay: z.number().int().min(1).max(60).nullable(),
    daysDone: z.number().int().min(0).max(60),
    /** Whole days until the exam date; negative once it has passed. */
    daysToExam: z.number().int().min(-1000).max(1000),
    /** Objectives whose lessons have been opened. */
    taught: z.array(objectiveId).max(LEARNER_LIMITS.taught),
    /** The weakest objectives, most pressing first. */
    weak: z.array(z.object({ objectiveId, level: z.enum(MASTERY_LEVELS), score: percent.nullable() }).strict()).max(LEARNER_LIMITS.weak),
    /** Questions whose latest answer was wrong, newest first. */
    missed: z.array(contentId).max(LEARNER_LIMITS.missed),
    cards: z.object({ due: z.number().int().min(0).max(10_000), recallPct: percent.nullable() }).strict(),
    /** Submitted mock exams, oldest first: the form and the percent of questions fully correct. */
    exams: z.array(z.object({ formId: contentId, pct: percent }).strict()).max(LEARNER_LIMITS.exams),
  })
  .strict();
export type LearnerSummary = z.infer<typeof LearnerSummarySchema>;

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

/** The summary as plain sentences for the prompt. Ids that name nothing in the app are left out. */
export function renderLearner(l: LearnerSummary): string {
  const lines: string[] = [];
  lines.push(
    (l.studyDay === null ? "All 60 study days are done." : `Next study day: ${l.studyDay} of 60 (${l.daysDone} done).`) +
      (l.daysToExam > 0 ? ` The exam is in ${l.daysToExam} day${l.daysToExam === 1 ? "" : "s"}.` : l.daysToExam === 0 ? " The exam is today." : " The planned exam date has passed."),
  );
  const taught = l.taught.filter((id) => OBJECTIVE_BY_ID.has(id));
  lines.push(taught.length ? `Objectives studied so far: ${taught.join(", ")}.` : "No objective has been studied yet.");
  const weak = l.weak.flatMap((w) => {
    const o = OBJECTIVE_BY_ID.get(w.objectiveId);
    return o ? [`- ${o.id} ${o.title}: ${MASTERY_LABEL[w.level]}${w.score === null ? "" : `, mastery score ${w.score}%`}`] : [];
  });
  lines.push(weak.length ? `Weakest objectives, most pressing first:\n${weak.join("\n")}` : "No objective shows as weak yet.");
  const missed = l.missed.flatMap((id) => {
    const q = QUESTION_BY_ID.get(id);
    return q ? [`- [${q.objectiveId}] ${clip(q.stem.replace(/\s+/g, " "), 200)}`] : [];
  });
  if (missed.length) lines.push(`Questions most recently answered wrong:\n${missed.join("\n")}`);
  lines.push(`Flashcards: ${l.cards.due} due now` + (l.cards.recallPct === null ? "; no recall figure yet." : `; recall over the last 30 days ${l.cards.recallPct}%.`));
  const exams = l.exams.flatMap((x) => {
    const f = EXAM_FORM_BY_ID.get(x.formId);
    return f ? [`${f.title} ${x.pct}%`] : [];
  });
  lines.push(exams.length ? `Mock exams, percent of questions fully correct (a raw figure, not a scaled exam score): ${exams.join("; ")}.` : "No mock exam has been sat yet.");
  return lines.join("\n");
}
