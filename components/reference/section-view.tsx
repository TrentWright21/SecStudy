import Link from "next/link";
import { Badge } from "@/components/ui";
import { topicColor, topicLabel } from "@/lib/content";
import { sectionSize, type ReferenceSection } from "@/lib/reference/library";

function TopicBadge({ id }: { id: string }) {
  return <Badge color={topicColor(id)}>{topicLabel(id)}</Badge>;
}

function Heading({ children, count }: { children: React.ReactNode; count: number }) {
  return (
    <h3 className="mb-2 flex items-baseline gap-2 text-sm font-semibold">
      {children}
      <span className="text-xs font-normal tabular-nums text-muted">{count}</span>
    </h3>
  );
}

/**
 * One themed section of the Reference Library: where it comes from, its quick
 * facts, its terms and its often-confused pairs. Everything printed is lesson
 * content; `section` may already be narrowed by a search (filterSection).
 *
 * `onOpenLesson` is given by the panel a lesson opens, so that a lesson link
 * closes the panel first; `currentLessonId` marks the lesson the reader is in.
 */
export function ReferenceSectionView({
  section,
  headingId,
  currentLessonId,
  onOpenLesson,
}: {
  section: ReferenceSection;
  headingId: string;
  currentLessonId?: string;
  onOpenLesson?: () => void;
}) {
  const empty = sectionSize(section) === 0;
  return (
    <section aria-labelledby={headingId} data-testid="reference-section" data-section={section.id} className="space-y-5">
      <header>
        <h2 id={headingId} className="text-lg font-semibold tracking-tight">
          {section.title}
        </h2>
        <p className="mt-1 text-sm text-muted">{section.summary}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5" data-testid="reference-topics">
          {section.topicIds.map((id) => (
            <TopicBadge key={id} id={id} />
          ))}
        </div>
        <p className="mt-2 text-xs text-muted" data-testid="reference-lessons">
          Taken from{" "}
          {section.lessons.map((l, i) => (
            <span key={l.id}>
              {i > 0 && "; "}
              {l.id === currentLessonId ? (
                <span className="font-medium text-text">this lesson</span>
              ) : (
                <Link href={`/modules/${l.id}`} onClick={onOpenLesson} className="text-accent hover:underline">
                  {l.title}
                </Link>
              )}
              {l.day !== null && ` (Day ${l.day})`}
            </span>
          ))}
          .
        </p>
      </header>

      {empty && <p className="rounded-lg border border-border bg-surface px-4 py-6 text-center text-sm text-muted">Nothing in this section matches the search.</p>}

      {section.facts && (
        <div data-testid="reference-facts">
          <Heading count={section.facts.rows.length}>{section.facts.title}</Heading>
          <dl className="divide-y divide-border rounded-lg border border-border bg-surface">
            {section.facts.rows.map((r) => (
              <div key={r.cardId} className="grid gap-1 px-4 py-2.5 text-sm sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] sm:gap-4">
                <dt className="font-medium">{r.front}</dt>
                <dd>
                  {r.back} <TopicBadge id={r.topicId} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {section.comparisons.length > 0 && (
        <div data-testid="reference-comparisons">
          <Heading count={section.comparisons.length}>Often confused</Heading>
          <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
            {section.comparisons.map((c) => (
              <li key={`${c.lessonId} ${c.a} ${c.b}`} className="px-4 py-2.5 text-sm">
                <p className="font-medium">
                  {c.a} <span className="font-normal text-muted">vs.</span> {c.b} <TopicBadge id={c.topicId} />
                </p>
                <p className="mt-0.5 text-muted">{c.distinction}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {section.terms.length > 0 && (
        <div data-testid="reference-terms">
          <Heading count={section.terms.length}>Terms</Heading>
          <dl className="divide-y divide-border rounded-lg border border-border bg-surface">
            {section.terms.map((t) => (
              <div key={`${t.lessonId} ${t.term}`} className="grid gap-1 px-4 py-2.5 text-sm sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] sm:gap-4">
                <dt className="font-medium">
                  {t.term} <TopicBadge id={t.topicId} />
                </dt>
                <dd className="text-muted">{t.definition}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}
