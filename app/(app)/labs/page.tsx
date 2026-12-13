"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Info } from "lucide-react";
import { Button, Card, CardBody, EmptyState, PageHeader } from "@/components/ui";
import { LabBadges, LabRunner } from "@/components/labs/lab-runner";
import { useStore } from "@/lib/state/store";
import { BLUEPRINT, CURRICULUM, LABS, LAB_BY_ID, LESSON_BY_ID } from "@/lib/content";
import { LAB_PASS_PCT, type Lab } from "@/lib/labs/schema";
import { labRecord, summarizeLabs, type LabRecord } from "@/lib/labs/stats";
import { formatDate, localDate } from "@/lib/scheduling/dates";

function statusText(lab: Lab, r: LabRecord): string {
  const tasks = (n: number) => `${n} of ${lab.tasks.length} ${lab.tasks.length === 1 ? "task" : "tasks"}`;
  const open = r.open ? ` A new attempt is in progress: ${tasks(r.open.grade.graded)} graded.` : "";
  if (r.status === "passed") return `Passed on ${formatDate(localDate(r.passedAt!))}. Finished ${r.finished.length} ${r.finished.length === 1 ? "time" : "times"}.${open}`;
  if (r.status === "completed") return `Finished, not passed yet: best attempt met ${tasks(r.best!.grade.met)}.${open}`;
  if (r.status === "in-progress") return `In progress: ${tasks(r.open!.grade.graded)} graded.`;
  return "Not started.";
}

function LabsInner() {
  const params = useSearchParams();
  const attempts = useStore((s) => s.state.labs);
  const [labId, setLabId] = useState<string | null>(() => {
    const asked = params.get("lab");
    return asked && LAB_BY_ID.has(asked) ? asked : null;
  });
  const [domain, setDomain] = useState<string>("all");
  const lab = labId ? LAB_BY_ID.get(labId) : undefined;

  if (lab) {
    return (
      <div className="max-w-3xl">
        <h1 className="sr-only">Interactive Labs</h1>
        <button onClick={() => setLabId(null)} className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-text" data-testid="lab-back">
          <ArrowLeft className="h-4 w-4" /> All labs
        </button>
        <LabRunner key={lab.id} lab={lab} />
      </div>
    );
  }

  const summary = summarizeLabs(LABS, attempts);
  const domains = BLUEPRINT.domains.filter((d) => LABS.some((l) => l.objectiveIds[0].startsWith(d.id + ".")));
  const shown = domains.filter((d) => domain === "all" || d.id === domain);

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Interactive Labs"
        description="Hands-on simulations that run in the browser: firewall rules, logs, packet captures, certificates, access control, incident decisions, risk figures and more. Fictional organizations and data only; nothing here touches a real system."
      />

      {LABS.length === 0 ? (
        <EmptyState title="No labs have been written yet">They will appear here as they are written.</EmptyState>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Card>
              <CardBody className="pt-4">
                <p className="text-xs uppercase tracking-wide text-muted">Labs passed</p>
                <p className="mt-1 text-2xl font-semibold" data-testid="lab-stat-passed">
                  {summary.passed} <span className="text-sm text-muted">of {summary.total}</span>
                </p>
                <p className="text-xs text-muted">Every task met in one attempt.</p>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="pt-4">
                <p className="text-xs uppercase tracking-wide text-muted">Passed on the first finished attempt</p>
                <p className="mt-1 text-2xl font-semibold">{summary.passedFirstTime}</p>
                <p className="text-xs text-muted">Of the {summary.passed + summary.completed} you have finished at least once.</p>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="pt-4">
                <p className="text-xs uppercase tracking-wide text-muted">Still to do</p>
                <p className="mt-1 text-2xl font-semibold">{summary.notStarted + summary.inProgress + summary.completed}</p>
                <p className="text-xs text-muted">
                  {summary.notStarted} not started, {summary.inProgress} in progress, {summary.completed} finished but not passed.
                </p>
              </CardBody>
            </Card>
          </div>

          <p className="flex items-start gap-2 text-xs text-muted">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            <span>
              How labs are graded: each task counts your first completed try in an attempt, and is met at {LAB_PASS_PCT}% or more of its checks right unless the task states another mark. Opening a
              task&apos;s solution before it is graded means it cannot be met in that attempt; hints are free. These are this app&apos;s own rules. Each lab uses the simulation from its lesson, so work
              you do in a lesson or a study day is recorded here too. Lab results are tracked on their own and do not change objective mastery or readiness, because a lab shows you feedback as you
              work.
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm text-muted" htmlFor="lab-domain">
              Domain
            </label>
            <select
              id="lab-domain"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="h-9 rounded-md border border-border bg-surface px-2 text-sm outline-none focus:border-accent"
            >
              <option value="all">All domains ({LABS.length})</option>
              {domains.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.id}. {d.name} ({LABS.filter((l) => l.objectiveIds[0].startsWith(d.id + ".")).length})
                </option>
              ))}
            </select>
          </div>

          {shown.map((d) => (
            <section key={d.id} className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
                Domain {d.id}: {d.name}
              </h2>
              <ul className="space-y-3">
                {LABS.filter((l) => l.objectiveIds[0].startsWith(d.id + ".")).map((l) => {
                  const r = labRecord(l, attempts);
                  const lesson = LESSON_BY_ID.get(l.lessonId);
                  const day = CURRICULUM.find((c) => c.blocks.some((b) => b.ref === l.lessonId))?.day;
                  return (
                    <li key={l.id} id={l.id} className="scroll-mt-20">
                      <Card data-testid={`lab-card-${l.id}`}>
                        <CardBody className="space-y-3 pt-4">
                          <LabBadges lab={l} />
                          <div>
                            <h3 className="font-semibold">{l.title}</h3>
                            <p className="mt-0.5 text-sm text-muted">{l.summary}</p>
                            <p className="mt-1 text-sm" data-testid={`lab-status-${l.id}`}>
                              {statusText(l, r)}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-3">
                            <Button size="sm" variant={r.status === "passed" ? "secondary" : "primary"} onClick={() => setLabId(l.id)} data-testid={`lab-open-${l.id}`}>
                              {r.open ? "Continue" : r.status === "new" ? "Start lab" : "Open lab"}
                            </Button>
                            {lesson && (
                              <Link href={`/modules/${lesson.id}`} className="text-xs text-accent hover:underline">
                                Lesson{day ? ` (Day ${day})` : ""}: {lesson.title}
                              </Link>
                            )}
                          </div>
                        </CardBody>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

export default function LabsPage() {
  return (
    <Suspense>
      <LabsInner />
    </Suspense>
  );
}
