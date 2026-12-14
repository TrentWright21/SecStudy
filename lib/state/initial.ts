import { SCHEMA_VERSION, type AppState, type Settings } from "./types";
import { addDays, toISODate } from "@/lib/scheduling/dates";

export function defaultSettings(today = new Date()): Settings {
  const start = toISODate(today);
  return {
    examVersion: "SY0-801",
    startDate: start,
    examDate: addDays(start, 61),
    minutesPerDay: 60,
    studyDays: [0, 1, 2, 3, 4, 5, 6],
    experience: "some",
    theme: "dark",
    cloudSync: false,
  };
}

export function initialState(now = new Date()): AppState {
  const iso = now.toISOString();
  return {
    schemaVersion: SCHEMA_VERSION,
    createdAt: iso,
    updatedAt: iso,
    profile: { displayName: "", onboardedAt: null },
    settings: defaultSettings(now),
    sessions: [],
    attempts: [],
    exams: [],
    pbqs: [],
    labs: [],
    srs: {},
    customCards: [],
    reviewLog: [],
    lessons: {},
    notes: [],
    bookmarks: { questions: [], flashcards: [] },
    reschedules: {},
    tutor: { shareProgress: true, chats: [] },
  };
}
