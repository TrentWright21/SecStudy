"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Bot, Cloud, ShieldCheck } from "lucide-react";
import { Button, Card, cn } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { BLUEPRINT, CURRICULUM } from "@/lib/content";
import { buildSchedule } from "@/lib/scheduling/schedule";
import { addDays, toISODate } from "@/lib/scheduling/dates";
import type { Settings } from "@/lib/state/types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const EXPERIENCE: { id: Settings["experience"]; label: string; detail: string }[] = [
  { id: "new", label: "Mostly new to security", detail: "I know some IT basics but security is new." },
  { id: "some", label: "Some background", detail: "Coursework or adjacent work (DevOps, sysadmin); real gaps remain." },
  { id: "working", label: "Working in security", detail: "I do security tasks regularly and want to fill gaps." },
];

export default function OnboardingPage() {
  const router = useRouter();
  const state = useStore((s) => s.state);
  const apply = useStore((s) => s.apply);
  const flush = useStore((s) => s.flush);
  const [step, setStep] = useState(0);
  const [name, setName] = useState(state.profile.displayName);
  const [s, setS] = useState<Settings>(state.settings);
  const today = toISODate(new Date());

  const preview = buildSchedule({
    curriculum: CURRICULUM,
    startDate: s.startDate,
    examDate: s.examDate,
    studyDays: s.studyDays,
    minutesPerDay: s.minutesPerDay,
    completed: {},
    today: s.startDate > today ? s.startDate : today,
  });
  const dateError = s.examDate <= s.startDate ? "The exam date must be after the start date." : null;

  const finish = async () => {
    apply((st, now) => ({
      ...st,
      updatedAt: now.toISOString(),
      profile: { displayName: name.trim().slice(0, 60), onboardedAt: now.toISOString() },
      settings: s,
    }));
    await flush();
    router.replace("/");
  };

  const steps = ["Welcome", "Schedule", "Background", "Optional features"];

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-4 py-10">
      <div className="mb-6 flex items-center gap-2 text-sm text-muted">
        <ShieldCheck className="h-5 w-5 text-accent" aria-hidden /> Security+ Academy
      </div>
      <ol className="mb-6 flex gap-2" aria-label="Onboarding steps">
        {steps.map((label, i) => (
          <li key={label} className="flex-1">
            <div className={cn("h-1 rounded-full", i <= step ? "bg-accent" : "bg-surface-2")} />
            <span className={cn("mt-1.5 block text-xs", i === step ? "text-text" : "text-muted")} aria-current={i === step ? "step" : undefined}>
              {label}
            </span>
          </li>
        ))}
      </ol>

      <Card className="p-6">
        {step === 0 && (
          <div className="space-y-4">
            <h1 className="text-2xl font-semibold tracking-tight">Let&apos;s set up your 60-day plan</h1>
            <p className="text-sm text-muted">
              This app prepares you for <strong className="text-text">CompTIA {BLUEPRINT.name} ({BLUEPRINT.examVersion})</strong>, the current version,
              launched {BLUEPRINT.launchDate}. It runs entirely in your browser: progress is saved locally and nothing is sent anywhere unless you
              later turn on optional features.
            </p>
            <label className="block text-sm">
              <span className="text-muted">What should we call you? (optional)</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-border bg-surface-2 px-3 text-sm outline-none focus:border-accent"
                maxLength={60}
                autoFocus
              />
            </label>
            <div className="rounded-lg bg-surface-2 p-3 text-xs text-muted">
              Exam facts verified on CompTIA&apos;s site: up to {BLUEPRINT.maxQuestions} questions (multiple-choice and performance-based),{" "}
              {BLUEPRINT.durationMinutes} minutes, passing score {BLUEPRINT.passingScore} on a {BLUEPRINT.scaleMin}-{BLUEPRINT.scaleMax} scale.
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <h1 className="text-xl font-semibold">Your schedule</h1>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="text-muted">Study start date</span>
                <input
                  type="date"
                  value={s.startDate}
                  onChange={(e) => e.target.value && setS({ ...s, startDate: e.target.value })}
                  className="mt-1 h-10 w-full rounded-lg border border-border bg-surface-2 px-3 text-sm"
                />
              </label>
              <label className="block text-sm">
                <span className="text-muted">Target exam date</span>
                <input
                  type="date"
                  value={s.examDate}
                  min={addDays(s.startDate, 1)}
                  onChange={(e) => e.target.value && setS({ ...s, examDate: e.target.value })}
                  className="mt-1 h-10 w-full rounded-lg border border-border bg-surface-2 px-3 text-sm"
                />
              </label>
            </div>
            <label className="block text-sm">
              <span className="text-muted">Minutes available per day: {s.minutesPerDay}</span>
              <input
                type="range"
                min={30}
                max={180}
                step={15}
                value={s.minutesPerDay}
                onChange={(e) => setS({ ...s, minutesPerDay: Number(e.target.value) })}
                className="mt-2 w-full accent-[var(--accent)]"
              />
            </label>
            <fieldset>
              <legend className="text-sm text-muted">Study days</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {WEEKDAYS.map((w, i) => {
                  const on = s.studyDays.includes(i);
                  return (
                    <button
                      key={w}
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        const next = on ? s.studyDays.filter((d) => d !== i) : [...s.studyDays, i].sort();
                        if (next.length) setS({ ...s, studyDays: next });
                      }}
                      className={cn("h-9 w-12 rounded-lg border text-sm", on ? "border-accent bg-accent/15 text-text" : "border-border text-muted")}
                    >
                      {w}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            {dateError ? (
              <p className="text-sm text-danger" role="alert">{dateError}</p>
            ) : (
              <p className={cn("rounded-lg p-3 text-sm", preview.overloaded ? "bg-warning/10 text-warning" : "bg-surface-2 text-muted")} role="status">
                {preview.overloaded
                  ? `Only ${preview.remainingStudyDates} study days fit before your exam, for 60 planned sessions (${(preview.totalPlannedMinutes / 60).toFixed(1)} hours). Some days would hold two sessions. An exam date of ${preview.suggestedExamDate} or later keeps one session per day.`
                  : `${preview.remainingStudyDates} study days before your exam for 60 sessions (${(preview.totalPlannedMinutes / 60).toFixed(1)} hours planned, including the diagnostic). ${preview.bufferDates} spare day(s) for extra review.`}
              </p>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h1 className="text-xl font-semibold">Your background</h1>
            <p className="text-sm text-muted">
              This only sets the starting tone of explanations. Your actual starting point comes from the diagnostic assessment on days 1 and 2,
              which covers all five domains. Doing well on it shortens instruction but never removes an objective from your plan.
            </p>
            <div className="space-y-2" role="radiogroup" aria-label="Experience">
              {EXPERIENCE.map((x) => (
                <button
                  key={x.id}
                  role="radio"
                  aria-checked={s.experience === x.id}
                  onClick={() => setS({ ...s, experience: x.id })}
                  className={cn(
                    "block w-full rounded-lg border p-3 text-left",
                    s.experience === x.id ? "border-accent bg-accent/10" : "border-border hover:bg-surface-2",
                  )}
                >
                  <span className="block text-sm font-medium">{x.label}</span>
                  <span className="block text-xs text-muted">{x.detail}</span>
                </button>
              ))}
            </div>
            <div className="text-sm">
              <span className="text-muted">Exam version</span>
              <div className="mt-1 rounded-lg border border-accent bg-accent/10 p-3">
                <span className="font-medium">{BLUEPRINT.examVersion}</span> <span className="text-muted">({BLUEPRINT.name}, the only version this app teaches)</span>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h1 className="text-xl font-semibold">Optional features</h1>
            <p className="text-sm text-muted">Everything core (lessons, quizzes, flashcards, labs, exams) works without these. You can enable them later.</p>
            <div className="flex gap-3 rounded-lg border border-border p-4">
              <Bot className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
              <div className="text-sm">
                <p className="font-medium">AI tutor (off)</p>
                <p className="mt-1 text-muted">
                  To enable it, put a provider key in a file named <code className="rounded bg-surface-2 px-1">.env.local</code> next to the app and
                  set <code className="rounded bg-surface-2 px-1">AI_ENABLED=true</code>. The key stays on the server and is never stored in the
                  browser. The README walks through it. Never paste an API key into this page or a chat.
                </p>
              </div>
            </div>
            <div className="flex gap-3 rounded-lg border border-border p-4">
              <Cloud className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
              <div className="text-sm">
                <p className="font-medium">Cloud sync (not available yet)</p>
                <p className="mt-1 text-muted">
                  Sync across devices with Supabase is planned. Until then, use Settings → Export progress to move between browsers or keep a
                  backup.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 flex justify-between">
          <Button variant="ghost" onClick={() => setStep((x) => x - 1)} disabled={step === 0}>
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
          {step < 3 ? (
            <Button onClick={() => setStep((x) => x + 1)} disabled={step === 1 && !!dateError}>
              Continue <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={finish}>Create my plan</Button>
          )}
        </div>
      </Card>
    </div>
  );
}
