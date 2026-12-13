"use client";
import { useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import { Badge, Card, CardBody, CardHeader, PageHeader } from "@/components/ui";
import { BLUEPRINT, DOMAIN_BY_ID, LESSONS, SOURCES, topicLabel } from "@/lib/content";

const GLOSSARY = LESSONS.flatMap((l) => l.terminology.map((t) => ({ ...t, lesson: l.title, objective: l.objectiveIds[0] }))).sort((a, b) =>
  a.term.localeCompare(b.term),
);

export default function ReferencePage() {
  const [q, setQ] = useState("");
  const n = q.trim().toLowerCase();
  const terms = GLOSSARY.filter((t) => !n || `${t.term} ${t.definition}`.toLowerCase().includes(n));
  const verified = SOURCES.filter((s) => s.verified);

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader title="Reference" description="Exam facts, a glossary built from authored lessons, and the sources behind the content." />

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

      <Card>
        <CardHeader title="Glossary" description={`${GLOSSARY.length} terms from ${LESSONS.length} authored lesson(s). Grows as lessons are written.`} />
        <CardBody className="space-y-3">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" aria-hidden />
            <input className="input pl-9" placeholder="Search terms" aria-label="Search glossary" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <dl className="divide-y divide-border text-sm">
            {terms.map((t) => (
              <div key={t.term + t.lesson} className="py-2">
                <dt className="font-medium">{t.term} <Badge className="ml-1">{topicLabel(t.objective)}</Badge></dt>
                <dd className="text-muted">{t.definition}</dd>
              </div>
            ))}
          </dl>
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
