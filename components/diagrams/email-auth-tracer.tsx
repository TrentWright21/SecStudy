"use client";
/**
 * Day 34: trace an email through SPF, DKIM and DMARC. Predict the outcome,
 * then see each check evaluated by lib/email/auth.ts. All domains are
 * fictional (.example) and all addresses are from documentation ranges.
 */
import { useState, type ReactNode } from "react";
import { Button, cn } from "@/components/ui";
import { evaluateEmail, type Disposition, type DnsRecords, type EmailMessage } from "@/lib/email/auth";
import { Feedback, Sorter } from "./kit";
import { useFirstTries } from "@/components/labs/lab-context";

const DNS: DnsRecords = {
  spf: {
    "lakeside.example": ["192.0.2.10"],
    "mailer.example": ["198.51.100.20"],
    "evil.example": ["203.0.113.99"],
    "lakeslde.example": ["203.0.113.77"],
  },
  dmarc: { "lakeside.example": "reject", "copperline.example": "none", "lakeslde.example": "reject" },
};

interface Scenario {
  name: string;
  story: string;
  fromAddress: string;
  msg: EmailMessage;
  lesson: string;
}

const SCENARIOS: Scenario[] = [
  {
    name: "Invoice from the company's own server",
    story: "Lakeside Outfitters sends an invoice from its own mail server.",
    fromAddress: "billing@lakeside.example",
    msg: { headerFrom: "lakeside.example", mailFrom: "lakeside.example", sendingIp: "192.0.2.10", dkim: { d: "lakeside.example", valid: true } },
    lesson: "The normal case: the sending server is authorized (SPF), the signature is valid (DKIM), and both name the same domain the reader sees.",
  },
  {
    name: "Newsletter through a marketing service",
    story: "Lakeside sends its newsletter through an outside mailing service, which uses its own bounce address but signs with Lakeside's DKIM key.",
    fromAddress: "news@lakeside.example",
    msg: { headerFrom: "lakeside.example", mailFrom: "mailer.example", sendingIp: "198.51.100.20", dkim: { d: "lakeside.example", valid: true } },
    lesson: "SPF passes, but for the mailing service's domain, so it isn't aligned. DMARC still passes because the aligned DKIM signature is valid. Only one of the two needs to pass and align.",
  },
  {
    name: "Spoofed chief executive",
    story: "An attacker sends 'urgent payment' mail showing the CEO's Lakeside address, from the attacker's own server and domain.",
    fromAddress: "ceo@lakeside.example",
    msg: { headerFrom: "lakeside.example", mailFrom: "evil.example", sendingIp: "203.0.113.99", dkim: { d: "evil.example", valid: true } },
    lesson: "The attacker's own SPF and DKIM both pass, for the attacker's domain. That is why SPF and DKIM alone don't stop spoofing. DMARC requires alignment with the visible From domain, finds none, and Lakeside's policy says reject.",
  },
  {
    name: "Forwarded message",
    story: "A customer's old mailbox automatically forwards Lakeside's invoice to their new provider.",
    fromAddress: "billing@lakeside.example",
    msg: { headerFrom: "lakeside.example", mailFrom: "lakeside.example", sendingIp: "203.0.113.50", dkim: { d: "lakeside.example", valid: true } },
    lesson: "Forwarding breaks SPF, because the forwarder's server isn't on Lakeside's list. The DKIM signature travels with the message and still verifies, so DMARC passes.",
  },
  {
    name: "Lookalike domain",
    story: "An attacker registers lakeslde.example (an L in place of the I), sets up SPF, DKIM and DMARC for it properly, and sends invoices.",
    fromAddress: "billing@lakeslde.example",
    msg: { headerFrom: "lakeslde.example", mailFrom: "lakeslde.example", sendingIp: "203.0.113.77", dkim: { d: "lakeslde.example", valid: true } },
    lesson: "Everything passes, because the attacker really does control the lookalike domain. Email authentication proves which domain sent a message, not that the domain is trustworthy. Lookalike detection, link and attachment filtering and user awareness cover this gap.",
  },
  {
    name: "Spoof of a domain that only monitors",
    story: "An attacker spoofs Copperline Freight's HR address. Copperline's DMARC record says p=none.",
    fromAddress: "hr@copperline.example",
    msg: { headerFrom: "copperline.example", mailFrom: "evil.example", sendingIp: "203.0.113.99", dkim: null },
    lesson: "DMARC fails, but p=none asks receivers to take no action; it only produces reports. Copperline gets visibility, not protection, until it moves to quarantine or reject.",
  },
];

const OPTIONS: Disposition[] = ["deliver", "quarantine", "reject"];
const LABEL: Record<Disposition, string> = { deliver: "Deliver", quarantine: "Quarantine", reject: "Reject" };

function Pill({ ok, children }: { ok: boolean | null; children: ReactNode }) {
  return (
    <span className={cn("rounded px-1.5 py-0.5 text-xs font-semibold uppercase", ok === null ? "bg-surface-2 text-muted" : ok ? "bg-success/20 text-success" : "bg-danger/20 text-danger")}>
      {children}
    </span>
  );
}

export function EmailAuthTracer() {
  const [si, setSi] = useState(0);
  const [guess, setGuess] = useState<Disposition | null>(null);
  const s = SCENARIOS[si];
  const v = evaluateEmail(s.msg, DNS);
  const spfRecord = DNS.spf[s.msg.mailFrom];
  // In a lab, the first prediction for each message is the one that is graded.
  const first = useFirstTries("email-trace", SCENARIOS.length, () =>
    SCENARIOS.map((sc, i) => ({ text: `${i + 1}. ${sc.name}: ${sc.story}`, answer: LABEL[evaluateEmail(sc.msg, DNS).disposition], why: sc.lesson })),
  );

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Scenario">
          {SCENARIOS.map((sc, i) => (
            <Button
              key={sc.name}
              size="sm"
              variant={i === si ? "primary" : "secondary"}
              aria-pressed={i === si}
              onClick={() => {
                setSi(i);
                setGuess(null);
              }}
            >
              {i + 1}. {sc.name}
            </Button>
          ))}
        </div>
        <p className="text-sm">{s.story}</p>
        <dl className="grid gap-1 rounded-md border border-border bg-surface-2 p-3 font-mono text-xs sm:grid-cols-[11rem_1fr]">
          <dt className="text-muted">From (what the reader sees)</dt>
          <dd>{s.fromAddress}</dd>
          <dt className="text-muted">MAIL FROM (envelope)</dt>
          <dd>bounce@{s.msg.mailFrom}</dd>
          <dt className="text-muted">Sending server IP</dt>
          <dd>{s.msg.sendingIp}</dd>
          <dt className="text-muted">DKIM-Signature</dt>
          <dd>{s.msg.dkim ? `d=${s.msg.dkim.d}; s=mail2026; signature ${s.msg.dkim.valid ? "verifies" : "does not verify"}` : "(none)"}</dd>
          <dt className="text-muted">SPF record for {s.msg.mailFrom}</dt>
          <dd>{spfRecord ? `v=spf1 ip4:${spfRecord.join(" ip4:")} -all` : "(none published)"}</dd>
          <dt className="text-muted">DMARC record for {s.msg.headerFrom}</dt>
          <dd>{v.policy ? `v=DMARC1; p=${v.policy}` : "(none published)"}</dd>
        </dl>
        <div className="space-y-2">
          <p className="text-sm font-medium">What should the receiving mail server do with this message?</p>
          <div className="flex flex-wrap gap-2">
            {OPTIONS.map((o) => (
              <Button key={o} variant="secondary" aria-pressed={guess === o} className={cn(guess === o && (o === v.disposition ? "border-success" : "border-danger"))} onClick={() => { setGuess(o); first(si, o === v.disposition); }}>
                {LABEL[o]}
              </Button>
            ))}
          </div>
        </div>
        {guess && (
          <div className="space-y-3" aria-live="polite">
            <Feedback ok={guess === v.disposition} title={guess === v.disposition ? `${LABEL[v.disposition]}: correct` : `The answer is ${LABEL[v.disposition].toLowerCase()}`} why={s.lesson} />
            <table className="w-full text-sm">
              <caption className="mb-1 text-left text-xs text-muted">How the checks work out</caption>
              <tbody>
                <tr className="border-b border-border">
                  <th scope="row" className="w-24 py-1.5 text-left">SPF</th>
                  <td>
                    <Pill ok={v.spf === "none" ? null : v.spf === "pass"}>{v.spf}</Pill> Is {s.msg.sendingIp} authorized to send for {s.msg.mailFrom}?
                  </td>
                  <td className="text-right">
                    <Pill ok={v.spfAligned}>{v.spfAligned ? "aligned" : "not aligned"}</Pill>
                  </td>
                </tr>
                <tr className="border-b border-border">
                  <th scope="row" className="py-1.5 text-left">DKIM</th>
                  <td>
                    <Pill ok={v.dkim === "none" ? null : v.dkim === "pass"}>{v.dkim}</Pill> {s.msg.dkim ? `Does the signature for d=${s.msg.dkim.d} verify?` : "No signature present."}
                  </td>
                  <td className="text-right">{s.msg.dkim && <Pill ok={v.dkimAligned}>{v.dkimAligned ? "aligned" : "not aligned"}</Pill>}</td>
                </tr>
                <tr className="border-b border-border">
                  <th scope="row" className="py-1.5 text-left">DMARC</th>
                  <td colSpan={2}>
                    <Pill ok={v.dmarc === "none" ? null : v.dmarc === "pass"}>{v.dmarc}</Pill>{" "}
                    {v.dmarc === "none" ? "No DMARC record, so there is nothing to evaluate." : "Passes only if SPF or DKIM both passes and is aligned with the From domain."}
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="py-1.5 text-left">Result</th>
                  <td colSpan={2} className="font-semibold">
                    {LABEL[v.disposition]}
                    {v.dmarc === "fail" && v.policy && <span className="font-normal text-muted"> (policy p={v.policy})</span>}
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="text-xs text-muted">
              Simplified: receivers treat the published policy as a strong signal alongside their own filtering, and aren&apos;t required to
              follow it exactly.
            </p>
          </div>
        )}
      </section>

      <Sorter task="app-controls"
        prompt="Which application or repository control fits?"
        buckets={["Secrets scanning", "Static code analysis", "Code signing", "Input validation", "Secure cookies"]}
        items={[
          { text: "Catch a cloud access key in a commit before it reaches the shared repository", answer: 0, why: "Secrets scanning searches code and history for keys, tokens and passwords." },
          { text: "Find a likely SQL injection flaw by examining source code without running it", answer: 1, why: "Static code analysis inspects code at rest for insecure patterns." },
          { text: "Let users confirm an installer really came from the vendor and wasn't altered", answer: 2, why: "A code signature ties the software to its publisher and breaks if the file changes." },
          { text: "Reject a phone number field that contains script tags", answer: 3, why: "Input validation accepts only data of the expected type, length and format." },
          { text: "Stop page scripts reading the session cookie, and stop it being sent over plain HTTP", answer: 4, why: "HttpOnly keeps the cookie away from scripts; Secure limits it to encrypted connections." },
          { text: "Fail the build when a private key file appears in the project", answer: 0, why: "Secrets scanning can run in the pipeline and block the build." },
        ]}
      />
    </div>
  );
}
