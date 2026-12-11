import type { Lesson } from "@/lib/content/schemas";

export const LES_4_4_MONITORING: Lesson = {
  id: "les-4-4-monitoring",
  examVersion: "SY0-801",
  objectiveIds: ["4.4"],
  subtopicIds: ["4.4.a", "4.4.b", "4.4.c"],
  title: "Alerting and monitoring",
  estimatedMinutes: 35,
  status: "authored",
  overview:
    "Every control you've studied produces evidence: sign-in records, firewall decisions, scan results, antivirus detections. Monitoring is how that evidence gets collected, connected and turned into an alert that a person acts on. " +
    "Objective 4.4 has three parts: what is monitored and the activities involved (log aggregation, alerting, scanning, reporting, archiving, alert tuning), the tools (SIEM, agents, benchmarks, antivirus, DLP, vulnerability scanners, orchestration, packet analyzers), and the protocols and techniques that feed them (syslog, SNMP, NetFlow, SCAP, port mirroring, dashboards).",
  foundation: {
    heading: "The plain-English version",
    body:
      "Picture the security office of a large building:\n\n" +
      "- Cameras, door sensors and smoke detectors all over the building each notice things. Those are your **logs**.\n" +
      "- Wiring every one of them to a single control room is **log aggregation**. One guard can now see a door forced on floor 2 and a camera going dark on floor 3 a minute later, and connect them.\n" +
      "- The control room rings a bell for things that matter. That's **alerting**.\n" +
      "- If the bell rings every time a cat walks past, the guards stop listening. Adjusting the sensors so it rings for burglars and not for cats is **alert tuning**.\n" +
      "- Recordings are kept for a set time in case they're needed later: **archiving**.\n" +
      "- Each week the manager gets a one-page summary: **reporting**.\n\n" +
      "The control room is the **SIEM**. The cables that carry the signals are protocols such as **syslog** and **SNMP**.",
  },
  technical: [
    {
      heading: "What gets monitored, and what you do with it",
      body:
        "The objective names three kinds of resource:\n\n" +
        "- **Systems**: servers and endpoints. Sign-ins, new processes, configuration changes, CPU, memory and disk.\n" +
        "- **Applications**: errors, transactions, administrator actions, authentication and input validation failures.\n" +
        "- **Infrastructure**: switches, routers, firewalls, wireless, cloud platforms. Traffic volumes, rule hits, device health, changes to cloud settings.\n\n" +
        "NIST SP 800-92 defines a **log** as a record of the events occurring within an organization's systems and networks. The activities built on logs:\n\n" +
        "- **Log aggregation**: bringing logs from many sources into one place. The hard part is that sources differ in format, content and timestamps, so aggregation includes **parsing** (extracting the values) and **normalization** (putting fields such as time into one consistent form). Synchronize every clock to a common time source, or events can't be put in order.\n" +
        "- **Alerting**: notifying someone when events match a rule. Good alerts are specific, say what to do, and go to a person who can act.\n" +
        "- **Scanning**: recurring vulnerability and configuration scans (Day 35) are monitoring too; their results are tracked over time.\n" +
        "- **Reporting**: summaries for owners, management and auditors. Trends, not raw events.\n" +
        "- **Archiving**: keeping logs for the long term, to meet policy and legal retention periods and to support later investigations. Protect their integrity, for example by storing a hash of each archived file, and never alter the originals.\n" +
        "- **Alert tuning**: adjusting rules, thresholds and exclusions to cut **false positives** without creating **false negatives**. An untuned system produces alert fatigue: analysts drown in noise and miss the real one.",
      deepDive:
        "SP 800-92 separates log retention from log preservation. Retention is archiving logs regularly as part of normal operations. Preservation is keeping logs that would normally be discarded because they record activity of interest, usually for an incident or an investigation. Evidence preservation during an incident (Day 41) and legal holds (Domain 5) are both preservation. The same document lists **event correlation**, finding relationships between two or more log entries, as a core function: it's what turns 'a failed sign-in' and 'a new admin account' into one story.",
    },
    {
      heading: "Tools",
      body:
        "- **SIEM (security information and event management)**: the central platform. It collects logs from across the organization, normalizes them, **correlates** events from different sources, raises and prioritizes alerts, and provides search, dashboards and reports. In SP 800-92's description, SIEM products analyze log data, identify and prioritize significant events, and can initiate responses.\n" +
        "- **Agents and agentless collection**: with an **agent**, software on each host filters, aggregates and normalizes its logs and sends them on, usually in near real time; the cost is installing and maintaining it everywhere. **Agentless** collection installs nothing: the server pulls logs or the host pushes them with built-in features; less is filtered at the host, so more data crosses the network.\n" +
        "- **Benchmarks**: published secure configuration recommendations, such as the CIS Benchmarks, which are developed by a community of security professionals through a consensus process. Monitoring tools measure systems against a benchmark and report drift.\n" +
        "- **Antivirus**: detects known malware on endpoints (Day 33) and is a major source of alerts.\n" +
        "- **DLP**: watches for sensitive data leaving by email, web or removable media (Day 34) and alerts or blocks.\n" +
        "- **Vulnerability scanners**: run on a schedule and report new weaknesses (Day 35).\n" +
        "- **Orchestration**: tools that connect security products and run response steps automatically, for example enriching an alert, isolating a host and opening a ticket (Day 40).\n" +
        "- **Packet analyzer**: captures network traffic and decodes it packet by packet, for troubleshooting and investigation (the Day 20 lab).",
      deepDive:
        "A SIEM is only as good as what it's fed and how it's tuned. Common failures: important sources never connected (cloud audit logs, DNS), clocks out of sync, default rules left untuned, and nobody assigned to answer alerts. The exam scenario 'the organization wants to correlate events from firewalls, servers and applications in one place' has one answer: SIEM.",
    },
    {
      heading: "Protocols and techniques: syslog and SNMP",
      body:
        "**Syslog** carries event messages. RFC 5424 describes it as a protocol to convey event notification messages, from an **originator** through optional **relays** to a **collector**. Each message has a **severity** from 0 to 7:\n\n" +
        "- 0 Emergency, 1 Alert, 2 Critical, 3 Error, 4 Warning, 5 Notice, 6 Informational, 7 Debug. **Lower numbers are more severe.**\n\n" +
        "Classic syslog uses **UDP port 514**: no acknowledgment, so messages can be lost, and no encryption, so they can be read in transit. The standard requires implementations to support **TLS** transport, registered on **TCP port 6514**, and recommends using it.\n\n" +
        "**SNMP (Simple Network Management Protocol)** reads and sets management information on devices. A **manager** queries **agents** on managed devices, typically for health and performance values (interface status, CPU, temperature), and agents send unsolicited notifications called **traps** when something changes. SNMP uses **UDP 161**, and traps go to **UDP 162**.\n\n" +
        "- **SNMPv1 and v2c** authenticate with a **community string** sent in plain text. Anyone who can capture traffic can read it, and the default strings are widely known.\n" +
        "- **SNMPv3** adds real security: authentication, privacy (encryption) and view-based access control. On the exam, 'secure SNMP' means SNMPv3.\n\n" +
        "A **network management system (NMS)** is the console built on these: it polls devices with SNMP, receives traps and syslog, draws the network map and raises alarms when a device fails.",
    },
    {
      heading: "Protocols and techniques: NetFlow, port mirroring, SCAP and dashboards",
      body:
        "**NetFlow** summarizes traffic instead of capturing it. A router or switch (the exporter) groups packets into **flows** and sends flow records to a collector. The IETF standard that grew out of NetFlow version 9, IPFIX, defines a flow as a set of packets passing an observation point during a certain time interval and sharing common properties, such as source and destination address, ports and protocol. A flow record tells you **who talked to whom, when, on which ports and how much**, but not what was said. That makes it cheap to keep for a long time and good for spotting unusual volumes, beaconing and data exfiltration.\n\n" +
        "**Port mirroring** (also called SPAN) tells a switch to copy the traffic from one or more ports or a VLAN to another port, where a **packet analyzer** or an IDS sensor is connected (Day 25). It gives full packet contents without putting the monitoring device in the traffic path.\n\n" +
        "**SCAP (Security Content Automation Protocol)** is NIST's suite of interoperable specifications for expressing, exchanging and processing security configuration and vulnerability information. In practice it lets a scanner take a benchmark written in a standard machine-readable format, check hundreds of systems automatically, and report results in a format other tools understand.\n\n" +
        "**Automated alerts** are notifications generated by rules without a person watching: a threshold crossed, a correlation matched, a device unreachable. **Dashboards** put the current state on one screen: open alerts by severity, top talkers, failed sign-ins over time, patch compliance. A dashboard is for seeing status at a glance; a report is for a period of time and a specific audience.",
      deepDive:
        "Choosing between flow data and packet capture is a storage question as much as a security one. Full packet capture of a busy network fills disks in hours or days; flow records for the same traffic can be kept for months. Many teams keep flow data everywhere and full capture only at a few key points. Encrypted traffic also limits what packet capture shows, while flow records are unaffected because they never looked inside.",
    },
  ],
  visuals: [
    {
      component: "SiemAlertLab",
      caption: "Tune a SIEM rule on one hour of synthetic sign-in events, pick the alert to investigate first, and match monitoring tools to questions",
      teaches: "Shows the trade-off between false positives and missed attacks as a threshold moves, why exclusions need a reason, what makes one alert more urgent than another, and when to use NetFlow, SNMP, syslog, SCAP or port mirroring.",
    },
  ],
  realWorld: {
    heading: "Example: four thousand alerts a day",
    body:
      "Riverbend Water (fictional) switches on a SIEM with its default rules. Within a week the two analysts are receiving about four thousand alerts a day and have stopped opening them.\n\n" +
      "1. **Measure the noise.** A report by rule shows that three rules produce 90% of the alerts. One is 'multiple failed sign-ins', triggered constantly by a backup job using an expired service password.\n" +
      "2. **Fix causes before suppressing.** The service password is corrected. Only then is the account excluded from that rule, with a note saying why and a date to review it.\n" +
      "3. **Tune thresholds.** Three failures in five minutes catches every forgetful user. Five failures, or failures across several different accounts from one source, catches attacks without the noise.\n" +
      "4. **Add correlation.** A new rule joins two events: many failures from one source followed by a success. That one pages the on-call analyst.\n" +
      "5. **Check the plumbing.** Two firewalls turn out to have clocks eleven minutes off, which had been breaking correlation. Time synchronization is fixed. Syslog from the network devices is moved from UDP to TLS.\n" +
      "6. **Report.** The dashboard now shows a few dozen alerts a day. The monthly report shows alert volume, time to acknowledge and the rules changed.\n\n" +
      "Two weeks later the correlated rule fires at 02:10: a password spray against the VPN portal that ended in a successful sign-in. Flow records show the session sent 2 GB to an outside address. The analysts know within minutes which account and which server.",
  },
  examFocus: [
    "Correlating events from many sources in one place = SIEM. Automating the response steps = orchestration (SOAR).",
    "Too many false positives: tune the alert (thresholds, exclusions, better rules), don't switch monitoring off.",
    "Syslog severities run 0 (Emergency) to 7 (Debug); lower is worse. Syslog is UDP 514, or TCP 6514 with TLS.",
    "SNMP is UDP 161, traps UDP 162. SNMPv3 is the secure version; v1 and v2c send community strings in plain text.",
    "NetFlow = traffic metadata (who, when, how much). Packet analyzer with port mirroring = full packet contents.",
    "SCAP automates configuration and vulnerability checks against benchmarks in a standard format.",
    "Agent-based: software on the host, richer and near real time. Agentless: nothing installed, relies on remote access or pushed logs.",
  ],
  confusions: [
    { a: "Syslog", b: "SNMP", distinction: "Syslog sends event messages (what happened) to a collector. SNMP reads device status and performance values and sends traps." },
    { a: "NetFlow", b: "Packet capture", distinction: "NetFlow records summaries of conversations: addresses, ports, times, volumes. Packet capture records the packets themselves, including contents." },
    { a: "SIEM", b: "Orchestration (SOAR)", distinction: "A SIEM collects, correlates and alerts. Orchestration takes an alert and runs the response steps across tools automatically." },
    { a: "Log aggregation", b: "Event correlation", distinction: "Aggregation gets the logs into one place. Correlation finds relationships between entries from different sources." },
    { a: "Benchmark", b: "Baseline", distinction: "A benchmark is published guidance for secure configuration. A baseline is your organization's approved configuration, often built from a benchmark." },
    { a: "Dashboard", b: "Report", distinction: "A dashboard shows current status at a glance. A report summarizes a period for a specific audience." },
    { a: "Log retention", b: "Log preservation", distinction: "Retention is routine archiving for a set period. Preservation keeps specific logs beyond that because of an incident or investigation." },
  ],
  terminology: [
    { term: "Log aggregation", definition: "Collecting logs from many sources into one central place, in a consistent form." },
    { term: "Normalization", definition: "Converting log fields, such as timestamps, into one consistent representation." },
    { term: "Event correlation", definition: "Finding relationships between two or more log entries, often from different sources." },
    { term: "Alert tuning", definition: "Adjusting rules, thresholds and exclusions to reduce false positives without missing real events." },
    { term: "SIEM", definition: "Security information and event management: central collection, correlation, alerting and reporting on security events." },
    { term: "Syslog", definition: "Standard protocol for sending event messages to a collector; severities 0 (Emergency) to 7 (Debug)." },
    { term: "SNMP", definition: "Simple Network Management Protocol: a manager reads device status from agents and receives traps." },
    { term: "NetFlow", definition: "Flow records exported by network devices: who talked to whom, when, on which ports and how much." },
    { term: "SCAP", definition: "Security Content Automation Protocol: specifications for automating configuration and vulnerability checks and exchanging results." },
    { term: "Port mirroring", definition: "A switch feature that copies traffic from ports or VLANs to a monitoring port (SPAN)." },
  ],
  memoryAids: [
    "Syslog severity: zero is the hero you never want to meet. 0 Emergency ... 7 Debug.",
    "SNMP: 161 to ask, 162 to be told (traps). v3 = secure.",
    "NetFlow is the phone bill (who, when, how long). Packet capture is the recording of the call.",
    "SIEM sees and says; SOAR does.",
    "Tune, don't mute.",
  ],
  checks: [
    { questionId: "q-4-4-001" },
    { questionId: "q-4-4-002" },
    { questionId: "q-4-4-003" },
    { questionId: "q-4-4-004" },
    { questionId: "q-4-4-005" },
    { questionId: "q-4-4-006" },
  ],
  summary: [
    "Monitor systems, applications and infrastructure; aggregate their logs, alert on what matters, scan regularly, report trends and archive with integrity.",
    "Alert tuning balances false positives against false negatives; fix noisy causes before excluding them.",
    "A SIEM centralizes, normalizes and correlates events; agents and agentless collection feed it; orchestration automates the response.",
    "Syslog carries event messages (UDP 514, TLS on 6514); SNMP carries device status (UDP 161/162, use v3).",
    "NetFlow gives traffic metadata; port mirroring with a packet analyzer gives full contents; SCAP automates benchmark checks.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-92", "rfc-5424", "rfc-3410", "rfc-7011", "nist-scap", "cis-benchmarks", "iana-ports"],
};
