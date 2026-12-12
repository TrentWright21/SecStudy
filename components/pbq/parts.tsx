"use client";
/**
 * The five PBQ part editors. Each is controlled: it shows the stored response
 * and reports every change, and holds no answer of its own.
 *
 * `reveal` is the only way feedback appears. It is null while the learner is
 * working in exam mode. A guided check passes marks only (`answers: false`):
 * right or wrong per unit, with the reason for the ones that are right. After
 * submission `answers: true` also shows the accepted answers and every reason.
 */
import { useState } from "react";
import { ArrowDown, ArrowUp, Check, GripVertical, Plus, Trash2, X } from "lucide-react";
import { Button, cn } from "@/components/ui";
import type { FirewallPart, FirewallRule, FormPart, MatchPart, OrderPart, SelectPart } from "@/lib/pbq/schema";

export interface Reveal {
  /** Unit id (slot, step, item, field, requirement) -> right or wrong. */
  ok: Map<string, boolean>;
  answers: boolean;
}

interface EditorProps<P, V> {
  part: P;
  value: V;
  onChange: (next: V) => void;
  locked: boolean;
  reveal: Reveal | null;
}

function Mark({ ok }: { ok: boolean }) {
  return ok ? (
    <Check className="h-4 w-4 shrink-0 text-success" aria-label="Right" />
  ) : (
    <X className="h-4 w-4 shrink-0 text-danger" aria-label="Wrong" />
  );
}

const tone = (ok: boolean | undefined) => (ok === undefined ? "border-border" : ok ? "border-success/60 bg-success/10" : "border-danger/50 bg-danger/5");

// ------------------------------------------------------------------ match

export function MatchEditor({ part, value, onChange, locked, reveal }: EditorProps<MatchPart, Record<string, string>>) {
  const [held, setHeld] = useState<string | null>(null);
  const label = new Map(part.options.map((o) => [o.id, o.label]));
  const placedIn = (optionId: string) => part.slots.filter((s) => value[s.id] === optionId).map((s) => s.id);

  const place = (slotId: string, optionId: string) => {
    if (locked || !label.has(optionId)) return;
    const next = { ...value };
    if (!part.reuse) for (const s of placedIn(optionId)) delete next[s];
    next[slotId] = optionId;
    onChange(next);
    setHeld(null);
  };
  const clear = (slotId: string) => {
    if (locked || value[slotId] === undefined) return;
    const next = { ...value };
    delete next[slotId];
    onChange(next);
  };
  // Drag data is tagged with the part id so a chip cannot be dropped on another part.
  const dragData = (optionId: string) => `${part.id}:${optionId}`;
  const dropped = (data: string) => (data.startsWith(part.id + ":") ? data.slice(part.id.length + 1) : null);

  const slotView = (slot: MatchPart["slots"][number]) => {
    const optionId = value[slot.id];
    const ok = reveal?.ok.get(slot.id);
    const showWhy = reveal && (reveal.answers || ok);
    return (
      <div key={slot.id} className={cn("rounded-lg border p-2.5 text-sm", tone(ok))} data-testid={`pbq-slot-${part.id}-${slot.id}`}>
        <div className="flex flex-wrap items-start gap-2">
          {reveal && ok !== undefined && <span className="mt-0.5"><Mark ok={ok} /></span>}
          {/* Inside a zone the column is narrow, so the place sits under its description. */}
          <div className={part.zones ? "min-w-0 basis-full" : "min-w-[12rem] flex-1"}>
            <p className="font-medium">{slot.label}</p>
            {slot.detail && <p className="mt-0.5 text-xs text-muted">{slot.detail}</p>}
          </div>
          <button
            type="button"
            disabled={locked}
            draggable={!locked && optionId !== undefined}
            onDragStart={(e) => optionId && e.dataTransfer.setData("text/plain", dragData(optionId))}
            onDragOver={(e) => !locked && e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const id = dropped(e.dataTransfer.getData("text/plain"));
              if (id) place(slot.id, id);
            }}
            onClick={() => (held ? place(slot.id, held) : clear(slot.id))}
            aria-label={
              held
                ? `Place ${label.get(held)} on: ${slot.label}`
                : optionId
                  ? `${slot.label}: ${label.get(optionId)}. Select to remove it.`
                  : `${slot.label}: empty. Select an option first, then select here.`
            }
            className={cn(
              "min-h-9 min-w-[9rem] rounded-md border border-dashed px-2.5 py-1.5 text-left text-xs",
              part.zones && "w-full",
              optionId ? "border-solid border-accent/50 bg-accent/10 font-medium text-text" : "border-border text-muted",
              !locked && held && "border-accent ring-1 ring-accent/40",
              !locked && "hover:bg-surface-2",
            )}
          >
            {optionId ? label.get(optionId) : held ? "Place here" : "Empty"}
          </button>
        </div>
        {reveal?.answers && ok === false && (
          <p className="mt-1.5 text-xs">
            <span className="text-muted">Accepted:</span> {slot.accept.map((a) => label.get(a)).join(" or ")}
          </p>
        )}
        {showWhy && <p className="mt-1 text-xs text-muted">{slot.why}</p>}
      </div>
    );
  };

  return (
    <div className="space-y-3">
      <div>
        <p className="mb-1.5 text-xs text-muted">
          {locked ? "Options" : `Drag an option onto a place, or select an option and then the place. ${part.reuse ? "An option can be used more than once." : "Each option is used once at most."}`}
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Options">
          {part.options.map((o) => {
            const used = !part.reuse && placedIn(o.id).length > 0;
            return (
              <button
                key={o.id}
                type="button"
                disabled={locked}
                draggable={!locked}
                onDragStart={(e) => e.dataTransfer.setData("text/plain", dragData(o.id))}
                onClick={() => setHeld((h) => (h === o.id ? null : o.id))}
                aria-pressed={held === o.id}
                data-testid={`pbq-option-${part.id}-${o.id}`}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium",
                  held === o.id ? "border-accent bg-accent/20 text-text" : "border-border bg-surface-2 text-text",
                  used && held !== o.id && "opacity-50",
                  !locked && "cursor-grab hover:border-accent/60",
                )}
              >
                {!locked && <GripVertical className="h-3 w-3 text-muted" aria-hidden />}
                {o.label}
                {used && <span className="sr-only"> (placed)</span>}
              </button>
            );
          })}
        </div>
      </div>
      {part.zones ? (
        <div className="flex flex-wrap gap-3" role="group" aria-label="Network zones">
          {part.zones.map((z) => (
            <section key={z.id} className="min-w-[13rem] flex-1 rounded-lg border border-border bg-surface-2/40 p-2.5" aria-label={z.label}>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">{z.label}</h4>
              {z.note && <p className="mt-0.5 text-xs text-muted">{z.note}</p>}
              <div className="mt-2 space-y-2">{part.slots.filter((s) => s.zone === z.id).map(slotView)}</div>
            </section>
          ))}
        </div>
      ) : (
        <div className="space-y-2">{part.slots.map(slotView)}</div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ order

export function OrderEditor({ part, value, onChange, locked, reveal }: EditorProps<OrderPart, string[]>) {
  const [dragging, setDragging] = useState<string | null>(null);
  const item = new Map(part.items.map((i) => [i.id, i]));
  const order = value.filter((id) => item.has(id));

  const moveTo = (id: string, to: number) => {
    const from = order.indexOf(id);
    if (locked || from < 0 || to < 0 || to >= order.length || from === to) return;
    const next = order.filter((x) => x !== id);
    next.splice(to, 0, id);
    onChange(next);
  };

  const ranks = [...part.items].sort((a, b) => a.rank - b.rank);
  const tied = (rank: number) => part.items.filter((i) => i.rank === rank).length > 1;

  return (
    <div className="space-y-3">
      {!locked && <p className="text-xs text-muted">Use the arrows, or drag a step, to put the steps in order from first to last.</p>}
      <ol className="space-y-2">
        {order.map((id, pos) => {
          const it = item.get(id)!;
          const ok = reveal?.ok.get(id);
          return (
            <li
              key={id}
              draggable={!locked}
              onDragStart={() => setDragging(id)}
              onDragEnd={() => setDragging(null)}
              onDragOver={(e) => !locked && dragging && e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (dragging) moveTo(dragging, pos);
                setDragging(null);
              }}
              data-testid={`pbq-step-${part.id}-${id}`}
              className={cn("flex items-start gap-2 rounded-lg border p-2.5 text-sm", tone(ok), dragging === id && "opacity-50", !locked && "cursor-grab")}
            >
              <span className="mt-0.5 w-5 shrink-0 text-center font-mono text-xs text-muted">{pos + 1}</span>
              {reveal && ok !== undefined && <span className="mt-0.5"><Mark ok={ok} /></span>}
              <div className="min-w-0 flex-1">
                <p>{it.text}</p>
                {reveal && (reveal.answers || ok) && <p className="mt-1 text-xs text-muted">{it.why}</p>}
              </div>
              {!locked && (
                <div className="flex shrink-0 flex-col">
                  <button
                    type="button"
                    aria-label={`Move "${it.text}" up`}
                    data-testid={`pbq-up-${part.id}-${id}`}
                    onClick={() => moveTo(id, pos - 1)}
                    disabled={pos === 0}
                    className="rounded p-0.5 text-muted hover:text-text disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move "${it.text}" down`}
                    data-testid={`pbq-down-${part.id}-${id}`}
                    onClick={() => moveTo(id, pos + 1)}
                    disabled={pos === order.length - 1}
                    className="rounded p-0.5 text-muted hover:text-text disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {reveal?.answers && (
        <div className="rounded-lg bg-surface-2 p-3 text-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">The sequence</p>
          <ol className="mt-1 list-decimal space-y-0.5 pl-5">
            {ranks.map((i) => (
              <li key={i.id}>
                {i.text}
                {tied(i.rank) && <span className="text-xs text-muted"> (either order with the other step at this stage)</span>}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ select

const LIST_TONE = {
  idle: "border-border",
  picked: "border-accent/60 bg-accent/10",
  right: "border-success/60 bg-success/10",
  wrong: "border-danger/50 bg-danger/5",
  missed: "border-warning/60 bg-warning/10",
} as const;
const LINE_TONE = { idle: "", picked: "bg-accent/20", right: "bg-success/15", wrong: "bg-danger/15", missed: "bg-warning/20" } as const;

export function SelectEditor({ part, value, onChange, locked, reveal }: EditorProps<SelectPart, string[]>) {
  const picked = new Set(value);
  const full = part.pick !== undefined && picked.size >= part.pick;
  const toggle = (id: string) => {
    if (locked) return;
    if (picked.has(id)) onChange(value.filter((x) => x !== id));
    else if (!full) onChange([...value, id]);
  };
  const lines = part.display === "lines";
  const found = part.items.filter((i) => i.correct && picked.has(i.id)).length;
  const applies = part.items.filter((i) => i.correct).length;

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted">
        {part.pick !== undefined ? `Choose ${part.pick}. ${picked.size} selected.` : `Select every ${lines ? "line" : "one"} that applies. ${picked.size} selected.`}
      </p>
      <ul className={cn(lines ? "overflow-x-auto rounded-lg border border-border bg-surface-2 p-2 font-mono text-xs" : "space-y-2")} role="group" aria-label={lines ? "Lines" : "Choices"}>
        {part.items.map((it, n) => {
          const on = picked.has(it.id);
          // During a guided check only the learner's own picks are marked, so the unpicked answers stay hidden.
          const state: "idle" | "picked" | "right" | "wrong" | "missed" = !reveal
            ? on
              ? "picked"
              : "idle"
            : on
              ? it.correct
                ? "right"
                : "wrong"
              : reveal.answers && it.correct
                ? "missed"
                : "idle";
          const showWhy = reveal && (reveal.answers ? !lines || state !== "idle" : state === "right");
          return (
            <li key={it.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={on}
                disabled={locked || (!on && full)}
                onClick={() => toggle(it.id)}
                data-testid={`pbq-item-${part.id}-${it.id}`}
                data-state={state}
                className={cn(
                  "flex w-full items-start gap-2 text-left",
                  lines ? "rounded px-2 py-0.5" : "rounded-lg border px-3 py-2 text-sm",
                  !lines && LIST_TONE[state],
                  lines && LINE_TONE[state],
                  !locked && state === "idle" && (lines ? "hover:bg-surface" : "hover:bg-surface-2"),
                )}
              >
                {lines ? (
                  <span className="w-5 shrink-0 select-none text-right text-muted">{n + 1}</span>
                ) : (
                  <span className={cn("mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border", on ? "border-accent bg-accent text-accent-fg" : "border-border")} aria-hidden>
                    {on && <Check className="h-3 w-3" />}
                  </span>
                )}
                <span className={cn("min-w-0 flex-1", lines && "whitespace-pre")}>{it.text}</span>
                {(state === "right" || state === "wrong") && <Mark ok={state === "right"} />}
                {state === "missed" && <span className="shrink-0 font-sans text-[11px] font-medium text-warning">Missed</span>}
              </button>
              {showWhy && <p className={cn("text-xs text-muted", lines ? "mb-1 ml-9 mt-0.5 rounded bg-surface p-2 font-sans" : "ml-9 mt-1")}>{it.why}</p>}
            </li>
          );
        })}
      </ul>
      {reveal && !reveal.answers && (
        <p className="text-xs text-muted" role="status">
          {found} of {applies} that apply are selected{picked.size > found ? `, and ${picked.size - found} selected ${picked.size - found === 1 ? "does" : "do"} not apply` : ""}.
        </p>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ form

const selectClass = "h-9 rounded-md border border-border bg-surface px-2 text-sm outline-none focus:border-accent disabled:opacity-70";

export function FormEditor({ part, value, onChange, locked, reveal }: EditorProps<FormPart, Record<string, string>>) {
  const set = (id: string, v: string) => {
    if (locked) return;
    const next = { ...value };
    if (v === "") delete next[id];
    else next[id] = v;
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {part.fields.map((f) => {
        const ok = reveal?.ok.get(f.id);
        const inputId = `pbq-field-${part.id}-${f.id}`;
        return (
          <div key={f.id} className={cn("rounded-lg border p-2.5 text-sm", tone(ok))}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              {reveal && ok !== undefined && <Mark ok={ok} />}
              <label htmlFor={inputId} className="min-w-0 flex-1 basis-56">
                <span className="font-medium">{f.label}</span>
                {f.detail && <span className="mt-0.5 block text-xs text-muted">{f.detail}</span>}
              </label>
              {f.type === "choice" ? (
                <select id={inputId} data-testid={inputId} value={value[f.id] ?? ""} disabled={locked} onChange={(e) => set(f.id, e.target.value)} className={cn(selectClass, "max-w-full")}>
                  <option value="">Choose…</option>
                  {f.options.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  {f.prefix && <span className="text-muted">{f.prefix}</span>}
                  <input
                    id={inputId}
                    data-testid={inputId}
                    inputMode="decimal"
                    autoComplete="off"
                    value={value[f.id] ?? ""}
                    disabled={locked}
                    maxLength={24}
                    onChange={(e) => set(f.id, e.target.value)}
                    className="h-9 w-32 rounded-md border border-border bg-surface px-2 text-right font-mono text-sm outline-none focus:border-accent disabled:opacity-70"
                  />
                  {f.unit && <span className="text-muted">{f.unit}</span>}
                </span>
              )}
            </div>
            {reveal?.answers && ok === false && (
              <p className="mt-1.5 text-xs">
                <span className="text-muted">Accepted:</span>{" "}
                {f.type === "choice"
                  ? f.accept.map((a) => f.options.find((o) => o.id === a)?.label).join(" or ")
                  : `${f.prefix ?? ""}${f.answer.toLocaleString("en-US")}${f.unit ? " " + f.unit : ""}`}
              </p>
            )}
            {reveal && (reveal.answers || ok) && <p className="mt-1 text-xs text-muted">{f.why}</p>}
          </div>
        );
      })}
    </div>
  );
}

// ------------------------------------------------------------------ firewall

function RuleTable({ part, rules }: { part: FirewallPart; rules: readonly FirewallRule[] }) {
  const object = (id: string) => (id === "any" ? "Any" : (part.objects.find((o) => o.id === id)?.label ?? id));
  const port = (p: FirewallRule["port"]) => (p === "any" ? "Any" : `${p} (${part.ports.find((x) => x.port === p)?.label ?? "port"})`);
  return (
    <ol className="space-y-1 font-mono text-xs">
      {rules.map((r, i) => (
        <li key={r.id} className="flex flex-wrap gap-x-2 rounded bg-surface px-2 py-1">
          <span className="text-muted">{i + 1}.</span>
          <span className={r.action === "allow" ? "text-success" : "text-danger"}>{r.action.toUpperCase()}</span>
          <span>{object(r.src)}</span>
          <span className="text-muted">to</span>
          <span>{object(r.dst)}</span>
          <span className="text-muted">port</span>
          <span>{port(r.port)}</span>
        </li>
      ))}
      <li className="px-2 py-1 text-muted">Then: deny everything else (implicit).</li>
    </ol>
  );
}

export function FirewallEditor({ part, value, onChange, locked, reveal }: EditorProps<FirewallPart, FirewallRule[]>) {
  const update = (i: number, patch: Partial<FirewallRule>) => !locked && onChange(value.map((r, k) => (k === i ? { ...r, ...patch } : r)));
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (locked || j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const remove = (i: number) => !locked && onChange(value.filter((_, k) => k !== i));
  const add = () => {
    if (locked || value.length >= part.maxRules) return;
    const used = new Set(value.map((r) => r.id));
    let n = 1;
    while (used.has(`new-${n}`)) n++;
    onChange([...value, { id: `new-${n}`, action: "deny", src: "any", dst: "any", port: "any" }]);
  };
  const tid = (i: number, what: string) => `pbq-fw-${part.id}-${i}-${what}`;

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-1.5 text-xs text-muted">
          Rules are checked from the top and the first match decides. Anything no rule matches is denied. {locked ? "" : `You can change, reorder, add or delete rules (up to ${part.maxRules}).`}
        </p>
        <ol className="space-y-2" aria-label="Firewall rules">
          {value.map((r, i) => (
            <li key={r.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-border p-2 text-sm" data-testid={`pbq-fw-${part.id}-rule`}>
              <span className="w-5 text-center font-mono text-xs text-muted">{i + 1}</span>
              <select aria-label={`Rule ${i + 1} action`} data-testid={tid(i, "action")} value={r.action} disabled={locked} onChange={(e) => update(i, { action: e.target.value as FirewallRule["action"] })} className={selectClass}>
                <option value="allow">Allow</option>
                <option value="deny">Deny</option>
              </select>
              <span className="text-xs text-muted">from</span>
              <select aria-label={`Rule ${i + 1} source`} data-testid={tid(i, "src")} value={r.src} disabled={locked} onChange={(e) => update(i, { src: e.target.value })} className={cn(selectClass, "min-w-0 flex-1 basis-[7.5rem]")}>
                <option value="any">Any</option>
                {part.objects.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
              <span className="text-xs text-muted">to</span>
              <select aria-label={`Rule ${i + 1} destination`} data-testid={tid(i, "dst")} value={r.dst} disabled={locked} onChange={(e) => update(i, { dst: e.target.value })} className={cn(selectClass, "min-w-0 flex-1 basis-[7.5rem]")}>
                <option value="any">Any</option>
                {part.objects.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
              <span className="text-xs text-muted">port</span>
              <select
                aria-label={`Rule ${i + 1} port`}
                data-testid={tid(i, "port")}
                value={String(r.port)}
                disabled={locked}
                onChange={(e) => update(i, { port: e.target.value === "any" ? "any" : Number(e.target.value) })}
                className={cn(selectClass, "min-w-0 flex-1 basis-[8.5rem]")}
              >
                <option value="any">Any</option>
                {part.ports.map((p) => (
                  <option key={p.port} value={p.port}>
                    {p.port} {p.label}
                  </option>
                ))}
              </select>
              {!locked && (
                <span className="ml-auto flex items-center">
                  <button type="button" aria-label={`Move rule ${i + 1} up`} data-testid={tid(i, "up")} onClick={() => move(i, -1)} disabled={i === 0} className="rounded p-1 text-muted hover:text-text disabled:opacity-30">
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button type="button" aria-label={`Move rule ${i + 1} down`} data-testid={tid(i, "down")} onClick={() => move(i, 1)} disabled={i === value.length - 1} className="rounded p-1 text-muted hover:text-text disabled:opacity-30">
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button type="button" aria-label={`Delete rule ${i + 1}`} data-testid={tid(i, "delete")} onClick={() => remove(i)} className="rounded p-1 text-muted hover:text-danger">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </span>
              )}
            </li>
          ))}
          {value.length === 0 && <li className="rounded-lg border border-dashed border-border p-3 text-sm text-muted">No rules: everything is denied.</li>}
        </ol>
        {!locked && (
          <Button variant="secondary" size="sm" className="mt-2" onClick={add} disabled={value.length >= part.maxRules} data-testid={`pbq-fw-${part.id}-add`}>
            <Plus className="h-4 w-4" /> Add rule
          </Button>
        )}
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Requirements</p>
        <ul className="mt-1.5 space-y-1.5">
          {part.tests.map((t) => {
            const ok = reveal?.ok.get(t.id);
            return (
              <li key={t.id} className={cn("rounded-lg border px-3 py-2 text-sm", tone(ok))} data-testid={`pbq-req-${part.id}-${t.id}`}>
                <div className="flex items-start gap-2">
                  {reveal && ok !== undefined && <span className="mt-0.5"><Mark ok={ok} /></span>}
                  <span>{t.label}</span>
                </div>
                {reveal && (reveal.answers || ok) && <p className="mt-1 text-xs text-muted">{t.why}</p>}
              </li>
            );
          })}
        </ul>
      </div>
      {reveal?.answers && (
        <div className="rounded-lg bg-surface-2 p-3">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">One rule table that meets every requirement</p>
          <RuleTable part={part} rules={part.solution} />
          <p className="mt-1.5 text-xs text-muted">Other tables that meet every requirement earn the same credit.</p>
        </div>
      )}
    </div>
  );
}
