import { BLUEPRINT, CURRICULUM, FLASHCARDS, LESSONS, QUESTIONS, SOURCES } from "@/lib/content";
import { DIAGRAM_NAMES } from "@/components/diagrams/names";
import type { ContentBundle } from "./validate";

export function currentBundle(): ContentBundle {
  return {
    blueprint: BLUEPRINT,
    curriculum: CURRICULUM,
    lessons: LESSONS,
    questions: QUESTIONS,
    flashcards: FLASHCARDS,
    sources: SOURCES,
    diagrams: [...DIAGRAM_NAMES],
  };
}
