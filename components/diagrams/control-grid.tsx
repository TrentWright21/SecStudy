"use client";
import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { Button, cn } from "@/components/ui";
import { useLabTask } from "@/components/labs/lab-context";

/** Category and type names exactly as worded in the SY0-801 objectives (1.1). */
const CATEGORIES = ["Technical", "Managerial", "Operational", "Physical"] as const;
const TYPES = ["Preventive", "Deterring", "Detective", "Corrective", "Compensating", "Directive"] as const;
type Category = (typeof CATEGORIES)[number];
type Type = (typeof TYPES)[number];

const CAT_HINT: Record<Category, string> = {
  Technical: "implemented by systems (also called logical)",
  Managerial: "policy, planning and risk decisions (administrative)",
  Operational: "procedures carried out by people",
  Physical: "tangible barriers and the environment",
};

const ITEMS: { text: string; cat: Category; type: Type; why: string }[] = [
  { text: "A firewall rule blocks inbound SMB from the internet.", cat: "Technical", type: "Preventive", why: "A system enforces it, and it stops the traffic before harm occurs." },
  { text: "An acceptable use policy says staff must not install unapproved software.", cat: "Managerial", type: "Directive", why: "It is a policy decision that tells people what to do; it does not technically stop anything." },
  { text: "A badge-operated door keeps visitors out of the server room.", cat: "Physical", type: "Preventive", why: "A physical barrier that stops entry." },
  { text: "A sign at the fence reads 'Area under 24-hour video surveillance'.", cat: "Physical", type: "Deterring", why: "It discourages an attacker from trying but cannot stop or detect anything by itself." },
  { text: "An IDS raises an alert when it sees a port scan.", cat: "Technical", type: "Detective", why: "A system identifies the activity after it starts; it does not block it." },
  { text: "The SOC analyst reviews firewall logs every morning using a written checklist.", cat: "Operational", type: "Detective", why: "A procedure performed by people that finds problems." },
  { text: "Endpoint protection quarantines a malicious file it just found.", cat: "Technical", type: "Corrective", why: "It acts after detection to remove the problem and restore a safe state." },
  { text: "The on-call team follows the ransomware playbook to restore servers from backup.", cat: "Operational", type: "Corrective", why: "People execute a procedure that recovers from the incident." },
  { text: "A legacy server that cannot be patched is moved to an isolated VLAN with strict ACLs.", cat: "Technical", type: "Compensating", why: "The preferred control (patching) is not possible, so an alternative technical control reduces the same risk." },
  { text: "A sprinkler system activates when smoke and heat are detected.", cat: "Physical", type: "Corrective", why: "It limits damage after a fire has started." },
  { text: "Management approves a risk register entry requiring quarterly access reviews.", cat: "Managerial", type: "Directive", why: "A management decision that directs what must be done." },
  { text: "A login banner warns that unauthorized access will be prosecuted.", cat: "Technical", type: "Deterring", why: "Delivered by a system, and its purpose is to discourage misuse rather than block it." },
];

export function ControlGrid() {
  const [i, setI] = useState(0);
  const [cat, setCat] = useState<Category | null>(null);
  const [type, setType] = useState<Type | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const report = useLabTask("control-grid", () => ITEMS.map((x) => ({ text: x.text, answer: `${x.cat} / ${x.type}`, why: x.why })));
  const done = i >= ITEMS.length;
  const item = ITEMS[i];

  const check = () => {
    if (!cat || !type) return;
    setRevealed(true);
    const after = { right: score.right + (cat === item.cat && type === item.type ? 1 : 0), total: score.total + 1 };
    setScore(after);
    if (after.total === ITEMS.length) report(after);
  };
  const next = () => {
    setI((x) => x + 1);
    setCat(null);
    setType(null);
    setRevealed(false);
  };
  const restart = () => {
    setI(0);
    setCat(null);
    setType(null);
    setRevealed(false);
    setScore({ right: 0, total: 0 });
  };

  if (done) {
    const pct = Math.round((score.right / score.total) * 100);
    return (
      <div className="rounded-lg border border-border p-6 text-center" role="status">
        <p className="text-lg font-semibold">
          {score.right} of {score.total} fully correct ({pct}%)
        </p>
        <p className="mt-1 text-sm text-muted">{pct >= 80 ? "You met the 80% target for today." : "Today's target is 80%. Run it again after rereading the categories and types."}</p>
        <Button variant="secondary" className="mt-4" onClick={restart}>
          <RotateCcw className="h-4 w-4" /> Start over
        </Button>
      </div>
    );
  }

  const pill = (on: boolean, ok: boolean | null) =>
    cn(
      "rounded-md border px-2.5 py-1.5 text-left text-sm transition-colors",
      ok === true && "border-success/60 bg-success/15",
      ok === false && "border-danger/60 bg-danger/10",
      ok === null && (on ? "border-accent bg-accent/15" : "border-border hover:bg-surface-2"),
    );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-muted">
        <span>
          Control {i + 1} of {ITEMS.length}
        </span>
        <span>
          Score {score.right}/{score.total}
        </span>
      </div>
      <p className="rounded-lg bg-surface-2 p-4 text-sm font-medium">{item.text}</p>

      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Category: who or what implements it?</legend>
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Control category">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              role="radio"
              aria-checked={cat === c}
              disabled={revealed}
              onClick={() => setCat(c)}
              className={pill(cat === c, revealed ? (c === item.cat ? true : cat === c ? false : null) : null)}
            >
              <span className="font-medium">{c}</span> <span className="text-xs text-muted">· {CAT_HINT[c]}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Type: what does it do?</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Control type">
          {TYPES.map((t) => (
            <button
              key={t}
              role="radio"
              aria-checked={type === t}
              disabled={revealed}
              onClick={() => setType(t)}
              className={pill(type === t, revealed ? (t === item.type ? true : type === t ? false : null) : null)}
            >
              {t}
            </button>
          ))}
        </div>
      </fieldset>

      {revealed ? (
        <div className="space-y-3">
          <p className="flex items-start gap-2 text-sm" role="status">
            {cat === item.cat && type === item.type ? (
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
            ) : (
              <X className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden />
            )}
            <span>
              <b>
                {item.cat} / {item.type}.
              </b>{" "}
              {item.why}
            </span>
          </p>
          <Button onClick={next}>{i + 1 === ITEMS.length ? "See score" : "Next control"}</Button>
        </div>
      ) : (
        <Button onClick={check} disabled={!cat || !type}>
          Check
        </Button>
      )}
    </div>
  );
}
