import type { Pbq } from "@/lib/pbq/schema";

const SIGN_IN_CONTROLS = [
  { id: "generic", label: "Return one generic failure message with consistent timing" },
  { id: "number", label: "Require number matching or a phishing-resistant factor" },
  { id: "lockout", label: "Throttle and lock out after repeated failures on one account" },
  { id: "nonce", label: "Add nonces and timestamps to session tokens" },
  { id: "banned", label: "Ban common passwords and alert on one source failing across many accounts" },
];

/** Domain 2 PBQs: indicators of malicious activity (objective 2.5). All organizations, addresses and logs are invented. */
export const PBQS_D2: Pbq[] = [
  {
    id: "pbq-2-001",
    examVersion: "SY0-801",
    title: "A web server log at Lakeside Outfitters",
    format: "log-analysis",
    objectiveIds: ["2.5"],
    difficulty: "intermediate",
    estimatedMinutes: 9,
    scenario:
      "Lakeside Outfitters runs its online shop at shop.lakeside.example. The monitoring system raised an alert for database errors on the shop's web server. You have ten lines of the access log from the minutes around the alert.\n\n" +
      "Each line shows the time, the source address, the HTTP status code, the size of the reply in bytes and the request. A normal product page is about 5,000 bytes.",
    parts: [
      {
        id: "lines",
        kind: "select",
        display: "lines",
        prompt: "Select every line that shows an attack on the application.",
        points: 4,
        hint: "Look at what is inside the request parameters: quotes, SQL keywords and `../` sequences have no place in a product id or a file name.",
        explanation:
          "Four requests from 203.0.113.77 carry input that tries to change what the application does: a stray quote, an always-true condition, a UNION query and a path that climbs out of the download folder. The other six are ordinary shopping traffic, including a normal download of a file by name.",
        items: [
          { id: "l01", text: "10:14:02 198.51.100.24 200   5,120 GET /item?id=7", correct: false, why: "A product page requested by its id, with a normal reply size." },
          { id: "l02", text: "10:14:09 198.51.100.24 200     812 GET /cart/add?id=7&qty=1", correct: false, why: "A shopper adding the product to a cart." },
          { id: "l03", text: "10:15:31 203.0.113.77  500   1,204 GET /item?id=7'", correct: true, why: "A single quote after the id is a probe for SQL injection, and the 500 error shows it broke the query." },
          { id: "l04", text: "10:15:44 203.0.113.77  200  88,410 GET /item?id=7' OR '1'='1", correct: true, why: "An always-true condition added to the query. The reply is 17 times the normal size." },
          { id: "l05", text: "10:15:50 192.0.2.140   200   9,330 GET /search?q=rain+jacket", correct: false, why: "A plain search for a product name." },
          { id: "l06", text: "10:16:02 203.0.113.77  500   1,198 GET /item?id=7 UNION SELECT password FROM users", correct: true, why: "UNION SELECT tries to add rows from the users table to the reply. It failed this time." },
          { id: "l07", text: "10:16:20 198.51.100.24 302       0 POST /checkout", correct: false, why: "A checkout followed by a redirect, which is how the shop normally answers." },
          { id: "l08", text: "10:16:38 203.0.113.77  403     310 GET /download?file=../../../../etc/passwd", correct: true, why: "The file name climbs out of the download folder toward a system file: directory traversal. It was refused." },
          { id: "l09", text: "10:17:05 192.0.2.140   200  48,200 GET /images/jacket-blue.jpg", correct: false, why: "An image file. The size is normal for a picture." },
          { id: "l10", text: "10:17:11 192.0.2.9     200 120,554 GET /download?file=size-guide.pdf", correct: false, why: "The download feature used as intended: a file name with no path in it." },
        ],
      },
      {
        id: "kinds",
        kind: "select",
        display: "list",
        pick: 2,
        prompt: "Two kinds of attack appear in the log. Choose both.",
        points: 2,
        hint: "One kind puts database commands into a parameter. The other uses a file name to reach outside the folder it should stay in.",
        explanation:
          "Quotes, `OR '1'='1` and UNION SELECT inside a parameter are the indicators of SQL injection. A file name that climbs with `../` toward /etc/passwd is directory traversal. Nothing in the log is a forged request from another site, a memory corruption attempt, a replayed session or a hunt for valid usernames.",
        items: [
          { id: "csrf", text: "Cross-site request forgery", correct: false, why: "A forged request rides on a signed-in user's session from another site. No line here shows that." },
          { id: "traversal", text: "Directory traversal", correct: true, why: "`../../../../etc/passwd` uses the file parameter to climb out of the allowed directory." },
          { id: "overflow", text: "Buffer overflow", correct: false, why: "A buffer overflow sends more data than a memory buffer can hold. These requests are short." },
          { id: "sqli", text: "SQL injection", correct: true, why: "Quotes, `OR '1'='1` and UNION in a parameter are input that changes the SQL command." },
          { id: "replay", text: "Replay", correct: false, why: "A replay resends a captured session token or message. Nothing here is a resent capture." },
          { id: "enum", text: "User enumeration", correct: false, why: "Enumeration tests which usernames exist at a sign-in page. These requests go to product and download pages." },
        ],
      },
      {
        id: "read",
        kind: "form",
        prompt: "One attack succeeded. Say where, and how the log shows it.",
        points: 2,
        hint: "A status of 500 means the server hit an error and 403 means it refused. Compare each reply size with a normal product page.",
        explanation:
          "Only line 4 succeeded: status 200 and 88,410 bytes where a product page is about 5,000, because the always-true condition made the query return every row. Lines 3 and 6 ended in server errors and line 8 was refused. The error on line 3 still helped the attacker: the quote became part of the SQL command and broke it, which showed that injection was possible.",
        fields: [
          {
            id: "worked",
            label: "Which line shows an attack that succeeded?",
            detail: "Type the line number.",
            type: "number",
            answer: 4,
            tolerance: 0,
            why: "Line 4 returned status 200 and 88,410 bytes. Lines 3 and 6 ended in server errors and line 8 was refused with 403.",
          },
          {
            id: "evidence",
            label: "What is the best evidence that it succeeded?",
            type: "choice",
            options: [
              { id: "error", label: "The server answered with a status of 500" },
              { id: "source", label: "The source address sent several other attacks" },
              { id: "size", label: "The reply is many times the size of a normal page" },
              { id: "quote", label: "The request contains a single quote character" },
            ],
            accept: ["size"],
            why: "A successful status with 17 times the normal amount of data means the query returned far more than one product. A 500 error is a failed attempt, and the source or a quote alone says nothing about the result.",
          },
        ],
      },
      {
        id: "fixes",
        kind: "select",
        display: "list",
        pick: 3,
        prompt: "Choose the three changes that address the attacks in this log.",
        points: 3,
        hint: "Two attack types appear here. Pick the controls for those two, plus the one that limits what a successful injection can reach.",
        explanation:
          "Parameterized queries keep input out of the SQL command, a least-privilege database account limits what an injection can read, and canonicalizing the path and holding it to one base directory stops traversal. The other three are real controls for attacks that are not in this log.",
        items: [
          { id: "csrf-token", text: "Add anti-CSRF tokens to every form", correct: false, why: "This stops forged requests from another site. No line here is a forged request." },
          { id: "param", text: "Use parameterized queries for every database call", correct: true, why: "The query structure is fixed, so input cannot change the SQL command." },
          { id: "aslr", text: "Turn on ASLR and data execution prevention on the server", correct: false, why: "These limit memory corruption attacks such as buffer overflows." },
          { id: "path", text: "Canonicalize the requested path and restrict downloads to one base directory", correct: true, why: "This is the control for directory traversal: the resolved path must stay inside the allowed folder." },
          { id: "tokens", text: "Shorten the lifetime of session tokens", correct: false, why: "Short-lived tokens limit replay of a captured session, which is not shown here." },
          { id: "least", text: "Give the shop's database account only the access it needs", correct: true, why: "A least-privilege database account limits how much an injection that gets through can read or change." },
        ],
      },
    ],
    solution: [
      "Read the request at the end of each line first. Product ids and file names should be short and plain, so anything with quotes, SQL keywords or `../` stands out. That marks lines 3, 4, 6 and 8, all from 203.0.113.77.",
      "Name the two kinds of attack from their indicators. Quotes, `OR '1'='1` and UNION SELECT in a parameter are SQL injection. A file name that climbs with `../` toward /etc/passwd is directory traversal.",
      "Use the status code and reply size to judge the result. Line 3 (500) and line 6 (500) failed, line 8 (403) was refused, and line 4 came back 200 with 88,410 bytes against a normal 5,000, so the always-true condition returned far more than one product.",
      "Fix the causes: parameterized queries and a least-privilege database account for the injection, and a canonical path held to one base directory for the traversal. Then treat line 4 as a possible data exposure and investigate what was returned.",
    ],
    lessonIds: ["les-2-5-app-credential-attacks"],
    sourceIds: ["comptia-secplus-v8-objectives", "cwe-89", "cwe-22"],
    status: "authored",
  },
  {
    id: "pbq-2-002",
    examVersion: "SY0-801",
    title: "Overnight sign-in failures at Copperline Freight",
    format: "log-analysis",
    objectiveIds: ["2.5"],
    difficulty: "intermediate",
    estimatedMinutes: 8,
    scenario:
      "Copperline Freight's identity provider produces a summary of unusual sign-in activity each morning. Last night four external sources stood out. Every Copperline account signs in with a password and then approves a push prompt on a phone.\n\n" +
      "Read the summary, name what each source was doing, and decide what to change.",
    exhibits: [
      {
        title: "Identity provider summary, 01:00 to 06:00",
        text:
          "Source A   203.0.113.14     02:10 to 02:22\n" +
          "  6,240 failed sign-ins, all for the user dispatch.admin\n" +
          "  0 successful sign-ins\n" +
          "\n" +
          "Source B   198.51.100.61    01:00 to 05:30\n" +
          "  212 failed sign-ins for 212 different users, one attempt about every 75 seconds\n" +
          "  every attempt used the same password (identical hash)\n" +
          "  0 successful sign-ins\n" +
          "\n" +
          "Source C   192.0.2.88       03:40 to 03:44\n" +
          "  300 sign-in requests using usernames from a list of common names\n" +
          "  replies sent: 261 x \"unknown username\", 39 x \"incorrect password\"\n" +
          "  0 successful sign-ins\n" +
          "\n" +
          "Source D   203.0.113.200    04:05 to 04:16\n" +
          "  1 sign-in for the user r.alvarez: password correct on the first attempt\n" +
          "  31 push prompts sent in 11 minutes\n" +
          "  prompt 31 approved at 04:16, session opened",
      },
    ],
    parts: [
      {
        id: "attack",
        kind: "match",
        prompt: "Match each source to the attack it was carrying out.",
        points: 4,
        hint: "Count users and passwords. Many passwords against one user, one password against many users, and many usernames with no real password attempt are three different attacks.",
        explanation:
          "The shape of the failures names the attack. One account with thousands of guesses is brute force. One password across many accounts, slowly, is password spraying. Different replies for unknown and known usernames let source C enumerate valid users. Source D had the password and spammed push prompts until one was approved: MFA fatigue.",
        reuse: false,
        options: [
          { id: "spray", label: "Password spraying" },
          { id: "replay", label: "Replay" },
          { id: "fatigue", label: "MFA fatigue" },
          { id: "brute", label: "Brute force" },
          { id: "privesc", label: "Privilege escalation" },
          { id: "enum", label: "User enumeration" },
        ],
        slots: [
          { id: "a", label: "Source A", detail: "6,240 failures, one user", accept: ["brute"], why: "Thousands of guesses in 12 minutes against the single account dispatch.admin is an online brute force attack." },
          { id: "b", label: "Source B", detail: "one password, 212 users", accept: ["spray"], why: "The same password tried once per account, slowly enough to stay under lockout thresholds, is password spraying." },
          { id: "c", label: "Source C", detail: "two different error replies", accept: ["enum"], why: "The two different replies reveal which names are real accounts, so the source is collecting valid usernames." },
          { id: "d", label: "Source D", detail: "31 push prompts", accept: ["fatigue"], why: "Repeated push prompts until the user gives in and approves one is MFA fatigue, a way around the second factor." },
        ],
      },
      {
        id: "respond",
        kind: "form",
        prompt: "Choose the control that best answers each source, then answer two questions about the results.",
        points: 6,
        hint: "Each attack depends on one weakness: unlimited guesses, common passwords, a reply that tells too much, or a prompt that can be approved without thinking. Only one source ended with a session.",
        explanation:
          "Lockout and throttling stop brute force, a banned-password list with detection across accounts answers spraying, one generic failure message ends enumeration, and number matching or a phishing-resistant factor defeats push spam. Source C left with 39 valid usernames, and source D is inside: that one is an incident, not just a block.",
        fields: [
          {
            id: "ca",
            label: "Best control against source A",
            type: "choice",
            options: SIGN_IN_CONTROLS,
            accept: ["lockout"],
            why: "Brute force needs many guesses at one account. Throttling and lockout take those guesses away.",
          },
          {
            id: "cb",
            label: "Best control against source B",
            type: "choice",
            options: SIGN_IN_CONTROLS,
            accept: ["banned"],
            why: "Spraying stays under per-account lockout, so it is answered by refusing common passwords and by detection that counts failures across accounts.",
          },
          {
            id: "cc",
            label: "Best control against source C",
            type: "choice",
            options: SIGN_IN_CONTROLS,
            accept: ["generic"],
            why: "If every failed sign-in gets the same message with the same timing, the reply no longer shows which usernames exist.",
          },
          {
            id: "cd",
            label: "Best control against source D",
            type: "choice",
            options: SIGN_IN_CONTROLS,
            accept: ["number"],
            why: "Number matching makes the user type a code shown on the sign-in screen, so a prompt cannot be approved blindly. A phishing-resistant factor removes the prompt altogether.",
          },
          {
            id: "gain",
            label: "What did source C gain, with no successful sign-in?",
            type: "choice",
            options: [
              { id: "nothing", label: "Nothing, because every request failed" },
              { id: "passwords", label: "The passwords of 39 accounts" },
              { id: "names", label: "A list of 39 usernames that exist" },
              { id: "session", label: "A session token for one account" },
            ],
            accept: ["names"],
            why: "The 39 \"incorrect password\" replies confirm 39 real accounts. That list makes later spraying or phishing more effective.",
          },
          {
            id: "inside",
            label: "Which source needs incident response now, not only blocking?",
            type: "choice",
            options: [
              { id: "a", label: "Source A" },
              { id: "b", label: "Source B" },
              { id: "c", label: "Source C" },
              { id: "d", label: "Source D" },
            ],
            accept: ["d"],
            why: "Source D knew the password before it started, and the approved prompt opened a session. The account r.alvarez is compromised.",
          },
        ],
      },
    ],
    solution: [
      "For each source, count the users and the passwords. Source A: one user, thousands of passwords, so brute force. Source B: one password, 212 users, slowly, so password spraying.",
      "Source C never really tried passwords. It sent names and read the replies: 39 answers of \"incorrect password\" mean 39 usernames exist. That is user enumeration, and the fix is one generic failure message.",
      "Source D had the right password on the first attempt and then sent 31 push prompts until one was approved. That is MFA fatigue, answered by number matching or a phishing-resistant factor.",
      "Match the other controls to the weakness each attack uses: lockout and throttling for brute force, a banned-password list and detection across accounts for spraying.",
      "Only source D has a session. Treat r.alvarez as a compromised account and start incident response: end the session, reset the credentials and review what the session did.",
    ],
    lessonIds: ["les-2-5-app-credential-attacks"],
    sourceIds: ["comptia-secplus-v8-objectives", "cwe-204"],
    status: "authored",
  },
  {
    id: "pbq-2-003",
    examVersion: "SY0-801",
    title: "Three command outputs from a branch office PC",
    format: "command",
    objectiveIds: ["2.5"],
    difficulty: "advanced",
    estimatedMinutes: 8,
    scenario:
      "Staff at a Willowcreek Analytics branch office get certificate warnings when they open the payroll supplier's portal, portal.tallgrass-payroll.example. The supplier confirms that its portal is on the internet and accepts only TLS 1.2 and TLS 1.3.\n\n" +
      "A technician ran three commands on an affected PC, 10.0.5.23. The office gateway is 10.0.5.1 and the label on the gateway gives its hardware address as 00-1d-9c-40-00-01. The office DNS resolver is 10.0.5.53.",
    exhibits: [
      {
        title: "Output 1: the PC's ARP table",
        text:
          "Interface: 10.0.5.23\n" +
          "  Internet Address    Physical Address     Type\n" +
          "  10.0.5.1            3c-52-a1-0b-77-e4    dynamic\n" +
          "  10.0.5.53           00-1d-9c-44-20-15    dynamic\n" +
          "  10.0.5.77           3c-52-a1-0b-77-e4    dynamic\n" +
          "  10.0.5.90           00-1d-9c-51-0a-c2    dynamic",
      },
      {
        title: "Output 2: name lookup for the supplier's portal",
        text:
          "Server:   10.0.5.53\n" +
          "\n" +
          "Non-authoritative answer:\n" +
          "  Name:     portal.tallgrass-payroll.example\n" +
          "  Address:  10.0.5.77\n" +
          "  TTL:      604800 seconds (7 days)",
      },
      {
        title: "Output 3: TLS test against the portal from the PC",
        text:
          "Connecting to portal.tallgrass-payroll.example:443\n" +
          "  Client offered : TLS 1.3, TLS 1.2\n" +
          "  Negotiated     : TLS 1.0\n" +
          "  Certificate    : subject = portal.tallgrass-payroll.example\n" +
          "                   issuer  = portal.tallgrass-payroll.example\n" +
          "  Verification   : FAILED (self-signed certificate)",
      },
    ],
    parts: [
      {
        id: "shows",
        kind: "match",
        prompt: "Match each output to the attack it is evidence of.",
        points: 3,
        hint: "Output 1 is about which hardware address answers for an IP address. Output 2 is about what a name resolves to. Output 3 is about which protocol version was agreed.",
        explanation:
          "Two IP addresses sharing one hardware address, one of them the gateway, is the mark of ARP spoofing used to get on-path. An external name that resolves to an internal address with a very long TTL is a poisoned DNS cache. A session that settles on TLS 1.0 when both ends support newer versions is a protocol downgrade.",
        reuse: false,
        options: [
          { id: "downgrade", label: "Protocol downgrade" },
          { id: "ddos", label: "Protocol-based DDoS (SYN flood)" },
          { id: "onpath", label: "On-path attack using ARP spoofing" },
          { id: "dhcp", label: "Rogue DHCP server" },
          { id: "dns", label: "DNS cache poisoning" },
          { id: "sniff", label: "Sniffing of a cleartext protocol" },
        ],
        slots: [
          { id: "o1", label: "Output 1: ARP table", accept: ["onpath"], why: "The gateway's IP address and 10.0.5.77 share one hardware address, so another machine is answering for the gateway and traffic passes through it." },
          { id: "o2", label: "Output 2: name lookup", accept: ["dns"], why: "The resolver holds an internal address for an internet site, cached for 7 days. Both are indicators of a forged answer in the cache." },
          { id: "o3", label: "Output 3: TLS test", accept: ["downgrade"], why: "The client offered TLS 1.3 and 1.2 and the real portal accepts nothing older, yet the session used TLS 1.0." },
        ],
      },
      {
        id: "who",
        kind: "form",
        prompt: "Identify the attacker's machine and explain the certificate warnings.",
        points: 2,
        hint: "Compare the gateway's hardware address on its label with the one in the ARP table, then look at who issued the certificate in Output 3.",
        explanation:
          "The label says the gateway is 00-1d-9c-40-00-01, but the PC has 3c-52-a1-0b-77-e4 for it, which is the address of 10.0.5.77. That machine is in the middle, and it answers for the portal with a certificate it signed itself, which no PC trusts.",
        fields: [
          {
            id: "attacker",
            label: "Which address is the attacker's machine?",
            type: "choice",
            options: [
              { id: "g", label: "10.0.5.1" },
              { id: "r", label: "10.0.5.53" },
              { id: "x", label: "10.0.5.77" },
              { id: "p", label: "10.0.5.90" },
            ],
            accept: ["x"],
            why: "10.0.5.77 owns the hardware address that the PC wrongly holds for the gateway, and it is also the address the poisoned DNS answer points to.",
          },
          {
            id: "warning",
            label: "Why do staff see a certificate warning?",
            type: "choice",
            options: [
              { id: "expired", label: "The supplier's certificate has expired" },
              { id: "clock", label: "The clocks on the office PCs are wrong" },
              { id: "self", label: "The connection ends at a machine that presents its own self-signed certificate" },
              { id: "revoked", label: "The supplier revoked its certificate" },
            ],
            accept: ["self"],
            why: "Subject and issuer are the same name, so the certificate is self-signed and fails verification. The warning is the browser detecting the on-path machine.",
          },
        ],
      },
      {
        id: "dns-signs",
        kind: "select",
        display: "list",
        pick: 2,
        prompt: "Choose the two details in Output 2 that show something is wrong.",
        points: 2,
        hint: "Ask what would look the same in a healthy lookup. An answer from a resolver's cache is always marked non-authoritative.",
        explanation:
          "The two indicators are an internal address for an external name and an unusually long TTL, which keeps the forged answer in the cache. A non-authoritative answer from the office resolver is what every normal cached lookup looks like.",
        items: [
          { id: "nonauth", text: "The answer is marked non-authoritative", correct: false, why: "Any answer served from a resolver's cache is non-authoritative. This is normal." },
          { id: "internal", text: "An internet site resolves to an address inside the office network", correct: true, why: "The supplier's portal is on the internet, so an address inside the office network cannot be right." },
          { id: "server", text: "The PC asked the office resolver at 10.0.5.53", correct: false, why: "That is the resolver the PC is meant to use." },
          { id: "ttl", text: "The answer will stay cached for 7 days", correct: true, why: "An unusually long TTL keeps a forged answer in the cache, so the attack lasts." },
          { id: "name", text: "The lookup used the portal's full name", correct: false, why: "Looking a site up by its full name is ordinary behavior." },
        ],
      },
      {
        id: "actions",
        kind: "select",
        display: "list",
        pick: 3,
        prompt: "Choose the three actions that deal with what the outputs show.",
        points: 3,
        hint: "One action for each output: cut off the machine in the middle, clean and protect name resolution, and stop old protocol versions being accepted.",
        explanation:
          "Isolating 10.0.5.77 at its switch port removes the on-path machine while leaving it available as evidence. Flushing the resolver and validating DNSSEC removes the forged answer and makes the next one fail. Disabling TLS 1.0 and 1.1 on the PCs means a downgrade attempt ends in a failed connection. The other three leave staff talking to the attacker.",
        items: [
          { id: "click", text: "Tell staff to accept the certificate warning until the supplier is contacted", correct: false, why: "The warning is the one control that is working. Accepting it hands the session to the attacker." },
          { id: "isolate", text: "Disable the switch port of the attacker's machine and locate the device", correct: true, why: "Isolation cuts the attacker's machine off from the network so it can no longer sit between the PCs and the gateway." },
          { id: "ttl-up", text: "Raise the resolver's cache time so that answers change less often", correct: false, why: "A longer cache time keeps forged answers for longer." },
          { id: "dnssec", text: "Flush the resolver's cache and turn on DNSSEC validation", correct: true, why: "Flushing removes the forged record, and DNSSEC lets the resolver reject answers that are not properly signed." },
          { id: "http", text: "Change the portal bookmark from https to http to avoid the warning", correct: false, why: "That removes encryption and the certificate check, so the attacker reads everything." },
          { id: "tls", text: "Disable TLS 1.0 and TLS 1.1 on the office PCs", correct: true, why: "With legacy versions disabled, a forced downgrade cannot produce a weak session." },
        ],
      },
    ],
    solution: [
      "Start with Output 1. The gateway's label says 00-1d-9c-40-00-01, but the PC's ARP table lists 10.0.5.1 at 3c-52-a1-0b-77-e4, the same hardware address as 10.0.5.77. That machine has spoofed ARP replies and is now on-path.",
      "Output 2 shows the office resolver answering for an internet site with the internal address 10.0.5.77 and a 7-day TTL. Those are the indicators of DNS cache poisoning.",
      "Output 3 shows the session agreed TLS 1.0 although the client offered 1.3 and 1.2 and the real portal accepts nothing older: a protocol downgrade. The certificate is self-signed, which is why browsers warn.",
      "Respond to each finding: isolate 10.0.5.77 at its switch port, flush the resolver and enable DNSSEC validation, and disable TLS 1.0 and 1.1 on the PCs. Staff should never be told to accept the warning.",
    ],
    lessonIds: ["les-2-5-network-social-attacks", "les-4-7-ir-containment-post"],
    sourceIds: ["comptia-secplus-v8-objectives", "rfc-5452"],
    status: "authored",
  },
];
