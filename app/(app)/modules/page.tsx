"use client";
import type { CSSProperties } from "react";
import Link from "next/link";
import { Badge, Card, PageHeader } from "@/components/ui";
import { BLUEPRINT, CURRICULUM, LESSON_BY_ID, prerequisiteOf } from "@/lib/content";
import { useStore } from "@/lib/state/store";

export default function ModulesPage() {
  const lessons = useStore((s) => s.state.lessons);
  const planned = CURRICULUM.flatMap((d) => d.lessonIds.map((id) => ({ id, day: d })));
  // Lessons planned before Domain 1 starts are prerequisites: they sit under their own heading, not under a domain's.
  const groups: { phase: string; title: string; color?: string }[] = [
    { phase: "diagnostic", title: "Prerequisites (not on the exam)" },
    ...BLUEPRINT.domains.map((dom) => ({ phase: `domain${dom.id}`, title: `${dom.id}.0 ${dom.name}`, color: dom.color })),
  ];
  return (
    <div>
      <PageHeader
        title="Learning Modules"
        description={`${LESSON_BY_ID.size} of ${planned.length} planned lessons are written. Planned lessons are listed honestly so you can see what is coming.`}
      />
      {groups.map((dom) => {
        const items = planned.filter((p) => p.day.phase === dom.phase);
        if (!items.length) return null;
        return (
          <section key={dom.phase} className="mb-8" aria-label={dom.title}>
            <h2 className="tone-text mb-3 text-sm font-semibold" style={{ "--tone": dom.color } as CSSProperties}>{dom.title}</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {items.map(({ id, day }) => {
                const l = LESSON_BY_ID.get(id);
                const progress = lessons[id];
                const inner = (
                  <Card className={l ? "h-full p-4 transition-colors hover:bg-surface-2" : "h-full p-4 opacity-60"}>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge>Day {day.day}</Badge>
                      {day.objectiveIds.map((o) => <Badge key={o} color={dom.color}>{o}</Badge>)}
                      {prerequisiteOf(l) && <Badge>Prerequisite</Badge>}
                      {l ? (
                        <Badge color={progress?.completedAt ? "#34d399" : undefined}>{progress?.completedAt ? "Completed" : progress ? "Started" : `${l.estimatedMinutes} min`}</Badge>
                      ) : (
                        <Badge>Not written yet</Badge>
                      )}
                    </div>
                    <p className="mt-2 font-medium">{l?.title ?? day.title}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-muted">{day.learningObjective}</p>
                  </Card>
                );
                return l ? <Link key={id} href={`/modules/${id}`}>{inner}</Link> : <div key={id}>{inner}</div>;
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
