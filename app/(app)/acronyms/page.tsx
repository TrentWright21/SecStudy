"use client";
import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui";
import { BLUEPRINT, FLASHCARDS, topicLabel } from "@/lib/content";

const ACRONYMS = FLASHCARDS.filter((f) => f.kind === "acronym").sort((a, b) => a.front.localeCompare(b.front));

export default function AcronymsPage() {
  const [q, setQ] = useState("");
  const n = q.trim().toLowerCase();
  const shown = ACRONYMS.filter((a) => !n || `${a.front} ${a.back}`.toLowerCase().includes(n));
  return (
    <div className="max-w-3xl space-y-4">
      <PageHeader
        title="Acronyms"
        description={`${ACRONYMS.length} acronyms the lessons teach, each with the objective it is taught under. It is the course's list, not CompTIA's full ${BLUEPRINT.examVersion} acronym list.`}
        actions={
          <Link href="/reference" className="text-sm text-accent hover:underline">
            Reference library
          </Link>
        }
      />
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" aria-hidden />
        <input className="input pl-9" placeholder="Search acronyms" aria-label="Search acronyms" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {shown.length === 0 ? (
        <EmptyState title="No matches" />
      ) : (
        <Card>
          <dl className="divide-y divide-border">
            {shown.map((a) => (
              <div key={a.id} className="grid grid-cols-[8rem_1fr] gap-3 px-5 py-3 text-sm">
                <dt className="font-mono font-semibold">{a.front}</dt>
                <dd>
                  {a.back} <Badge className="ml-1">{topicLabel(a.objectiveId)}</Badge>
                  {a.note && <p className="mt-1 text-xs text-muted">{a.note}</p>}
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      )}
    </div>
  );
}
