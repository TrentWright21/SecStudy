"use client";
/** Day 17 lab: review a fictional CI pipeline and deployment config, flag the risky lines, then compare with the findings. */
import { LineFlagger, type FlagLine } from "./kit";

// Every secret below is a made-up placeholder; domains use the reserved .example TLD.
const LINES: FlagLine[] = [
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

export function PipelineReview() {
  return <LineFlagger task="pipeline-review" lines={LINES} intro="Click every line you would flag in a security review, then check." />;
}
