/**
 * Domain 4 labs (Security Operations), objectives 4.1 to 4.8.
 *
 * Each lab runs the simulation from its lesson. The task ids here are the ids
 * the simulation reports under (see lib/labs/schema.ts).
 */
import type { Lab } from "@/lib/labs/schema";

export const LABS_D4: Lab[] = [
  {
    id: "lab-4-001",
    examVersion: "SY0-801",
    title: "Harden a server before it goes live",
    summary: "Read the baseline report for a new web server and flag every setting to fix before launch, then name six deception tools.",
    scenario:
      "Harborview Dental (fictional) is about to put a new web server, app-web-03, into service. The build team has handed you its baseline report: the operating system and patch state, the services that are listening, the accounts on the machine, the remote administration settings, the host firewall, file permissions, logging and backups. Some lines describe a server that is ready. Others would give an attacker an easy start. Your sign-off decides whether it goes live today. Afterwards, the security team wants to plant decoys around the new server and asks you to name the right kind for six descriptions.",
    objective: "Apply hardening techniques to a server (patching, removing unneeded services, default credentials, least privilege, host firewall, logging) and tell deception technologies apart.",
    objectiveIds: ["4.1"],
    lessonId: "les-4-1-hardening-deception",
    component: "ServerHardeningLab",
    difficulty: "intermediate",
    estimatedMinutes: 10,
    tasks: [
      {
        id: "hardening-review",
        title: "Flag what to fix in the baseline report",
        criterion: "Select every line of the report that must be fixed before the server goes live, without flagging lines that are sound, then check your review.",
        hint: "Take the report one section at a time and ask the same question of each line: does the server need this to do its job, and is it set the way the lesson's hardening steps say? A service nobody needs, a credential nobody changed and a control that is switched off are all findings. A line that shows a control working is not.",
        solution:
          "Work through the hardening steps in order. Patch: 37 security updates are pending, the oldest 190 days old. Remove what is not needed: Telnet sends administration in cleartext and the FTP service allows anonymous sign-in, while SSH, HTTPS and outbound time sync are needed. Configure authentication: the admin account still has the vendor's default password, the guest account is enabled with no password and a former employee's account is still active. Least privilege: direct root sign-in over SSH is allowed, and the web root is writable by everyone. Add controls: the host firewall is disabled. Monitor: logs stay on the server for seven days and are not forwarded. That is ten findings. The supported operating system, the service account with no shell, SSH limited to the jump server, account lockout, the endpoint agent, disk encryption and the tested backup are all sound and should be left alone.",
      },
      {
        id: "deception-tools",
        title: "Name the deception tool",
        criterion: "Sort each of the six descriptions under honeypot, honeynet, honeyfile, honeytoken or canary account.",
        hint: "Ask what the bait is made of. A whole system, a network of them, a single file, a piece of data such as a key or a record, or an identity that can sign in? Each has its own name.",
        solution:
          "Name the bait by what it is. One decoy system is a honeypot. Several decoys arranged as a network to watch how an intruder moves are a honeynet. A bait document that alerts when opened is a honeyfile. A piece of bait data that is never used legitimately, such as a fake access key in a repository or an invented customer record, is a honeytoken. A decoy identity that nobody uses, so that any sign-in attempt is a strong signal, is a canary account. What they share is that no legitimate user has a reason to touch them, so any contact is worth investigating.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-123", "nist-glossary-honeypot"],
    status: "authored",
  },
  {
    id: "lab-4-002",
    examVersion: "SY0-801",
    title: "Write a firewall rule set that passes seven tests",
    summary: "Build an ordered rule set for a web server and its database from a catalog of rules, test it against seven flows and submit it, then match six needs to a defensive control.",
    scenario:
      "Lakeside Outfitters (fictional) keeps its online store on a web server in a DMZ, with the database behind it in a restricted zone. Administrators work through a jump server in the management zone, and staff laptops sit on the user LAN. The firewall between them checks its rules from top to bottom, acts on the first rule that matches and denies anything that matches no rule. You inherit a rule set with a block rule for a known attacker address in the wrong place. A catalog offers seven rules to choose from, and seven test flows show at once whether each is allowed or denied as it should be. When the tests pass, submit the rule set.",
    objective: "Build a firewall rule set in which order, least privilege and the implicit deny produce the intended result, and match endpoint and network controls (EDR, MDM, WAF, NAC, WIPS) to a need.",
    objectiveIds: ["4.1"],
    lessonId: "les-4-1-endpoint-network-defenses",
    component: "FirewallRulesLab",
    difficulty: "intermediate",
    estimatedMinutes: 10,
    tasks: [
      {
        id: "firewall-rules",
        title: "Build and submit the rule set",
        criterion: "Submit a rule set under which all seven test flows get the intended result. The first rule set you submit is the one that counts.",
        hint: "Read the failing tests, not the catalog. For each flow that must be allowed, find the narrowest rule that allows it. For each flow that must be denied, check whether anything above the implicit deny lets it through, and remember that a rule lower down never gets a say once a rule above it has matched.",
        solution:
          "Three ideas settle it. First match wins, so the rule that blocks the attacker's address has to sit above the rule that allows HTTPS to the web server from anywhere; in the order you inherit, the allow rule matches first and the block rule is never reached. Least privilege: each allowed flow gets a rule that names one source, one destination and one port, which means HTTPS to the web server, SSH to the web server from the jump server only, and the database port from the web server only. Implicit deny: nothing else needs a rule. SSH from the internet, the internet reaching the database and a staff laptop reaching the database are denied because no rule allows them. The three broad rules in the catalog (allow anything, SSH from anywhere, the user LAN to the database) each break a test and stay out.",
        passPct: 100,
      },
      {
        id: "defense-controls",
        title: "Match the need to the control",
        criterion: "Sort each of the six needs under EDR, MDM, WAF, NAC or WIPS.",
        hint: "Decide where the control has to sit to see the problem: on the endpoint itself, on the phones and tablets the company manages, in front of a web application, at the point a device joins the network, or in the air around the access points.",
        solution:
          "Place each need by where the control works. Endpoint detection and response records what happens on a workstation or server and lets responders investigate and isolate it. Mobile device management enforces settings on phones and tablets and can wipe a lost one. A web application firewall reads HTTP requests and blocks attacks on the application such as injection. Network access control decides whether a device is let onto the network: it checks identity and health at the switch port, and it is also what puts a guest in front of a web page of terms before giving internet access. A wireless intrusion prevention system watches the radio space for rogue access points and attacks on Wi-Fi.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-41r1", "nist-sp800-94"],
    status: "authored",
  },
  {
    id: "lab-4-003",
    examVersion: "SY0-801",
    title: "Predict what SPF, DKIM and DMARC do with six messages",
    summary: "For six emails, predict whether the receiving server delivers, quarantines or rejects, then see each check evaluated. Finish by matching six needs to an application security control.",
    scenario:
      "You run the mail gateway for a company that receives mail claiming to come from Lakeside Outfitters and Copperline Freight (both fictional). Six messages arrive: an invoice from Lakeside's own server, a newsletter sent through an outside mailing service, a message showing the chief executive's address but sent from an attacker's server, an invoice that a customer's old mailbox forwarded, an invoice from a lookalike domain, and a spoof of a domain whose DMARC policy only monitors. For each one the simulation shows the visible From address, the bounce address, the sending server and the DKIM signature. Predict the outcome before you reveal the checks.",
    objective: "Explain how SPF, DKIM and DMARC work together, including alignment and the none, quarantine and reject policies, and match application security controls to a need.",
    objectiveIds: ["4.1"],
    lessonId: "les-4-1-app-email-security",
    component: "EmailAuthTracer",
    difficulty: "advanced",
    estimatedMinutes: 12,
    tasks: [
      {
        id: "email-trace",
        title: "Predict the outcome for each message",
        criterion: "Predict deliver, quarantine or reject for each of the six messages. Your first prediction for a message is the one that counts.",
        hint: "Do the checks in order. SPF: is the sending server on the list for the bounce address's domain? DKIM: is the signature valid, and for which domain? DMARC: does either passing result name the same domain the reader sees in From? Only if neither does, look up what that domain's policy asks the receiver to do.",
        solution:
          "DMARC passes when SPF or DKIM passes for a domain that matches the visible From domain, and only one of the two is needed. The company's own server passes both, aligned: deliver. The mailing service passes SPF only for its own domain, but it signs with Lakeside's key, so DKIM is aligned: deliver. The forwarded invoice fails SPF because the forwarder's server is not on Lakeside's list, but the signature travels with the message: deliver. The spoofed chief executive passes SPF and DKIM for the attacker's own domain, nothing aligns with Lakeside, and Lakeside's policy is reject: reject. The lookalike domain passes everything, because the attacker really controls it: deliver, which shows that authentication proves the sending domain, not that it is trustworthy. The spoof of the monitoring-only domain fails DMARC, but a policy of none asks receivers to take no action: deliver.",
      },
      {
        id: "app-controls",
        title: "Match the need to the application control",
        criterion: "Sort each of the six needs under secrets scanning, static code analysis, code signing, input validation or secure cookies.",
        hint: "Ask what is being protected and when: a credential that must not reach the repository, a flaw in code that has not been run, the origin of software a user downloads, data arriving from a user, or the session after sign-in.",
        solution:
          "Match each need to the moment it acts. Secrets scanning searches commits and builds for keys, tokens and passwords, and can fail the build. Static code analysis inspects source code without running it and finds insecure patterns such as a likely injection flaw. Code signing ties software to its publisher and breaks if the file is altered. Input validation accepts only data of the expected type, length and format. Secure cookie attributes protect the session: HttpOnly keeps scripts from reading the cookie and Secure keeps it off unencrypted connections.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "rfc-7208", "rfc-6376", "rfc-9989", "rfc-6265"],
    status: "authored",
  },
  {
    id: "lab-4-004",
    examVersion: "SY0-801",
    title: "Review a vulnerability scan against the asset inventory",
    summary: "Compare the hosts a scan found with the asset inventory, then decide for seven findings whether to remediate, close as a false positive or rescan with credentials.",
    scenario:
      "Copperline Freight (fictional) ran an unauthenticated network scan of its warehouse network, 10.40.1.0/24. Before anyone reads a finding, you compare the addresses that answered with the asset inventory, which lists six assets with an owner and a status for each. The two lists do not agree in three ways, and each disagreement is a problem in its own right. Then you triage the seven findings the scanner reported. For each one the scanner gives its evidence: something it demonstrated, something it read from a version banner, or something it guessed because it could not sign in.",
    objective: "Use an asset inventory to judge the coverage of a vulnerability scan, and separate confirmed findings from false positives and from findings that need a credentialed scan.",
    objectiveIds: ["4.2", "4.3"],
    lessonId: "les-4-2-assets-identification",
    component: "ScanReviewLab",
    difficulty: "intermediate",
    estimatedMinutes: 10,
    tasks: [
      {
        id: "scan-reconcile",
        title: "Reconcile the scan with the inventory",
        criterion: "Answer the three questions about how the scan and the inventory differ. Your first answer to each question is the one that counts.",
        hint: "Go down both lists address by address. Three kinds of mismatch are possible: an address that answered but has no record, a record marked in service whose address did not answer, and a record marked retired whose address still answered.",
        solution:
          "Compare the lists in both directions. One address answered the scan with no record in the inventory: an unknown device, to be found and identified before any result is trusted. One asset that is in service did not answer, the HR laptop, which was off the network during the scan: a coverage gap, because no findings is not the same as no vulnerabilities. One server recorded as decommissioned still answered: retirement was never finished, so it is running without patches or monitoring and should be sanitized, removed and its record corrected. The inventory is what turns a list of responding addresses into a statement about coverage.",
        passPct: 66,
      },
      {
        id: "scan-triage",
        title: "Triage the findings",
        criterion: "Decide for each of the seven findings whether to remediate it, document and close it as a false positive, or rescan with credentials.",
        hint: "Read the evidence line, not the finding's title or severity. Did the scanner actually do the thing it reports, did it infer it from a banner or a guess, and has anyone produced evidence that contradicts it?",
        solution:
          "The evidence decides. Where the scanner demonstrated the weakness itself, for example by completing a handshake with an old protocol version or signing in with a default password, the finding is confirmed: remediate, then rescan to verify. Where the finding rests only on a version banner or a generic response header and the owner shows that the fixed build is installed, or that the software is not there at all, the scanner was wrong: record the evidence and close it as a false positive so that it does not return every week. Where the scanner could not sign in and is guessing at low confidence, it can neither confirm nor rule the problem out: run a credentialed scan, which reads the real patch level and configuration. The same goes for a host with no findings at all when the scanner notes that its probes were filtered: that is a gap, not a clean result. The retired server with critical findings on an unsupported system is remediated by finishing its decommissioning.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-115", "nist-sp1800-5"],
    status: "authored",
  },
  {
    id: "lab-4-005",
    examVersion: "SY0-801",
    title: "Prioritize ten vulnerabilities for one patch team",
    summary: "Give ten open findings a priority using severity, known exploitation, exposure, asset value and compensating controls, then sort six reports by reporting channel.",
    scenario:
      "Lakeside Outfitters (fictional) has ten open findings and one patch team. The list arrives sorted by CVSS score, from 9.8 down to 5.3, and the team's habit is to start at the top. The context says otherwise: one of the two highest scores sits on a test machine with no route to anything else, a lower score is on the VPN gateway and is being exploited in the wild, and one finding already has a firewall rule in front of it. Give each finding one of three priorities: fix now, next patch cycle or scheduled. The simulation uses a simple points model, a teaching aid and not a standard, to show how the context moves the order.",
    objective: "Prioritize vulnerabilities using CVSS together with exploitation in the wild, exposure, asset criticality and compensating controls, and tell internal reporting, bug bounty programs and responsible disclosure apart.",
    objectiveIds: ["4.3"],
    lessonId: "les-4-3-vuln-prioritization",
    component: "PriorityLab",
    difficulty: "advanced",
    estimatedMinutes: 12,
    tasks: [
      {
        id: "vuln-priorities",
        title: "Set a priority for each finding",
        criterion: "Give each of the ten findings a priority, then check them. They are graded the first time you check.",
        hint: "For each finding ask four questions beyond the score. Is it being exploited in the wild? Can the internet reach it? How much does the business depend on the asset? Is a control already reducing the risk? A high score with every answer in its favour can wait; a lower score with every answer against it cannot.",
        solution:
          "Severity is one input. Known exploitation counts most after it, then exposure and the value of the asset, and an effective compensating control takes urgency away. Fix now: the VPN gateway and the staff browsers (exploited and internet-facing), the domain controller (exploited, on the most valuable internal asset) and the store's SQL injection (critical, internet-facing, takes payments, and the testers exploited it). Next patch cycle: the file server, which is exploited in the wild but already has a firewall rule limiting the vulnerable port to the backup server; the HR database and the wiki, which are high severity but internal with no known exploitation. Scheduled: the 9.8 on the isolated test machine, the medium on the brochure website with no logins or customer data, and the printer. The answer key shows each finding's points.",
      },
      {
        id: "report-channels",
        title: "Sort the reports by channel",
        criterion: "Sort each of the six descriptions under internal reporting, bug bounty program or responsible disclosure.",
        hint: "Two questions separate them. Does the report stay inside the organization? If it involves an outsider, is a reward paid for a valid finding, or is there only a safe and agreed way to report?",
        solution:
          "Internal reporting stays inside: system owners receive their open findings and due dates, leadership sees trends and overdue items, and a penetration test report is assigned to owners in the same way. A bug bounty program invites outside researchers to test within a published scope and pays for valid findings; the payment is what marks it. Responsible disclosure is the unpaid version in both directions: an organization publishes how to report a flaw and promises good-faith reporters safety, and a person who finds a flaw in someone else's product tells the vendor privately and waits for a fix before publishing.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "first-cvss-v31", "cisa-kev", "cisa-ssvc"],
    status: "authored",
  },
  {
    id: "lab-4-006",
    examVersion: "SY0-801",
    title: "Tune a SIEM rule for failed sign-ins",
    summary: "Set the threshold and an exclusion for a failed sign-in rule so that it alerts on both attacks and nothing else, choose which alert to investigate first, then match six questions to a monitoring tool.",
    scenario:
      "Riverbend Water (fictional) collects sign-in events from its workstations, servers and VPN portal into a SIEM. One hour of events contains five stories: a user who mistypes a password twice, a user back from leave who tries old passwords, a backup job retrying with an expired password every thirty seconds, password spraying from an outside address that ends in a successful sign-in, and repeated guesses at the admin account from another outside address. The rule alerts when one source has too many failed sign-ins within five minutes. Set too low it buries the analysts in false positives; set too high it misses an attack. Tune it, submit it, then decide which alert comes first.",
    objective: "Tune an alert to reduce false positives without missing attacks, prioritize alerts, and match monitoring tools and protocols (NetFlow, SNMP, syslog, SCAP, packet analysis) to a question.",
    objectiveIds: ["4.4"],
    lessonId: "les-4-4-monitoring",
    component: "SiemAlertLab",
    difficulty: "advanced",
    estimatedMinutes: 12,
    tasks: [
      {
        id: "siem-tune",
        title: "Tune and submit the rule",
        criterion: "Submit a setting under which both attacks raise an alert and none of the three harmless sources does. The first rule you submit is the one that counts.",
        hint: "Count the most failures each source reaches inside any five minutes and write the five numbers down. The threshold has to fall between the largest number an ordinary user reaches and the smaller attack. One harmless source reaches more than the smaller attack does, so no threshold can separate the two: it needs a different treatment.",
        solution:
          "List the most failures each source reaches inside five minutes: two for the typist, four for the returning user, ten for the backup job (forty over the hour), twelve for the spray and six for the guesses at admin. A threshold of three alerts on the returning user, and a threshold of ten misses the six guesses, so five is the setting that sits above ordinary mistakes and below the smaller attack. The backup job reaches ten, more than that attack, so any threshold low enough to catch the guesses also fires on the backup job. It is a real fault: fix the expired password at the source, then exclude the service account from this rule. With the threshold at five and the service account excluded, the rule raises two alerts, both true positives. Tuning is this cycle: raise the threshold past normal behaviour, remove known noise at its source, and check that nothing real has been lost.",
        passPct: 100,
      },
      {
        id: "siem-first",
        title: "Choose the alert to investigate first",
        criterion: "Pick the one alert of the four that should be investigated first. Your first choice is the one that counts.",
        hint: "Volume is not the measure. Ask which alert describes something that has already succeeded, and where the source is.",
        solution:
          "Investigate the spray that ended in a successful sign-in. An outside address now holds a working password, so an account is already compromised: end its sessions, reset the password and review what it did. The guesses at admin came from outside but never succeeded, so blocking the source and confirming that lockout works is enough for now. The backup job has by far the most failures and is not an attack, and the returning user's four failures followed by a success from an internal workstation are ordinary.",
      },
      {
        id: "monitoring-tools",
        title: "Match the question to the monitoring tool",
        criterion: "Sort each of the six questions under NetFlow, SNMP, syslog, SCAP or port mirroring with a packet analyzer.",
        hint: "Decide what kind of data would answer the question: a summary of who talked to whom, the health and counters of a device, event messages sent to a collector, a check of configuration against a baseline, or the contents of the traffic itself.",
        solution:
          "Match the question to the data. NetFlow summarizes conversations: addresses, ports, times and volumes, without contents. SNMP polls devices for health and counters such as interface status and processor load, and receives notifications from them. Syslog carries event messages from many systems to a central collector. SCAP checks systems against a configuration baseline and known vulnerabilities in a standard, automated way. Port mirroring copies a switch's traffic to a packet analyzer or a sensor without putting anything in the traffic path, and it is the only one of the five that shows what was actually in the packets.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-92", "rfc-5424", "rfc-7011"],
    status: "authored",
  },
  {
    id: "lab-4-007",
    examVersion: "SY0-801",
    title: "Run a quarterly account review",
    summary: "Step through SAML, OAuth and OpenID Connect sign-ins, match six needs to a protocol, name six account types and find the accounts that need action in a quarterly review.",
    scenario:
      "Willowcreek Analytics (fictional) is tidying up its identity systems. The first part of the simulation steps through a SAML, an OAuth 2.0 and an OpenID Connect sign-in side by side, which is not graded and is worth reading before the rest. The graded work is what the identity team does every quarter. Six requests have come in from project teams, each needing the right protocol or directory service. Six accounts need their type recorded. Then the account list itself: ten accounts, each with its type, who stands behind it, its last sign-in and its status. Policy says to disable accounts unused for more than 90 days, accounts whose holder has gone and accounts with no owner, and to explain every use of an emergency account.",
    objective: "Choose between SAML, OAuth, OpenID Connect and LDAP for a need, tell account types apart, and carry out an account review that finds orphaned, inactive, ownerless and misused accounts.",
    objectiveIds: ["4.5"],
    lessonId: "les-4-5-federation-sso",
    component: "FederationFlowExplorer",
    difficulty: "intermediate",
    estimatedMinutes: 12,
    tasks: [
      {
        id: "protocol-fit",
        title: "Match the need to the protocol",
        criterion: "Sort each of the six needs under SAML, OAuth, OpenID Connect or LDAP.",
        hint: "Ask what the application wants to end up with: proof of who the user is, permission to act on the user's behalf, or an answer from the directory. Then look at the format mentioned: signed XML, a signed JSON token, or a directory lookup.",
        solution:
          "Sort by what the application receives. SAML carries signed XML assertions from an identity provider to a service provider and is the usual choice for enterprise web single sign-on with a partner. OAuth is authorization, not authentication: it gives an application a scoped, revocable token to call an API on the user's behalf without ever seeing the password. OpenID Connect adds an identity layer on top of OAuth and returns a signed JSON ID token, which is what a 'sign in with' button needs. LDAP is the protocol for querying a directory: looking up entries and group memberships and checking a name and password against it.",
      },
      {
        id: "account-types",
        title: "Name the account type",
        criterion: "Sort each of the six accounts under user, privileged, service, third-party or emergency access.",
        hint: "Ask who or what signs in with it and how much it can do. A person doing their daily job, a person administering systems, a program with no person typing, someone from outside the organization, or nobody at all unless normal sign-in has failed.",
        solution:
          "Sort by who uses it and what it can do. A user account is one person's everyday access. A privileged account can administer systems, whether the whole directory or a single laptop, and should be used only for administration. A service account belongs to a program or job, and no person types its password. A third-party account belongs to someone outside the organization, such as a contractor. An emergency access account, often called break-glass, is sealed away for the moment normal sign-in is unavailable.",
      },
      {
        id: "account-review",
        title: "Find the accounts that need action",
        criterion: "Select every account in the list that needs action under the policy, without selecting accounts that are in order, then check your review.",
        hint: "Read each row against the four policy rules one at a time: is the holder still here, is there a named owner, has it been used in the last 90 days, and if it is an emergency account, has it been used at all? An account that is already disabled needs nothing more.",
        solution:
          "Five accounts need action. A user account whose holder has left is still enabled and was used two days ago: disable it and treat the recent use as a possible incident. A current employee's account has not signed in for 204 days, well past the 90-day limit. A service account has no owner recorded, so nobody rotates its credential or would notice misuse. A vendor account is still enabled although the contract has ended, and it has been unused for 400 days. The emergency account was used six days ago, which has to match a recorded emergency or be investigated. The rest are in order: active accounts with a current holder or owner, and the leaver's account that is already disabled.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-63c-4", "oasis-saml-overview", "rfc-6749", "oidc-core", "nist-sp800-53r5-ac-2-3"],
    status: "authored",
  },
  {
    id: "lab-4-008",
    examVersion: "SY0-801",
    title: "Configure role-based access for a finance application",
    summary: "Fix the permissions of four roles until eight access tests pass with nothing extra granted, then name access control models, judge six sign-ins for MFA and audit a password policy.",
    scenario:
      "Pinecrest Timber (fictional) has a finance application whose role permissions grew by exception over several years. There are four roles (accounts payable clerk, accounts payable manager, auditor and IT administrator), each with a job description, and five permissions. The configuration you inherit lets a clerk approve payments and lets the IT administrator see everything. Eight access tests show at once who can do what, a separation of duties check watches for anyone who can both create an invoice and approve its payment, and a holiday cover switch offers to give the manager the clerk's role as well. When the configuration is right, submit it. Three shorter parts follow, the last on a password policy exported by Harborview Dental (fictional).",
    objective: "Configure role-based access control with least privilege and separation of duties, recognize access control models, tell real multifactor authentication from one factor used twice, and judge a password policy against current NIST guidance.",
    objectiveIds: ["4.5"],
    lessonId: "les-4-5-access-control",
    component: "AccessControlLab",
    difficulty: "advanced",
    estimatedMinutes: 15,
    tasks: [
      {
        id: "rbac-configure",
        title: "Configure and submit the roles",
        criterion: "Submit a configuration in which all eight access tests pass, nobody can both create an invoice and approve its payment, and no role has a permission missing or to spare. The first one you submit counts.",
        hint: "Start from the job descriptions, not from what is ticked. For each role, clear every permission, then tick only what its description calls for. Check the separation of duties line after every change, including the one you can make without touching a permission.",
        solution:
          "Grant each role exactly what its job description names and nothing else. The clerk enters and looks up invoices: view and create. The manager reviews invoices and approves payments: view and approve, and not create. The auditor reads invoices and the audit log: both view permissions, one of which the inherited configuration left out. The IT administrator manages user accounts and has no reason to see financial records: that one permission only. Leave holiday cover off. Giving the manager the clerk's role as well makes each role look clean while one person can raise an invoice and approve its payment, which is exactly what separation of duties forbids. The grading has eleven checks: the eight access tests, no conflict, nothing extra and nothing missing.",
        passPct: 100,
      },
      {
        id: "access-models",
        title: "Name the access control model",
        criterion: "Sort each of the eight descriptions under role-based, rule-based, time-based, mandatory, discretionary or just-in-time.",
        hint: "Find what decides the access in each description: the person's job, a condition written into the system, the clock, a label set by a central authority, the owner of the resource, or a request granted for a short period.",
        solution:
          "Name the thing that makes the decision. Role-based: permissions attach to a job role and people get them by holding the role. Rule-based: a rule written into the system applies to everyone, whoever they are. Time-based: access depends on the hour or the day. Mandatory: a central authority sets labels on data and clearances on people, and nobody, including the owner, can override them. Discretionary: the owner of a resource decides who else may use it. Just-in-time: elevated access is granted on request for a limited period and then removed, so that nobody holds standing privilege.",
      },
      {
        id: "mfa-or-not",
        title: "Two factors, or one factor twice?",
        criterion: "Sort each of the six sign-ins under multifactor or single factor.",
        hint: "Name the factor type behind each step: something you know, something you have, or something you are. Count the different types, not the number of steps.",
        solution:
          "Multifactor means at least two different types of factor. A password with a code from an authenticator app is something you know plus something you have. A smart card with a PIN is something you have plus something you know. A hardware security key that responds only to an enrolled fingerprint is something you have plus something you are. A password followed by a security question or by a PIN is something you know used twice, and a fingerprint followed by a face scan is something you are used twice. Two steps of one type are still a single factor, however many steps there are.",
      },
      {
        id: "password-policy",
        title: "Audit the password policy",
        criterion: "Select every setting in the report that conflicts with NIST SP 800-63B-4, without selecting settings that are in line with it, then check your review.",
        hint: "Current guidance favours length and screening over rules that make passwords hard to remember. Ask of each setting: does it help users choose long, unique passwords and use a password manager, or does it push them towards short, predictable ones that are changed on a timetable?",
        solution:
          "Seven settings conflict with the guidance. The minimum length of 8 is too short where the password is the only factor, which the first line says it is for most staff. A maximum of 16 is too low: at least 64 characters should be allowed so that passphrases fit. Composition rules that demand upper case, lower case, digits and symbols should go. So should routine expiry every 60 days: change a password when there is evidence of compromise, not on a calendar. New passwords are not checked against a blocklist of known-bad values. Pasting and password manager autofill are blocked. A hint is shown on the sign-in page, where it helps an attacker as much as the user. The first line only gives context, and three settings are sound: a change is forced on evidence of compromise, passwords are stored with a salted, deliberately slow hash, and repeated failures are slowed down.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-rbac-project", "nist-sp800-63b-4"],
    status: "authored",
  },
  {
    id: "lab-4-009",
    examVersion: "SY0-801",
    title: "Put guardrails on a nightly account automation",
    summary: "Choose guardrails so that an account job runs unattended on a normal night and stops itself on a bad one, review a release workflow, then match scenarios to automation use cases and AI capabilities.",
    scenario:
      "Lakeside Outfitters (fictional) runs a nightly job with one rule: make the directory match the HR export. Anyone in the export without an account gets one, and any account not in the export is disabled. The directory holds ten staff accounts, one service account and one emergency access account, and HR has never listed the last two. The simulation runs the job on two nights at once: a normal night with one leaver and one new starter, and a night when the export failed part-way and contains two rows. Three guardrails can be switched on or off. Find the set under which the normal night finishes with nobody involved and the bad night changes nothing, then submit it. The release workflow for the company's storefront is next.",
    objective: "Explain the benefits and risks of automation, choose guardrails that stop an automated job from repeating a mistake at machine speed, find insecure steps in a release pipeline, and recognize automation use cases and AI capabilities.",
    objectiveIds: ["4.6"],
    lessonId: "les-4-6-automation",
    component: "AutomationGuardrailsLab",
    difficulty: "advanced",
    estimatedMinutes: 14,
    tasks: [
      {
        id: "automation-guardrails",
        title: "Choose and submit the guardrails",
        criterion: "Submit a set of guardrails under which the normal night disables only the leaver and creates the new starter with nothing waiting, and the truncated export changes nothing. The first set you submit counts.",
        hint: "Switch the guardrails on one at a time and read both outcomes after each change. A guardrail that stops the bad night but also interrupts every ordinary night has not solved the problem. Ask which accounts the rule should never touch, and how many changes an ordinary night really needs.",
        solution:
          "Two guardrails on, one off. Protect the non-person accounts: the service account and the emergency account were never in the HR file, so the bare rule treats them as leavers every night, which is a fault in the logic and not in the data. Set the change limit: a normal night disables one leaver, so a run that wants to disable more than two accounts halts and alerts a person, and the truncated export stops before changing anything. The limit only works once the protected accounts are excluded, otherwise it trips every night and gets ignored or raised. Leave manual approval of every change off: it would be safe, but the new starter has no account in the morning and a reviewer shown routine changes daily soon approves without reading. Good guardrails let routine work run and make abnormal work ask for a person.",
        passPct: 100,
      },
      {
        id: "release-workflow",
        title: "Find the insecure steps in the pipeline",
        criterion: "Select every step of the release workflow that weakens the pipeline's security, without selecting steps that are sound, then check your review.",
        hint: "Follow one change from a developer's push to production and ask at each step: who could start this, who checked it, is the thing deployed the thing that was tested, what can the pipeline's own credential do, and when do the security checks run?",
        solution:
          "Eight steps weaken the pipeline. Any branch can start a production release, where only the protected main branch should. The author may approve their own merge request, so there is no second reviewer. Failing unit tests do not stop the run. Production rebuilds from source instead of promoting the signed artifact that was tested, so what ships is not what was checked. There is no approval before production. The runner holds an organization-wide admin token that never expires, where a short-lived credential scoped to this deployment is needed. A debug step prints every environment variable, secrets included, to the build log. The security scans run after the production deploy and only report. The sound steps are installing dependencies from a lock file with checksums, signing the build, deploying that artifact to staging, automatic rollback on failure and the record of who approved what.",
      },
      {
        id: "automation-use-cases",
        title: "Name the automation use case",
        criterion: "Sort each of the six scenarios under user provisioning, resource provisioning, desired state management, anomaly detection or ticket management.",
        hint: "Ask what the automation acts on: people's accounts, infrastructure such as servers and networks, the gap between how a system is and how it is declared to be, behaviour that departs from normal, or the work items people track.",
        solution:
          "Sort by what is being automated. User provisioning creates, changes and removes accounts as people join, move and leave. Resource provisioning builds infrastructure such as servers, storage and networks from a template. Desired state management keeps comparing a system with its declared configuration and corrects any drift. Anomaly detection learns what normal looks like and flags departures from it. Ticket management opens a case, attaches the evidence, assigns it and merges duplicates without a person doing the clerical work.",
      },
      {
        id: "ai-capabilities",
        title: "Name the AI capability",
        criterion: "Sort each of the five scenarios under agentic, chatbot, predictive analysis or AI-augmented baseline.",
        hint: "Ask what the AI is doing: taking actions towards a goal with tools, answering a person's questions in conversation, forecasting what is likely to happen, or learning what normal looks like so that departures stand out.",
        solution:
          "Sort by what the AI does. Agentic AI decides on and carries out steps towards a goal using tools, with limited supervision, which is why it needs the tightest guardrails, such as a person's approval before it disables an account. A chatbot answers questions in conversation and acts only by replying. Predictive analysis uses past data to forecast what is likely, such as which systems will be attacked or fail next. An AI-augmented baseline learns each user's or system's normal behaviour and keeps it up to date, so that a departure can be flagged.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nsa-cisa-cicd", "nist-sp800-204d", "cisa-agentic-ai-2026"],
    status: "authored",
  },
  {
    id: "lab-4-010",
    examVersion: "SY0-801",
    title: "Preserve the evidence in a phishing incident",
    summary: "Walk one incident through the response life cycle, name six preparation activities, put five kinds of evidence in order of volatility and find the breaks in a chain of custody log.",
    scenario:
      "Harborview Dental (fictional) has an incident response plan, playbooks and a team that ran a tabletop exercise three months ago. On Tuesday morning a reception PC raises an alert and the receptionist reports an odd sign-in prompt. The first part of the simulation walks that incident from preparation to lessons learned and is not graded. The graded parts are the skills it relies on. The training lead needs six activities named for the preparation plan. The handlers need to know what to collect first from the affected PCs. And an evidence item, the disk image of the reception PC, has come back from an outside laboratory with a custody log that legal counsel wants checked before it is relied on.",
    objective: "Describe the incident response life cycle and its preparation activities, collect evidence in order of volatility, and judge whether a chain of custody is intact.",
    objectiveIds: ["4.7"],
    lessonId: "les-4-7-ir-prep-investigation",
    component: "IncidentLifecycleWalkthrough",
    difficulty: "intermediate",
    estimatedMinutes: 12,
    tasks: [
      {
        id: "preparation-activities",
        title: "Name the preparation activity",
        criterion: "Sort each of the six descriptions under training, testing, tabletop exercise, simulation or playbook.",
        hint: "Ask whether people are learning, talking, doing or reading. Is knowledge being given to a role, is a procedure being checked for a pass or fail, is a scenario being discussed around a table, is a real attack being imitated, or is it a written set of steps?",
        solution:
          "Sort by what actually happens. Training gives people the knowledge their role needs, such as how to recognize and report an incident. Testing checks that a system or procedure works, with a pass or fail result: a restored backup, a call list that reaches everyone. A tabletop exercise is a discussion: people talk through a scenario and their roles, and nothing is touched. A simulation imitates a real attack in practice, which covers both a red team working against the live environment and an imitation phishing email sent to staff. A playbook is the written, step-by-step response to one type of incident.",
      },
      {
        id: "volatility-order",
        title: "Order the evidence by volatility",
        criterion: "Put all five kinds of evidence in order, with the one that disappears soonest at the top, then check the order.",
        hint: "For each item ask what would destroy it and how soon: switching the machine off, a restart, a day of normal use, the end of a retention period, or nothing for years.",
        solution:
          "Collect what disappears first. Memory contents, running processes and open network connections are gone the moment the machine loses power and change every second while it runs. Temporary files are cleared on restart or when space is needed. The hard disk survives a shutdown but is altered by every minute of use, so it is imaged before it is analysed. Logs already sent to the central log server sit on another system until their retention period ends. Backup tapes in the archive are the most stable and will still be there next week. This is the order of volatility from RFC 3227: capture memory before disk, and never switch a machine off first.",
        passPct: 100,
      },
      {
        id: "custody-review",
        title: "Find the breaks in the chain of custody",
        criterion: "Select every entry in the custody log that breaks the chain, without selecting entries that are in order, then check your review.",
        hint: "Read down the log holding three things in mind at once: the person handing the item over should be the person the line above says held it, the times should only go forwards, and every hash should equal the one taken at collection. Every entry also needs a name.",
        solution:
          "Four entries break the chain. One examination records the item as received from someone who, according to the log, never held it, so a person handled the evidence without being recorded. The next entry is timed earlier than the one above it, which means the log was not written as custody changed. The transfer to the outside laboratory has no signature, leaving a period when anyone could have had the item. The laboratory's examination records a hash that differs from the one taken at collection, so the data can no longer be shown to be what was collected. The first four entries are how it should look: a hash at collection, each handover from the named previous holder, times in order, and the same hash when the item is examined.",
        passPct: 75,
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-61r3", "rfc-3227", "nist-sp800-86"],
    status: "authored",
  },
  {
    id: "lab-4-011",
    examVersion: "SY0-801",
    title: "Make six decisions in a ransomware incident",
    summary: "Decide how to contain, investigate, answer the demand, recover, notify and review a ransomware incident, then sort response actions and notifications and review a post-incident report.",
    scenario:
      "Copperline Freight (fictional) has a response plan, a ransomware playbook and an offline backup taken on Sunday night. It is Monday, 06:40. Three dispatch PCs and the dispatch file server show a ransom note, and files on them are still being renamed. The note demands payment within 72 hours and claims that customer shipping records were copied, some of them personal data of customers in the European Union. You make six decisions: the first move, what to do before rebuilding, how to handle the demand, how to get back to work, who is told and when, and what happens afterwards. The simulation plays out the result. Later parts sort actions and notifications, and review the first draft of the report on this incident.",
    objective: "Apply containment, eradication, recovery and post-incident activities in the right order, handle a ransom demand and notification duties, and judge a post-incident report and its lessons learned.",
    objectiveIds: ["4.7"],
    lessonId: "les-4-7-ir-containment-post",
    component: "RansomwareDecisionLab",
    difficulty: "advanced",
    estimatedMinutes: 15,
    tasks: [
      {
        id: "ransomware-decisions",
        title: "Make the six decisions",
        criterion: "Choose an option for each of the six decisions. The set you hold when the sixth is first chosen is the one that counts, so settle each choice before making the last.",
        hint: "For each decision ask what it must not destroy or delay. Stopping the spread should not cost you the evidence in memory. Getting back to work should not put the data back within the attacker's reach. A decision about money or the law belongs to the people who answer for it.",
        solution:
          "Contain first, and in a way that keeps evidence: disconnect the four machines from the network and leave them powered on. Watching lets the encryption spread, and cutting the power loses what was only in memory. Before rebuilding, capture memory and a disk image from a sample and record the hashes; reimaging at once destroys the only record of how the attacker got in. Pass the demand to leadership, who decide with legal counsel, the insurer and law enforcement, and nobody else contacts the attacker. Eradicate before recovering: remove the attacker's access, fix the way in and check the backup is clean, then restore the most critical service first. Follow the communication plan: the privacy regulator has to be told within 72 hours of the company becoming aware, and affected customers get confirmed facts from one spokesperson. Afterwards hold a blameless lessons-learned review with owners and dates for every action.",
      },
      {
        id: "response-stages",
        title: "Name the response stage",
        criterion: "Sort each of the eight actions under containment, eradication, recovery or post-incident activity.",
        hint: "Ask what the action achieves. Does it limit the damage while leaving the cause in place, remove the attacker's foothold or the weakness used, return systems to normal use and confirm they are sound, or look back to learn?",
        solution:
          "Sort by purpose. Containment limits the damage now: isolating a laptop, quarantining an attachment, disabling an account, ending its sessions and blocking an address. Nothing has been removed or repaired yet. Eradication removes the cause: the attacker's accounts, scheduled tasks and malware, and the vulnerability they used. Recovery returns systems to normal operation and proves they are sound: restoring from a checked backup, having the owner confirm it works, and watching rebuilt systems for signs the attacker is still present. Post-incident activity looks back: root cause analysis and the lessons-learned review.",
      },
      {
        id: "notification-audiences",
        title: "Name the kind of notification",
        criterion: "Sort each of the six notifications under stakeholders, customers, law enforcement or mandatory reporting.",
        hint: "Ask who is being told and whether the organization has a choice. Reporting that a law, regulation or contract requires, usually with a deadline, is its own category whoever receives it.",
        solution:
          "Sort by audience and by duty. Stakeholders are those with an interest in the incident who need accurate updates to make their decisions: executives inside the organization, and suppliers, partners and insurers outside it. Customer notification goes to the people affected, with confirmed facts and practical advice. Law enforcement can investigate, may hold decryption tools or intelligence, and uses reports to protect other victims. Mandatory reporting is whatever a law or regulator requires, to a deadline: a privacy regulator within 72 hours of becoming aware of a personal data breach, or a securities disclosure within four business days of deciding an incident is material.",
      },
      {
        id: "report-review",
        title: "Review the post-incident report",
        criterion: "Select every line of the draft report that falls short, without selecting lines that are sound, then check your review.",
        hint: "A good report records what happened from evidence, finds causes the organization can fix and turns them into actions someone will complete. Test each line against those three, and ask of each action: who owns it, by when, and how would anyone know it was done?",
        solution:
          "Seven lines fall short. The timeline is to be rebuilt later from memory, when it should come from tickets, logs and handlers' notes. The root cause stops at 'a dispatcher opened an attachment', which is how it started, not why one attachment was enough. A named employee is to receive a warning, which teaches everyone else not to report. One action, 'improve security awareness', is owned by everyone and due 'ongoing', so nobody can complete or check it. The evidence was deleted to free disk space, although a regulator, insurer or court may ask for it later. The full report, which describes weaknesses, is to go to all staff, all customers and the public website. No follow-up is planned. The sound lines are the summary, the honest detection gap, what worked and what failed, and the three actions that have one owner, a date and a result that can be checked.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-61r3", "cisa-ransomware-response-checklist", "cisa-stopransomware-guide", "gdpr-art-33"],
    status: "authored",
  },
  {
    id: "lab-4-012",
    examVersion: "SY0-801",
    title: "Investigate one account across five logs",
    summary: "Match questions to data sources, correct a timeline built from five logs in two time zones, flag the abnormal entries, choose the conclusion the evidence supports, then sort evidence techniques and stakeholders.",
    scenario:
      "An alert at Willowcreek Analytics (fictional) says the account p.lindqvist moved an unusual amount of data last night. Did the employee take client files, or did someone else use the account? Five systems each recorded part of the story in their own format: the door controller, the sign-in log, VPN accounting, the file server audit log and the flow collector. Two of them print local time, two hours ahead of UTC, and three print UTC. Sorted as printed, the merged timeline shows things that cannot have happened. Convert every source to UTC, read the corrected timeline, flag what is abnormal and decide what the evidence supports. The other three parts cover which source answers which question, how evidence is kept intact, and who else the investigator needs.",
    objective: "Use log data, flow records, metadata and other sources to support an investigation: choose the right source, normalize and correlate entries, keep evidence intact and involve the right stakeholders.",
    objectiveIds: ["4.8"],
    lessonId: "les-4-8-investigation-data",
    component: "InvestigationTimelineLab",
    difficulty: "advanced",
    estimatedMinutes: 15,
    tasks: [
      {
        id: "data-sources",
        title: "Match the question to the data source",
        criterion: "Sort each of the seven questions under authentication log, physical access log, NetFlow/IPFIX, packet capture, endpoint log or metadata.",
        hint: "Ask what the answer would look like: a sign-in result, a door event, a summary of a conversation between two addresses, the contents of the traffic, something that happened on one machine, or a property of a file.",
        solution:
          "Match the question to what each source records. The authentication log shows failures, successes, source addresses and whether MFA was passed. The physical access log shows who badged through which door and when. Flow records summarize every conversation by address, port, time and volume, and still do so when the traffic is encrypted, so they answer how much went where. Only a packet capture holds the contents of the traffic. Endpoint logs record what happened on the machine itself: processes started, files changed, devices plugged in. Metadata is data about data, such as a document's author and timestamps.",
      },
      {
        id: "timeline-anomalies",
        title: "Flag the abnormal entries on the corrected timeline",
        criterion: "Convert every source to UTC, select every entry on the corrected timeline that shows abnormal activity, then check your review.",
        hint: "Tick the box that converts the sources to UTC first: the entries to flag appear only then. Compare each entry with what the same account did during the working day, and look for entries that only become suspicious when read together with the one before.",
        solution:
          "Normalize the time first: two sources print local time, so sorting by the printed time puts entries out of their true position and makes it look as if files were read after the VPN session closed. In UTC the sequence makes sense, and four entries are abnormal. Six failed sign-ins in a row from an outside address. A success from the same address straight afterwards, after four MFA prompts, which is MFA fatigue, at a time when the door log shows the employee had already left the building. A read of 1,240 files from the VPN address, against 14 files during the working day. And a flow record of 2.1 GB from the file server to that VPN address. The morning sign-in, the badge events, a colleague's sign-in and the daytime file read are normal. The VPN session entries tie the outside address to the internal one; the rules do not flag them on their own.",
        passPct: 75,
      },
      {
        id: "timeline-conclusion",
        title: "Choose the conclusion the evidence supports",
        criterion: "Pick the one explanation of the three that the corrected timeline supports. Your first choice is the one that counts.",
        hint: "Test each explanation against two facts from the corrected timeline: where the employee was when the files were read, and which address they were read from.",
        solution:
          "The account was probably taken over and used from outside. The failed guesses, the success after four MFA prompts and the outside address all come after the employee badged out, and the mass read came from the VPN address, not the desk PC, which rules out copying from the desk before going home. The logs do not contradict each other; they only appeared to while local times were being compared with UTC. Treat the account as compromised: disable it, end its sessions and reset its credentials. It remains a working theory until the employee's own devices and an interview, arranged with HR, confirm or change it.",
      },
      {
        id: "evidence-techniques",
        title: "Name the evidence technique",
        criterion: "Sort each of the six descriptions under hashing, memory dump, bit-level copy or snapshot.",
        hint: "Ask what is being captured or proved: that a file is unchanged, what was in RAM, every sector of a storage medium, or the state of a virtual machine at one moment.",
        solution:
          "Sort by what is captured. Hashing proves integrity: a digest recorded at collection and checked again later shows that a file or a log has not changed. A memory dump writes the contents of RAM to a file and has to be taken before the machine is powered off. A bit-level copy reproduces every sector of a drive through a write blocker, including deleted files and unused space, which copying folders by hand leaves out. A snapshot records the state of a virtual machine or volume at a point in time, so that work can continue on a copy.",
      },
      {
        id: "investigation-stakeholders",
        title: "Bring in the right stakeholder",
        criterion: "Sort each of the six needs under Human Resources, accounts or legal.",
        hint: "Ask who owns the thing the investigator needs: the employment relationship and personnel records, the payment records, or the question of what the law allows and requires.",
        solution:
          "Sort by ownership. Human Resources owns the employment relationship: it arranges interviews, runs any disciplinary process and holds the role, hours and leave records that give log entries their context. The accounts department holds payment records and can trace invoices, bank details and salary payments. Legal counsel decides what the investigation may collect and read, and advises on preserving evidence for court, legal holds and reporting duties. Security supplies the evidence; it does not discipline staff or decide what the law permits.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-92", "nist-sp800-86", "rfc-7011"],
    status: "authored",
  },
];
