/**
 * Lightweight retrieval for the tutor: metadata (IDs) first, then keyword
 * scoring over verified lesson content. No embeddings, no vector database.
 * Returned text is reference material and is marked untrusted in the prompt.
 */
import { BLUEPRINT, LESSONS, LESSON_BY_ID, OBJECTIVE_BY_ID, PREREQUISITE_BY_ID, QUESTION_BY_ID, SOURCES } from "@/lib/content";

export interface RetrievedContext {
  text: string;
  citations: string[];
}

const STOP = new Set("the a an and or of to in is are for on what why how does do with be it this that which as by from vs".split(" "));
const tokens = (s: string) => s.toLowerCase().match(/[a-z0-9+.-]{2,}/g)?.filter((t) => !STOP.has(t)) ?? [];

export function retrieve(args: { message: string; lessonId?: string; objectiveId?: string; questionId?: string; selected?: string[] }, limit = 6000): RetrievedContext {
  const parts: string[] = [];
  const citations = new Set<string>();

  const q = args.questionId ? QUESTION_BY_ID.get(args.questionId) : undefined;
  const lesson = args.lessonId ? LESSON_BY_ID.get(args.lessonId) : q ? LESSON_BY_ID.get(q.lessonId) : undefined;
  const objectiveId = args.objectiveId ?? q?.objectiveId ?? lesson?.objectiveIds[0];
  const obj = objectiveId ? OBJECTIVE_BY_ID.get(objectiveId) : undefined;

  if (obj) {
    parts.push(`[Objective ${obj.id}] ${obj.title}\n` + obj.subtopics.map((s) => `- ${s.heading}: ${s.terms.join("; ")}`).join("\n"));
    citations.add(`objective ${obj.id}`);
  }
  // A prerequisite topic is taught but is not an exam objective, and the tutor is told so.
  const pre = objectiveId ? PREREQUISITE_BY_ID.get(objectiveId) : undefined;
  if (pre) {
    parts.push(`[Prerequisite topic] ${pre.title}. ${pre.why}\n` + pre.subtopics.map((s) => `- ${s.heading}: ${s.terms.join("; ")}`).join("\n"));
    citations.add(`prerequisite topic ${pre.title}`);
  }
  if (q) {
    // The app shows choices in a shuffled order, so the tutor gets their text, never their letters.
    const pickedTexts = q.choices.filter((c) => args.selected?.includes(c.id)).map((c) => `"${c.text}"`);
    const picked = pickedTexts.length ? pickedTexts.join("; ") : "nothing";
    parts.push(
      `[Question ${q.id}] ${q.stem}\n${q.exhibit ? "Exhibit:\n" + q.exhibit + "\n" : ""}` +
        q.choices.map((c) => `- ${c.text} -- ${q.correct.includes(c.id) ? "CORRECT" : "incorrect"}: ${c.rationale}`).join("\n") +
        `\nLearner selected: ${picked}\nExplanation: ${q.explanation}`,
    );
    citations.add(`question ${q.id}`);
  }
  if (lesson) {
    parts.push(
      `[Lesson ${lesson.id}] ${lesson.title}\n${lesson.overview}\n` +
        lesson.technical.map((t) => `${t.heading}: ${t.body}`).join("\n") +
        "\nKey distinctions:\n" +
        lesson.confusions.map((c) => `- ${c.a} vs ${c.b}: ${c.distinction}`).join("\n"),
    );
    citations.add(`lesson ${lesson.id}`);
  }

  // Keyword retrieval across other lessons' terminology and sections.
  const want = new Set(tokens(args.message));
  if (want.size) {
    const scored = LESSONS.flatMap((l) => [
      ...l.terminology.map((t) => ({ l, text: `${t.term}: ${t.definition}` })),
      ...l.technical.map((t) => ({ l, text: `${t.heading}: ${t.body}` })),
    ])
      .map((x) => ({ ...x, score: tokens(x.text).filter((t) => want.has(t)).length }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
    for (const x of scored) {
      parts.push(`[Lesson ${x.l.id}] ${x.text}`);
      citations.add(`lesson ${x.l.id}`);
    }
  }

  const srcIds = new Set([...(lesson?.sourceIds ?? []), ...(q?.sourceIds ?? [])]);
  const srcs = SOURCES.filter((s) => srcIds.has(s.id) && s.verified);
  if (srcs.length) parts.push("[Verified sources]\n" + srcs.map((s) => `- ${s.id}: ${s.title} (${s.url})`).join("\n"));

  let text = parts.join("\n\n");
  if (text.length > limit) text = text.slice(0, limit) + "\n[truncated]";
  if (!text) text = `No specific lesson matched. The exam is ${BLUEPRINT.name} (${BLUEPRINT.examVersion}).`;
  return { text, citations: [...citations] };
}
