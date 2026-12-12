"use client";
/**
 * One lab on the Labs page: the brief, the tasks with their success criteria
 * and hints, the simulation, and the results with solutions.
 */
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Badge, Button, Card, CardBody, CardHeader, cn } from "@/components/ui";
import { AskTutor } from "@/components/ai/ask-tutor";
import { Diagram } from "@/components/diagrams/registry";
import { CURRICULUM, DOMAIN_BY_ID, LESSON_BY_ID, OBJECTIVE_BY_ID } from "@/lib/content";
import type { Lab } from "@/lib/labs/schema";
import { labTutorPrompt } from "@/lib/labs/tutor";
import { LabHostProvider } from "./lab-context";
import { LabSolutions, LabTaskList, gradeLine } from "./lab-tasks";
import { useLabRun } from "./use-lab-run";

export function LabBadges({ lab }: { lab: Lab }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {lab.objectiveIds.map((o) => (
        <Badge key={o} color={DOMAIN_BY_ID.get(o[0] as "1")?.color}>
          Obj. {o}
        </Badge>
      ))}
      <Badge>{lab.difficulty}</Badge>
      <span className="text-xs text-muted">
        about {lab.estimatedMinutes} min · {lab.tasks.length} graded {lab.tasks.length === 1 ? "task" : "tasks"}
      </span>
    </div>
  );
}

export function LabRunner({ lab }: { lab: Lab }) {
  const run = useLabRun(lab, "labs");
  const { grade } = run;
  const lesson = LESSON_BY_ID.get(lab.lessonId);
  const day = CURRICULUM.find((d) => d.blocks.some((b) => b.ref === lab.lessonId))?.day;

  return (
    <div className="space-y-6" data-testid={`lab-${lab.id}`}>
      <div className="space-y-3">
        <LabBadges lab={lab} />
        <h2 className="text-xl font-semibold tracking-tight">{lab.title}</h2>
      </div>

      <Card>
        <CardHeader title="Scenario" />
        <CardBody className="space-y-3 text-sm">
          <p>{lab.scenario}</p>
          <p>
            <b>Objective.</b> {lab.objective}
          </p>
          <ul className="space-y-0.5 text-xs text-muted">
            {lab.objectiveIds.map((o) => (
              <li key={o}>
                Exam objective {o}: {OBJECTIVE_BY_ID.get(o)?.title}
              </li>
            ))}
          </ul>
          {lesson && (
            <p className="text-xs text-muted">
              Taught in{" "}
              <Link href={`/modules/${lesson.id}`} className="text-accent hover:underline">
                {lesson.title}
              </Link>
              {day ? ` (Day ${day})` : ""}. Everything here is a simulation with fictional data.
            </p>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Tasks and success criteria" description="Each task is graded on your first completed try in this attempt. The lab is passed when every task is met." />
        <CardBody className="space-y-4">
          <LabTaskList lab={lab} run={run} />
          <AskTutor mode="teach" lessonId={lab.lessonId} objectiveId={lab.objectiveIds[0]} label="Walk me through this lab" prompt={labTutorPrompt(lab)} />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Simulation" />
        <CardBody>
          <LabHostProvider value={run.host}>
            <Diagram key={run.simKey} name={lab.component} />
          </LabHostProvider>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Results and solutions" />
        <CardBody className="space-y-4">
          <p className={cn("text-sm font-medium", grade.complete && (grade.passed ? "text-success" : "text-danger"))} role="status" data-testid="lab-grade">
            {gradeLine(grade)}
          </p>
          <LabSolutions lab={lab} run={run} />
          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
            <Button variant={grade.complete ? "primary" : "secondary"} onClick={run.restart} disabled={!run.attempt} data-testid="lab-restart">
              <RotateCcw className="h-4 w-4" /> {grade.complete ? "Run the lab again" : "Start over"}
            </Button>
            <span className="text-xs text-muted">
              {grade.complete
                ? "This attempt is saved. A new run starts a new attempt; anything more you do in this one is practice."
                : run.attempt
                  ? "Starting over throws this unfinished attempt away."
                  : "Nothing is recorded until you finish a task or open a hint or a solution."}
            </span>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
