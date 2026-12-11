"use client";
import Link from "next/link";
import { Badge, Card, PageHeader } from "@/components/ui";
import { BLUEPRINT, CURRICULUM, LESSON_BY_ID } from "@/lib/content";
import { useStore } from "@/lib/state/store";

export default function ModulesPage() {
  const lessons = useStore((s) => s.state.lessons);
  const planned = CURRICULUM.flatMap((d) => d.lessonIds.map((id) => ({ id, day: d })));
  return (
    <div>
      <PageHeader
        title="Learning Modules"
        description={`${LESSON_BY_ID.size} of ${planned.length} planned lessons are written. Planned lessons are listed honestly so you can see what is coming.`}
      />
      {BLUEPRINT.domains.map((dom) => {
        const items = planned.filter((p) => p.day.phase === `domain${dom.id}` || (dom.id === "1" && p.day.phase === "diagnostic"));
        if (!items.length) return null;
        return (
          <section key={dom.id} className="mb-8">
            <h2 className="mb-3 text-sm font-semibold" style={{ color: dom.color }}>{dom.id}.0 {dom.name}</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {items.map(({ id, day }) => {
                const l = LESSON_BY_ID.get(id);
                const progress = lessons[id];
                const inner = (
                  <Card className={l ? "h-full p-4 transition-colors hover:bg-surface-2" : "h-full p-4 opacity-60"}>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge>Day {day.day}</Badge>
                      {day.objectiveIds.map((o) => <Badge key={o} color={dom.color}>{o}</Badge>)}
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
