import type { Lesson } from "@/lib/content/schemas";

export const LES_4_1_APP_EMAIL_SECURITY: Lesson = {
  id: "les-4-1-app-email-security",
  examVersion: "SY0-801",
  objectiveIds: ["4.1"],
  subtopicIds: ["4.1.e", "4.1.f"],
  title: "Content filtering, application and email security",
  estimatedMinutes: 40,
  status: "authored",
  overview:
    "Today finishes objective 4.1 with three groups of controls. Content filtering: data loss prevention (DLP), and where filtering runs (an agent on the device or a centralized proxy). " +
    "Application and repository security: secrets scanning, input validation, secure cookies, static code analysis and code signing. " +
    "Email security: SPF, DKIM, DMARC and BIMI, which together let a receiving mail server check whether a message really comes from the domain it claims. Email authentication is a favorite exam topic, and the tracer lets you run six messages through the checks.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think of a letter arriving at an office:\n\n" +
      "- **SPF** is checking the postmark: was this posted from a post office the company says it uses?\n" +
      "- **DKIM** is a tamper-evident wax seal: was it sealed by the company, and is the seal unbroken?\n" +
      "- **DMARC** is the company's standing instruction: 'if the postmark or the seal doesn't match the name on our letterhead, throw it away, and tell us.'\n" +
      "- **BIMI** is the company logo the mailroom adds on top, only for letters that passed.\n\n" +
      "And going the other way, **DLP** is the mailroom checking outgoing parcels for things that must not leave the building.",
  },
  technical: [
    {
      heading: "Content filtering and data loss prevention",
      body:
        "**Data loss prevention (DLP)** finds sensitive data and stops it leaving by unapproved routes. It recognizes data by pattern (card or identity numbers), by label (Day 27 and Day 28 classification marks), or by fingerprinting specific documents, and then blocks, encrypts, quarantines or warns. It watches three places:\n\n" +
        "- **Endpoints**: copying to USB drives, printing, uploading through a browser.\n" +
        "- **Network and email**: messages and uploads leaving the organization.\n" +
        "- **Cloud**: files shared from cloud storage and applications.\n\n" +
        "**Content filtering** decides what web content users can reach (by category, reputation or inspection of the content itself) and can also scan downloads for malware. Objective 4.1 names two ways to deliver it:\n\n" +
        "- **Agent-based**: software on each device enforces the policy. It works wherever the device is (home, hotel, office) and can see activity before it's encrypted, but only on devices that have the agent.\n" +
        "- **Centralized proxy**: traffic is routed through a central proxy that applies one policy for everyone and logs in one place. It covers any device on the network, including ones that can't run an agent, but devices off the network bypass it unless their traffic is routed back or to a cloud proxy.\n\n" +
        "Many organizations use both: a proxy for the office and an agent for roaming laptops.",
    },
    {
      heading: "Application and repository security",
      body:
        "- **Input validation**: accept only input of the expected type, length, format and range, and reject everything else. Do it on the **server**; client-side checks are for convenience and can be bypassed. It's the first defense against injection attacks (Day 21).\n" +
        "- **Secure cookies**: cookies often hold the session identifier, so stealing one is as good as stealing the login. RFC 6265 defines two attributes: **Secure** limits the cookie to encrypted (HTTPS) connections, and **HttpOnly** hides it from page scripts, so cross-site scripting can't read it. A third widely used attribute, **SameSite**, limits when cookies are sent with requests coming from other sites, which helps against cross-site request forgery.\n" +
        "- **Static code analysis** (SAST): tools examine source code **without running it** to find insecure patterns such as injection flaws, unsafe functions and hardcoded credentials. Fast and early in development, but it produces false positives and can't see run-time behavior. (Dynamic analysis tests the running application.)\n" +
        "- **Secrets scanning**: searching code, configuration and repository history for passwords, API keys and private keys, ideally before a commit is accepted. A secret that has reached a repository must be rotated, not just deleted (Day 17).\n" +
        "- **Code signing**: the publisher signs software with a private key (Day 8). Users and systems verify the signature to confirm who published it and that it hasn't been altered. It proves origin and integrity, not that the code is safe, and it depends on the signing key staying protected.",
    },
    {
      heading: "SPF and DKIM: two ways to authenticate a sending domain",
      body:
        "Email was designed with no check on the sender's address, which is why spoofing is easy. Two standards add checks:\n\n" +
        "**Sender Policy Framework (SPF)**, RFC 7208:\n\n" +
        "- The domain owner publishes a DNS TXT record listing the hosts allowed to send mail for the domain: `v=spf1 ip4:192.0.2.10 -all`.\n" +
        "- The receiver checks the connecting server's IP address against the record for the domain in the **envelope sender (MAIL FROM)**, not the From line the reader sees.\n" +
        "- `-all` means anything else fails; `~all` is a softfail, which should not by itself cause rejection.\n" +
        "- Weakness: forwarding breaks SPF, because the forwarder's server isn't on the list.\n\n" +
        "**DomainKeys Identified Mail (DKIM)**, RFC 6376:\n\n" +
        "- The sending system signs a hash of the body and selected headers with a private key and adds a `DKIM-Signature` header. The `d=` tag names the signing domain and `s=` a selector.\n" +
        "- The receiver fetches the public key from DNS at `selector._domainkey.domain` and verifies the signature.\n" +
        "- A valid signature shows the signed content hasn't changed and which domain takes responsibility. It survives forwarding as long as the message isn't modified.\n" +
        "- Weakness: the signing domain doesn't have to match the From address the reader sees.",
    },
    {
      heading: "DMARC and BIMI: tying it to the visible From address",
      body:
        "Neither SPF nor DKIM alone protects the **From** address that people actually read. An attacker can pass both using their own domain while displaying yours. **DMARC** closes that gap. It was updated as RFC 9989 in May 2026, replacing RFC 7489.\n\n" +
        "- The domain owner publishes a DNS TXT record at `_dmarc.domain`: `v=DMARC1; p=reject; rua=mailto:reports@lakeside.example`.\n" +
        "- **Alignment**: the domain authenticated by SPF (MAIL FROM) or by DKIM (`d=`) must match the domain in the From header. Relaxed alignment (the default) accepts the same organizational domain; strict requires identical domains.\n" +
        "- **DMARC passes if at least one of SPF or DKIM both passes and is aligned.**\n" +
        "- **Policy** tells receivers what the owner wants done with failures: `p=none` (no preference; monitor and collect reports), `p=quarantine` (treat as suspicious, typically the spam folder) or `p=reject`. Receivers use it as a strong signal but aren't obliged to follow it.\n" +
        "- **Reporting**: `rua` addresses receive aggregate reports, which is how an owner discovers every system sending as their domain before moving from none to quarantine to reject.\n\n" +
        "**Brand Indicators for Message Identification (BIMI)** lets a mail client show the sender's logo beside messages that pass DMARC, when the domain's DMARC policy is at enforcement (quarantine or reject). The logo is published through a DNS record and, for many mailbox providers, backed by a Verified Mark Certificate. BIMI is still an Internet-Draft, not a finished standard, and display is at the receiver's discretion. Its security value is as an incentive to reach DMARC enforcement.",
      deepDive:
        "What DMARC can't do: it doesn't stop lookalike domains (an attacker who registers a similar name can pass everything for that domain), display-name tricks, or mail from compromised real accounts. It protects your exact domain from being spoofed.",
    },
  ],
  visuals: [
    {
      component: "EmailAuthTracer",
      caption: "Trace six emails through SPF, DKIM and DMARC, then match application controls to needs",
      teaches: "Shows how alignment makes DMARC stop spoofing that SPF and DKIM alone allow, why forwarding breaks SPF but not DKIM, what p=none does, and what email authentication can't catch.",
    },
  ],
  realWorld: {
    heading: "Example: moving to DMARC enforcement without breaking mail",
    body:
      "Lakeside Outfitters (fictional) found customers receiving fake 'order problem' emails showing its real address. It had SPF but no DMARC.\n\n" +
      "1. It published `p=none` with a reporting address and read the aggregate reports for a month.\n" +
      "2. The reports showed five legitimate senders, including a newsletter service and the helpdesk tool, that failed alignment. Each was fixed by signing with Lakeside's DKIM key.\n" +
      "3. Policy moved to `p=quarantine`, then, once reports were clean, to `p=reject`.\n" +
      "4. Spoofed mail using Lakeside's exact domain now fails DMARC at receivers that honor the policy.\n\n" +
      "The attackers switched to a lookalike domain. Lakeside registered the obvious variants, and its own mail gateway now flags near-miss sender domains.",
  },
  examFocus: [
    "SPF = which servers may send (DNS TXT, checks the envelope sender). DKIM = signature over the message (public key in DNS). DMARC = alignment with the From header plus policy and reports.",
    "DMARC passes if SPF or DKIM passes and aligns. Policies: none, quarantine, reject.",
    "Forwarding breaks SPF; DKIM survives if the message isn't changed.",
    "DLP stops sensitive data leaving: endpoint, network/email, cloud.",
    "Agent-based filtering follows the device; a centralized proxy covers everything on the network from one place.",
    "Secure = HTTPS only; HttpOnly = no script access. Static analysis examines code without running it. Code signing proves origin and integrity.",
  ],
  confusions: [
    {
      a: "SPF",
      b: "DKIM",
      distinction: "SPF authorizes sending servers by IP address; DKIM attaches a cryptographic signature to the message itself.",
    },
    {
      a: "DKIM",
      b: "DMARC",
      distinction: "DKIM proves a domain signed the message; DMARC requires that domain (or SPF's) to match the visible From address and says what to do if not.",
    },
    {
      a: "p=none",
      b: "p=reject",
      distinction: "p=none only monitors and reports; p=reject asks receivers to refuse mail that fails DMARC.",
    },
    {
      a: "Secure cookie attribute",
      b: "HttpOnly cookie attribute",
      distinction: "Secure keeps the cookie off unencrypted connections; HttpOnly keeps it away from page scripts.",
    },
    {
      a: "Static code analysis",
      b: "Dynamic analysis",
      distinction: "Static analysis inspects source code without running it; dynamic analysis tests the running application.",
    },
  ],
  terminology: [
    { term: "Data loss prevention (DLP)", definition: "Controls that detect sensitive data and stop it leaving through unapproved channels." },
    { term: "Centralized proxy", definition: "A central server that all web traffic passes through for filtering and logging." },
    { term: "Input validation", definition: "Accepting only input that matches the expected type, length, format and range." },
    { term: "Static code analysis", definition: "Examining source code for flaws without executing it." },
    { term: "Secrets scanning", definition: "Searching code and repository history for credentials, keys and tokens." },
    { term: "Code signing", definition: "Digitally signing software so its publisher and integrity can be verified." },
    { term: "SPF", definition: "Sender Policy Framework: a DNS record listing the hosts allowed to send mail for a domain." },
    { term: "DKIM", definition: "DomainKeys Identified Mail: a signature on a message, verified with a public key published in DNS." },
    { term: "DMARC", definition: "A policy that requires SPF or DKIM to pass and align with the From domain, and requests reports." },
    { term: "Alignment (DMARC)", definition: "The domain authenticated by SPF or DKIM matching the domain in the From header." },
    { term: "BIMI", definition: "Brand Indicators for Message Identification: shows a sender's logo on mail that passes DMARC at enforcement." },
  ],
  memoryAids: [
    "SPF = Sending servers Permitted From. DKIM = Keyed signature In Mail. DMARC = Must Align, then Report or Reject.",
    "Postmark, seal, instructions, logo: SPF, DKIM, DMARC, BIMI.",
    "Secure = wire, HttpOnly = script.",
  ],
  checks: [
    { questionId: "q-4-1-025" },
    { questionId: "q-4-1-026" },
    { questionId: "q-4-1-027" },
    { questionId: "q-4-1-028" },
    { questionId: "q-4-1-029" },
    { questionId: "q-4-1-030" },
  ],
  summary: [
    "DLP detects sensitive data on endpoints, in network and email traffic and in the cloud, and blocks unapproved transfers.",
    "Content filtering runs as an agent on devices, a centralized proxy, or both.",
    "Validate input on the server, protect session cookies with Secure and HttpOnly, scan code and repositories for flaws and secrets, and sign released code.",
    "SPF authorizes sending servers, DKIM signs messages, and DMARC requires one of them to pass and align with the visible From domain.",
    "Move DMARC from none to quarantine to reject using the reports; BIMI rewards enforcement with a logo.",
    "Email authentication doesn't stop lookalike domains or compromised accounts.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "rfc-7208", "rfc-6376", "rfc-9989", "bimi-guidance-draft", "rfc-6265"],
};
