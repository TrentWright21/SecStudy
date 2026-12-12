"use client";
/** Day 21 lab: analyze authentication and web logs for credential and application attacks. All data is invented; addresses use documentation ranges. */
import { LineFlagger, type FlagLine } from "./kit";

const LINES: FlagLine[] = [
  { text: "# Synthetic logs: identity provider and web server, Northgate Robotics (fictional). Times UTC." },
  { text: "07:58:12 auth  FAIL user=m.chen       src=198.51.100.20  reason=bad_password" },
  { text: "07:58:40 auth  OK   user=m.chen       src=198.51.100.20  mfa=totp" },
  { text: "08:10:01 auth  FAIL user=a.okafor     src=203.0.113.50   reason=bad_password  pw_hash=H1", finding: { title: "One password tried across many accounts", category: "Credential attack: password spraying", fix: "The same password hash (H1) is tried against a different user each time, from one source and slowly, to stay under per-account lockout. Detect by counting distinct users per source and password." } },
  { text: "08:10:31 auth  FAIL user=b.santos     src=203.0.113.50   reason=bad_password  pw_hash=H1", finding: { title: "Spraying continues: same password, next user", category: "Credential attack: password spraying", fix: "Same source, same password, new account, 30 seconds later." } },
  { text: "08:11:01 auth  FAIL user=c.ng         src=203.0.113.50   reason=bad_password  pw_hash=H1", finding: { title: "Spraying continues", category: "Credential attack: password spraying", fix: "Block the source, check for any success with H1, and enforce MFA and banned-password lists." } },
  { text: "08:20:00 auth  FAIL user=svc-backup   src=192.0.2.77     reason=bad_password  x 4,812 in 10 min", finding: { title: "Thousands of guesses against one account", category: "Credential attack: brute force", fix: "Rapid, repeated guesses at a single account. Rate limiting, lockout or throttling, and long random passwords for service accounts." } },
  { text: "08:31:10 web   POST /login  user=zz.test1  -> 401 \"Login failed - unknown username\"", finding: { title: "Response reveals whether a username exists", category: "Credential attack: user enumeration", fix: "Different messages for unknown user vs wrong password let attackers build a valid-user list (CWE-204). Return one generic message." } },
  { text: "08:31:11 web   POST /login  user=d.kumar   -> 401 \"Login failed - incorrect password\"", finding: { title: "Enumeration confirms a valid user", category: "Credential attack: user enumeration", fix: "The differing message confirms d.kumar exists." } },
  { text: "09:02:15 auth  MFA push sent user=e.walsh  x 27 in 6 min  -> approved at 09:08:40", finding: { title: "Push spam until the user approves", category: "Credential attack: MFA bypass (MFA fatigue)", fix: "Repeated push prompts wear the user down. Use number matching or phishing-resistant MFA, and limit prompt rates." } },
  { text: "09:15:00 web   GET /api/transfer  session=7f3a...  src=198.51.100.20  (original)" },
  { text: "09:15:44 web   GET /api/transfer  session=7f3a...  nonce=reused  src=192.0.2.77", finding: { title: "Same request and nonce re-sent from another host", category: "Application/credential attack: replay", fix: "A captured, valid request replayed by someone else (CWE-294). Use nonces, timestamps and short-lived tokens bound to the session." } },
  { text: "09:20:03 web   GET /download?file=../../../../etc/passwd  -> 200", finding: { title: "Path climbing out of the web root", category: "Application attack: directory traversal", fix: "Validate and canonicalize file paths and restrict them to an allowed directory (CWE-22)." } },
  { text: "09:21:47 web   GET /products?id=42' OR '1'='1  -> 500 SQL syntax error", finding: { title: "SQL injection attempt", category: "Application attack: injection", fix: "Input altering the SQL command. Use parameterized queries and suppress detailed database errors." } },
  { text: "09:25:00 auth  OK   user=e.walsh  src=203.0.113.50  role change: user -> admin  by=e.walsh", finding: { title: "User grants themself admin", category: "Application attack: privilege escalation", fix: "An account (here likely compromised by MFA fatigue) raising its own role. Enforce authorization checks server-side and alert on role changes." } },
  { text: "09:40:00 auth  OK   user=f.lopez  src=198.51.100.31  mfa=fido2" },
];

export function AuthFailureLab() {
  return <LineFlagger task="auth-failures" lines={LINES} intro="Flag every line that shows a credential or application attack, then check." fixLabel="What it shows" />;
}
