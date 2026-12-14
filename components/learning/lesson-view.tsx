"use client";
import { useEffect } from "react";
import { BookOpen, ChevronDown, Lightbulb, Scale, Target } from "lucide-react";
import type { Lesson } from "@/lib/content/schemas";
import { Badge, Card, CardBody } from "@/components/ui";
import { RichText } from "./rich-text";
import { LabVisual } from "@/components/labs/lab-visual";
import { SOURCE_BY_ID } from "@/content/references/sources";
import { prerequisiteOf, topicColor, topicLabel } from "@/lib/content";
import { useStore } from "@/lib/state/store";
import { touchLesson } from "@/lib/state/actions";
import { AskTutor } from "@/components/ai/ask-tutor";
import { TutorPanel } from "@/components/ai/tutor-panel";
import { ReferenceButton } from "@/components/reference/reference-panel";
import { AttachNote } from "@/components/notes/attach-note";

function Section({ id, title, icon, children }: { id: string; title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-20">
      <h2 id={`${id}-h`} className="mb-2 flex items-center gap-2 text-lg font-semibold tracking-tight">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Renders every spec section of a lesson. `visualsInline` false hides interactive visuals (used when the session shows them separately). */
export function LessonView({ lesson, visualsInline = true }: { lesson: Lesson; visualsInline?: boolean }) {
  const apply = useStore((s) => s.apply);
  useEffect(() => {
    apply((s, now) => touchLesson(s, lesson.id, "overview", now));
  }, [lesson.id, apply]);

  const prerequisite = prerequisiteOf(lesson);

  return (
    <article className="space-y-8" aria-label={lesson.title}>
      <header>
        <div className="flex flex-wrap items-center gap-2">
          {lesson.objectiveIds.map((o) => (
            <Badge key={o} color={topicColor(o)}>{topicLabel(o, "Objective ")}</Badge>
          ))}
          <Badge>{lesson.estimatedMinutes} min</Badge>
          <Badge color={lesson.status === "validated" ? "#34d399" : "#fbbf24"}>{lesson.status === "validated" ? "Validated" : "Authored, pending review"}</Badge>
        </div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">{lesson.title}</h1>
        <RichText text={lesson.overview} className="prose-lesson mt-2 text-[15px] text-muted" />
        {prerequisite && (
          <p className="mt-3 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-muted" data-testid="prerequisite-note">
            <span className="font-medium text-text">Prerequisite lesson.</span> {prerequisite.why} Its questions are saved like any others but count toward no
            objective&apos;s mastery and no readiness benchmark. Its flashcards join your deck as usual.
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-start gap-2">
          <ReferenceButton lessonId={lesson.id} />
          <AttachNote lessonId={lesson.id} />
          <TutorPanel lessonId={lesson.id} lessonTitle={lesson.title} />
          <div className="min-w-0 flex-1 basis-60">
            <AskTutor mode="explain-this" lessonId={lesson.id} label="Explain this lesson differently" />
          </div>
        </div>
      </header>

      <Section id="foundation" title={lesson.foundation.heading} icon={<BookOpen className="h-4 w-4 text-accent" />}>
        <RichText text={lesson.foundation.body} />
      </Section>

      {lesson.technical.map((t, i) => (
        <Section key={i} id={`technical-${i}`} title={t.heading}>
          <RichText text={t.body} />
          {t.deepDive && (
            <details className="group mt-3 rounded-lg border border-border bg-surface">
              <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 text-sm font-medium">
                <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden /> Deep dive (optional)
              </summary>
              <div className="px-4 pb-3">
                <RichText text={t.deepDive} />
              </div>
            </details>
          )}
        </Section>
      ))}

      {visualsInline &&
        lesson.visuals.map((v) => (
          <Section key={v.component} id={`visual-${v.component}`} title={v.caption}>
            <p className="mb-3 text-sm text-muted">{v.teaches}</p>
            <Card>
              <CardBody className="pt-5">
                <LabVisual name={v.component} />
              </CardBody>
            </Card>
          </Section>
        ))}

      <Section id="real-world" title={lesson.realWorld.heading}>
        <RichText text={lesson.realWorld.body} />
      </Section>

      <Section id="exam-focus" title="Exam focus" icon={<Target className="h-4 w-4 text-accent" />}>
        <ul className="space-y-2">
          {lesson.examFocus.map((e, i) => (
            <li key={i} className="rounded-lg border border-border bg-surface p-3 text-sm">
              {e}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="confusions" title="Common confusions" icon={<Scale className="h-4 w-4 text-accent" />}>
        <div className="grid gap-3 md:grid-cols-2">
          {lesson.confusions.map((c, i) => (
            <div key={i} className="rounded-lg border border-border bg-surface p-3">
              <p className="text-sm font-medium">
                {c.a} <span className="text-muted">vs.</span> {c.b}
              </p>
              <p className="mt-1 text-sm text-muted">{c.distinction}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="terms" title="Terminology">
        <dl className="divide-y divide-border rounded-lg border border-border bg-surface">
          {lesson.terminology.map((t) => (
            <div key={t.term} className="grid gap-1 px-4 py-2.5 text-sm md:grid-cols-[180px_1fr]">
              <dt className="font-medium">{t.term}</dt>
              <dd className="text-muted">{t.definition}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {lesson.memoryAids.length > 0 && (
        <Section id="memory" title="Memory aids" icon={<Lightbulb className="h-4 w-4 text-warning" />}>
          <ul className="space-y-1.5 text-sm">
            {lesson.memoryAids.map((m, i) => (
              <li key={i} className="rounded-lg bg-warning/10 px-3 py-2">{m}</li>
            ))}
          </ul>
        </Section>
      )}

      <Section id="summary" title="Summary">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {lesson.summary.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </Section>

      <Section id="sources" title="Sources">
        <ul className="space-y-1 text-sm">
          {lesson.sourceIds.map((id) => {
            const s = SOURCE_BY_ID.get(id);
            return s ? (
              <li key={id}>
                <a href={s.url} target="_blank" rel="noreferrer noopener" className="text-accent hover:underline">
                  {s.title}
                </a>{" "}
                <span className="text-muted">({s.publisher}{s.accessed ? `, accessed ${s.accessed}` : ""})</span>
              </li>
            ) : null;
          })}
        </ul>
      </Section>
    </article>
  );
}
