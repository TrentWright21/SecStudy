"use client";
/**
 * Day 46 lab: risk arithmetic and risk treatment.
 * Part 1: work out SLE, ARO and ALE for three problems.
 * Part 2: choose a treatment for each line of a four-line risk register; lib/risk/exposure compares the options against the risk appetite.
 * Part 3 sorts scenarios by treatment. Part 4 sorts descriptions by term.
 * The company, the figures and the appetite are invented for the exercise.
 */
import { useState } from "react";
import { useFirstResults, useFirstTries } from "@/components/labs/lab-context";
import { cn, Button } from "@/components/ui";
import { ale, aroFromInterval, band, compare, score, sle, verdict, type AppetiteBreach, type Treatment } from "@/lib/risk/exposure";
import { APPETITE, MATH_PROBLEMS, REGISTER, TREATMENT_LABEL, type MathProblem, type RegisterRisk } from "@/lib/risk/scenarios";
import { Feedback, Sorter } from "./kit";

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
/** Trims floating-point noise from a rate such as 0.05 or 3.0000000000000004. */
const rate = (n: number) => String(Math.round(n * 1000) / 1000);
const parse = (s: string) => Number(s.replace(/[$,\s]/g, ""));

// ------------------------------------------------------------------ Part 1: arithmetic

function MathCard({ problem, n, onCheck }: { problem: MathProblem; n: number; onCheck: (id: string, right: number, total: number) => void }) {
  const [input, setInput] = useState({ sle: "", aro: "", ale: "" });
  const [checked, setChecked] = useState(false);
  const [shown, setShown] = useState(false);

  const single = sle(problem.assetValue, problem.exposureFactor);
  const perYear = aroFromInterval(problem.everyYears);
  const yearly = ale(single, perYear);
  const right = {
    sle: Math.abs(parse(input.sle) - single) < 0.5,
    aro: Math.abs(parse(input.aro) - perYear) < 0.005,
    ale: Math.abs(parse(input.ale) - yearly) < 0.5,
  };
  const allRight = right.sle && right.aro && right.ale;
  const filled = input.sle.trim() !== "" && input.aro.trim() !== "" && input.ale.trim() !== "";
  const aroWorking = problem.everyYears >= 1 ? `ARO = 1 ÷ ${problem.everyYears} = ${rate(perYear)}` : `ARO = ${rate(perYear)}, because it happens ${rate(perYear)} times a year`;

  const field = (key: "sle" | "aro" | "ale", label: string) => (
    <label className="block text-sm">
      {label}
      <input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={input[key]}
        onChange={(e) => {
          setInput((v) => ({ ...v, [key]: e.target.value }));
          setChecked(false);
        }}
        className={cn("mt-1 w-full rounded-md border bg-surface px-2 py-1", !checked ? "border-border" : right[key] ? "border-success/70" : "border-danger/70")}
      />
    </label>
  );

  return (
    <fieldset className="space-y-3 rounded-lg border border-border p-3">
      <legend className="px-1 text-sm font-semibold">Problem {n}</legend>
      <p className="text-sm">{problem.text}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {field("sle", "SLE ($)")}
        {field("aro", "ARO (times a year)")}
        {field("ale", "ALE ($ a year)")}
      </div>
      <Button
        variant="secondary"
        disabled={!filled}
        onClick={() => {
          setChecked(true);
          onCheck(problem.id, [right.sle, right.aro, right.ale].filter(Boolean).length, 3);
        }}
      >
        Check problem {n}
      </Button>
      {checked && !allRight && !shown && (
        <Button variant="ghost" onClick={() => setShown(true)}>
          Show the working for problem {n}
        </Button>
      )}
      {checked && (
        <Feedback
          ok={allRight}
          title={allRight ? "Correct" : "Not yet"}
          why={
            allRight || shown
              ? `SLE = ${usd(problem.assetValue)} × ${problem.exposureFactor} = ${usd(single)}. ${aroWorking}. ALE = ${usd(single)} × ${rate(perYear)} = ${usd(yearly)} a year.`
              : `Look again at ${[!right.sle && "SLE", !right.aro && "ARO", !right.ale && "ALE"].filter(Boolean).join(" and ")}. SLE is the asset value × the exposure factor, ARO is the number of times a year, and ALE is SLE × ARO.`
          }
        />
      )}
    </fieldset>
  );
}

function MathProblems() {
  // In a lab, each problem is graded the first time it is checked: one point for each of its three figures.
  const first = useFirstResults("risk-arithmetic", MATH_PROBLEMS.length, () =>
    MATH_PROBLEMS.map((p, i) => {
      const single = sle(p.assetValue, p.exposureFactor);
      const perYear = aroFromInterval(p.everyYears);
      return {
        text: `Problem ${i + 1}: ${p.text}`,
        answer: `SLE ${usd(single)}, ARO ${rate(perYear)}, ALE ${usd(ale(single, perYear))} a year`,
        why: `SLE = ${usd(p.assetValue)} × ${p.exposureFactor}. ${p.everyYears >= 1 ? `ARO = 1 ÷ ${p.everyYears}` : `ARO is the ${rate(perYear)} times a year it happens`}. ALE = SLE × ARO.`,
      };
    }),
  );
  return (
    <div className="grid gap-3">
      {MATH_PROBLEMS.map((p, i) => (
        <MathCard key={p.id} problem={p} n={i + 1} onCheck={first} />
      ))}
    </div>
  );
}

// ------------------------------------------------------------------ Part 2: the register

const BREACH: Record<AppetiteBreach, (o: { residualAle: number; residualSle: number }) => string> = {
  "ale-over": (o) => `the expected loss of ${usd(o.residualAle)} a year is above the ${usd(APPETITE.maxAle)} limit`,
  "single-loss-over": (o) => `a single loss of ${usd(o.residualSle)} is more than the ${usd(APPETITE.maxSingleLoss)} the company will absorb`,
  "non-compliant": () => "the company would still be in breach of its contract",
};

const VERDICT_LABEL = { best: "Best choice", costlier: "Allowed, but costs more", "outside-appetite": "Outside the appetite" } as const;

function RiskCard({ risk, pick, onPick }: { risk: RegisterRisk; pick: Treatment | undefined; onPick: (t: Treatment) => void }) {
  const single = sle(risk.assetValue, risk.exposureFactor);
  const yearly = ale(single, risk.aro);
  const qualitative = score(risk.likelihood, risk.impact);
  const { outcomes, best } = compare(risk, risk.options, APPETITE);
  const chosen = outcomes.find((o) => o.treatment === pick);
  const bestOutcome = outcomes.find((o) => o.treatment === best);

  let why = "";
  if (chosen) {
    const v = verdict(chosen, best);
    if (v === "best") why = `In all it costs ${usd(chosen.totalAnnual)} a year, the lowest of the options that stay inside the appetite.`;
    else if (v === "costlier" && bestOutcome) why = `It stays inside the appetite, but costs ${usd(chosen.totalAnnual)} a year in all, against ${usd(bestOutcome.totalAnnual)} for the best option.`;
    else why = `Not allowed: ${chosen.breaches.map((b) => BREACH[b](chosen)).join(", and ")}.`;
    why += ` ${risk.lesson}`;
  }

  return (
    <article className="space-y-3 rounded-lg border border-border p-3" aria-label={`${risk.id} ${risk.title}`}>
      <h5 className="text-sm font-semibold">
        {risk.id} {risk.title}
      </h5>
      <p className="text-sm">{risk.description}</p>
      <dl className="grid gap-x-3 gap-y-1 text-xs sm:grid-cols-[9rem_1fr]">
        <dt className="text-muted">Category</dt>
        <dd>{risk.category}</dd>
        <dt className="text-muted">Owner</dt>
        <dd>{risk.owner}</dd>
        <dt className="text-muted">Current mitigations</dt>
        <dd>{risk.currentMitigations}</dd>
        <dt className="text-muted">Qualitative score</dt>
        <dd>
          Likelihood {risk.likelihood} × impact {risk.impact} = {qualitative} ({band(qualitative)})
        </dd>
        <dt className="text-muted">Quantitative</dt>
        <dd>
          SLE {usd(risk.assetValue)} × {risk.exposureFactor} = {usd(single)}; ALE {usd(single)} × {rate(risk.aro)} = {usd(yearly)} a year
        </dd>
      </dl>
      <fieldset className="space-y-1">
        <legend className="text-xs font-semibold uppercase tracking-wide text-muted">Treatment for {risk.id}</legend>
        {risk.options.map((o) => (
          <label key={o.treatment} className={cn("flex items-start gap-2 rounded-md border px-2 py-1.5 text-sm", pick === o.treatment ? "border-accent bg-accent/10" : "border-transparent hover:bg-surface-2")}>
            <input type="radio" name={`risk-${risk.id}`} checked={pick === o.treatment} onChange={() => onPick(o.treatment)} className="mt-1" />
            <span>
              <b>{o.label}.</b> {o.note}
            </span>
          </label>
        ))}
      </fieldset>
      {chosen && (
        <div className="space-y-2" aria-live="polite">
          <Feedback ok={chosen.treatment === best} title={VERDICT_LABEL[verdict(chosen, best)]} why={why} />
          <ul className="space-y-1 text-xs" aria-label={`Options compared for ${risk.id}`}>
            {outcomes.map((o) => {
              const v = verdict(o, best);
              return (
                <li key={o.treatment} className={cn("rounded-md border px-2 py-1", v === "best" ? "border-success/60 bg-success/10" : v === "outside-appetite" ? "border-danger/50 bg-danger/5" : "border-border")}>
                  <b>{TREATMENT_LABEL[o.treatment]}:</b> costs {usd(o.annualCost)} a year, leaves {usd(o.residualAle)} a year expected and a largest single loss of {usd(o.residualSle)}. Total {usd(o.totalAnnual)} a year.{" "}
                  <i>{VERDICT_LABEL[v]}.</i>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </article>
  );
}

function Register() {
  const [picks, setPicks] = useState<Record<string, Treatment>>({});
  const treated = REGISTER.filter((r) => picks[r.id]);
  const results = REGISTER.map((r) => ({ risk: r, ...compare(r, r.options, APPETITE) }));
  const bestCount = results.filter((r) => picks[r.risk.id] !== undefined && picks[r.risk.id] === r.best).length;
  const inherent = REGISTER.reduce((sum, r) => sum + ale(sle(r.assetValue, r.exposureFactor), r.aro), 0);
  const chosen = results.map((r) => r.outcomes.find((o) => o.treatment === picks[r.risk.id]));
  const done = treated.length === REGISTER.length;
  const residual = chosen.reduce((sum, o) => sum + (o?.residualAle ?? 0), 0);
  const cost = chosen.reduce((sum, o) => sum + (o?.annualCost ?? 0), 0);
  const outside = chosen.filter((o) => o && !o.withinAppetite).length;
  // In a lab, the first treatment chosen for each risk is the one that is graded.
  const first = useFirstTries("risk-treatments", REGISTER.length, () =>
    results.map((r) => ({ text: `${r.risk.id} ${r.risk.title}: ${r.risk.description}`, answer: r.best ? TREATMENT_LABEL[r.best] : "None", why: r.risk.lesson })),
  );

  return (
    <div className="space-y-4">
      <p className="rounded-lg bg-surface-2 p-3 text-sm">
        <b>Risk appetite, set by the board of Pinecrest Timber (fictional).</b> No single risk may carry an expected loss above {usd(APPETITE.maxAle)} a year. The company will not absorb a single loss above {usd(APPETITE.maxSingleLoss)}{" "}
        itself. It will not knowingly stay in breach of a law, regulation or contract.
      </p>
      <div className="grid gap-3 lg:grid-cols-2">
        {REGISTER.map((r) => (
          <RiskCard key={r.id} risk={r} pick={picks[r.id]} 
            onPick={(t) => {
              setPicks((p) => ({ ...p, [r.id]: t }));
              first(r.id, t === results.find((x) => x.risk.id === r.id)?.best);
            }}
          />
        ))}
      </div>
      <p className={cn("rounded-lg border p-3 text-sm font-medium", done && bestCount === REGISTER.length ? "border-success/50" : "border-border")} data-testid="risk-summary" aria-live="polite">
        {!done
          ? `${treated.length} of ${REGISTER.length} risks treated.`
          : `${bestCount} of ${REGISTER.length} best choices. Expected loss falls from ${usd(inherent)} to ${usd(residual)} a year, for ${usd(cost)} a year in treatment costs. ${
              outside === 0 ? "Every risk is now inside the appetite." : `${outside} ${outside === 1 ? "risk is" : "risks are"} still outside the appetite.`
            }`}
      </p>
    </div>
  );
}

// ------------------------------------------------------------------ component

export function RiskTreatmentLab() {
  return (
    <div className="space-y-8">
      <section className="space-y-4" aria-label="Risk arithmetic">
        <h4 className="text-sm font-semibold">Part 1: SLE, ARO and ALE</h4>
        <p className="text-sm text-muted">
          SLE = asset value × exposure factor. ARO = how many times a year the event is expected. ALE = SLE × ARO. Work each one out, then check.
        </p>
        <MathProblems />
      </section>
      <section className="space-y-4" aria-label="Treat the risk register">
        <h4 className="text-sm font-semibold">Part 2: choose a treatment for each risk in the register</h4>
        <Register />
      </section>
      <section className="space-y-4" aria-label="Name the treatment">
        <h4 className="text-sm font-semibold">Part 3: which treatment is being described?</h4>
        <Sorter task="treatment-names"
          prompt="Which risk treatment is this?"
          buckets={["Accept", "Mitigate", "Transfer", "Avoid"]}
          items={[
            {
              text: "A clinic buys cyber insurance to cover the cost of a data breach.",
              answer: 2,
              why: "Insurance shares the financial consequences with another party. The clinic is still accountable for its patients' data.",
            },
            {
              text: "After a security review, a bank decides not to launch a payment feature it cannot secure.",
              answer: 3,
              why: "Not doing the risky thing removes the risk altogether, at the price of the opportunity.",
            },
            {
              text: "A firm adds multifactor authentication to its remote access service.",
              answer: 1,
              why: "A control that makes the event less likely or less damaging is mitigation. Some risk remains.",
            },
            {
              text: "The owner of a low-rated risk signs it off with no further action and sets a review date twelve months ahead.",
              answer: 0,
              why: "A documented, approved decision to live with a risk that is inside the appetite. It stays in the register and is reviewed.",
            },
            {
              text: "A manufacturer segments its network so that an infection in the office cannot reach the production line.",
              answer: 1,
              why: "Segmentation limits the damage. Reducing impact is mitigation just as much as reducing likelihood.",
            },
            {
              text: "A retailer's contract makes its payment processor liable for the cost of any card data breach in the processor's systems.",
              answer: 2,
              why: "A contract can move financial liability to a supplier. It does not move the damage to the retailer's reputation.",
            },
            {
              text: "Fixing a flaw in a visitor kiosk would cost more than any loss it could cause, so management records the risk and leaves it.",
              answer: 0,
              why: "When treatment costs more than the risk and the risk is inside the appetite, accepting it is the rational choice.",
            },
            {
              text: "A company retires a server that can no longer be patched and moves its one remaining job to a supported system.",
              answer: 3,
              why: "The source of the risk is removed, so the risk no longer exists.",
            },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Name the term">
        <h4 className="text-sm font-semibold">Part 4: which term is being described?</h4>
        <Sorter task="risk-terms"
          prompt="Which risk term is this?"
          buckets={["Risk appetite", "Residual risk", "Business impact analysis", "Risk register", "Risk owner", "Qualitative analysis", "Quantitative analysis", "Exposure factor"]}
          items={[
            {
              text: "A workshop rates each risk as low, medium or high for likelihood and for impact.",
              answer: 5,
              why: "Descriptive ratings instead of measured numbers. Quick and easy to explain, but two assessors can disagree.",
            },
            {
              text: "After encryption is rolled out, a lost laptop still costs $1,000 for the hardware.",
              answer: 1,
              why: "Residual risk is what remains after the treatment has been applied.",
            },
            {
              text: "A fire would destroy a quarter of the server room's value.",
              answer: 7,
              why: "The exposure factor is the fraction of an asset's value lost in one occurrence: here 0.25.",
            },
            {
              text: "The board states that the company will not carry any single risk expected to cost more than $20,000 a year.",
              answer: 0,
              why: "Risk appetite is the amount and type of risk the organization is willing to take in pursuit of its objectives. Senior management sets it.",
            },
            {
              text: "A table listing each risk with its description, category, likelihood, impact, response, owner and status.",
              answer: 3,
              why: "The risk register is the record of what is known about each risk over time, and the tool for communicating it.",
            },
            {
              text: "An analyst multiplies a $180,000 single loss by a yearly rate of 0.25 to get $45,000 a year.",
              answer: 6,
              why: "Numbers with real-world meaning, here money and frequency. It supports cost-benefit decisions but depends on the estimates fed in.",
            },
            {
              text: "A study finds that order processing can be down for four hours before the company starts losing customers.",
              answer: 2,
              why: "A business impact analysis identifies the critical processes and what their loss would cost over time.",
            },
            {
              text: "The finance director is accountable for deciding what is done about the card data risk and for keeping it under review.",
              answer: 4,
              why: "Every risk in the register needs one accountable owner with the authority to decide on its treatment.",
            },
          ]}
        />
      </section>
    </div>
  );
}
