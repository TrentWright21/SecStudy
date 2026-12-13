import { BLUEPRINT, CURRICULUM, EXAM_FORMS, FLASHCARDS, LABS, LESSONS, PBQS, PBQ_SETS, PREREQUISITES, QUESTIONS, REFERENCE_SECTIONS, SOURCES } from "@/lib/content";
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
    examForms: EXAM_FORMS,
    pbqs: PBQS,
    pbqSets: PBQ_SETS,
    labs: LABS,
    prerequisites: PREREQUISITES,
    referenceSections: REFERENCE_SECTIONS,
  };
}
