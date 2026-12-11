"use client";
/** Day 17 lab: review a fictional CI pipeline and deployment config, flag the risky lines, then compare with the findings. */
import { useState } from "react";
import { Button, cn } from "@/components/ui";
import { Feedback } from "./kit";

interface Line {
  text: string;
  finding?: { title: string; category: string; fix: string };
}

// Every secret below is a made-up placeholder; domains use the reserved .example TLD.
const LINES: Line[] = [
  { text: "# .ci/pipeline.yml  (Willowcreek Analytics, fictional)" },
  { text: "image: example-linux:2016-lts   # vendor support ended", finding: { title: "End-of-life base image", category: "System lifecycle: unsupported / obsolete", fix: "Use a supported, patched base image and rebuild regularly." } },
  { text: "variables:" },
  { text: "  APP_ENV: production" },
  { text: "  DB_PASSWORD: \"Winter2026!\"", finding: { title: "Hardcoded secret in the pipeline file", category: "Applications and code: hardcoded secrets", fix: "Store it in the CI secret store or a vault, inject at runtime, and rotate the exposed password." } },
  { text: "  CLOUD_ACCESS_KEY: \"EXAMPLEKEY0000FAKE\"", finding: { title: "Hardcoded cloud access key", category: "Applications and code: hardcoded secrets", fix: "Use short-lived credentials (workload identity) instead of static keys; revoke this key." } },
  { text: "steps:" },
  { text: "  - uses: some-publisher/deploy-helper@main", finding: { title: "Third-party step pinned to a moving branch", category: "Applications and code: malicious update", fix: "Pin third-party components to a reviewed version or commit hash so a compromised update can't slip in." } },
  { text: "  - run: npm ci" },
  { text: "  - run: npm test" },
  { text: "  - run: ./deploy.sh --debug-errors=full", finding: { title: "Full error details enabled in production", category: "Applications and code: unsafe exception handling", fix: "Return generic errors to users and log details server-side only (CWE-209)." } },
  { text: "deploy:" },
  { text: "  listen: 0.0.0.0:22,80,443,3306", finding: { title: "Database and SSH ports exposed on all interfaces", category: "System lifecycle: ports and services", fix: "Expose only 443 publicly; restrict SSH to an admin network and keep the database port internal." } },
  { text: "  tls_min_version: \"1.0\"", finding: { title: "Outdated TLS version allowed", category: "Platform: cryptographic vulnerabilities", fix: "Require TLS 1.2 or later, preferably TLS 1.3 (Day 10)." } },
  { text: "  artifacts_bucket: object-store://wc-builds" },
  { text: "  artifacts_acl: public-read", finding: { title: "Build artifacts in publicly readable object storage", category: "Exposure through configuration: public object storage", fix: "Make the bucket private and grant access to specific identities only." } },
  { text: "  repo_visibility: private" },
  { text: "  health_check: https://api.willowcreek.example/health" },
];

const FINDINGS = LINES.map((l, i) => (l.finding ? i : -1)).filter((i) => i >= 0);

export function PipelineReview() {
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [checked, setChecked] = useState(false);

  const toggle = (i: number) => {
    if (checked) return;
    setFlagged((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  };
  const found = FINDINGS.filter((i) => flagged.has(i)).length;
  const falsePos = [...flagged].filter((i) => !LINES[i].finding).length;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">Click every line you would flag in a security review, then check. There are {FINDINGS.length} issues.</p>
      <ol className="overflow-x-auto rounded-lg border border-border bg-surface-2 p-2 font-mono text-xs">
        {LINES.map((l, i) => {
          const isFlagged = flagged.has(i);
          const reveal = checked && (l.finding || isFlagged);
          return (
            <li key={i}>
              <button
                type="button"
                aria-pressed={isFlagged}
                onClick={() => toggle(i)}
                className={cn(
                  "flex w-full gap-3 rounded px-2 py-0.5 text-left",
                  !checked && isFlagged && "bg-warning/20",
                  !checked && !isFlagged && "hover:bg-surface",
                  checked && l.finding && isFlagged && "bg-success/15",
                  checked && l.finding && !isFlagged && "bg-danger/15",
                  checked && !l.finding && isFlagged && "bg-warning/20",
                )}
              >
                <span className="w-5 shrink-0 select-none text-right text-muted">{i + 1}</span>
                <span className="whitespace-pre">{l.text}</span>
              </button>
              {reveal && l.finding && (
                <div className="mb-1 ml-10 mt-0.5 rounded bg-surface p-2 font-sans text-xs">
                  <b>{l.finding.title}</b> · <span className="text-muted">{l.finding.category}</span>
                  <p className="mt-0.5">Fix: {l.finding.fix}</p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {!checked ? (
        <Button onClick={() => setChecked(true)} disabled={flagged.size === 0}>Check my review</Button>
      ) : (
        <div className="space-y-2">
          <Feedback
            ok={found === FINDINGS.length && falsePos === 0}
            title={`${found} of ${FINDINGS.length} issues found${falsePos ? `, ${falsePos} line${falsePos > 1 ? "s" : ""} flagged that ${falsePos > 1 ? "are" : "is"} fine` : ""}`}
            why="Green: found. Red: missed. Amber: flagged but acceptable. Open each finding to see its category and fix."
          />
          <Button variant="secondary" onClick={() => { setFlagged(new Set()); setChecked(false); }}>Try again</Button>
        </div>
      )}
    </div>
  );
}
