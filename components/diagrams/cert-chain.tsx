"use client";
/** Explore certificate chains and find the broken link. All names are fictional. */
import { useState } from "react";
import { ArrowDown, ShieldCheck, ShieldAlert } from "lucide-react";
import { Button, cn } from "@/components/ui";
import { Feedback } from "./kit";
import { useLabTask } from "@/components/labs/lab-context";

interface Cert {
  role: "Root CA" | "Intermediate CA" | "Server";
  subject: string;
  issuer: string;
  validTo: string;
  extra?: string;
}

const PROBLEMS = [
  "Certificate expired",
  "Name does not match the site",
  "Certificate revoked",
  "Root not in the trust store",
  "Intermediate certificate missing",
  "Nothing wrong: chain is valid",
] as const;

const TODAY = "2027-03-01";

const SCENARIOS: { site: string; chain: Cert[]; broken: number | null; problem: number; why: string }[] = [
  {
    site: "shop.harborpoint.example",
    chain: [
      { role: "Root CA", subject: "Example Global Root R1", issuer: "Example Global Root R1 (self-signed)", validTo: "2040-01-01", extra: "In browser trust store" },
      { role: "Intermediate CA", subject: "Example TLS Issuing CA 2", issuer: "Example Global Root R1", validTo: "2030-06-30" },
      { role: "Server", subject: "CN=shop.harborpoint.example", issuer: "Example TLS Issuing CA 2", validTo: "2027-02-14", extra: "SAN: shop.harborpoint.example" },
    ],
    broken: 2,
    problem: 0,
    why: `The server certificate's notAfter date (2027-02-14) is before today (${TODAY}). Renew it, and automate renewal so it doesn't recur.`,
  },
  {
    site: "portal.maplegrove.example",
    chain: [
      { role: "Root CA", subject: "Example Global Root R1", issuer: "Example Global Root R1 (self-signed)", validTo: "2040-01-01", extra: "In browser trust store" },
      { role: "Intermediate CA", subject: "Example TLS Issuing CA 2", issuer: "Example Global Root R1", validTo: "2030-06-30" },
      { role: "Server", subject: "CN=www.maplegrove.example", issuer: "Example TLS Issuing CA 2", validTo: "2027-11-01", extra: "SAN: www.maplegrove.example, maplegrove.example" },
    ],
    broken: 2,
    problem: 1,
    why: "The browser checks the subject alternative names. portal.maplegrove.example is not listed, so the certificate does not prove this site's identity. Reissue with the right SAN, or a wildcard *.maplegrove.example if appropriate.",
  },
  {
    site: "intranet.lakeside.example",
    chain: [
      { role: "Server", subject: "CN=intranet.lakeside.example", issuer: "CN=intranet.lakeside.example (self-signed)", validTo: "2029-01-01", extra: "Not issued by any trusted CA" },
    ],
    broken: 0,
    problem: 3,
    why: "A self-signed certificate is its own root. Browsers don't trust it unless it is installed in their trust store. Use the company's internal CA (deployed to managed devices) or a public CA instead.",
  },
  {
    site: "api.brightline.example",
    chain: [
      { role: "Root CA", subject: "Example Global Root R1", issuer: "Example Global Root R1 (self-signed)", validTo: "2040-01-01", extra: "In client trust store" },
      { role: "Server", subject: "CN=api.brightline.example", issuer: "Example TLS Issuing CA 2", validTo: "2027-12-01", extra: "Server sends only this certificate" },
    ],
    broken: 1,
    problem: 4,
    why: "The server certificate was issued by 'Example TLS Issuing CA 2', but the server doesn't send that intermediate, so the client can't build a path to the trusted root. Configure the server to send the full chain.",
  },
  {
    site: "mail.northwind.example",
    chain: [
      { role: "Root CA", subject: "Example Global Root R1", issuer: "Example Global Root R1 (self-signed)", validTo: "2040-01-01", extra: "In browser trust store" },
      { role: "Intermediate CA", subject: "Example TLS Issuing CA 2", issuer: "Example Global Root R1", validTo: "2030-06-30" },
      { role: "Server", subject: "CN=mail.northwind.example", issuer: "Example TLS Issuing CA 2", validTo: "2027-09-01", extra: "OCSP response: revoked (keyCompromise)" },
    ],
    broken: 2,
    problem: 2,
    why: "The CA's OCSP responder reports the certificate as revoked, here because the private key was compromised. Dates and names are fine, but it must not be trusted. Generate a new key pair and CSR, and get a new certificate.",
  },
  {
    site: "docs.willowcreek.example",
    chain: [
      { role: "Root CA", subject: "Example Global Root R1", issuer: "Example Global Root R1 (self-signed)", validTo: "2040-01-01", extra: "In browser trust store" },
      { role: "Intermediate CA", subject: "Example TLS Issuing CA 2", issuer: "Example Global Root R1", validTo: "2030-06-30" },
      { role: "Server", subject: "CN=*.willowcreek.example", issuer: "Example TLS Issuing CA 2", validTo: "2027-10-15", extra: "Wildcard; OCSP: good" },
    ],
    broken: null,
    problem: 5,
    why: "Every link is in date, each certificate is issued by the one above it, the root is trusted, OCSP says good, and the wildcard covers docs.willowcreek.example (one label deep).",
  },
];

export function CertChain() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const report = useLabTask("cert-diagnose", () => SCENARIOS.map((x) => ({ text: `https://${x.site}`, answer: PROBLEMS[x.problem], why: x.why })));
  const s = SCENARIOS[i];
  const done = i >= SCENARIOS.length;

  if (done)
    return (
      <div className="rounded-lg border border-border p-6 text-center" role="status">
        <p className="text-lg font-semibold">
          {score} of {SCENARIOS.length} diagnosed correctly
        </p>
        <Button variant="secondary" className="mt-4" onClick={() => { setI(0); setPick(null); setScore(0); }}>
          Start over
        </Button>
      </div>
    );

  return (
    <div className="space-y-4">
      <div className="flex justify-between text-xs text-muted">
        <span>
          Connection {i + 1} of {SCENARIOS.length} · today is {TODAY}
        </span>
        <span>Score {score}</span>
      </div>
      <p className="text-sm">
        Browser connecting to <code className="font-mono">https://{s.site}</code>. Inspect the chain, then diagnose it.
      </p>
      <ol className="space-y-1" aria-label="Certificate chain, root first">
        {s.chain.map((c, k) => {
          const bad = pick !== null && s.broken === k;
          return (
            <li key={k}>
              {k > 0 && <ArrowDown className="mx-auto mb-1 h-4 w-4 text-muted" aria-label="issues" />}
              <div className={cn("rounded-lg border p-3 text-xs", bad ? "border-danger/60 bg-danger/10" : "border-border bg-surface-2")}>
                <div className="flex items-center gap-2">
                  {bad ? <ShieldAlert className="h-4 w-4 text-danger" aria-hidden /> : <ShieldCheck className="h-4 w-4 text-muted" aria-hidden />}
                  <span className="font-semibold">{c.role}</span>
                </div>
                <dl className="mt-1 grid grid-cols-[5.5rem_1fr] gap-x-2 gap-y-0.5 font-mono">
                  <dt className="text-muted">Subject</dt>
                  <dd>{c.subject}</dd>
                  <dt className="text-muted">Issuer</dt>
                  <dd>{c.issuer}</dd>
                  <dt className="text-muted">Valid to</dt>
                  <dd>{c.validTo}</dd>
                  {c.extra && (
                    <>
                      <dt className="text-muted">Note</dt>
                      <dd>{c.extra}</dd>
                    </>
                  )}
                </dl>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Diagnosis">
        {PROBLEMS.map((p, k) => {
          const state = pick === null ? null : k === s.problem ? true : pick === k ? false : null;
          return (
            <button
              key={p}
              role="radio"
              aria-checked={pick === k}
              disabled={pick !== null}
              onClick={() => {
                setPick(k);
                const after = score + (k === s.problem ? 1 : 0);
                setScore(after);
                if (i + 1 === SCENARIOS.length) report({ right: after, total: SCENARIOS.length });
              }}
              className={cn(
                "rounded-md border px-3 py-2 text-left text-sm",
                state === true && "border-success/60 bg-success/15",
                state === false && "border-danger/60 bg-danger/10",
                state === null && "border-border hover:bg-surface-2 disabled:opacity-70",
              )}
            >
              {p}
            </button>
          );
        })}
      </div>
      {pick !== null && (
        <div className="space-y-3">
          <Feedback ok={pick === s.problem} title={PROBLEMS[s.problem]} why={s.why} />
          <Button onClick={() => { setI((x) => x + 1); setPick(null); }}>{i + 1 === SCENARIOS.length ? "See score" : "Next connection"}</Button>
        </div>
      )}
    </div>
  );
}
