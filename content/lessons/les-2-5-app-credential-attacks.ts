import type { Lesson } from "@/lib/content/schemas";

export const LES_2_5_APP_CREDENTIAL_ATTACKS: Lesson = {
  id: "les-2-5-app-credential-attacks",
  examVersion: "SY0-801",
  objectiveIds: ["2.5"],
  subtopicIds: ["2.5.f", "2.5.g"],
  title: "Application and credential attacks",
  estimatedMinutes: 30,
  status: "authored",
  overview:
    "The last part of objective 2.5 covers attacks on applications (injection, buffer overflow, replay, privilege escalation, forgery, directory traversal) and on credentials (password spraying, brute force, user enumeration, replay, MFA bypass). " +
    "The exam usually shows you a log line, a URL or a description and asks which attack it is. The lab gives you exactly that: authentication and web logs to analyze.",
  foundation: {
    heading: "The plain-English version",
    body:
      "- **Injection**: filling in a form so that your answer becomes part of the instructions (\"Name: Bob. Also, give Bob the keys.\").\n" +
      "- **Buffer overflow**: writing more than fits in the box so it spills into the next box, which holds instructions.\n" +
      "- **Directory traversal**: asking the librarian for \"../../staff-room/safe\" instead of a book.\n" +
      "- **Forgery**: tricking your browser into sending a request you didn't mean, while you're logged in.\n" +
      "- **Replay**: recording someone saying the password at the door and playing it back.\n" +
      "- **Credential attacks**: trying every key on one lock (brute force), or one common key on every lock (spraying), after first checking which doors exist (enumeration).",
  },
  technical: [
    {
      heading: "Application attacks",
      body:
        "- **Injection**: CWE-89 describes SQL injection as building an SQL command from externally influenced input without neutralizing special elements that change the command. The same idea applies to OS command, LDAP and other injections. Indicators: quotes, `OR '1'='1`, `UNION`, `;` in parameters; database errors. Controls: parameterized queries, input validation, least-privilege database accounts.\n" +
        "- **Buffer overflow**: CWE-787 (out-of-bounds write) is writing \"data past the end, or before the beginning, of the intended buffer\". Overwriting adjacent memory can crash a program or run attacker code. Controls: memory-safe languages, bounds checking, ASLR and data execution prevention.\n" +
        "- **Replay**: re-sending a captured valid message or token to repeat its effect. Controls: nonces, timestamps, short-lived and session-bound tokens.\n" +
        "- **Privilege escalation**: gaining higher rights than granted, either **vertical** (user to admin) or **horizontal** (one user to another user's data). Controls: server-side authorization checks, least privilege, patching local escalation flaws.\n" +
        "- **Forgery**: **cross-site request forgery (CSRF)**: CWE-352 describes an application that can't sufficiently verify a request was intentionally sent by the user, so a malicious page makes the logged-in browser send it. **Server-side request forgery (SSRF)** tricks a server into making requests to internal resources. Controls: anti-CSRF tokens, SameSite cookies, allow lists for outbound server requests.\n" +
        "- **Directory traversal**: CWE-22: input used to build a file path climbs out of the allowed directory (`../../etc/passwd`). Controls: canonicalize and validate paths, restrict to an allowed base directory.",
    },
    {
      heading: "Credential attacks",
      body:
        "- **Brute force**: many guesses against one account (online), or against stolen hashes (offline, where lockouts don't apply). Indicators: bursts of failures for one user. Controls: throttling and lockout, long passwords, strong salted hashing (Day 8).\n" +
        "- **Password spraying**: a few common passwords tried across many accounts, slowly, to stay under lockout thresholds. Indicators: one source failing against many users with the same password. Controls: MFA, banned-password lists, detection across accounts.\n" +
        "- **User enumeration**: discovering valid usernames. CWE-204's example: a login that says \"unknown username\" for one case and \"incorrect password\" for another reveals which accounts exist. Use one generic message and consistent timing.\n" +
        "- **Replay**: reusing captured credentials, hashes (pass-the-hash) or session tokens. CWE-294 describes capture-replay that bypasses authentication.\n" +
        "- **MFA bypass**: getting around the second factor: **MFA fatigue** (push spam until the user approves), SIM swapping to steal SMS codes, real-time phishing proxies that relay codes, or tricking help desks into resetting MFA. Phishing-resistant MFA (FIDO2/PKI) and number matching are the strongest defenses.",
    },
  ],
  visuals: [
    {
      component: "AuthFailureLab",
      caption: "Lab: analyze authentication failures and web logs",
      teaches: "Practises telling spraying from brute force, spotting enumeration, MFA fatigue and replay, and recognizing traversal, injection and privilege escalation in logs.",
    },
  ],
  realWorld: {
    heading: "Example: reading the lab's story",
    body:
      "The synthetic logs for Northgate Robotics (fictional) show an attacker working through a playbook:\n\n" +
      "1. **Enumerate** valid usernames through a login page that gives different error messages.\n" +
      "2. **Spray** one common password across those users from one IP, slowly. **Brute force** a service account from another IP.\n" +
      "3. Having one user's password, **spam MFA pushes** until the tired user approves.\n" +
      "4. Use the account to **escalate privileges**, **replay** a captured API request, and probe the web app with **traversal** and **SQL injection**.\n\n" +
      "Fixes: generic login errors, MFA with number matching (or FIDO2), detection rules for many-users-per-source failures, server-side authorization on role changes, nonces on API calls, parameterized queries and path validation.",
  },
  examFocus: [
    "Spraying = one password, many accounts. Brute force = many passwords, one account.",
    "Different login error messages enable user enumeration; use one generic message.",
    "MFA fatigue: repeated push prompts until approval; fix with number matching or phishing-resistant MFA.",
    "`../` in a path = directory traversal. Quotes and OR 1=1 = SQL injection.",
    "CSRF abuses the user's logged-in browser; SSRF abuses the server.",
    "Replay is defeated by nonces, timestamps and short-lived, bound tokens.",
  ],
  confusions: [
    {
      a: "Password spraying",
      b: "Brute force",
      distinction: "Spraying tries a few passwords across many accounts to avoid lockout; brute force tries many passwords against one account (or hash).",
    },
    {
      a: "CSRF",
      b: "SSRF",
      distinction: "CSRF makes the victim's browser send an unwanted request to a site they're logged into; SSRF makes a server send requests to places the attacker chooses, often internal.",
    },
    {
      a: "Vertical escalation",
      b: "Horizontal escalation",
      distinction: "Vertical gains higher privileges (user to admin); horizontal gains access to another user's resources at the same level.",
    },
    {
      a: "Injection",
      b: "Buffer overflow",
      distinction: "Injection changes the meaning of a command an interpreter runs; a buffer overflow writes past memory boundaries to corrupt data or control flow.",
    },
  ],
  terminology: [
    { term: "SQL injection", definition: "Supplying input that changes the structure of an SQL command the application builds." },
    { term: "Buffer overflow", definition: "Writing data beyond a buffer's boundary, overwriting adjacent memory." },
    { term: "Directory traversal", definition: "Using path elements such as ../ to access files outside the intended directory." },
    { term: "Cross-site request forgery (CSRF)", definition: "Tricking a logged-in user's browser into sending an unintended request to a trusted site." },
    { term: "Password spraying", definition: "Trying a few common passwords against many accounts to avoid lockouts." },
    { term: "User enumeration", definition: "Discovering valid usernames from differences in an application's responses." },
    { term: "MFA fatigue", definition: "Sending repeated MFA push requests until the user approves one." },
    { term: "Pass-the-hash", definition: "Authenticating with a captured password hash instead of the password itself." },
  ],
  memoryAids: [
    "Spray wide, brute deep.",
    "Dot-dot-slash climbs the stairs: traversal.",
    "Same error for everyone: no enumeration.",
  ],
  checks: [
    { questionId: "q-2-5-025" },
    { questionId: "q-2-5-026" },
    { questionId: "q-2-5-027" },
    { questionId: "q-2-5-028" },
    { questionId: "q-2-5-029" },
    { questionId: "q-2-5-030" },
  ],
  summary: [
    "Application attacks: injection, buffer overflow, replay, privilege escalation, forgery (CSRF/SSRF) and directory traversal.",
    "Credential attacks: password spraying, brute force, user enumeration, replay and MFA bypass.",
    "Indicators: quotes and SQL keywords, ../ sequences, many users failing from one source, bursts on one account, push spam, reused nonces.",
    "Controls: parameterized queries, memory-safe code, path validation, anti-CSRF tokens, server-side authorization.",
    "For credentials: MFA (phishing-resistant), throttling, banned passwords, generic errors, nonces and short-lived tokens.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "cwe-89", "cwe-787", "cwe-352", "cwe-22", "cwe-204", "cwe-294"],
};
