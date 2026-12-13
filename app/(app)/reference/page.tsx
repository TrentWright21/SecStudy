"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, ExternalLink, Search, X } from "lucide-react";
import { Badge, Card, CardBody, CardHeader, PageHeader, cn } from "@/components/ui";
import { ReferenceSectionView } from "@/components/reference/section-view";
import { BLUEPRINT, DOMAIN_BY_ID, FLASHCARDS, LESSONS, REFERENCE_LIBRARY, REFERENCE_SECTION_BY_ID, SOURCES, topicLabel } from "@/lib/content";
import { filterSection, searchLibrary, sectionCounts } from "@/lib/reference/library";

const GLOSSARY = LESSONS.flatMap((l) => l.terminology.map((t) => ({ ...t, lesson: l.title, objective: l.objectiveIds[0] }))).sort((a, b) =>
  a.term.localeCompare(b.term),
);
const ACRONYM_COUNT = FLASHCARDS.filter((f) => f.kind === "acronym").length;

/**
 * The Reference Library (spec section 26): themed sections gathered from the
 * lessons, then the exam facts, the A to Z glossary and the sources.
 * The open section is in the address (?section=<id>), so a lesson, the search
 * box and the Objectives page can link straight to one.
 */
function Reference() {
  const params = useSearchParams();
  const open = REFERENCE_SECTION_BY_ID.get(params.get("section") ?? "");
  const [q, setQ] = useState("");
  const [glossaryQ, setGlossaryQ] = useState("");
  // A link that arrives from another page names the section in the address, but the section is drawn
  // after the page loads, too late for the browser's own jump to "#section".
  const openId = open?.id;
  useEffect(() => {
    if (openId && window.location.hash === "#section") document.getElementById("section")?.scrollIntoView();
  }, [openId]);
  const matching = searchLibrary(REFERENCE_LIBRARY, q);
  const n = glossaryQ.trim().toLowerCase();
  const terms = GLOSSARY.filter((t) => !n || `${t.term} ${t.definition}`.toLowerCase().includes(n));
  const verified = SOURCES.filter((s) => s.verified);

  return (
    <div className="max-w-5xl space-y-6">
      <PageHeader
        title="Reference"
        description="Look things up by theme. Every line here is taken from a lesson, so it says what the lesson says and rests on the same sources."
      />

      <Card data-testid="reference-library">
        <CardHeader
          title="Library"
          description={`${REFERENCE_LIBRARY.length} themed sections and the acronym dictionary. Each section shows the objectives it belongs to and the lessons it is taken from.`}
        />
        <CardBody className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" aria-hidden />
            <input
              className="input pl-9 pr-9"
              placeholder="Search the library"
              aria-label="Search the library"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            {q && (
              <button type="button" onClick={() => setQ("")} aria-label="Clear the library search" className="absolute right-2 top-2 rounded p-1 text-muted hover:text-text">
                <X className="h-4 w-4" aria-hidden />
              </button>
            )}
          </div>
          {q.trim() && (
            <p className="text-xs text-muted" role="status" data-testid="reference-search-status">
              {matching.length === 0
                ? "No section contains that. The glossary below searches every term in every lesson."
                : `${matching.length} of ${REFERENCE_LIBRARY.length} sections contain it. Open one to see the matching lines.`}
            </p>
          )}
          <nav aria-label="Library sections">
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {matching.map((s) => {
                const c = sectionCounts(s);
                return (
                  <li key={s.id} className="min-w-0">
                    <Link
                      href={`/reference?section=${s.id}#section`}
                      aria-current={open?.id === s.id ? "true" : undefined}
                      data-testid={`reference-tile-${s.id}`}
                      className={cn(
                        "block h-full rounded-lg border border-border bg-surface-2/40 px-3 py-2.5 hover:border-accent/60",
                        open?.id === s.id && "border-accent bg-accent/10",
                      )}
                    >
                      <span className="block text-sm font-medium">{s.title}</span>
                      <span className="mt-0.5 hidden text-xs text-muted sm:block">{s.summary}</span>
                      <span className="mt-1 block text-xs tabular-nums text-muted">{c}</span>
                    </Link>
                  </li>
                );
              })}
              {!q.trim() && (
                <li className="min-w-0">
                  <Link href="/acronyms" data-testid="reference-tile-acronyms" className="block h-full rounded-lg border border-border bg-surface-2/40 px-3 py-2.5 hover:border-accent/60">
                    <span className="flex items-center gap-1 text-sm font-medium">
                      Acronym dictionary <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </span>
                    <span className="mt-0.5 hidden text-xs text-muted sm:block">Every acronym the lessons teach, spelled out, on its own page with a search box.</span>
                    <span className="mt-1 block text-xs tabular-nums text-muted">{ACRONYM_COUNT} acronyms</span>
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        </CardBody>
      </Card>

      {open && (
        <Card id="section" className="scroll-mt-20">
          <CardBody className="pt-5">
            <ReferenceSectionView section={filterSection(open, q)} headingId="reference-section-title" />
            {q.trim() && (
              <p className="mt-4 text-xs text-muted">
                Showing only lines that contain &ldquo;{q.trim()}&rdquo;.{" "}
                <button type="button" onClick={() => setQ("")} className="text-accent hover:underline">
                  Show the whole section
                </button>
              </p>
            )}
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader title={`${BLUEPRINT.name} (${BLUEPRINT.examVersion})`} description="Verified against CompTIA's official pages on 2026-12-11." />
        <CardBody className="grid gap-4 text-sm sm:grid-cols-2">
          <ul className="space-y-1">
            <li>Up to {BLUEPRINT.maxQuestions} questions, {BLUEPRINT.durationMinutes} minutes</li>
            <li>Passing score {BLUEPRINT.passingScore} on a {BLUEPRINT.scaleMin}-{BLUEPRINT.scaleMax} scale</li>
            <li>Multiple-choice and performance-based questions</li>
            <li>Launched {BLUEPRINT.launchDate}</li>
          </ul>
          <ul className="space-y-1">
            {BLUEPRINT.domains.map((d) => (
              <li key={d.id} className="flex justify-between gap-2">
                <span><Badge color={DOMAIN_BY_ID.get(d.id)?.color}>{d.id}.0</Badge> {d.name}</span>
                <span className="tabular-nums text-muted">{d.weight}%</span>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>

      <Card id="glossary" className="scroll-mt-20">
        <CardHeader title="Glossary, A to Z" description={`All ${GLOSSARY.length} terms from the ${LESSONS.length} lessons, with the objective each is taught under.`} />
        <CardBody className="space-y-3">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" aria-hidden />
            <input className="input pl-9" placeholder="Search terms" aria-label="Search glossary" value={glossaryQ} onChange={(e) => setGlossaryQ(e.target.value)} />
          </div>
          {terms.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">No term matches.</p>
          ) : (
            <dl className="divide-y divide-border text-sm">
              {terms.map((t) => (
                <div key={t.term + t.lesson} className="py-2">
                  <dt className="font-medium">{t.term} <Badge className="ml-1">{topicLabel(t.objective)}</Badge></dt>
                  <dd className="text-muted">{t.definition}</dd>
                </div>
              ))}
            </dl>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Sources" description={`${verified.length} sources were opened and read for this content. Unverified sources are never cited.`} />
        <ul className="divide-y divide-border text-sm">
          {verified.map((s) => (
            <li key={s.id} className="px-5 py-2.5">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
                {s.title} <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
              <span className="ml-2 text-xs text-muted">{s.publisher}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

export default function ReferencePage() {
  return (
    <Suspense>
      <Reference />
    </Suspense>
  );
}
