import type { ExamForm, Question } from "@/lib/content/schemas";
import { MOCK_1_D1 } from "./mock-1-d1";
import { MOCK_1_D2 } from "./mock-1-d2";
import { MOCK_1_D3 } from "./mock-1-d3";
import { MOCK_1_D4 } from "./mock-1-d4";
import { MOCK_1_D5 } from "./mock-1-d5";

/** Mock exam 1: 90 reserved questions, 14/22/17/24/13 across the five domains. */
const MOCK_1: Question[] = [...MOCK_1_D1, ...MOCK_1_D2, ...MOCK_1_D3, ...MOCK_1_D4, ...MOCK_1_D5];

/** Every reserved mock exam question. Added to the question index so answers can be scored and reviewed. */
export const MOCK_QUESTIONS: Question[] = [...MOCK_1];

/**
 * The mock exam forms. Each form lists reserved questions (pool "mock") that
 * appear nowhere else in the app. A form with an empty or incomplete list is
 * shown as "not written yet"; it is never filled from practice questions.
 */
export const EXAM_FORMS: ExamForm[] = [
  { id: "mock-1", title: "Mock exam 1", questionIds: MOCK_1.map((q) => q.id) },
  { id: "mock-2", title: "Mock exam 2", questionIds: [] },
  { id: "mock-3", title: "Mock exam 3", questionIds: [] },
  { id: "mock-4", title: "Mock exam 4", questionIds: [] },
  { id: "mock-5", title: "Mock exam 5", questionIds: [] },
];
