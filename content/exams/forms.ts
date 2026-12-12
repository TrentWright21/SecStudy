import type { ExamForm, Question } from "@/lib/content/schemas";
import { MOCK_1_D1 } from "./mock-1-d1";
import { MOCK_1_D2 } from "./mock-1-d2";
import { MOCK_1_D3 } from "./mock-1-d3";
import { MOCK_1_D4 } from "./mock-1-d4";
import { MOCK_1_D5 } from "./mock-1-d5";
import { MOCK_2_D1 } from "./mock-2-d1";
import { MOCK_2_D2 } from "./mock-2-d2";
import { MOCK_2_D3 } from "./mock-2-d3";
import { MOCK_2_D4 } from "./mock-2-d4";
import { MOCK_2_D5 } from "./mock-2-d5";
import { MOCK_3_D1 } from "./mock-3-d1";
import { MOCK_3_D2 } from "./mock-3-d2";
import { MOCK_3_D3 } from "./mock-3-d3";
import { MOCK_3_D4 } from "./mock-3-d4";
import { MOCK_3_D5 } from "./mock-3-d5";
import { MOCK_4_D1 } from "./mock-4-d1";
import { MOCK_4_D2 } from "./mock-4-d2";
import { MOCK_4_D3 } from "./mock-4-d3";
import { MOCK_4_D4 } from "./mock-4-d4";
import { MOCK_4_D5 } from "./mock-4-d5";
import { MOCK_5_D1 } from "./mock-5-d1";
import { MOCK_5_D2 } from "./mock-5-d2";
import { MOCK_5_D3 } from "./mock-5-d3";
import { MOCK_5_D4 } from "./mock-5-d4";
import { MOCK_5_D5 } from "./mock-5-d5";

/** Mock exam 1: 90 reserved questions, 14/22/17/24/13 across the five domains. */
const MOCK_1: Question[] = [...MOCK_1_D1, ...MOCK_1_D2, ...MOCK_1_D3, ...MOCK_1_D4, ...MOCK_1_D5];

/** Mock exam 2: 90 more reserved questions with the same split. None repeats a question from mock exam 1. */
const MOCK_2: Question[] = [...MOCK_2_D1, ...MOCK_2_D2, ...MOCK_2_D3, ...MOCK_2_D4, ...MOCK_2_D5];

/** Mock exam 3: a third set of 90 reserved questions with the same split. None repeats a question from mock exams 1 or 2. */
const MOCK_3: Question[] = [...MOCK_3_D1, ...MOCK_3_D2, ...MOCK_3_D3, ...MOCK_3_D4, ...MOCK_3_D5];

/** Mock exam 4: a fourth set of 90 reserved questions with the same split. None repeats a question from mock exams 1 to 3. */
const MOCK_4: Question[] = [...MOCK_4_D1, ...MOCK_4_D2, ...MOCK_4_D3, ...MOCK_4_D4, ...MOCK_4_D5];

/** Mock exam 5: a fifth set of 90 reserved questions with the same split. None repeats a question from mock exams 1 to 4. */
const MOCK_5: Question[] = [...MOCK_5_D1, ...MOCK_5_D2, ...MOCK_5_D3, ...MOCK_5_D4, ...MOCK_5_D5];

/** Every reserved mock exam question. Added to the question index so answers can be scored and reviewed. */
export const MOCK_QUESTIONS: Question[] = [...MOCK_1, ...MOCK_2, ...MOCK_3, ...MOCK_4, ...MOCK_5];

/**
 * The mock exam forms. Each form lists reserved questions (pool "mock") that
 * appear nowhere else in the app. A form with an empty or incomplete list is
 * shown as "not written yet"; it is never filled from practice questions.
 *
 * Each form also opens with three performance-based questions (`pbqIds`).
 * They are on no PBQ set and are held back from the Performance-Based Qs page
 * and from study days until the form has been sat, so a first sitting meets
 * them unseen. They were chosen so that the three come from different
 * domains, and so that no PBQ tests the same fact as a question on its own
 * form or shares a scenario with one.
 */
export const EXAM_FORMS: ExamForm[] = [
  { id: "mock-1", title: "Mock exam 1", questionIds: MOCK_1.map((q) => q.id), pbqIds: ["pbq-2-007", "pbq-4-008", "pbq-5-003"] },
  { id: "mock-2", title: "Mock exam 2", questionIds: MOCK_2.map((q) => q.id), pbqIds: ["pbq-2-005", "pbq-3-005", "pbq-4-012"] },
  { id: "mock-3", title: "Mock exam 3", questionIds: MOCK_3.map((q) => q.id), pbqIds: ["pbq-2-006", "pbq-3-003", "pbq-4-011"] },
  { id: "mock-4", title: "Mock exam 4", questionIds: MOCK_4.map((q) => q.id), pbqIds: ["pbq-1-005", "pbq-3-006", "pbq-5-007"] },
  { id: "mock-5", title: "Mock exam 5", questionIds: MOCK_5.map((q) => q.id), pbqIds: ["pbq-1-006", "pbq-4-010", "pbq-5-006"] },
];
