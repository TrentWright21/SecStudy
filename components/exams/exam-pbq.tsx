"use client";
import { Badge, Card, CardBody } from "@/components/ui";
import type { Pbq, PbqResponse, PbqResponses } from "@/lib/pbq/schema";
import { PartEditor, PbqBrief } from "@/components/pbq/brief";

/**
 * One performance-based question inside a mock exam. Every part can be
 * changed until the exam is submitted. Nothing is checked, hinted or revealed
 * here, and the labels that would name the topic are left out. Each change is
 * saved at once; there is no separate submit for the task.
 */
export function ExamPbq({ pbq, responses, onChange }: { pbq: Pbq; responses: PbqResponses; onChange: (partId: string, response: PbqResponse) => void }) {
  return (
    <div className="space-y-5" data-testid="exam-pbq" data-pbq-id={pbq.id}>
      <PbqBrief pbq={pbq} labels={false}>
        <Badge color="#fbbf24">Performance-based question</Badge>
        <span className="text-xs text-muted">Suggested time: about {pbq.estimatedMinutes} minutes</span>
      </PbqBrief>
      <p className="rounded-lg border border-border bg-surface-2/50 p-3 text-sm text-muted" data-testid="exam-pbq-note">
        Your work is saved as you go and is scored when you submit the exam. Parts earn partial credit. A part left exactly as you found it earns nothing.
      </p>
      {pbq.parts.map((part, i) => (
        <Card key={part.id} data-testid={`pbq-part-${part.id}`}>
          <CardBody className="space-y-3 pt-4">
            <p className="text-xs uppercase tracking-wide text-muted">
              Part {i + 1} of {pbq.parts.length} · {part.points} {part.points === 1 ? "point" : "points"}
            </p>
            <p className="text-[15px] font-medium leading-relaxed">{part.prompt}</p>
            <PartEditor part={part} response={responses[part.id]} onChange={(r) => onChange(part.id, r)} locked={false} reveal={null} />
          </CardBody>
        </Card>
      ))}
    </div>
  );
}
