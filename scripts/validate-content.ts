/**
 * npm run validate:content
 * Validates all educational content and prints an honest coverage report.
 * Exits 1 on any error. Pass --strict to also fail on coverage warnings.
 */
import { validateContent } from "@/lib/validation/validate";
import { currentBundle } from "@/lib/validation/bundle";

const strict = process.argv.includes("--strict");
const r = validateContent(currentBundle());

console.log("Security+ Academy content validation (SY0-801)\n");
console.log(`Objectives: ${r.counts.objectives}  Sub-topic groups: ${r.counts.subtopics}  Curriculum days: ${r.counts.days}`);
console.log(`Lessons: ${r.counts.lessons}  Questions: ${r.counts.questions}  Flashcards: ${r.counts.flashcards}`);
console.log(
  `Prerequisite content (not on an exam objective, counted apart): ${r.prerequisite.lessons} lesson(s), ${r.prerequisite.questions} question(s), ${r.prerequisite.flashcards} flashcard(s)`,
);
console.log(
  `Reserved mock exam questions: ${r.counts.mockQuestions}  Forms: ${r.examForms.map((f) => `${f.formId} ${f.ready ? "ready" : `${f.have}/${f.need}`}`).join(", ") || "none"}`,
);
for (const f of r.examForms.filter((x) => x.ready))
  console.log(
    `  ${f.formId}: correct choice is the longest in ${f.answerLength.correctLongest} of ${f.answerLength.single} single-answer questions (${f.answerLength.pct}%, chance about ${f.answerLength.chancePct}%)`,
  );
for (const f of r.examForms) console.log(`  ${f.formId}: opens with ${f.pbqIds.join(", ") || "no PBQs"} (about ${f.pbqMinutes} min)`);
for (const p of r.answerLengthByPool)
  console.log(
    `  ${p.pool}: correct choice is the longest in ${p.stat.correctLongest} of ${p.stat.single} single-answer questions (${p.stat.pct}%, chance about ${p.stat.chancePct}%)`,
  );
const formatsUsed = r.pbq.byFormat.filter((f) => f.count > 0).length;
console.log(
  `Performance-based questions: ${r.pbq.total} in ${formatsUsed} of ${r.pbq.byFormat.length} formats; ${r.pbq.onExamForms} held for mock exams, ${r.pbq.unassigned} on no set and no exam`,
);
for (const set of r.pbq.sets)
  console.log(`  ${set.setId}: ${set.pbqs} PBQ(s), ${set.mode} mode, about ${set.minutes} min, ${set.days.length ? `day ${set.days.join(", ")}` : "no day"}`);
console.log(
  `Labs: ${r.labs.total} with ${r.labs.tasks} graded tasks (${r.labs.byDomain.map((d) => `domain ${d.domain}: ${d.count}`).join(", ")}); simulations without a lab: ${r.labs.simulationsWithoutLab.join(", ") || "none"}`,
);
console.log(
  `Reference library: ${r.reference.sections} sections pointing at ${r.reference.terms} terms, ${r.reference.comparisons} comparisons and ${r.reference.facts} quick facts, across ${r.reference.topics} objectives and prerequisite topics`,
);
console.log("");

console.log("Objective  Status     Lessons  Qs  Cards  Subtopics taught/scheduled/total");
for (const c of r.coverage) {
  console.log(
    `${c.objectiveId.padEnd(10)} ${c.status.padEnd(10)} ${String(c.lessons).padStart(7)} ${String(c.questions).padStart(3)} ${String(c.flashcards).padStart(6)}  ${c.subtopicsWithLessons}/${c.subtopicsScheduled}/${c.subtopics}`,
  );
}
const by = (s: string) => r.coverage.filter((c) => c.status === s).length;
console.log(`\nCoverage: ${by("validated")} validated, ${by("authored")} authored, ${by("partial")} partial, ${by("missing")} missing (of ${r.coverage.length}).`);

if (r.warnings.length) {
  console.log(`\n${r.warnings.length} warning(s) (content still to author):`);
  for (const w of r.warnings.slice(0, 15)) console.log("  - " + w);
  if (r.warnings.length > 15) console.log(`  ... and ${r.warnings.length - 15} more`);
}
if (r.errors.length) {
  console.error(`\n${r.errors.length} ERROR(S):`);
  for (const e of r.errors) console.error("  x " + e);
  process.exit(1);
}
console.log("\nNo errors.");
if (strict && r.warnings.length) process.exit(1);
