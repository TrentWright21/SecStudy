"use client";
import Link from "next/link";
import { Card, CardBody, CardHeader, ProgressBar } from "@/components/ui";
import { BLUEPRINT, CURRICULUM, LESSON_BY_ID, prerequisiteOf } from "@/lib/content";
import { SOURCE_BY_ID } from "@/content/references/sources";
import { diagnosticQuestionIds } from "@/lib/state/derived";

/**
 * Sources for the facts about the exam stated below. Every one is in the
 * reference library and marked verified; a unit test checks that.
 */
export const ORIENTATION_SOURCE_IDS = ["comptia-secplus-v8", "comptia-secplus-v8-objectives", "comptia-pbq"] as const;

const PHASE_LABEL: Record<string, string> = {
  diagnostic: "Diagnostic and foundations",
  domain1: "Domain 1",
  domain2: "Domain 2",
  domain3: "Domain 3",
  domain4: "Domain 4",
  domain5: "Domain 5",
  review: "Review, PBQ practice and mock exams",
};

const BLOCK_LABEL: Record<string, string> = {
  review: "flashcard review",
  learn: "the lesson",
  practice: "an interactive exercise",
  check: "a knowledge check",
  reflect: "summary and notes",
};

const longDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(undefined, { dateStyle: "long", timeZone: "UTC" });
const range = (days: number[]) => (days.length === 1 ? `Day ${days[0]}` : `Days ${days[0]}-${days[days.length - 1]}`);
const list = (items: (string | number)[]) => (items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);

/**
 * Day 1's first block: how the exam works and how this course is laid out.
 * It is not a lesson (it maps to no exam objective), so it has no flashcards
 * or questions. The figures come from the blueprint and the plan, never from
 * text typed here, and the statements about the exam come from the CompTIA
 * pages listed at the end.
 */
export function Orientation() {
  const b = BLUEPRINT;
  const phases = [...new Set(CURRICULUM.map((d) => d.phase))].map((phase) => ({ phase, days: CURRICULUM.filter((d) => d.phase === phase).map((d) => d.day) }));
  const domainOfPhase = (phase: string) => b.domains.find((d) => `domain${d.id}` === phase);
  const examDays = CURRICULUM.filter((d) => d.blocks.some((x) => x.kind === "exam")).map((d) => d.day);
  const firstPbqDay = CURRICULUM.find((d) => d.blocks.some((x) => x.kind === "pbq"))?.day;
  const unwritten = CURRICULUM.filter((d) => d.lessonIds.some((id) => !LESSON_BY_ID.has(id))).map((d) => d.day);
  const firstLessonDay = CURRICULUM.find((d) => d.objectiveIds.length > 0 && d.lessonIds.some((id) => LESSON_BY_ID.has(id)));
  const refreshers = CURRICULUM.flatMap((d) => d.lessonIds.map((id) => ({ day: d.day, topic: prerequisiteOf(LESSON_BY_ID.get(id)) })).filter((x) => x.topic));
  const diagnostic = diagnosticQuestionIds(1).length + diagnosticQuestionIds(2).length;
  const page = SOURCE_BY_ID.get("comptia-secplus-v8");

  return (
    <article className="space-y-6" data-testid="orientation">
      <Card>
        <CardHeader title="The exam in numbers" description={`From CompTIA's exam page${page?.accessed ? `, read on ${longDate(page.accessed)}` : ""}. Check it again before you book: CompTIA can change these.`} />
        <CardBody>
          <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted">Exam</dt>
              <dd className="font-medium">{b.name}, code {b.examVersion}</dd>
            </div>
            <div>
              <dt className="text-muted">Launched</dt>
              <dd className="font-medium">{longDate(b.launchDate)}</dd>
            </div>
            <div>
              <dt className="text-muted">Questions</dt>
              <dd className="font-medium">At most {b.maxQuestions}: multiple-choice and performance-based</dd>
            </div>
            <div>
              <dt className="text-muted">Time</dt>
              <dd className="font-medium">{b.durationMinutes} minutes</dd>
            </div>
            <div>
              <dt className="text-muted">Pass mark</dt>
              <dd className="font-medium">{b.passingScore} on a scale of {b.scaleMin} to {b.scaleMax}</dd>
            </div>
            <div>
              <dt className="text-muted">Experience CompTIA recommends</dt>
              <dd className="font-medium">A security administrator with two years of hands-on experience</dd>
            </div>
          </dl>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="What it covers"
          description={`${b.domains.length} domains and ${b.objectives.length} objectives. The percentage is the share of the exam CompTIA gives each domain, and this course gives each domain its days in about the same proportion.`}
        />
        <CardBody className="space-y-3">
          {b.domains.map((d) => (
            <div key={d.id}>
              <div className="mb-1 flex justify-between gap-3 text-sm">
                <span>{d.id}.0 {d.name}</span>
                <span className="shrink-0 text-muted">{d.weight}%</span>
              </div>
              <ProgressBar value={d.weight} max={Math.max(...b.domains.map((x) => x.weight))} color={d.color} label={`Domain ${d.id} weight`} />
            </div>
          ))}
          <p className="text-sm text-muted">
            The full list, with every term CompTIA names under each objective, is on the{" "}
            <Link href="/objectives" className="text-accent hover:underline">Exam Objectives</Link> page. Objectives that begin &quot;Given a scenario&quot; ask you to
            apply something to a situation, not only to recognise it.
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Two kinds of question" />
        <CardBody className="space-y-3 text-sm">
          <p>
            <span className="font-medium">Multiple-choice.</span> You read a short scenario and pick the best answer. This course also practises questions that
            ask for two or three answers. CompTIA&apos;s page for this exam says only &quot;multiple-choice&quot;; questions with several answers are widely reported
            on CompTIA exams, but that page does not confirm them.
          </p>
          <p>
            <span className="font-medium">Performance-based questions (PBQs).</span> You carry out a task instead of choosing an answer. CompTIA describes two
            forms: simulations of a piece of technology such as a firewall, a network diagram or an operating system, and virtual environments that run real
            systems and software. It says some PBQs may give partial credit and others may not, and that where a problem can be solved in more than one valid
            way, reaching the right result is what counts.
          </p>
          <p className="text-muted">
            The CompTIA pages read for this course do not say how many PBQs an exam has or where they come in it, and CompTIA keeps how they are scored
            confidential. So this course makes no claim about any of that.
            {firstPbqDay ? ` PBQ practice starts on Day ${firstPbqDay}. ` : " "}
            Each mock exam here opens with three PBQs on the same clock as its questions; that is this course&apos;s choice, made so you practise keeping time
            with both kinds, and not a description of the real exam.
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="How it is scored, and what this app will not tell you" />
        <CardBody className="space-y-3 text-sm">
          <p>
            Your result is a scaled score from {b.scaleMin} to {b.scaleMax}, and {b.passingScore} passes. CompTIA does not publish how right and wrong answers
            turn into that score.
          </p>
          <p>
            For that reason every result in this app is a plain count or percentage of what you got right. It never turns a practice result into a predicted
            scaled score, and it never shows a chance of passing: either would be invented. The{" "}
            <Link href="/readiness" className="text-accent hover:underline">Exam Readiness</Link> page checks your work against a few conservative benchmarks
            instead. They are this course&apos;s own, not CompTIA&apos;s.
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title={`How the ${CURRICULUM.length} days run`} />
        <CardBody className="space-y-3 text-sm">
          <ul className="space-y-1.5">
            {phases.map(({ phase, days }) => {
              const d = domainOfPhase(phase);
              return (
                <li key={phase} className="flex gap-3">
                  <span className="w-24 shrink-0 text-muted">{range(days)}</span>
                  <span>{d ? `${PHASE_LABEL[phase]}: ${d.name} (${d.weight}%)` : PHASE_LABEL[phase]}</span>
                </li>
              );
            })}
          </ul>
          {firstLessonDay && (
            <p>
              A normal day, such as Day {firstLessonDay.day}, is {list(firstLessonDay.blocks.map((x) => `${x.minutes} minutes of ${BLOCK_LABEL[x.kind] ?? x.kind}`))}. The
              flashcards are scheduled by how well you remember each one, so earlier material keeps coming back while you learn new material.
            </p>
          )}
          <p>
            Today and tomorrow are the diagnostic: {diagnostic} questions across every objective, with no feedback until each half is finished. It shows where
            you start. Guess when you do not know; these answers count only lightly toward your mastery figures.
          </p>
          {refreshers.map(({ day, topic }) => (
            <p key={day} data-testid="refresher-note">
              Day {day} is a refresher on {topic!.title.toLowerCase()}. It is not an exam objective, so its questions count toward no mastery figure and no
              readiness benchmark; the exam objectives that follow assume it.
            </p>
          ))}
          {examDays.length > 0 && (
            <p>
              Days {list(examDays)} are full mock exams of {b.maxQuestions} questions in {b.durationMinutes} minutes, written for this course and used nowhere
              else in it. The day after each one drills the objectives that exam showed to be weakest.
            </p>
          )}
          {unwritten.length > 0 && (
            <p className="text-warning">
              Not written yet: the lesson for {range(unwritten)}. The day says so when you reach it and does not show filler in its place.
            </p>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Next: diagnostic, part 1" />
        <CardBody className="space-y-2 text-sm">
          <p>
            Answer without notes. Under each question you can mark how sure you are: low, medium or high. Do it honestly; the last block of today compares
            those marks with your results, and an answer you were sure of and got wrong is the most useful thing the diagnostic can find.
          </p>
        </CardBody>
      </Card>

      <section aria-labelledby="orientation-sources">
        <h3 id="orientation-sources" className="mb-2 text-sm font-semibold text-muted">Sources</h3>
        <ul className="space-y-1 text-sm">
          {ORIENTATION_SOURCE_IDS.map((id) => {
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
      </section>
    </article>
  );
}
