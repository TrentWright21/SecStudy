import type { Campaign, Person } from "./metrics";

/**
 * A fictional awareness program at Pinecrest Timber, used by the Day 50 exercise.
 * The departments, people and results are invented.
 */

export type Dept = "Finance" | "Sales" | "Operations" | "IT";
export const DEPTS: Dept[] = ["Finance", "Sales", "Operations", "IT"];

export const CAMPAIGNS: Campaign<Dept>[] = [
  {
    id: "q1",
    label: "March: parcel delivery notice",
    difficulty: "least",
    results: {
      Finance: { sent: 20, clicked: 4, reported: 3 },
      Sales: { sent: 40, clicked: 12, reported: 4 },
      Operations: { sent: 60, clicked: 9, reported: 6 },
      IT: { sent: 15, clicked: 1, reported: 6 },
    },
  },
  {
    id: "q2",
    label: "June: shared document link",
    difficulty: "least",
    results: {
      Finance: { sent: 20, clicked: 2, reported: 8 },
      Sales: { sent: 40, clicked: 10, reported: 8 },
      Operations: { sent: 60, clicked: 6, reported: 15 },
      IT: { sent: 15, clicked: 0, reported: 9 },
    },
  },
  {
    id: "q3",
    label: "September: invoice from a real supplier's name, sent in month-end week",
    difficulty: "very",
    results: {
      Finance: { sent: 20, clicked: 7, reported: 10 },
      Sales: { sent: 40, clicked: 9, reported: 12 },
      Operations: { sent: 60, clicked: 9, reported: 21 },
      IT: { sent: 15, clicked: 2, reported: 11 },
    },
  },
];

/** Share of staff who completed the yearly awareness module. */
export const COMPLETION = 1;

export const PEOPLE: Person[] = [
  { name: "Maya", role: "Accounts payable clerk", trained: true, clicks: 3, reports: 0, overdue: false, highExposure: true },
  { name: "Priya", role: "Sales representative", trained: true, clicks: 0, reports: 4, overdue: false, highExposure: false },
  { name: "Lena", role: "HR assistant who started on Monday", trained: false, clicks: 0, reports: 0, overdue: false, highExposure: false },
  { name: "Jon", role: "IT administrator", trained: true, clicks: 0, reports: 2, overdue: false, highExposure: true },
  { name: "Omar", role: "Operations planner", trained: true, clicks: 1, reports: 0, overdue: true, highExposure: false },
  { name: "Dana", role: "Assistant to the finance director, who arranges payments on request", trained: true, clicks: 1, reports: 2, overdue: false, highExposure: true },
];
