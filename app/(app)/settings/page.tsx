"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Upload, Trash2, Bot, Cloud } from "lucide-react";
import { Badge, Button, Card, CardBody, CardHeader, PageHeader } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { useAiStatus } from "@/hooks/use-ai-status";
import { scheduleFor } from "@/lib/state/derived";
import { exportState, importState, ImportError } from "@/lib/storage/migrate";
import { SettingsSchema, type Settings } from "@/lib/state/types";
import { toISODate } from "@/lib/scheduling/dates";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function SettingsPage() {
  const state = useStore((s) => s.state);
  const apply = useStore((s) => s.apply);
  const replace = useStore((s) => s.replace);
  const reset = useStore((s) => s.reset);
  const now = useNow();
  const ai = useAiStatus();
  const [draft, setDraft] = useState<Settings>(state.settings);
  const [name, setName] = useState(state.profile.displayName);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [confirm, setConfirm] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const preview = scheduleFor({ ...state, settings: draft }, now);
  const dirty = JSON.stringify(draft) !== JSON.stringify(state.settings) || name !== state.profile.displayName;

  const save = () => {
    const parsed = SettingsSchema.safeParse(draft);
    if (!parsed.success) {
      setMsg({ kind: "err", text: parsed.error.issues.map((i) => i.message).join("; ") });
      return;
    }
    if (parsed.data.examDate <= parsed.data.startDate) {
      setMsg({ kind: "err", text: "The exam date must be after the start date." });
      return;
    }
    apply((s, n) => ({
      ...s,
      settings: parsed.data,
      profile: { ...s.profile, displayName: name.trim().slice(0, 60) },
      updatedAt: n.toISOString(),
    }));
    document.documentElement.classList.toggle("dark", parsed.data.theme === "dark");
    setMsg({ kind: "ok", text: "Settings saved." });
  };

  const doExport = () => {
    const blob = new Blob([exportState(state)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `security-plus-academy-${toISODate(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg({ kind: "ok", text: "Export downloaded. It contains your progress and notes, and never any API keys." });
  };

  const doImport = async (f: File) => {
    try {
      if (f.size > 20 * 1024 * 1024) throw new ImportError("File is larger than 20 MB.");
      const next = importState(await f.text());
      await replace(next);
      setDraft(next.settings);
      setName(next.profile.displayName);
      setMsg({ kind: "ok", text: "Import complete. Your previous data was replaced." });
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof ImportError ? e.message : "That file could not be read as a Security+ Academy export." });
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Settings" description="Your plan, appearance, AI tutor status and data. Everything is stored in this browser unless you export it." />
      {msg && (
        <p role="status" className={msg.kind === "ok" ? "rounded-lg bg-success/10 p-3 text-sm text-success" : "rounded-lg bg-danger/10 p-3 text-sm text-danger"}>
          {msg.text}
        </p>
      )}

      <Card>
        <CardHeader title="Study plan" description="Changing these rebuilds the schedule. Your completed days are kept." />
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm">
            Display name
            <input className="input mt-1" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="text-sm">
            Minutes per study day
            <input
              type="number"
              className="input mt-1"
              min={15}
              max={240}
              value={draft.minutesPerDay}
              onChange={(e) => setDraft({ ...draft, minutesPerDay: Number(e.target.value) })}
            />
          </label>
          <label className="text-sm">
            Start date
            <input type="date" className="input mt-1" value={draft.startDate} onChange={(e) => setDraft({ ...draft, startDate: e.target.value })} />
          </label>
          <label className="text-sm">
            Exam date
            <input type="date" className="input mt-1" value={draft.examDate} onChange={(e) => setDraft({ ...draft, examDate: e.target.value })} />
          </label>
          <fieldset className="sm:col-span-2">
            <legend className="text-sm">Study days</legend>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {WEEKDAYS.map((d, i) => {
                const on = draft.studyDays.includes(i);
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      setDraft({ ...draft, studyDays: on ? draft.studyDays.filter((x) => x !== i) : [...draft.studyDays, i].sort() })
                    }
                    className={on ? "rounded-md bg-accent-solid px-3 py-1 text-sm text-accent-fg" : "rounded-md border border-border px-3 py-1 text-sm text-muted"}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <label className="text-sm">
            Theme
            <select className="input mt-1" value={draft.theme} onChange={(e) => setDraft({ ...draft, theme: e.target.value as Settings["theme"] })}>
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </label>
          <label className="text-sm">
            Experience
            <select className="input mt-1" value={draft.experience} onChange={(e) => setDraft({ ...draft, experience: e.target.value as Settings["experience"] })}>
              <option value="new">New to security</option>
              <option value="some">Some background</option>
              <option value="working">Working in IT or security</option>
            </select>
          </label>
          <div className="rounded-lg bg-surface-2 p-3 text-sm text-muted sm:col-span-2">
            Preview: {preview.message}
            {preview.overloaded && preview.suggestedExamDate && <> A realistic exam date would be {preview.suggestedExamDate}.</>}
          </div>
          <div className="sm:col-span-2">
            <Button onClick={save} disabled={!dirty}>
              Save settings
            </Button>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="AI tutor" description="Optional. The app works fully without it." />
        <CardBody className="text-sm">
          <p className="flex items-center gap-2">
            <Bot className="h-4 w-4" aria-hidden /> Status:{" "}
            {ai === null ? "checking" : ai.enabled ? <Badge color="#34d399">Enabled ({ai.provider}, {ai.model})</Badge> : <Badge>Disabled</Badge>}
          </p>
          {ai && !ai.enabled && ai.reason && <p className="mt-2 text-muted">{ai.reason}</p>}
          <p className="mt-2 text-muted">
            The tutor is configured only through server environment variables in <code>.env.local</code> on your own machine (see README). Keys are never
            entered, stored or shown in this app.
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Cloud sync" description="Optional Supabase sync is designed but not built yet." />
        <CardBody className="flex items-center gap-2 text-sm text-muted">
          <Cloud className="h-4 w-4" aria-hidden /> Local mode: your data lives in this browser&apos;s IndexedDB. Export regularly as a backup.
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Your data" description="Export to a JSON file, import a previous export, or start over." />
        <CardBody className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={doExport}>
              <Download className="h-4 w-4" /> Export JSON
            </Button>
            <Button variant="secondary" onClick={() => fileRef.current?.click()}>
              <Upload className="h-4 w-4" /> Import JSON
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void doImport(f);
                e.target.value = "";
              }}
            />
          </div>
          <div className="rounded-lg border border-danger/40 p-4">
            <p className="text-sm font-medium text-danger">Reset all progress</p>
            <p className="mt-1 text-sm text-muted">
              This deletes every session, answer, flashcard review and note in this browser. Export first if you might want them. Type <b>RESET</b> to confirm.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <input className="input w-40" aria-label="Type RESET to confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
              <Button
                variant="danger"
                disabled={confirm !== "RESET"}
                onClick={async () => {
                  await reset();
                  setConfirm("");
                  router.push("/onboarding");
                }}
              >
                <Trash2 className="h-4 w-4" /> Reset
              </Button>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
