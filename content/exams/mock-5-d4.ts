import type { Question } from "@/lib/content/schemas";

/**
 * Mock exam 5, domain 4 (Security Operations): 24 reserved questions.
 * Original questions written for this form only. They are used in no lesson,
 * quiz, practice set or other mock exam. Organizations, people, addresses and
 * figures are fictional.
 */
const base = {
  examVersion: "SY0-801" as const,
  domain: "4" as const,
  pool: "mock" as const,
  status: "authored" as const,
};

export const MOCK_5_D4: Question[] = [
  // ------------------------------------------------------------------ 4.1
  {
    ...base,
    id: "q-4-1-501",
    objectiveId: "4.1",
    subtopicId: "4.1.a",
    lessonId: "les-4-1-hardening-deception",
    topic: "Reading a server build review",
    difficulty: "intermediate",
    type: "single",
    stem: "Harborview Dental reviews a new application server against the server hardening steps in NIST SP 800-123 before it goes live. The review record is shown. Which hardening step is still incomplete?",
    exhibit:
      "Build review: app-server-07 (before go-live)\n" +
      "Operating system    patched 3 days ago; patches tested first\n" +
      "Listening services  HTTPS 443; SSH 22 from the admin network only\n" +
      "Default accounts    guest disabled; built-in administrator renamed\n" +
      "Failed sign-ins     no limit set; accounts never lock\n" +
      "Write access        application account: its own data folder only\n" +
      "Host firewall       on; inbound default deny",
    choices: [
      { id: "a", text: "Remove unnecessary services: SSH must not listen on any network", rationale: "Administrators need a way in. SSH limited to the admin network is a service the server needs, not an unnecessary one." },
      { id: "b", text: "Configure authentication: lock accounts after repeated failures", rationale: "Correct. The authentication step includes locking accounts after a limited number of failed attempts. With no limit, passwords can be guessed without end." },
      { id: "c", text: "Configure resource controls: the application account can write", rationale: "The account can write only to its own data folder. Denying unnecessary write access is what this step asks for, and it is done." },
      { id: "d", text: "Patch the operating system: patches should not wait for testing", rationale: "The guide says to test patches before applying them. The server was patched three days ago with tested patches." },
    ],
    correct: ["b"],
    explanation: "SP 800-123's steps are: patch (testing first), remove unneeded services, configure authentication, configure resource controls, add security controls, and test. Every line of the record meets its step except failed sign-ins: the authentication step includes locking accounts after a limited number of failed attempts.",
    sourceIds: ["nist-sp800-123"],
  },
  {
    ...base,
    id: "q-4-1-502",
    objectiveId: "4.1",
    subtopicId: "4.1.c",
    lessonId: "les-4-1-endpoint-network-defenses",
    topic: "What a publisher rule lets through",
    difficulty: "exam",
    type: "single",
    stem: "Willowcreek Analytics identifies the programs on its application allow list by the publisher's digital signature. An intruder copies a three-year-old release of an approved backup utility onto a server. The release has a well-known flaw, it carries the publisher's valid signature, and it runs. Why did the allow list permit it?",
    choices: [
      { id: "a", text: "An allow list blocks only the programs that are named on the list", rationale: "That describes a block list. An allow list blocks everything that is not approved." },
      { id: "b", text: "A signature rule fails whenever a program is copied to a new folder", rationale: "A signature travels with the file. A rule based on file path is the one that depends on the folder." },
      { id: "c", text: "A publisher's signature expires as soon as a newer release is signed", rationale: "Signing a new release does not withdraw the signature on an old one. The old file still verifies." },
      { id: "d", text: "A publisher rule approves every release that the publisher has signed", rationale: "Correct. NIST notes that identifying software by publisher signature is convenient but also allows old, vulnerable versions. A hash rule would name one exact file." },
    ],
    correct: ["d"],
    explanation: "NIST SP 800-167 compares the ways to identify software on an allow list. File path and filename are weak on their own. A publisher's signature is convenient, but it also allows old vulnerable versions. A cryptographic hash is exact, and changes with every patch.",
    sourceIds: ["nist-sp800-167"],
  },
  {
    ...base,
    id: "q-4-1-503",
    objectiveId: "4.1",
    subtopicId: "4.1.d",
    lessonId: "les-4-1-endpoint-network-defenses",
    topic: "Stateful inspection",
    difficulty: "exam",
    type: "single",
    stem: "The Layer 4 firewall at Pinecrest Timber has one rule for web browsing: allow connections from the office network out to any address on TCP port 443. No rule allows traffic in from the internet. Replies from web servers still reach the office PCs. What explains this?",
    choices: [
      { id: "a", text: "The firewall tracks each connection and admits packets that belong to it", rationale: "Correct. Stateful inspection tracks whether a packet belongs to an established connection, so replies to a permitted outbound connection are let back in." },
      { id: "b", text: "The implicit deny at the end of the rule list applies only to outbound traffic", rationale: "The implicit deny drops anything not expressly permitted, in either direction. The replies pass because they belong to a permitted connection." },
      { id: "c", text: "The firewall reads the web pages and judges each reply to be harmless", rationale: "Reading application content is what a Layer 7 firewall does. A Layer 4 firewall decides on addresses, ports and connection state." },
      { id: "d", text: "Replies from port 443 are treated as trusted because the port is well known", rationale: "A port number earns no trust by itself. An unrequested packet from port 443 would be dropped." },
    ],
    correct: ["a"],
    explanation: "A Layer 4 firewall decides on addresses, ports and connection state. With stateful inspection it records each permitted connection and allows the packets that belong to it, replies included. Anything else from outside meets the implicit deny.",
    sourceIds: ["nist-sp800-41r1"],
  },
  {
    ...base,
    id: "q-4-1-504",
    objectiveId: "4.1",
    subtopicId: "4.1.e",
    lessonId: "les-4-1-app-email-security",
    topic: "DLP for files shared from cloud storage",
    difficulty: "exam",
    type: "single",
    stem: "A manager at Copperline Freight opens the company's approved cloud storage in a browser and creates a link that lets anyone on the internet read a folder of customer contracts. Nothing is emailed, printed or copied to a drive, and the company's DLP on laptops and on the mail gateway reports nothing. Where must DLP also operate to catch this?",
    choices: [
      { id: "a", text: "On the network, inspecting the web traffic that leaves the office", rationale: "The files never cross the office network. They are already in the cloud, and the link only changes who may read them there." },
      { id: "b", text: "On endpoints, with stricter rules for printing and USB drives", rationale: "The laptop agent already runs, and no file left the laptop by print, USB or upload. The sharing happened inside the cloud service." },
      { id: "c", text: "In the cloud service, watching how stored files are shared", rationale: "Correct. DLP watches three places: endpoints, network and email, and cloud. Files shared out of cloud storage are seen only by DLP that works in the cloud service." },
      { id: "d", text: "On the mail gateway, with fingerprints of the contract files", rationale: "Fingerprinting helps the gateway recognise the contracts inside a message. No message was sent." },
    ],
    correct: ["c"],
    explanation: "DLP watches three places: endpoints (USB drives, printing, browser uploads), network and email (messages and uploads leaving the organization), and cloud (files shared from cloud storage and applications). A public link to a file that already sits in cloud storage passes neither the laptop agent nor the gateway.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-4-1-505",
    objectiveId: "4.1",
    subtopicId: "4.1.f",
    lessonId: "les-4-1-app-email-security",
    topic: "DMARC alignment through a subdomain",
    difficulty: "exam",
    type: "single",
    stem: "Lakeside Outfitters sends its newsletter through an outside mailing service. A receiving server records the results shown for one message. Lakeside's DMARC record sets no alignment options, so the default applies. What is the DMARC result, and why?",
    exhibit:
      "From header      news@lakeside.example\n" +
      "MAIL FROM        bounce@mailer-service.example    SPF: pass\n" +
      "DKIM-Signature   d=mail.lakeside.example          DKIM: pass\n" +
      "DMARC record     v=DMARC1; p=reject; rua=mailto:reports@lakeside.example",
    choices: [
      { id: "a", text: "Fail: SPF passed for a domain other than the one in the From header", rationale: "SPF is not aligned, but DMARC needs only one of SPF or DKIM to pass and align. DKIM does both." },
      { id: "b", text: "Fail: the DKIM domain is not identical to the domain in the From header", rationale: "Identical domains are required only under strict alignment. The default, relaxed alignment, accepts the same organizational domain." },
      { id: "c", text: "Pass: SPF and DKIM both passed, and DMARC asks for nothing more than that", rationale: "Passing is not enough. DMARC also requires the passing domain to align with the From header, which is how it stops an attacker's own domain from passing." },
      { id: "d", text: "Pass: DKIM passed, and its domain shares the From header's organizational domain", rationale: "Correct. Under relaxed alignment mail.lakeside.example aligns with lakeside.example. One aligned pass, from SPF or DKIM, is enough for DMARC to pass." },
    ],
    correct: ["d"],
    explanation: "DMARC passes if at least one of SPF or DKIM both passes and is aligned with the From header. SPF passed for the mailing service's own domain, so it is not aligned. DKIM passed for a subdomain of lakeside.example, which relaxed alignment, the default, accepts.",
    sourceIds: ["rfc-9989", "rfc-6376", "rfc-7208"],
  },

  // ------------------------------------------------------------------ 4.2
  {
    ...base,
    id: "q-4-2-501",
    objectiveId: "4.2",
    subtopicId: "4.2.a",
    lessonId: "les-4-2-assets-identification",
    topic: "Classification decides urgency",
    difficulty: "intermediate",
    type: "single",
    stem: "The same flaw is announced for two file servers at Copperline Freight. One holds public product brochures and the other holds payroll data, but the team cannot tell which is which and patches them in name order. The inventory lists a serial number and an owner for each server. Which record, missing from the inventory, would have shown which server to patch first?",
    choices: [
      { id: "a", text: "The classification given to each server when it was assigned", rationale: "Correct. At assignment every asset gets an owner and a classification based on how sensitive and how critical it is. The classification tells the team how urgent a finding is." },
      { id: "b", text: "The warranty end date agreed for each server when it was bought", rationale: "A warranty date helps plan replacement. It says nothing about how sensitive the data on the server is." },
      { id: "c", text: "The lease history of the address that each server now holds", rationale: "Lease history ties an address to a device at a point in time. Both servers are already identified." },
      { id: "d", text: "The certificate issued when each server's old disks were destroyed", rationale: "A destruction certificate belongs to disposal. It is evidence about retired media, not about a server in use." },
    ],
    correct: ["a"],
    explanation: "Assignment and accounting gives every asset an owner and a classification based on how sensitive and how critical it is. Skip the classification and, when a vulnerability or an alert appears, nobody knows how urgent it is.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-4-2-502",
    objectiveId: "4.2",
    subtopicId: "4.2.a",
    lessonId: "les-4-2-assets-identification",
    topic: "A retired server that is still running",
    difficulty: "exam",
    type: "single",
    stem: "During enumeration at Riverbend Water, a discovery scan finds a host that the inventory lists as retired. The two records are shown. What do they show?",
    exhibit:
      "Inventory record\n" +
      "  Asset        SRV-BILL-02 (old billing server)\n" +
      "  Status       Retired, 14 March\n" +
      "  Disposal     no sanitization or certificate recorded\n" +
      "Discovery scan, 9 December\n" +
      "  Address      10.30.4.18 answers; hardware address matches SRV-BILL-02\n" +
      "  Open ports   TCP 445, TCP 3389\n" +
      "  Last patch   February\n" +
      "  DNS          bill02.riverbend.example still resolves to 10.30.4.18",
    choices: [
      { id: "a", text: "A false positive, since a retired server cannot answer a scan", rationale: "The scan reports what is really on the network. The inventory is the record that is wrong." },
      { id: "b", text: "Shadow IT, since the server was bought outside the approved process", rationale: "The server is in the inventory, so it was acquired through the process. The failure came at the end of its life." },
      { id: "c", text: "A decommissioning that was recorded and then never carried out", rationale: "Correct. The status was changed, but the server was never taken out of service: it is still online, unpatched since February, with its ports and DNS record in place." },
      { id: "d", text: "A rogue device that has taken over the retired server's old address", rationale: "The hardware address matches the retired server, so this is the same machine, not a newcomer on its address." },
    ],
    correct: ["c"],
    explanation: "Disposal and decommissioning means sanitizing the storage, removing the asset's accounts, certificates, firewall rules and DNS records, and updating the inventory. When only the inventory is updated, a 'retired' server stays online unpatched. Enumeration, which checks the inventory against reality, is what found it.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },

  // ------------------------------------------------------------------ 4.3
  {
    ...base,
    id: "q-4-3-501",
    objectiveId: "4.3",
    subtopicId: "4.3.a",
    lessonId: "les-4-2-assets-identification",
    topic: "What static analysis cannot see",
    difficulty: "exam",
    type: "single",
    stem: "Static analysis of Northgate Robotics' ordering application runs on every check-in and reports no flaws. In production, the application is found to be showing detailed error pages to visitors, because debugging was switched on in the server's settings when it was deployed. Why did the static analysis not find this?",
    choices: [
      { id: "a", text: "Static analysis can follow only the code paths that a test happens to use", rationale: "That is the limit of dynamic methods. Static analysis can see every code path." },
      { id: "b", text: "Static analysis reads the code and cannot see how the live system is set up", rationale: "Correct. Static methods examine code without running it. They can see every code path but not how the deployed system is configured." },
      { id: "c", text: "Static analysis needs the scanner's signature database to be updated first", rationale: "A signature database belongs to a vulnerability scanner looking for known flaws. The gap here is a deployment setting." },
      { id: "d", text: "Static analysis reports only flaws that a person reviewing has confirmed", rationale: "A person reviews what the tool reports. The tool reported nothing here because the setting is not in the code." },
    ],
    correct: ["b"],
    explanation: "Static methods can see every code path but cannot see how the deployed system is configured. Dynamic methods see the real running system, but only the paths they happen to exercise. That is why mature teams use both.",
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-218"],
  },
  {
    ...base,
    id: "q-4-3-502",
    objectiveId: "4.3",
    subtopicId: "4.3.b",
    lessonId: "les-4-3-vuln-prioritization",
    topic: "Reading an SSVC decision",
    difficulty: "exam",
    type: "single",
    stem: "Riverbend Water ranks vulnerabilities with CISA's SSVC decision model in place of scores. For a flaw in its billing server the model returns the decision Attend. What does that decision call for?",
    choices: [
      { id: "a", text: "Remediation within the standard update timelines, with closer monitoring", rationale: "That is the second Track level. Both Track decisions keep to standard update timelines." },
      { id: "b", text: "Remediation as soon as possible, with the attention of senior leadership", rationale: "That is Act, the most urgent of the four decisions." },
      { id: "c", text: "Remediation sooner than standard timelines, with supervisor attention", rationale: "Correct. Attend means remediating sooner than the standard update timelines, with supervisor attention." },
      { id: "d", text: "Acceptance of the risk, recorded as an exception with an expiry date", rationale: "An exception is a separate, approved decision not to fix yet. None of the four SSVC decisions means accept." },
    ],
    correct: ["c"],
    explanation: "SSVC sorts each vulnerability into one of four decisions: Track, a second Track level flagged for closer monitoring (both mean remediating within standard update timelines), Attend (sooner than standard, with supervisor attention) and Act (as soon as possible, with leadership attention).",
    sourceIds: ["cisa-ssvc"],
  },
  {
    ...base,
    id: "q-4-3-503",
    objectiveId: "4.3",
    subtopicId: "4.3.c",
    lessonId: "les-4-3-vuln-prioritization",
    topic: "Evidence that the process is followed",
    difficulty: "exam",
    type: "multiple",
    stem: "An external auditor asks Harborview Dental for evidence that its vulnerability management process is being followed, not for a list of today's findings. Which TWO records serve that purpose BEST? (Choose TWO.)",
    choices: [
      { id: "a", text: "The raw output of last night's scan of every host", rationale: "A raw scan lists today's findings. It does not show whether findings are fixed on time." },
      { id: "b", text: "The chart of open critical findings shown to executives", rationale: "A trend chart informs management. An auditor needs records that can be checked against the policy." },
      { id: "c", text: "Records showing patches applied within policy deadlines", rationale: "Correct. An audit reviews records and samples to confirm the process is followed, starting with patches applied within the deadlines the policy sets." },
      { id: "d", text: "The exception register, with approvals and expiry dates", rationale: "Correct. The audit also confirms that exceptions were approved and are still valid." },
      { id: "e", text: "The responsible disclosure policy on the public website", rationale: "A disclosure policy tells outsiders how to report a flaw. It is not evidence of internal remediation." },
    ],
    correct: ["c", "d"],
    explanation: "Internal reporting gives each audience what it can act on: system owners get their findings and due dates, management gets trends, and auditors and regulators get evidence that the process works. An audit reviews records to confirm that patches were applied within policy deadlines and that exceptions are approved and still valid.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },

  // ------------------------------------------------------------------ 4.4
  {
    ...base,
    id: "q-4-4-501",
    objectiveId: "4.4",
    subtopicId: "4.4.a",
    lessonId: "les-4-4-monitoring",
    topic: "What makes an alert usable",
    difficulty: "exam",
    type: "multiple",
    stem: "At 01:10 on a Saturday the monitoring system at Lakeside Outfitters emails an alert reading 'Anomaly on host' to a shared mailbox that is checked on weekday mornings. It was the first sign of ransomware, and nobody saw it until Monday. Which TWO changes address what was wrong with the alert? (Choose TWO.)",
    choices: [
      { id: "a", text: "Raise the rule's threshold so that it fires less often", rationale: "The rule fired correctly. Firing less often risks a false negative and does nothing about where the alert went." },
      { id: "b", text: "Send it to an on-call person who is able to act on it", rationale: "Correct. A good alert goes to a person who can act. A mailbox read on weekday mornings reached nobody on Saturday." },
      { id: "c", text: "Archive every alert for a year with a stored hash", rationale: "Archiving protects records for later. It would not have put this alert in front of anyone on Saturday." },
      { id: "d", text: "Make it specific, and have it say what to do next", rationale: "Correct. Good alerts are specific and say what to do. 'Anomaly on host' names neither the host nor the action." },
      { id: "e", text: "Show the count of open alerts on the security dashboard", rationale: "A dashboard shows status to someone who is looking at it. Nobody was looking at 01:10." },
    ],
    correct: ["b", "d"],
    explanation: "Alerting means notifying someone when events match a rule. Good alerts are specific, say what to do, and go to a person who can act. This one was vague and went to a mailbox that nobody reads at night.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-4-4-502",
    objectiveId: "4.4",
    subtopicId: "4.4.b",
    lessonId: "les-4-4-monitoring",
    topic: "From alert to action",
    difficulty: "exam",
    type: "single",
    stem: "At 02:05 the SIEM at Northgate Robotics correlates three events and raises a high-priority alert about a laptop. Nothing further happens until an analyst arrives at 08:00, looks up the file's reputation, isolates the laptop and opens a ticket by hand. Which tool is built to carry out those steps as soon as the alert is raised?",
    choices: [
      { id: "a", text: "A packet analyzer connected to a mirrored switch port", rationale: "A packet analyzer captures and decodes traffic for a person to read. It runs no response steps." },
      { id: "b", text: "A network management system that polls devices with SNMP", rationale: "A network management system watches device health and raises alarms. It does not isolate hosts or open security tickets." },
      { id: "c", text: "A SCAP scanner that checks hosts against a benchmark", rationale: "SCAP automates configuration and vulnerability checks. It does not respond to alerts." },
      { id: "d", text: "An orchestration platform that runs response steps across tools", rationale: "Correct. Orchestration connects security products and runs response steps automatically, such as enriching an alert, isolating a host and opening a ticket." },
    ],
    correct: ["d"],
    explanation: "A SIEM collects, correlates and alerts. Orchestration (SOAR) takes the alert and runs the response steps across tools automatically, so the first actions do not wait for a person to arrive.",
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-92"],
  },
  {
    ...base,
    id: "q-4-4-503",
    objectiveId: "4.4",
    subtopicId: "4.4.c",
    lessonId: "les-4-4-monitoring",
    topic: "What flow records can show",
    difficulty: "exam",
    type: "single",
    stem: "An analyst at Willowcreek Analytics pulls the NetFlow records shown for one workstation. Which conclusion do the records support?",
    exhibit:
      "Start (UTC)  Source      Destination    Port     Bytes\n" +
      "01:58:10     10.20.3.44  203.0.113.80   TCP 443  1,310 MB\n" +
      "02:14:42     10.20.3.44  203.0.113.80   TCP 443  1,295 MB\n" +
      "02:31:05     10.20.3.44  203.0.113.80   TCP 443  1,302 MB\n" +
      "09:12:30     10.20.3.44  10.20.1.5      TCP 443      2 MB",
    choices: [
      { id: "a", text: "The workstation sent about 3.9 GB to one outside address overnight", rationale: "Correct. Flow records show who talked to whom, when, on which ports and how much. Three flows of about 1.3 GB each went to 203.0.113.80 in the early hours." },
      { id: "b", text: "The workstation sent the payroll database to an outside address", rationale: "Flow records hold no content. They cannot show which files or data the bytes were." },
      { id: "c", text: "The workstation's user signed in at 01:58 and started the transfer", rationale: "Flow records name addresses, not people. An authentication log would be needed to place a user at the workstation." },
      { id: "d", text: "The workstation is infected with malware that steals documents", rationale: "The volume and the hour are worth investigating, but a flow record cannot show which program sent the traffic." },
    ],
    correct: ["a"],
    explanation: "NetFlow summarizes traffic instead of capturing it. A flow record tells you who talked to whom, when, on which ports and how much, but not what was said. That is enough to spot unusual volumes and possible exfiltration, and not enough to name the data, the user or the program.",
    sourceIds: ["rfc-7011"],
  },

  // ------------------------------------------------------------------ 4.5
  {
    ...base,
    id: "q-4-5-501",
    objectiveId: "4.5",
    subtopicId: "4.5.a",
    lessonId: "les-4-5-federation-sso",
    topic: "A shared directory is not single sign-on",
    difficulty: "exam",
    type: "single",
    stem: "Twelve applications at Harborview Dental each show their own sign-in page and check the name and password against the same LDAP directory. Staff type the same password into every one. A manager reports that the clinic 'has single sign-on'. Which statement is accurate?",
    choices: [
      { id: "a", text: "It is single sign-on, because all twelve check one directory", rationale: "One directory gives the same credentials everywhere. Single sign-on means authenticating once and not being asked again." },
      { id: "b", text: "It is one source of accounts, but each application still asks", rationale: "Correct. LDAP on its own is not true single sign-on: each application still asks for the password. It gives a single source of accounts." },
      { id: "c", text: "It is federation, because the applications trust the directory", rationale: "Federation is trust across an organizational boundary, in which an identity provider sends an assertion and the application never sees the password." },
      { id: "d", text: "It is OAuth, because every application is given limited access", rationale: "OAuth issues access tokens that let an application act for a user. Here each application collects the password itself." },
    ],
    correct: ["b"],
    explanation: "With single sign-on a user authenticates once at an identity provider and then reaches several applications without signing in again. LDAP is the protocol for querying a directory and checking a name and password with a bind. Used alone, it gives users the same credentials everywhere, and every application still asks for them.",
    sourceIds: ["comptia-secplus-v8-objectives", "rfc-4513"],
  },
  {
    ...base,
    id: "q-4-5-502",
    objectiveId: "4.5",
    subtopicId: "4.5.b",
    lessonId: "les-4-5-federation-sso",
    topic: "Reviewing the use of an emergency account",
    difficulty: "exam",
    type: "single",
    stem: "Riverbend Water keeps one emergency access account for the day its identity provider fails. The record of the account's sign-ins for November is shown. Which finding should concern the reviewer MOST?",
    exhibit:
      "Emergency account bg-admin-1: sign-ins in November\n" +
      "Date    Time   Normal sign-in at the time   Alert sent  Reviewed afterwards\n" +
      "03 Nov  02:14  Failing (provider outage)    Yes         Yes, same day\n" +
      "17 Nov  10:40  Working                      Yes         No",
    choices: [
      { id: "a", text: "The account was used twice in a single month", rationale: "How often matters less than why. The first use was during an outage, which is what the account is for." },
      { id: "b", text: "The 3 November sign-in took place in the night", rationale: "An outage can come at any hour. That use happened while normal sign-in was failing, raised an alert and was reviewed." },
      { id: "c", text: "The 17 November use came with no outage and no review", rationale: "Correct. An emergency account is for when normal sign-in fails, and each use should be reviewed afterwards. On 17 November sign-in was working and nobody reviewed the use." },
      { id: "d", text: "An alert was sent on both of the days it was used", rationale: "Alerting on every use is one of the compensating controls for an account that bypasses normal controls. It worked." },
    ],
    correct: ["c"],
    explanation: "An emergency access (break-glass) account deliberately bypasses normal controls. The compensations are to keep very few, store the credential sealed and split between people, alert on every use, and review each use afterwards. A use while normal sign-in worked, with no review, is exactly what those controls exist to catch.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-4-5-503",
    objectiveId: "4.5",
    subtopicId: "4.5.d",
    lessonId: "les-4-5-access-control",
    topic: "Time-based and just-in-time access",
    difficulty: "intermediate",
    type: "single",
    stem: "Copperline Freight sets two rules. Warehouse contractors' accounts work only from 06:00 to 18:00 on weekdays. Database administrators hold no standing rights: each asks for elevation for a task, is approved, and loses the rights automatically after two hours. Which pairing names the two arrangements, in that order?",
    choices: [
      { id: "a", text: "Rule-based access control, then role-based access control", rationale: "The contractors' condition is the clock, which makes it time-based. Elevation on request for a task is not membership of a role." },
      { id: "b", text: "Just-in-time access, then time-based access control", rationale: "The two are reversed. A fixed schedule is time-based; elevation requested for a task and then removed is just-in-time." },
      { id: "c", text: "Mandatory access control, then discretionary access control", rationale: "Neither arrangement uses labels and clearances, and no owner of a resource is deciding who may share it." },
      { id: "d", text: "Time-based access control, then just-in-time access", rationale: "Correct. Time-based access follows a fixed schedule. Just-in-time access is requested for a task, granted briefly and then removed." },
    ],
    correct: ["d"],
    explanation: "Both involve time, which is why they are confused. Time-based access control makes the decision depend on the time or day. With just-in-time access nobody holds powerful rights permanently: elevation is requested, approved, granted for a short period and removed automatically.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-4-5-504",
    objectiveId: "4.5",
    subtopicId: "4.5.f",
    lessonId: "les-4-5-access-control",
    topic: "Policy report",
    difficulty: "intermediate",
    type: "single",
    stem: "An auditor at Pinecrest Timber asks for evidence of the password and sign-in settings that are in force in the directory, and of which accounts do not comply with them. What should the identity team produce?",
    choices: [
      { id: "a", text: "A policy report generated from the directory", rationale: "Correct. A policy report shows the password and sign-in settings in force and which accounts do not comply. It is the evidence auditors ask for." },
      { id: "b", text: "The results of the last quarterly access review", rationale: "An access review asks managers to confirm that each permission is still needed. It does not show password settings." },
      { id: "c", text: "A list of staff passwords found in breach data", rationale: "Compromised credential monitoring shows which passwords have leaked. It does not show the settings in force." },
      { id: "d", text: "The written password policy signed by management", rationale: "The written policy says what should be set. The auditor asked what is in force, and which accounts fall outside it." },
    ],
    correct: ["a"],
    explanation: "A policy report is produced from the directory or identity provider. It shows the password and sign-in settings in force and the accounts that do not comply with them.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },

  // ------------------------------------------------------------------ 4.6
  {
    ...base,
    id: "q-4-6-501",
    objectiveId: "4.6",
    subtopicId: "4.6.b",
    lessonId: "les-4-6-automation",
    topic: "A guardrail or approval by hand",
    difficulty: "exam",
    type: "single",
    stem: "A workflow at Willowcreek Analytics isolates a laptop whenever the endpoint tool raises a ransomware alert, usually once or twice a month. After a faulty detection update it isolated 180 laptops in ten minutes. A manager now proposes that an analyst approve every isolation by hand. Which design is the better answer?",
    choices: [
      { id: "a", text: "Approve every isolation by hand, since any one of them could be wrong", rationale: "Approving every action by hand removes the speed that makes isolation useful against ransomware, and trains reviewers to stop reading." },
      { id: "b", text: "Let single isolations proceed, and pause when a set ceiling is passed", rationale: "Correct. A guardrail lets routine work run and stops only abnormal or high-impact actions, here with a ceiling on how much the automation may change in one run." },
      { id: "c", text: "Switch the workflow off, since automated response cannot be trusted", rationale: "The workflow is valuable when a real alert fires. One missing limit is a reason to add the limit." },
      { id: "d", text: "Isolate only outside working hours, so that fewer staff are affected", rationale: "Ransomware does not wait for the evening. Delaying isolation gives it hours to spread." },
    ],
    correct: ["b"],
    explanation: "A guardrail lets routine work run and stops only abnormal or high-impact actions. Approving every change by hand removes the speed and trains reviewers to stop reading. Guardrails include a ceiling on how much one run may change, a list of things never to touch, a dry-run mode and required approval for high-impact actions.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-4-6-502",
    objectiveId: "4.6",
    subtopicId: "4.6.c",
    lessonId: "les-4-6-automation",
    topic: "An agent nobody can account for",
    difficulty: "exam",
    type: "single",
    stem: "An AI agent at Northgate Robotics closes 40 alerts and deletes a mail-forwarding rule overnight. It works through a shared administrator account, and its actions were not logged. In the morning nobody can say what it did or on whose authority. Which pairing names the risk, as the CISA-led guidance on agentic AI describes it, and a practice that addresses it?",
    choices: [
      { id: "a", text: "A hallucination; have a second model check each of its answers", rationale: "A hallucination is a wrong but confident answer. The problem here is that actions cannot be traced." },
      { id: "b", text: "A prompt injection; filter the data that the agent is allowed to read", rationale: "Prompt injection arrives through data the agent reads. Nothing in the scenario points to planted instructions." },
      { id: "c", text: "A privilege escalation; require approval for each high-impact action", rationale: "The agent gained no new rights. Approval for high-impact actions is good practice, but the gap described is that nobody can account for what was done." },
      { id: "d", text: "An accountability gap; give the agent its own identity and log its actions", rationale: "Correct. The guidance names accountability gaps among the main risks of agentic AI. An identity of its own and a log of everything it does make its actions traceable." },
    ],
    correct: ["d"],
    explanation: "The May 2026 guidance from CISA and partner agencies names privilege escalation, emergent behaviours and accountability gaps as the main risks of agentic AI. In practice: give an agent its own identity with least privilege, log everything it does, and require a person's approval for high-impact actions.",
    sourceIds: ["cisa-agentic-ai-2026"],
  },

  // ------------------------------------------------------------------ 4.7
  {
    ...base,
    id: "q-4-7-501",
    objectiveId: "4.7",
    subtopicId: "4.7.a",
    lessonId: "les-4-7-ir-prep-investigation",
    topic: "Recognizing a simulation",
    difficulty: "intermediate",
    type: "single",
    stem: "The security team at Lakeside Outfitters sends a realistic fake phishing message to every member of staff without warning. It records who reports the message and who enters a password, while the analysts on shift handle the reports through their normal tools and procedures. Which preparation activity is this?",
    choices: [
      { id: "a", text: "Tabletop exercise: a scenario is talked through", rationale: "A tabletop is a facilitated discussion of a scenario. Here people and tools actually respond." },
      { id: "b", text: "Testing: one mechanism is checked, pass or fail", rationale: "A test checks one specific mechanism with a pass or fail result, such as a backup restoring." },
      { id: "c", text: "Simulation: an attack is imitated in practice", rationale: "Correct. A simulation imitates a real attack in practice, not in discussion, and tests people, tools and procedures together. A phishing simulation sent to staff is a standard example." },
      { id: "d", text: "Training: staff are taught to spot phishing", rationale: "Training gives people knowledge for their part. This activity measures how they and the tools respond to an imitation attack." },
    ],
    correct: ["c"],
    explanation: "A tabletop is a discussion; nothing is switched off and nobody is attacked. A simulation imitates a real attack in practice, such as a phishing simulation, a red team exercise or a functional exercise, and tests people, tools and procedures together.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-4-7-502",
    objectiveId: "4.7",
    subtopicId: "4.7.b",
    lessonId: "les-4-7-ir-prep-investigation",
    topic: "Collecting evidence from a running server",
    difficulty: "exam",
    type: "multiple",
    stem: "A handler at Copperline Freight is about to collect evidence from a running server that is thought to be compromised. Which THREE practices follow the collection guidance in RFC 3227? (Choose THREE.)",
    choices: [
      { id: "a", text: "Begin with archival media, which holds the most history", rationale: "Archival media is the least volatile source and comes last in the order of volatility." },
      { id: "b", text: "Collect memory and the process table before the disk", rationale: "Correct. Collection follows the order of volatility: the evidence that disappears soonest is taken first, so memory and the process table come before the disk." },
      { id: "c", text: "Run trusted tools, not the programs found on the server", rationale: "Correct. RFC 3227 says not to trust the programs on the affected system, which an intruder may have replaced." },
      { id: "d", text: "Analyse each item fully before collecting the next one", rationale: "The guidance is to collect first and analyse later. Volatile evidence is lost while one item is being analysed." },
      { id: "e", text: "Finish collecting before the server is powered off", rationale: "Correct. The system should not be shut down until collection is complete, because a shutdown destroys memory and running state." },
    ],
    correct: ["b", "c", "e"],
    explanation: "RFC 3227 orders collection by volatility: registers and cache; routing table, ARP cache, process table and memory; temporary files; disk; logs held remotely; physical configuration; archival media. It also says to collect first and analyse later, to avoid shutting the system down before collection is complete, and not to trust the programs on the affected system.",
    sourceIds: ["rfc-3227"],
  },
  {
    ...base,
    id: "q-4-7-503",
    objectiveId: "4.7",
    subtopicId: "4.7.c",
    lessonId: "les-4-7-ir-containment-post",
    topic: "The order of recovery",
    difficulty: "exam",
    type: "single",
    stem: "Responders at Riverbend Water have removed an attacker and checked the backups. Four systems are ready to be restored, and each department wants its own system first. The recovery table from the incident response plan is shown, with the requests received. Which system should be restored FIRST?",
    exhibit:
      "System           Recovery time objective   Request received\n" +
      "Payroll          5 days                    Finance director: 'top priority'\n" +
      "Pump telemetry   2 hours                   Operations: no message\n" +
      "Staff intranet   3 days                    HR: two messages\n" +
      "Email            8 hours                   Forty staff: many messages",
    choices: [
      { id: "a", text: "Payroll, because a director has called it the top priority", rationale: "Seniority and insistence do not set the order. The plan does, and payroll can wait five days." },
      { id: "b", text: "Pump telemetry, because the plan gives it the shortest objective", rationale: "Correct. Recovery restores the essential services first, in the order the plan sets, and the recovery objectives decide what is essential." },
      { id: "c", text: "Email, because it is the system that the most people are asking for", rationale: "The number of requests is not the measure. Email's objective is eight hours; telemetry's is two." },
      { id: "d", text: "Staff intranet, because it is the quickest and simplest to restore", rationale: "Nothing in the plan says to start with the easiest. The order follows the recovery objectives." },
    ],
    correct: ["b"],
    explanation: "NIST's recovery recommendations: check backups before using them, then restore the essential services first, in the order the plan sets. The recovery objectives agreed in advance decide what is essential, so the order is not argued out under pressure.",
    sourceIds: ["nist-sp800-61r3"],
  },

  // ------------------------------------------------------------------ 4.8
  {
    ...base,
    id: "q-4-8-501",
    objectiveId: "4.8",
    subtopicId: "4.8.c",
    lessonId: "les-4-8-investigation-data",
    topic: "Putting three clocks into one zone",
    difficulty: "exam",
    type: "single",
    stem: "An investigator at Northgate Robotics is building a timeline for the account d.kim from three sources. Each source stamps its entries in its own time zone, as shown, and all three clocks are accurate. In which order did the events happen?",
    exhibit:
      "Source         Time   Clock zone  Event\n" +
      "Mail gateway   14:05  UTC         Message with a link is delivered to d.kim\n" +
      "Workstation    09:12  UTC-5       An unknown program starts on d.kim's PC\n" +
      "Cloud storage  15:20  UTC+1       d.kim's account downloads 400 files",
    choices: [
      { id: "a", text: "Workstation, then mail gateway, then cloud storage", rationale: "That is the order of the printed times. The workstation's 09:12 is 14:12 in UTC, after the message arrived." },
      { id: "b", text: "Mail gateway, then cloud storage, then workstation", rationale: "In UTC the program started at 14:12 and the download came at 14:20, so the workstation comes before cloud storage." },
      { id: "c", text: "Cloud storage, then mail gateway, then workstation", rationale: "The cloud storage entry of 15:20 is 14:20 in UTC, which makes it the last of the three, not the first." },
      { id: "d", text: "Mail gateway, then workstation, then cloud storage", rationale: "Correct. In UTC the three events are at 14:05, 14:12 and 14:20." },
    ],
    correct: ["d"],
    explanation: "Convert every timestamp to one zone before ordering events. UTC-5 is five hours behind UTC, so 09:12 becomes 14:12. UTC+1 is one hour ahead, so 15:20 becomes 14:20. The timeline is the message at 14:05, the program at 14:12 and the download at 14:20.",
    sourceIds: ["nist-sp800-92"],
  },
  {
    ...base,
    id: "q-4-8-502",
    objectiveId: "4.8",
    subtopicId: "4.8.b",
    lessonId: "les-4-8-investigation-data",
    topic: "Detail that stays in the security tool",
    difficulty: "intermediate",
    type: "single",
    stem: "The SIEM at Harborview Dental holds one line about an incident on a reception PC: 'malware blocked'. The investigator wants the blocked file itself and the full list of what the program did before it was stopped. Where is that detail MOST likely to be found?",
    choices: [
      { id: "a", text: "In the console of the endpoint security tool", rationale: "Correct. The consoles of security tools hold detail that never reaches the SIEM, such as the quarantined file and the full list of what a program did." },
      { id: "b", text: "In the NetFlow records kept by the core switch", rationale: "Flow records summarize network conversations. They hold no files and nothing about programs on the PC." },
      { id: "c", text: "In the weekly automated report of blocked malware", rationale: "A scheduled summary counts what was blocked. It does not hold the file or the program's actions." },
      { id: "d", text: "In the trend chart on the security dashboard", rationale: "A dashboard is a starting point. The evidence is the underlying data, and here that sits in the tool." },
    ],
    correct: ["a"],
    explanation: "Security tools are a data source in their own right. The consoles of the endpoint, email, data loss prevention and intrusion detection tools hold detail that never reaches the SIEM: the quarantined file, the full list of what a program did, the blocked upload.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
];
