"use client";
import { Badge } from "@/components/ui";
import { RichText } from "@/components/learning/rich-text";
import { DOMAIN_BY_ID } from "@/lib/content";
import { PBQ_FORMAT_LABEL, type Pbq, type PbqPart, type PbqResponse } from "@/lib/pbq/schema";
import { FirewallEditor, FormEditor, MatchEditor, OrderEditor, SelectEditor, type Reveal } from "./parts";

export const formatDuration = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/**
 * The scenario, its exhibits and the labels that say what kind of task this
 * is. `labels={false}` leaves out the format, objective and difficulty: inside
 * a mock exam they would say which topic is being tested, which the real exam
 * does not.
 */
export function PbqBrief({ pbq, children, labels = true }: { pbq: Pbq; children?: React.ReactNode; labels?: boolean }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {labels && (
          <>
            <Badge>{PBQ_FORMAT_LABEL[pbq.format]}</Badge>
            {pbq.objectiveIds.map((o) => (
              <Badge key={o} color={DOMAIN_BY_ID.get(o[0] as "1")?.color}>
                Obj. {o}
              </Badge>
            ))}
            <Badge>{pbq.difficulty}</Badge>
          </>
        )}
        {children}
      </div>
      <h2 className="text-xl font-semibold tracking-tight">{pbq.title}</h2>
      <RichText text={pbq.scenario} />
      {pbq.exhibits?.map((x) => (
        <figure key={x.title}>
          <figcaption className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">{x.title}</figcaption>
          <pre tabIndex={0} className="overflow-x-auto rounded-lg border border-border bg-surface-2 p-3 font-mono text-xs leading-relaxed" aria-label={x.title}>
            {x.text}
          </pre>
        </figure>
      ))}
    </div>
  );
}

/** The editor for one part, fed from a stored response. */
export function PartEditor({
  part,
  response,
  onChange,
  locked,
  reveal,
}: {
  part: PbqPart;
  response: PbqResponse | undefined;
  onChange: (next: PbqResponse) => void;
  locked: boolean;
  reveal: Reveal | null;
}) {
  switch (part.kind) {
    case "match":
      return <MatchEditor part={part} value={response?.kind === "match" ? response.map : {}} onChange={(map) => onChange({ kind: "match", map })} locked={locked} reveal={reveal} />;
    case "order":
      return (
        <OrderEditor
          part={part}
          value={response?.kind === "order" ? response.order : part.items.map((i) => i.id)}
          onChange={(order) => onChange({ kind: "order", order })}
          locked={locked}
          reveal={reveal}
        />
      );
    case "select":
      return <SelectEditor part={part} value={response?.kind === "select" ? response.picked : []} onChange={(picked) => onChange({ kind: "select", picked })} locked={locked} reveal={reveal} />;
    case "form":
      return <FormEditor part={part} value={response?.kind === "form" ? response.values : {}} onChange={(values) => onChange({ kind: "form", values })} locked={locked} reveal={reveal} />;
    case "firewall":
      return (
        <FirewallEditor part={part} value={response?.kind === "firewall" ? response.rules : part.initial} onChange={(rules) => onChange({ kind: "firewall", rules })} locked={locked} reveal={reveal} />
      );
  }
}
