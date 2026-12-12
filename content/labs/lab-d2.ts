/**
 * Domain 2 labs (Threats, Vulnerabilities and Mitigations), objectives 2.1 to 2.6.
 *
 * Each lab runs the simulation from its lesson. The task ids here are the ids
 * the simulation reports under (see lib/labs/schema.ts).
 */
import type { Lab } from "@/lib/labs/schema";

export const LABS_D2: Lab[] = [
  {
    id: "lab-2-001",
    examVersion: "SY0-801",
    title: "Profile the threat actor behind eight incidents",
    summary: "Match incident evidence to the most likely kind of threat actor, then match eight more cases to a motivation.",
    scenario:
      "You work on the threat intelligence desk of a regional information-sharing group (fictional). Member organizations send in short incident summaries, and the first job is always the same: say what kind of actor this looks like and what they wanted, because that tells the member how persistent, how skilled and how well funded the opposition is likely to be. Sixteen summaries are waiting: eight to attribute to an actor type, eight to a motive.",
    objective: "Infer the likely threat actor type from evidence of skill, resources, access and behavior, and tell the motivations named in the exam objectives apart.",
    objectiveIds: ["2.2"],
    lessonId: "les-2-2-threat-actors",
    component: "ThreatActorProfiler",
    difficulty: "foundational",
    estimatedMinutes: 10,
    tasks: [
      {
        id: "actor-profile",
        title: "Name the most likely actor",
        criterion: "Choose the most likely threat actor for each of the eight incidents.",
        hint: "Read each summary for three things: whether the actor started with authorized access, how much skill and money the tooling shows, and what happened to the proceeds or the data afterwards.",
        solution:
          "Sort by access first. Someone who already had authorized access is an insider: malicious when the harm is deliberate, accidental when it is carelessness, and a former contractor whose account was never disabled still counts as an insider. For outsiders, weigh resources against the goal: borrowed tools and bragging point to an unskilled attacker, a cause and a public message to a hacktivist, a business-like operation that wants paying to organized crime, custom tooling with long stealth and no demand to a state-sponsored actor, and stolen pricing or designs that benefit a rival to a competitor.",
      },
      {
        id: "actor-motive",
        title: "Name the motivation",
        criterion: "Choose the most likely motivation for each of the eight cases.",
        hint: "Ask what the actor gets out of it. Two of the options both involve money: one sells or uses what was taken, the other threatens harm unless paid.",
        solution:
          "Name what the actor gains. Selling or using stolen data is financial. Demanding payment under a threat is extortion. Quiet, long-running collection of information is espionage. Acting for a belief or cause is ideological. Harming an employer or person after a grievance is revenge. Seeking fame or followers is notoriety. Causing public panic or disorder is fear or chaos. Poking around with no goal of gain or harm is general curiosity, which is still unauthorized.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "cisa-insider-threats", "nist-sp800-30r1"],
    status: "authored",
  },
  {
    id: "lab-2-002",
    examVersion: "SY0-801",
    title: "Score three vulnerabilities with CVSS v3.1",
    summary: "Build the CVSS v3.1 base vector for three described vulnerabilities and see the score each one produces.",
    scenario:
      "Lakeside Outfitters (fictional) has three vulnerability reports from a penetration test and no scores yet. The patch team will not schedule anything without a CVSS v3.1 base score, so you have been asked to build the vector for each report from its description: a web server that runs commands for anyone, a forum comment field that stores script, and a workstation tool that hands out administrator rights. Use the three \"Score vulnerability\" buttons; free build is for experimenting and is not graded.",
    objective: "Translate a vulnerability description into the eight CVSS v3.1 base metrics and explain how each metric moves the score.",
    objectiveIds: ["2.1"],
    lessonId: "les-2-1-threat-intel-cvss",
    component: "CvssBuilder",
    difficulty: "intermediate",
    estimatedMinutes: 10,
    tasks: [
      {
        id: "cvss-vectors",
        title: "Build the vector for each vulnerability",
        criterion: "Set all eight metrics for each of the three vulnerabilities and check each vector. The first check of each one counts, one point per metric that is right.",
        hint: "Take the description a phrase at a time. Four phrases describe the attacker: where they must be, whether the attack always works, what account they need and whether a victim has to do something. Then ask where the damage lands, and how much of it.",
        solution:
          "Work through the metrics in order. Attack vector: over the internet is Network; needing to be logged in on the machine is Local. Attack complexity is Low unless success depends on conditions the attacker does not control. Privileges required: no login is None, a standard user is Low. User interaction is Required when a victim has to view or open something, as with stored script. Scope is Changed only when the damage lands outside the vulnerable component, which is the case when script stored on a server runs in visitors' browsers. Then read the impact words: \"full control\" or administrator rights mean High for confidentiality, integrity and availability, while \"read and change some page data\" means Low, Low and None.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "first-cvss-v31"],
    status: "authored",
  },
  {
    id: "lab-2-003",
    examVersion: "SY0-801",
    title: "Triage a suspicious inbox",
    summary: "Decide which of nine messages across email, SMS, RCS, chat and a QR code are phishing, and which are legitimate.",
    scenario:
      "You are a new hire at Willowcreek Analytics (fictional), and your first morning brings nine messages on six channels: emails that claim to come from IT, accounts payable and payroll, a text about a parcel, a chat from someone using the chief executive's name, a note from your manager in the team workspace, a QR code sticker on a parking pay station and others. The security team asks staff to report anything that looks like phishing and to leave genuine messages alone.",
    objective: "Identify phishing indicators in messages on any channel (sender, urgency, the request made and the route it asks you to take) and recognize a legitimate message.",
    objectiveIds: ["2.3"],
    lessonId: "les-2-3-message-vectors",
    component: "InboxTriage",
    difficulty: "foundational",
    estimatedMinutes: 8,
    tasks: [
      {
        id: "inbox-triage",
        title: "Report or accept each message",
        criterion: "Mark each of the nine messages as phishing or legitimate. Your first call on a message is the one that counts.",
        hint: "Check four things in every message: who really sent it, whether it hurries or frightens you, what it asks you to hand over or do, and whether it sends you down a route you would not normally take. Not every message is an attack.",
        solution:
          "Run the same four checks each time. Sender: a domain that only resembles the company's, an unknown number, an unverified business or a new external contact using a known name. Pressure: deadlines, threats of loss and requests for secrecy. Request: passwords, one-time codes, card details, gift cards, or enabling macro content in an attachment. Route: a link, a QR code or a fake \"verify you are human\" step in place of the usual way in. The two legitimate messages fail none of these: they come from inside the company, ask for nothing unusual and point you to the normal route.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "cisa-phishing-guidance", "ftc-qr-codes"],
    status: "authored",
  },
  {
    id: "lab-2-004",
    examVersion: "SY0-801",
    title: "Map an attack surface to its threat vectors",
    summary: "Explore sixteen weaknesses in a fictional retailer's environment, then classify eight attacks by the vector they used.",
    scenario:
      "Lakeside Outfitters (fictional) has asked for an outside view of its attack surface before a budget round. The map groups sixteen weaknesses under browsers, the network, remote access, endpoints, suppliers and external media; opening one shows the vector, the risk and the control, and that part is there to read. The graded part follows: eight attacks that hit other organizations, each to be filed under the vector category it used.",
    objective: "Classify an attack by its vector category: browser-based, network-based, remote access, endpoint-based, supply chain or external media.",
    objectiveIds: ["2.3"],
    lessonId: "les-2-3-technical-vectors",
    component: "AttackSurfaceMap",
    difficulty: "foundational",
    estimatedMinutes: 9,
    tasks: [
      {
        id: "surface-vectors",
        title: "Classify eight attacks by vector",
        criterion: "Choose the vector category for each of the eight attacks.",
        hint: "Ask where the attacker got in, not what they did afterwards. An attack that arrives through another company's product or service belongs to that company's category, whatever the payload was.",
        solution:
          "Name the way in. Cookies, session tokens, saved passwords and extensions live in the browser. Routers, firewalls, hypervisors and weak session keys are network-based. Remote desktop, VNC and VPN services are remote access. Built-in tools such as PowerShell and PsExec used after a foothold, unmanaged mobile devices and trusted machines are endpoint-based. A managed service provider, a SaaS provider or a logistics partner is the supply chain. A drive that someone plugs in is external media.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "cisa-lotl-guidance", "aa22-131a-msp"],
    status: "authored",
  },
  {
    id: "lab-2-005",
    examVersion: "SY0-801",
    title: "Walk a facility and find its weaknesses",
    summary: "Judge ten observations from a walk through a water utility's office, then classify eight weaknesses by vector.",
    scenario:
      "Riverbend Water (fictional) has invited you to walk the office of its treatment plant with a clipboard: the lobby, the staff entrance, the server room, the print room, the control room, the car park and the meeting rooms. Some of what you see is good practice and should be left alone. After the walk, eight more weaknesses reported at other sites need filing under the right vector for the utility's risk register.",
    objective: "Recognize human, IoT, OT, physical and signal-based weaknesses in a workplace, and tell a weakness from a sound control.",
    objectiveIds: ["2.3"],
    lessonId: "les-2-3-human-physical-vectors",
    component: "FacilityWalk",
    difficulty: "foundational",
    estimatedMinutes: 10,
    tasks: [
      {
        id: "facility-walk",
        title: "Weakness or acceptable?",
        criterion: "Mark each of the ten observations as a weakness or as acceptable.",
        hint: "For each observation ask whether a control is doing its job, or whether something defeats it: a door held open, a key nobody tracks, a default password, a device nobody patches, a stranger nobody checks.",
        solution:
          "A control counts as sound when it still does what it was put there for: visitors identified, badged and escorted, a vestibule that admits one person at a time, operational technology kept on its own network behind a monitored jump host, lost badges reported and disabled. It is a weakness when something cancels it: a propped door, keys with no record of copies, default credentials on a printer that guests can reach, cameras never updated, a contractor with no work order, a speaker that accepts any Bluetooth pairing.",
      },
      {
        id: "facility-vectors",
        title: "Classify the weakness by vector",
        criterion: "Choose the vector for each of the eight weaknesses.",
        hint: "Ask what is being abused: a person's trust, a small connected device, a system that runs a physical process, a door or barrier, or a radio signal.",
        solution:
          "Name what is abused. Tricking or exploiting people is human-based, which includes impersonation, an unescorted visitor and, as the exam objectives list it, a watering hole attack. Smart building devices such as thermostats are IoT. Controllers that run a physical process, such as a PLC that doses chemicals, are OT. Getting past a door or barrier is physical. Anything done over radio, such as cloning a contactless card or jamming wireless sensors, is signal-based.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-glossary-watering-hole", "nist-sp800-82r3"],
    status: "authored",
  },
  {
    id: "lab-2-006",
    examVersion: "SY0-801",
    title: "Review a CI pipeline for leaked secrets and weak settings",
    summary: "Read a fictional build and deployment file line by line and flag every line a security review should stop.",
    scenario:
      "Willowcreek Analytics (fictional) is about to give a second team access to the repository that holds its build and deployment pipeline. Before that happens you have been asked to review the pipeline file, eighteen lines covering the base image, variables, build steps and deployment. Several lines are fine as they are. Every secret in the file is a made-up placeholder.",
    objective: "Find vulnerabilities in a configuration file: hardcoded secrets, unsupported software, an unpinned third-party component, verbose errors, exposed ports, weak cryptography and public storage.",
    objectiveIds: ["2.4"],
    lessonId: "les-2-4-system-code-vulns",
    component: "PipelineReview",
    difficulty: "intermediate",
    estimatedMinutes: 8,
    tasks: [
      {
        id: "pipeline-review",
        title: "Flag the risky lines",
        criterion: "Select every line with a finding, then check once. Each line you flag that is fine cancels one that you found.",
        hint: "Go down the file asking one question per line: does it put a secret where people can read it, depend on something that is out of support or can change without review, tell outsiders more than they need, or open something wider than the job requires?",
        solution:
          "Read the file in four passes. Secrets: any password or access key written into the file is a finding, however private the repository is. Lifecycle and supply chain: a base image past its support date, and a third-party step pinned to a moving branch that a compromised update could change. Exposure: a database port and SSH listening on every interface, build artifacts in publicly readable storage, and full error details switched on in production. Cryptography: a minimum TLS version of 1.0. Ordinary build steps, a private repository and a health check address are fine.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "cwe-798", "cwe-209"],
    status: "authored",
  },
  {
    id: "lab-2-007",
    examVersion: "SY0-801",
    title: "Classify incidents involving AI systems",
    summary: "Sort seven attacks on AI models by type, then sort six problems with AI output and data by risk.",
    scenario:
      "Lakeside Outfitters (fictional) is rolling out AI assistants for support and for its developers. The risk committee has collected thirteen short accounts of things that went wrong with AI systems elsewhere and wants each one named precisely, because the safeguards differ: some are attacks on the model or the system around it, others are risks in what the model produces or the data it is given.",
    objective: "Tell the attacks on AI systems apart (prompt injection, jailbreaking, poisoning, evasion, model manipulation, session hijacking, code execution) and recognize the risks of AI output and data.",
    objectiveIds: ["2.6"],
    lessonId: "les-2-6-ai-threats",
    component: "AiIncidentClassifier",
    difficulty: "intermediate",
    estimatedMinutes: 9,
    tasks: [
      {
        id: "ai-attacks",
        title: "Name the attack on the model",
        criterion: "Choose the attack type for each of the seven incidents.",
        hint: "Ask when the attacker acted and on what: the data before training, the model's files, an input at the moment of use, the instructions it follows, its safety rules, a user's session, or the tools its output can drive.",
        solution:
          "Place each attack by its target and timing. Tampering with training data before the model is built is poisoning; altering the finished model or its weights is model manipulation. At the moment of use, a crafted input that changes a classifier's decision is evasion. With language models, untrusted text that overrides the developer's instructions is prompt injection, and talking the model out of its safety rules is jailbreaking. Taking over another user's authenticated session is session hijacking. When the model's output is run with real privileges and does damage, the result is code execution.",
      },
      {
        id: "ai-risks",
        title: "Name the risk in the output or data",
        criterion: "Choose the risk for each of the six cases.",
        hint: "Ask what has gone wrong for the organization or the person affected: data that left, an unfair result, a decision nobody can explain, a false statement, personal information exposed, or a use that may not be appropriate at all.",
        solution:
          "Name the harm. Sensitive material pasted into an outside service is data loss. Systematically unfair results are bias. Being unable to say how a decision was reached is an explainability problem. Fluent output that is false is a hallucination. Personal information leaking from training data is a privacy risk. Whether a use is acceptable at all, even if it works, is an ethical consideration.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-glossary-prompt-injection", "nist-ai-100-2e2025", "nist-ai-rmf"],
    status: "authored",
  },
  {
    id: "lab-2-008",
    examVersion: "SY0-801",
    title: "Hunt for indicators of compromise in endpoint logs",
    summary: "Read two hours of synthetic endpoint and sign-in logs for one workstation and flag every indicator of compromise.",
    scenario:
      "The service desk at Willowcreek Analytics (fictional) has passed you a ticket: workstation FIN-WS-014 in finance is running hot and its user says files will not open. You have the morning's records for that host and for the user's account at the identity provider, thirteen entries in all, with times in UTC. Some entries are routine. Your job is to mark every line that is evidence of the intrusion so the incident team can build its timeline.",
    objective: "Recognize indicators of compromise in logs: impossible travel, malicious process chains, suspicious connections, masquerading files, persistence, timestamp and log tampering, resource spikes and lockouts.",
    objectiveIds: ["2.5"],
    lessonId: "les-2-5-malware-iocs",
    component: "EndpointLogHunt",
    difficulty: "intermediate",
    estimatedMinutes: 10,
    tasks: [
      {
        id: "endpoint-hunt",
        title: "Flag the indicators of compromise",
        criterion: "Select every line that is an indicator of compromise, then check once. Each line you flag that is routine cancels one that you found.",
        hint: "Follow the story in time order and ask of each line whether a normal user or a normal system would produce it: where the sign-in came from, what started what, where a file sits and what it is called, and who would want a log emptied.",
        solution:
          "Read it as one chain of events. It starts with a second sign-in from another continent 45 minutes after the first, which cannot be the same person. Then a word processor starts hidden, encoded PowerShell, which connects out to an unfamiliar address and writes a program with a system file's name into a public folder. A scheduled task with a harmless-looking name runs that program so it survives a restart. The file's creation time is altered and the security log is cleared to hide the tracks. The same program then holds the processor at full load, ransom note text appears in memory, and another account is locked out by guesses from the address the intruder signed in from. The ordinary sign-in, the routine backup task and the scan that found nothing are not indicators.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-83r1", "mitre-attack-t1070"],
    status: "authored",
  },
  {
    id: "lab-2-009",
    examVersion: "SY0-801",
    title: "Examine a packet capture for network attacks",
    summary: "Read a simulated capture from a branch office network and flag every packet that shows an attack or an exposure.",
    scenario:
      "Staff at a Lakeside Outfitters (fictional) branch office report certificate warnings and a slow connection. A network engineer has mirrored a switch port and sent you a two-minute capture summary from the office network, 10.20.0.0/24, where the gateway and DNS resolver is 10.20.0.1. Thirteen packets are listed with source, destination, protocol and a decoded summary. Some of the traffic is normal.",
    objective: "Recognize network attacks in captured traffic: address spoofing that sets up an on-path position, cleartext credentials, a protocol downgrade, a rogue server, a forged DNS answer and a flood.",
    objectiveIds: ["2.5"],
    lessonId: "les-2-5-network-social-attacks",
    component: "PacketCaptureLab",
    difficulty: "intermediate",
    estimatedMinutes: 10,
    tasks: [
      {
        id: "packet-capture",
        title: "Flag the attack traffic",
        criterion: "Select every packet that shows an attack or an exposure, then check once. Each packet you flag that is normal cancels one that you found.",
        hint: "Start from what you know to be true: which address is the real gateway and resolver, and what a client and a server each say they support. Then look for packets where a different machine answers, or where the outcome is weaker than both sides offered.",
        solution:
          "Compare each packet with what should happen on this network. Only the gateway should claim the gateway's address, so unsolicited ARP replies that map 10.20.0.1 to another machine set up an on-path position. A password sent over FTP is readable by anyone on that path. A client that offers TLS 1.3 and 1.2 should not end up on TLS 1.0 with RC4: that is a downgrade. A DHCP offer naming an unknown host as router and DNS server comes from a rogue server. A DNS answer that points an outside bank's name at a local address, with a week-long lifetime, is a forged answer meant to stay in the cache. Thousands of sources sending SYNs with no ACKs is a flood. Ordinary lookups, a sound TLS 1.3 session and the administrator's SSH session are normal.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "cisa-ddos-guide", "rfc-5452"],
    status: "authored",
  },
  {
    id: "lab-2-010",
    examVersion: "SY0-801",
    title: "Analyze authentication failures and web logs",
    summary: "Read a morning of synthetic sign-in and web server logs and flag every line that shows a credential or application attack.",
    scenario:
      "Northgate Robotics (fictional) had an unusual number of failed sign-ins this morning, and one user says their phone would not stop asking them to approve a login. You have fifteen entries from the identity provider and the public web server, with times in UTC. A few of them are ordinary: people mistype passwords and then get in. Mark every line that shows an attack so the team knows what was tried and what worked.",
    objective: "Tell credential attacks apart in logs (spraying, brute force, user enumeration, MFA fatigue, replay) and recognize injection, directory traversal and privilege escalation in web requests.",
    objectiveIds: ["2.5"],
    lessonId: "les-2-5-app-credential-attacks",
    component: "AuthFailureLab",
    difficulty: "intermediate",
    estimatedMinutes: 10,
    tasks: [
      {
        id: "auth-failures",
        title: "Flag the attack lines",
        criterion: "Select every line that shows a credential or application attack, then check once. Each line you flag that is ordinary cancels one that you found.",
        hint: "Group the failures before judging them: by source address, by account and by what the password hash column shows. Then read each web request for input that does not belong in a file name or an id, and each response for what it tells a stranger.",
        solution:
          "Look for patterns across lines. One source trying the same password against a different user each time is spraying; thousands of guesses at a single account is brute force. A login page that answers \"unknown username\" for one name and \"incorrect password\" for another lets an attacker list valid users. Twenty-seven push prompts ending in an approval is MFA fatigue. The same request and nonce arriving again from a second host is a replay. In the web log, a file parameter that climbs out with ../ is directory traversal and an id that carries SQL is injection. The last attack line is the fatigued user's account, now signing in from the spraying address and making itself an administrator: privilege escalation. A single mistyped password followed by a normal sign-in is not an attack.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "cwe-89", "cwe-22", "cwe-204", "cwe-294"],
    status: "authored",
  },
];
