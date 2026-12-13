"use client";
import { useState, type CSSProperties } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { Button, cn } from "@/components/ui";
import { useLabTask } from "@/components/labs/lab-context";

type Goal = "C" | "I" | "A";
const GOALS: Record<Goal, { name: string; color: string; question: string; controls: string }> = {
  C: { name: "Confidentiality", color: "#60a5fa", question: "Can unauthorized people see it?", controls: "Encryption, access control, classification, masking" },
  I: { name: "Integrity", color: "#34d399", question: "Was it changed improperly?", controls: "Hashing, digital signatures, FIM, version control" },
  A: { name: "Availability", color: "#fbbf24", question: "Can authorized people use it when needed?", controls: "Redundancy, backups, load balancing, DDoS protection" },
};

const SCENARIOS: { text: string; answer: Goal[]; why: string }[] = [
  { text: "A misconfigured storage bucket lets anyone on the internet download customer invoices.", answer: ["C"], why: "Data was disclosed to people without authorization." },
  { text: "An attacker edits a CI pipeline file so builds silently include a backdoor.", answer: ["I"], why: "The build definition was modified without authorization." },
  { text: "A DDoS attack floods the login API until legitimate users time out.", answer: ["A"], why: "Authorized users can no longer use the service." },
  { text: "A disgruntled admin deletes the only copy of the production database.", answer: ["I", "A"], why: "Destruction is an integrity failure (NIST includes destruction), and the data is no longer available." },
  { text: "Someone photographs a whiteboard showing VPN credentials through an office window.", answer: ["C"], why: "Sensitive information was disclosed." },
  { text: "A bank transfer amount is changed from $500 to $5,000 in transit.", answer: ["I"], why: "Data was modified in transit; TLS or message signing would detect this." },
  { text: "A power outage takes down the data center, and no generator is installed.", answer: ["A"], why: "Systems are unreachable; UPS and generators protect availability." },
  { text: "Ransomware encrypts file shares after first copying them to the attacker's server.", answer: ["C", "A"], why: "Exfiltration breaches confidentiality; encryption of the files removes availability." },
];

export function CiaTriadClassifier() {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<Goal[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const report = useLabTask("cia-classify", () => SCENARIOS.map((x) => ({ text: x.text, answer: x.answer.map((g) => GOALS[g].name).join(" + "), why: x.why })));
  const s = SCENARIOS[i];
  const done = i >= SCENARIOS.length;
  const correct = !done && revealed && picked.length === s.answer.length && picked.every((g) => s.answer.includes(g));

  const toggle = (g: Goal) => !revealed && setPicked((p) => (p.includes(g) ? p.filter((x) => x !== g) : [...p, g]));
  const check = () => {
    setRevealed(true);
    const ok = picked.length === s.answer.length && picked.every((g) => s.answer.includes(g));
    const next = { right: score.right + (ok ? 1 : 0), total: score.total + 1 };
    setScore(next);
    if (next.total === SCENARIOS.length) report(next);
  };
  const nextOne = () => {
    setI((x) => x + 1);
    setPicked([]);
    setRevealed(false);
  };

  // Triangle vertices
  const pts: Record<Goal, [number, number]> = { C: [150, 22], I: [30, 222], A: [270, 222] };
  const lit = (g: Goal) => picked.includes(g) || (revealed && s?.answer.includes(g));

  return (
    <div className="grid gap-6 md:grid-cols-[300px_1fr]">
      <svg viewBox="0 0 300 250" className="mx-auto w-full max-w-[300px]" role="img" aria-label="CIA triad with confidentiality at the top, integrity bottom left, availability bottom right">
        <polygon points="150,22 30,222 270,222" fill="var(--surface-2)" stroke="var(--border)" strokeWidth="2" />
        <text x="150" y="150" textAnchor="middle" fill="var(--muted)" fontSize="13">Information</text>
        {(Object.keys(pts) as Goal[]).map((g) => {
          const [x, y] = pts[g];
          const on = !done && lit(g);
          return (
            <g key={g} onClick={() => toggle(g)} className="cursor-pointer">
              <circle cx={x} cy={y} r={on ? 24 : 20} fill={on ? GOALS[g].color : "var(--surface)"} stroke={GOALS[g].color} strokeWidth="2.5" className="transition-all duration-200" />
              <text x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="600" fill={on ? "#0b0d12" : GOALS[g].color}>
                {g}
              </text>
            </g>
          );
        })}
      </svg>

      <div>
        {done ? (
          <div className="space-y-3">
            <p className="text-lg font-semibold">
              {score.right} of {score.total} correct
            </p>
            <p className="text-sm text-muted">
              The habit to keep: before choosing a control, name the goal at risk. Encryption answers a confidentiality problem, not an availability one.
            </p>
            <Button variant="secondary" onClick={() => { setI(0); setScore({ right: 0, total: 0 }); setPicked([]); setRevealed(false); }}>
              <RotateCcw className="h-4 w-4" /> Try again
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-muted">
              Scenario {i + 1} of {SCENARIOS.length} · Select every goal that is violated
            </p>
            <p className="text-[15px] font-medium">{s.text}</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Security goals">
              {(Object.keys(GOALS) as Goal[]).map((g) => (
                <button
                  key={g}
                  onClick={() => toggle(g)}
                  aria-pressed={picked.includes(g)}
                  disabled={revealed}
                  className={cn("rounded-lg border px-3 py-2 text-left text-sm transition-colors", picked.includes(g) ? "bg-surface-2" : "hover:bg-surface-2")}
                  style={{ borderColor: picked.includes(g) ? GOALS[g].color : "var(--border)" }}
                >
                  <span className="tone-text block font-medium" style={{ "--tone": GOALS[g].color } as CSSProperties}>{GOALS[g].name}</span>
                  <span className="block text-xs text-muted">{GOALS[g].question}</span>
                </button>
              ))}
            </div>
            {revealed ? (
              <div className={cn("rounded-lg border p-3 text-sm", correct ? "border-success/40 bg-success/10" : "border-danger/40 bg-danger/10")} role="status">
                <p className="flex items-center gap-1.5 font-medium">
                  {correct ? <Check className="h-4 w-4 text-success" /> : <X className="h-4 w-4 text-danger" />}
                  {correct ? "Correct" : `Answer: ${s.answer.map((g) => GOALS[g].name).join(" + ")}`}
                </p>
                <p className="mt-1 text-muted">{s.why}</p>
                <p className="mt-1 text-xs text-muted">Typical controls: {s.answer.map((g) => GOALS[g].controls).join(" / ")}</p>
                <Button size="sm" className="mt-3" onClick={nextOne}>Next scenario</Button>
              </div>
            ) : (
              <Button onClick={check} disabled={!picked.length}>Check</Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
