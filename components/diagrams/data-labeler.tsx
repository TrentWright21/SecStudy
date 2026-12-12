"use client";
/**
 * Day 27: label data with its state and the protection that fits that state,
 * sort data into an example classification scheme, and clean up privilege creep.
 */
import { useState } from "react";
import { Button, cn } from "@/components/ui";
import { Feedback, Sorter } from "./kit";
import { useFirstTries, useLabTask } from "@/components/labs/lab-context";

const STATES = ["At rest", "In transit", "In use"] as const;

interface DataItem {
  text: string;
  state: number;
  protections: string[];
  answer: number;
  why: string;
}

const ITEMS: DataItem[] = [
  {
    text: "Customer records stored on a laptop's disk while it's in a bag at the airport",
    state: 0,
    protections: ["Full-disk encryption", "TLS", "Screen privacy filter"],
    answer: 0,
    why: "Stored data is at rest. Full-disk encryption protects it if the laptop is lost or stolen.",
  },
  {
    text: "A payroll file being uploaded from HR to the payroll processor",
    state: 1,
    protections: ["Full-disk encryption on the HR PC", "An encrypted channel such as TLS or SFTP", "Database masking"],
    answer: 1,
    why: "Moving data is in transit. Encrypt the channel so it can't be read or altered on the way.",
  },
  {
    text: "Patient details decrypted in memory while a clinician views them on screen",
    state: 2,
    protections: ["Disk encryption", "Access control, least privilege and session timeouts on the application, plus endpoint protection", "Encrypting the network link"],
    answer: 1,
    why: "Data being processed is in use and must be decrypted to be used. Protect it by limiting who can open it, locking idle sessions and protecting the endpoint (and, where available, hardware-based secure enclaves).",
  },
  {
    text: "Nightly database backups written to object storage",
    state: 0,
    protections: ["Encryption at rest with keys stored separately from the backups", "A VPN for the users", "A screen lock"],
    answer: 0,
    why: "Backups are data at rest. Encrypt them and keep the keys apart, so a copy of the storage alone reveals nothing.",
  },
  {
    text: "Card numbers sent from a web store to the payment processor's API",
    state: 1,
    protections: ["TLS with certificate validation", "Full-disk encryption on the web server", "A clean-desk policy"],
    answer: 0,
    why: "API calls carry data in transit. TLS with proper certificate checks stops eavesdropping and tampering.",
  },
];

interface Grant {
  name: string;
  keep: boolean;
  why: string;
}

const GRANTS: Grant[] = [
  { name: "Email and calendar", keep: true, why: "Everyone needs these in any role." },
  { name: "Marketing campaign tool (editor)", keep: true, why: "Her new marketing job needs this." },
  { name: "Accounts payable system (approve invoices)", keep: false, why: "Left over from finance. Approval rights she no longer needs are a fraud and misuse risk." },
  { name: "Finance shared drive (read/write)", keep: false, why: "Old-role access. Remove it, or she can still read and change finance files." },
  { name: "Brand assets library (read)", keep: true, why: "Needed for marketing work." },
  { name: "Local administrator on her laptop (granted for one software install last year)", keep: false, why: "A temporary exception that was never removed. Admin rights let malware do far more damage." },
];

export function DataLabeler() {
  const [states, setStates] = useState<(number | null)[]>(ITEMS.map(() => null));
  const [prots, setProts] = useState<(number | null)[]>(ITEMS.map(() => null));
  const [removed, setRemoved] = useState<boolean[]>(GRANTS.map(() => false));
  const [reviewed, setReviewed] = useState(false);

  const creepRight = GRANTS.filter((g, i) => removed[i] === !g.keep).length;
  // In a lab: the first state and the first protection chosen for each item are graded, and the permission review when it is first checked.
  const firstPick = useFirstTries("data-states", ITEMS.length * 2, () => ITEMS.map((it) => ({ text: it.text, answer: `${STATES[it.state]}; ${it.protections[it.answer]}`, why: it.why })));
  const reportCreep = useLabTask("privilege-creep", () => GRANTS.map((g) => ({ text: g.name, answer: g.keep ? "Keep" : "Remove", why: g.why })));

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h4 className="font-semibold">Part 1: name the data state, then pick the protection that fits it</h4>
        {ITEMS.map((it, i) => {
          const s = states[i];
          const p = prots[i];
          return (
            <div key={it.text} className="space-y-2 rounded-md border border-border p-3">
              <p className="text-sm font-medium">{it.text}</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Data state">
                {STATES.map((st, si) => (
                  <Button
                    key={st}
                    variant="secondary"
                    aria-pressed={s === si}
                    className={cn(s === si && (si === it.state ? "border-success" : "border-danger"))}
                    onClick={() => {
                      setStates((prev) => prev.map((x, j) => (j === i ? si : x)));
                      firstPick(`state-${i}`, si === it.state);
                    }}
                  >
                    {st}
                  </Button>
                ))}
              </div>
              {s !== null && (
                <>
                  {s !== it.state && <Feedback ok={false} title={`It's ${STATES[it.state].toLowerCase()}`} why="Look at what is happening to the data right now: stored, moving, or being processed." />}
                  <div className="grid gap-2" role="group" aria-label="Protection">
                    {it.protections.map((o, oi) => (
                      <Button
                        key={o}
                        variant="secondary"
                        aria-pressed={p === oi}
                        className={cn("h-auto justify-start whitespace-normal py-2 text-left", p === oi && (oi === it.answer ? "border-success" : "border-danger"))}
                        onClick={() => {
                          setProts((prev) => prev.map((x, j) => (j === i ? oi : x)));
                          firstPick(`protection-${i}`, oi === it.answer);
                        }}
                      >
                        {o}
                      </Button>
                    ))}
                  </div>
                  {p !== null && <Feedback ok={p === it.answer} title={p === it.answer ? "Right protection" : "Doesn't fit this state"} why={it.why} />}
                </>
              )}
            </div>
          );
        })}
      </section>

      <Sorter task="data-labels"
        prompt="Part 2: Willowcreek Analytics (fictional) uses four labels. Which one fits each item? Organizations define their own schemes; this is one example."
        buckets={["Public", "Confidential", "Restricted", "Critical"]}
        items={[
          { text: "Published press release", answer: 0, why: "Meant for anyone; disclosure causes no harm." },
          { text: "Internal project plan for a client engagement", answer: 1, why: "For employees with a business need; disclosure would cause some harm." },
          { text: "Customer social security numbers and bank details", answer: 2, why: "Highly sensitive personal data, limited to a few named roles, with legal consequences if exposed." },
          { text: "The encryption key escrow and domain admin recovery codes", answer: 3, why: "Loss or exposure would stop or compromise the whole business. Critical labels are about how essential data is to operations." },
          { text: "Job adverts on the careers page", answer: 0, why: "Publicly posted by design." },
          { text: "Employee salary bands", answer: 1, why: "Internal and sensitive, but not as tightly limited as regulated personal data in this scheme." },
        ]}
      />

      <section className="space-y-3">
        <h4 className="font-semibold">Part 3: fix privilege creep</h4>
        <p className="text-sm text-muted">
          Rosa moved from finance to marketing three months ago. These are her current permissions. Mark each one to remove, then review.
        </p>
        <ul className="space-y-2">
          {GRANTS.map((g, i) => (
            <li key={g.name} className="space-y-1 rounded-md border border-border p-3">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={removed[i]}
                  onChange={(e) => setRemoved((prev) => prev.map((x, j) => (j === i ? e.target.checked : x)))}
                />
                <span>Remove: {g.name}</span>
              </label>
              {reviewed && <Feedback ok={removed[i] === !g.keep} title={g.keep ? "Keep" : "Remove"} why={g.why} />}
            </li>
          ))}
        </ul>
        <Button
          onClick={() => {
            setReviewed(true);
            reportCreep({ right: creepRight, total: GRANTS.length });
          }}
        >
          Review my changes
        </Button>
        {reviewed && (
          <p className="text-sm font-medium" role="status">
            {creepRight} of {GRANTS.length} permissions handled correctly.
          </p>
        )}
      </section>
    </div>
  );
}
