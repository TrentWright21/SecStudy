"use client";
/**
 * A lesson's simulation, shown in a lesson or a study day. When the
 * simulation belongs to a lab, what the learner does here is recorded as an
 * attempt at that lab, so the work is not lost and need not be repeated on
 * the Labs page.
 */
import Link from "next/link";
import { Diagram } from "@/components/diagrams/registry";
import { LAB_BY_COMPONENT } from "@/lib/content";
import type { Lab } from "@/lib/labs/schema";
import { LabHostProvider } from "./lab-context";
import { gradeLine } from "./lab-tasks";
import { useLabRun } from "./use-lab-run";

export function LabVisual({ name }: { name: string }) {
  const lab = LAB_BY_COMPONENT.get(name);
  return lab ? <Recorded lab={lab} /> : <Diagram name={name} />;
}

function Recorded({ lab }: { lab: Lab }) {
  const run = useLabRun(lab, "session");
  return (
    <>
      <LabHostProvider value={run.host}>
        <Diagram name={lab.component} />
      </LabHostProvider>
      <p className="mt-4 border-t border-border pt-3 text-xs text-muted" data-testid={`lab-strip-${lab.id}`}>
        This exercise is also a graded lab with {lab.tasks.length} {lab.tasks.length === 1 ? "task" : "tasks"}, and what you do here counts as an attempt. <span role="status">{gradeLine(run.grade)}</span>{" "}
        <Link href={`/labs?lab=${lab.id}`} className="text-accent hover:underline">
          Open it in Labs
        </Link>{" "}
        for the success criteria, hints and solutions.
      </p>
    </>
  );
}
