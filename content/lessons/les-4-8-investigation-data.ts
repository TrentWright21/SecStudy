import type { Lesson } from "@/lib/content/schemas";

export const LES_4_8_INVESTIGATION_DATA: Lesson = {
  id: "les-4-8-investigation-data",
  examVersion: "SY0-801",
  objectiveIds: ["4.8"],
  subtopicIds: ["4.8.a", "4.8.b", "4.8.c", "4.8.d"],
  title: "Investigation data: logs, flows, captures and images",
  estimatedMinutes: 35,
  status: "authored",
  overview:
    "Objective 4.8 closes Domain 4 by asking you to use evidence, not only collect it: given a scenario, which log, flow record, packet capture, image or memory dump answers the question, and how do you keep it trustworthy? " +
    "Today covers the log and trace data types, the other data sources an investigator draws on, log parsing and timelines, integrity and images, and the three stakeholders the objective names: HR, accounts and legal. In the lab you work out who really used an account, from five logs that at first seem to contradict each other.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Imagine reconstructing one day in someone's life without asking them.\n\n" +
      "- The office door system says when their card opened the door. It cannot say who was holding the card.\n" +
      "- The camera above the door can.\n" +
      "- The phone bill lists every call: number, time, duration. It does not say what was said. That is a **flow record**.\n" +
      "- A recording of one call has every word, and takes far more space. That is a **packet capture**.\n" +
      "- The shop's till receipt shows what they bought. That is an **application log**.\n" +
      "- The date stamped on a photograph is **metadata**: information about the picture, not the picture.\n\n" +
      "No single source tells the story. Each sees one slice, and an investigation is built by laying the slices side by side on one **timeline**. Two things can spoil it. One camera's clock may be an hour out, so events appear in the wrong order. And if anyone could have edited the records, nobody has to believe them. Today's lesson is about choosing the right source, lining the sources up correctly, and keeping them intact.",
  },
  technical: [
    {
      heading: "Log and trace data types",
      body:
        "A **log** is a record of the events occurring within an organization's systems and networks (NIST SP 800-92, from Day 37). A **trace** follows one thing, such as a request, a transaction or a packet, along its path, so that each step it took can be seen. The objective lists the types below. They overlap, and one log can be several of them at once. What matters is knowing which question each can answer.\n\n" +
        "- **Access and accounting, logical**: who used which system or resource, for how long and how much. VPN and remote access session records and file access records are examples. This is the third A of AAA (Day 4).\n" +
        "- **Access and accounting, physical**: who went through which door and when: badge readers, door controllers and visitor books.\n" +
        "- **Authentication**: every attempt to prove an identity, successful or not, with its source address and whether MFA was passed. It answers the question 'was the password guessed, stolen or known?'\n" +
        "- **Audit**: a record of security-relevant actions, kept for accountability. SP 800-92 lists successful and failed authentication, file accesses, security policy changes, account changes and use of privileges as typical operating system audit records.\n" +
        "- **Server**: the operating system's own record on a server. SP 800-92 calls these system events: services starting and stopping, shutdowns and failures.\n" +
        "- **Application**: what the application itself did. SP 800-92 lists client requests and server responses (the URLs asked of a web server, the sender and recipients of an email), account information, usage information such as the number and size of transactions, and significant operational actions.\n" +
        "- **Endpoint**: activity on a workstation, laptop or phone: programs started, files changed, devices plugged in, and alerts from the endpoint security agent (Day 33).\n" +
        "- **Device**: logs written by equipment such as firewalls, routers, switches, wireless controllers, printers and cameras. Configuration changes and administrator sign-ins on the device are found here.\n" +
        "- **Network**: records of traffic: firewall allow and deny entries, proxy and DNS queries, address assignments, intrusion detection alerts and flow records.\n" +
        "- **Communication**: who communicated with whom, when and by which channel: email message traces, chat and meeting records, call records.\n" +
        "- **Metadata**: data about data. A file's creation and modification times, owner and author; an email's headers, which show the servers it passed through; the location stored in a photograph.",
      deepDive:
        "Exam questions rarely hinge on the fine line between, say, a server log and an audit log. They hinge on matching the question to the record. Failures before a success: authentication. A changed firewall rule: the device's own log. Which records a user exported: the application's log. Whether they were in the building: physical access. A real investigation starts the same way: write down the questions, then list which source could answer each one, and how long each source keeps its data.",
    },
    {
      heading: "Data sources beyond logs",
      body:
        "- **Vulnerability scans** (Day 35): show what was exposed, and since when. If a server was compromised through a known flaw, earlier scan reports show how long the flaw was there and whether it was the likely way in. They do not show who did what.\n" +
        "- **Automated reports**: scheduled output from security systems, such as the weekly summary of blocked malware, the monthly list of dormant accounts or the daily list of failed backups. They provide a baseline for what is normal, and sometimes show that the first sign of trouble was reported weeks ago and not read.\n" +
        "- **NetFlow/IPFIX** (Day 37): summaries of network conversations: source and destination addresses and ports, start and end times, packets and bytes. Flow data shows who talked to whom and how much, including when the traffic is encrypted, and it is small enough to keep for a long time. It contains no content.\n" +
        "- **Packet captures** (Day 20): the traffic itself, contents included. A capture can prove exactly what was sent. It is also large, usually kept only briefly or switched on when needed, and shows little when the traffic is encrypted.\n" +
        "- **Surveillance footage**: video from cameras. It confirms what a badge log cannot: who was actually holding the badge, and whether someone followed them through the door (Day 16). Footage is normally overwritten after a fixed period, so ask for it early.\n" +
        "- **Security tools**: the consoles of the endpoint, email, data loss prevention and intrusion detection tools hold detail that never reaches the SIEM: the quarantined file, the full list of what a program did, the blocked upload.\n" +
        "- **Dashboards** (Day 37): the quickest way to see a trend or to spot the moment something changed. A dashboard is a starting point and an aid to explanation. The evidence is the underlying data, so drill down and export it.",
      deepDive:
        "The contrast between flow data and packet capture is a common question. How much data left, to where, and when? Flow records. What was in it? A packet capture, or the data loss prevention tool's record of the upload. Retention is the other half: flow records are often available for months, full captures for days at most, so for anything that happened weeks ago the flow data may be all there is.",
    },
    {
      heading: "Parsing logs and building a timeline",
      body:
        "Raw logs are text written for the system that produced them. SP 800-92 names the techniques that turn them into something you can investigate:\n\n" +
        "- **Parsing**: extracting values from a log so that they can be used as input to another process, for example pulling the time, user and address out of each line. In practice that means splitting lines on a delimiter, reading key=value pairs or structured formats, and writing patterns (regular expressions) for free text.\n" +
        "- **Filtering**: suppressing entries that are unlikely to be of interest, such as showing only one user or one address. Filtering does not alter the original log.\n" +
        "- **Aggregation**: consolidating similar entries into one entry with a count: 'failed sign-in, 6 times'.\n" +
        "- **Normalization**: converting each field to a consistent representation, so that `badge`, `user` and `account` all become the user, and every time is stored in one format.\n" +
        "- **Correlation**: finding relationships between two or more entries, most often with rules, such as failures followed by a success from the same address (Day 37).\n\n" +
        "Time is the field that causes the most mistakes. SP 800-92 points out that each host stamps its entries from its own clock, so an inaccurate clock produces inaccurate log times, and that an organization with systems in several time zones may need to convert everything to one zone. Before ordering events from different sources, convert every timestamp to one zone (UTC is the usual choice) and check each source's clock against a reference. The lab shows what happens otherwise: a story that could not have happened.\n\n" +
        "The product of this work is a **timeline**: one ordered list of events from every source, with each entry tied to the record it came from.",
      deepDive:
        "Work on copies of logs, never the originals, and record the searches you ran so that someone else can repeat them. A finding that cannot be reproduced is an opinion. Remember also what a log can prove: an entry shows that an account did something, not that its owner did. Tying activity to a person needs support from a second source, such as the door log, the camera footage or the device that was used.",
    },
    {
      heading: "Integrity and images: hashes, memory dumps, bit-level copies and snapshots",
      body:
        "Evidence is useful only if you can show it has not changed. This is Day 41's chain of custody in practice. The objective lists four items.\n\n" +
        "- **File and log integrity**: calculate a hash of the file when you collect it and check it again later (Day 8). SP 800-92 describes log file integrity checking as calculating a message digest for each file and storing the digest securely, so that changes to archived logs can be detected. Sending logs to a central server as they are written protects them in another way: an attacker who clears the local log cannot reach the copy.\n" +
        "- **Memory dump**: a copy of the contents of a machine's RAM, written to a file. Memory holds what exists nowhere else: running programs, open network connections, malware that never touched the disk, and sometimes encryption keys. It is the most volatile evidence, so it is taken first, from the running machine (Day 41).\n" +
        "- **Bit-level copy**: NIST's term is bit stream imaging, 'a bit-for-bit copy of the original media, including free space and slack space'. Copying files and folders, which SP 800-86 calls a logical backup, leaves out deleted files and leftover fragments; a bit-level copy includes them. It is made through a **write blocker**, a device or tool that prevents anything being written to the original, and it is verified with a hash. Analysis is done on the copy.\n" +
        "- **Snapshot**: NIST defines a snapshot as a record of the state of a running image. For a virtual machine or a cloud volume, taking a snapshot is the fast way to preserve its state at a moment in time, with no physical access, before the machine is isolated or rebuilt. You met snapshots as a backup technique on Day 30. Here the same feature preserves evidence.",
      deepDive:
        "What a snapshot contains varies by platform: some capture the disk only, others include memory. If memory matters, check what the platform captures or take a separate memory dump. A snapshot also stays inside the environment that may be compromised, so export a copy to somewhere the attacker cannot reach, restrict access to it and record its hash. Two terms from NIST's imaging definition: slack space is the unused part of the last storage unit a file occupies (SP 800-86's example is a 7 KB file in a 32 KB unit, leaving 25 KB that may hold older data), and free space is storage not allocated to any file. Both can hold remnants of deleted data, which is why a bit-level copy is the forensic standard.",
    },
    {
      heading: "Stakeholders: HR, accounts and legal",
      body:
        "An investigation that involves people or money does not belong to the security team alone. The objective names three stakeholders.\n\n" +
        "- **Human Resources (HR)**: brought in when an employee or contractor is involved, whether as suspect, victim or witness. HR owns the employment relationship. It holds the personnel records that give activity its context (role, working hours, leave, notice period), arranges interviews and runs any disciplinary process. Security supplies the evidence; it does not discipline staff. SP 800-61 includes notifying HR of malicious insider activity among its communication recommendations.\n" +
        "- **Accounts**: the objective gives the word without defining it. The natural reading is the accounts, or finance, department, which holds payment, invoice, payroll and expense records and is essential whenever an investigation involves fraud or money. It can say whether a payment was made and to whom, and it can stop the next one. If a question uses the word for the people who administer user accounts, the reasoning is the same: involve the team that owns the records, and let it supply and interpret them.\n" +
        "- **Legal**: legal counsel advises on what the investigation is allowed to collect and read (privacy and employment law differ by country), on preserving evidence and legal holds (Day 41), on whether regulators, customers or law enforcement must be told (Day 42), and on anything that may end in court.\n\n" +
        "Involve them early, through agreed channels, and share only what each needs. An investigation into an insider must stay confidential in particular: the person may be innocent, and if they are not, they should not be warned.",
    },
  ],
  visuals: [
    {
      component: "InvestigationTimelineLab",
      caption: "Match questions to data sources, rebuild a timeline from five logs, sort evidence techniques and choose the right stakeholder",
      teaches: "Shows which source answers which investigation question, why timestamps must be converted to one time zone before events are ordered or correlated, how memory dumps, bit-level copies, snapshots and hashes differ, and when HR, accounts and legal are involved.",
    },
  ],
  realWorld: {
    heading: "Example: the supplier who changed banks",
    body:
      "The accounts department at Lakeside Outfitters (fictional) notices that a regular supplier payment went to a bank account it has never used before, and tells security.\n\n" +
      "1. **Application log.** The finance system's audit trail shows the supplier's bank details were changed on Tuesday at 11:42 by the user r.osei, an accounts payable clerk, from her own desk PC.\n" +
      "2. **HR and the door log.** It looks like an insider. But HR's records show r.osei was on approved leave on Tuesday, and the door log has no badge entry for her that day. An account did it. The person apparently did not.\n" +
      "3. **Endpoint log.** Her PC was left on. Its endpoint log shows a remote control program starting on Monday afternoon, launched from an email attachment.\n" +
      "4. **Communication log and metadata.** The mail system's message trace finds the email: it claims to be from the supplier, but its headers show it came from a look-alike domain registered the week before.\n" +
      "5. **Flow records.** The PC exchanged traffic with 198.51.100.40 for three hours on Tuesday morning. The traffic was encrypted, so there is no content, but the times bracket the change at 11:42.\n" +
      "6. **Normalize.** The finance system logs in local time and the flow collector in UTC. Only after converting both does the remote session line up with the change.\n" +
      "7. **Preserve.** The PC is isolated. A memory dump is taken, then a bit-level copy of its disk through a write blocker, and both are hashed and entered in a custody log.\n" +
      "8. **Stakeholders.** Accounts asks the bank to recall the payment and checks every other supplier whose details changed recently. HR is kept informed and tells r.osei, who is a victim here, not a suspect. Legal advises on reporting the fraud to the police and on what the supplier contract says about the loss.\n\n" +
      "Each source answered one question. None of them, alone, would have separated the clerk from the criminal using her account.",
  },
  examFocus: [
    "Failures and then a success: authentication log. Who entered a room: physical access log, confirmed by surveillance footage.",
    "How much data went where and when, even if encrypted: NetFlow/IPFIX. What the data actually was: packet capture.",
    "Data about data, such as timestamps, author and email headers: metadata.",
    "Convert timestamps from every source to one time zone before ordering or correlating events.",
    "Parsing extracts fields, filtering hides the irrelevant, aggregation counts repeats, normalization makes formats consistent, correlation links entries.",
    "Showing that a file or log is unchanged: compare hashes. Central logging protects against a cleared local log.",
    "Contents of RAM: memory dump, taken first. Every bit of a disk including deleted data: bit-level copy through a write blocker. State of a virtual machine at one moment: snapshot.",
    "An employee is involved: HR. Money or payments: accounts. What may be collected, legal holds and reporting: legal.",
  ],
  confusions: [
    { a: "NetFlow/IPFIX", b: "Packet capture", distinction: "Flow records summarize conversations: who, when and how much. A packet capture holds the traffic itself, contents included." },
    { a: "Authentication log", b: "Audit log", distinction: "An authentication log records attempts to prove identity. An audit log records security-relevant actions, such as privilege use and policy changes, for accountability." },
    { a: "Logical copy", b: "Bit-level copy", distinction: "A logical copy takes the files and folders you can see. A bit-level copy takes every bit of the medium, including deleted data in free and slack space." },
    { a: "Memory dump", b: "Snapshot", distinction: "A memory dump is the contents of RAM. A snapshot is the saved state of a virtual machine or volume at a point in time, which may or may not include memory." },
    { a: "Normalization", b: "Correlation", distinction: "Normalization puts fields from different sources into one consistent form. Correlation then finds relationships between the entries." },
    { a: "Physical access log", b: "Surveillance footage", distinction: "The log shows that a badge was used at a door. The footage shows who was holding it." },
  ],
  terminology: [
    { term: "Trace", definition: "A record that follows one request, transaction or packet along its path, step by step." },
    { term: "Audit log", definition: "A record of security-relevant actions, such as privilege use, account changes and policy changes, kept for accountability." },
    { term: "Metadata", definition: "Data about data: timestamps, owner, author, size, email headers, location tags." },
    { term: "Flow record", definition: "A summary of one network conversation: addresses, ports, times, packets and bytes, without content." },
    { term: "Packet capture", definition: "A recording of network traffic, including the contents of each packet." },
    { term: "Log parsing", definition: "Extracting values from log entries so that they can be searched, compared or passed to another process." },
    { term: "Log normalization", definition: "Converting log fields from different sources to a consistent format and meaning, including one time format." },
    { term: "Event correlation", definition: "Finding relationships between two or more log entries, usually with rules." },
    { term: "Timeline", definition: "One ordered list of events from every source, each tied to the record it came from." },
    { term: "Memory dump", definition: "A copy of the contents of a machine's RAM, written to a file for analysis." },
    { term: "Bit-level copy", definition: "A bit-for-bit copy of storage media, including free space and slack space. Also called bit stream imaging or a forensic image." },
    { term: "Write blocker", definition: "A device or tool that prevents anything being written to the media under examination." },
    { term: "Snapshot", definition: "A record of the state of a virtual machine or volume at a point in time." },
  ],
  memoryAids: [
    "Flow: who, when, how much. Capture: what.",
    "One clock before one timeline: convert to UTC first.",
    "An account did it. A second source shows which person.",
    "RAM first, then disk: dump, image, hash.",
    "People: HR. Money: accounts. Law: legal.",
  ],
  checks: [
    { questionId: "q-4-8-001" },
    { questionId: "q-4-8-002" },
    { questionId: "q-4-8-003" },
    { questionId: "q-4-8-004" },
    { questionId: "q-4-8-005" },
    { questionId: "q-4-8-006" },
  ],
  summary: [
    "Each log type answers a different question: authentication, audit, access and accounting (logical and physical), server, application, endpoint, device, network, communication and metadata.",
    "Other sources fill the gaps: vulnerability scans, automated reports, flow records, packet captures, surveillance footage, security tool consoles and dashboards.",
    "Parsing, filtering, aggregation, normalization and correlation turn raw logs into a timeline; timestamps must be converted to one zone first.",
    "Integrity is shown with hashes; memory dumps capture RAM, bit-level copies capture whole disks through a write blocker, and snapshots capture virtual machines.",
    "HR is involved when staff are, accounts when money is, and legal for what may be collected, preserved and reported.",
  ],
  sourceIds: [
    "comptia-secplus-v8-objectives",
    "nist-sp800-92",
    "nist-sp800-86",
    "nist-sp800-61r3",
    "rfc-7011",
    "rfc-3227",
    "nist-glossary-snapshot",
    "nist-glossary-bit-stream-imaging",
    "nist-glossary-write-blocker",
    "nist-glossary-forensic-copy",
  ],
};
