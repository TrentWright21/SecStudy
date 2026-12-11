/**
 * npm run docs:generate
 * Regenerates docs/EXAM_OBJECTIVES.md and docs/CURRICULUM_MAP.md from the
 * content modules so the docs cannot drift from what the app uses.
 */
import { writeFileSync } from "node:fs";
import { BLUEPRINT, CURRICULUM, LESSON_BY_ID } from "@/lib/content";
import { dayMinutes } from "@/lib/scheduling/schedule";

const b = BLUEPRINT;
let o = `# Exam objectives: ${b.name} (${b.examVersion})\n\n`;
o += `> Generated from \`content/objectives/sy0-801.ts\` by \`npm run docs:generate\`. Do not edit by hand.\n\n`;
o += `| Fact | Value | Source |\n|---|---|---|\n`;
o += `| Exam code | ${b.examVersion} (V8) | CompTIA V8 exam page |\n`;
o += `| Launch date | ${b.launchDate} | CompTIA V8 exam page |\n`;
o += `| Questions | Maximum of ${b.maxQuestions}, multiple-choice and performance-based | CompTIA V8 exam page |\n`;
o += `| Length | ${b.durationMinutes} minutes | CompTIA V8 exam page |\n`;
o += `| Passing score | ${b.passingScore} on a ${b.scaleMin}-${b.scaleMax} scale | CompTIA V8 exam page |\n\n`;
o += `## Provenance\n\n${b.provenance}\n\n`;
o += `Where the official PDF lists flat bullets under an objective (for example 2.4 and 2.6), the sub-topic *group headings* below are ours, added so that coverage can be tracked in study-sized chunks. Every term under them is from the official list. Group IDs such as \`2.4.b\` are internal to this app; CompTIA does not number sub-topics.\n\n`;
o += `## Domains\n\n| Domain | Name | Weight |\n|---|---|---|\n`;
for (const d of b.domains) o += `| ${d.id}.0 | ${d.name} | ${d.weight}% |\n`;
for (const d of b.domains) {
  o += `\n## ${d.id}.0 ${d.name} (${d.weight}%)\n`;
  for (const obj of b.objectives.filter((x) => x.domain === d.id)) {
    o += `\n### ${obj.id} ${obj.title}\n\n`;
    for (const s of obj.subtopics) {
      o += `- **${s.heading}** \`${s.id}\`${s.terms.length ? ": " + s.terms.join("; ") : ""}\n`;
    }
  }
}
writeFileSync("docs/EXAM_OBJECTIVES.md", o);

let c = `# 60-day curriculum map (${b.examVersion})\n\n`;
c += `> Generated from \`content/curriculum/plan.ts\` by \`npm run docs:generate\`. Do not edit by hand.\n\n`;
const total = CURRICULUM.reduce((s, d) => s + dayMinutes(d), 0);
c += `Total planned time: ${total} minutes (${(total / 60).toFixed(1)} hours). Days marked **extended** exceed the one-hour budget (full-length mock exams).\n\n`;
c += `## Allocation by phase\n\n| Phase | Days | Basis |\n|---|---|---|\n`;
c += `| Diagnostic and foundations | 1-3 | Two-part diagnostic plus networking refresher |\n`;
for (const d of b.domains) {
  const days = CURRICULUM.filter((x) => x.phase === `domain${d.id}`).map((x) => x.day);
  c += `| Domain ${d.id}: ${d.name} | ${days[0]}-${days[days.length - 1]} (${days.length}) | ${d.weight}% of exam |\n`;
}
c += `| Review, PBQs, mock exams, remediation | 51-60 | Three full mock exams on days 52, 55, 58 |\n\n`;
c += `## Day by day\n\n| Day | Title | Objectives (new) | Interleaved review | Minutes | Lesson status |\n|---|---|---|---|---|---|\n`;
for (const d of CURRICULUM) {
  const lessons = d.lessonIds.map((id) => `${id}${LESSON_BY_ID.has(id) ? " (authored)" : " (planned)"}`).join("<br>") || "-";
  c += `| ${d.day} | ${d.title}${d.extended ? " **(extended)**" : ""} | ${d.subtopicIds.join(", ") || d.objectiveIds.join(", ") || "-"} | ${d.reviewObjectiveIds.join(", ") || "-"} | ${dayMinutes(d)} | ${lessons} |\n`;
}
c += `\n## Learning objective for each day\n\n`;
for (const d of CURRICULUM) c += `- **Day ${d.day}.** ${d.learningObjective} *Done when:* ${d.completion}\n`;
writeFileSync("docs/CURRICULUM_MAP.md", c);
console.log("Wrote docs/EXAM_OBJECTIVES.md and docs/CURRICULUM_MAP.md");
