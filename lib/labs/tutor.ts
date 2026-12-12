/**
 * The message sent to the AI tutor when the learner asks to be walked through
 * a lab. Pure. It carries the scenario and the tasks with their success
 * criteria, never a hint, a solution or an answer key, and it asks for an
 * approach and not for answers.
 */
import type { Lab } from "./schema";

/** Kept under the tutor's message limit (lib/ai/request.ts MAX_MESSAGE_CHARS). */
export const LAB_TUTOR_PROMPT_MAX = 1900;

const clip = (text: string, max: number) => (text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`);

export function labTutorPrompt(lab: Lab): string {
  const ask = "Walk me through this simulated lab one task at a time. For each task explain how to approach it and what to look for, and ask me what I see. Do not give me the answers.";
  const tasks = lab.tasks.map((t, i) => `${i + 1}. ${t.title}: ${t.criterion}`).join(" ");
  const head = `${ask}\nLab: ${lab.title}.\nTasks: ${tasks}\nScenario: `;
  return clip(`${head}${lab.scenario}`, LAB_TUTOR_PROMPT_MAX);
}
