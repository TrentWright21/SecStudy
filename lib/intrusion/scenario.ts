import type { IntrusionEvent } from "./models";

/**
 * A fictional intrusion at Northgate Robotics, used by the Day 49 exercise.
 * Every name, domain and address is invented; the addresses are from documentation ranges.
 * The adversary is not identified, so no event names one until a pivot finds a lead.
 */

export const REGISTRANT = "Whoever controls domains@quillmail.example";
export const MACRO = "Invoice spreadsheet with a malicious macro";
export const RAT = "Remote access tool (file hash 9f2c…e1)";
export const MAIL_DOMAIN = "northgate-invoices.example";
export const C2 = "updates.parcel-track.example (203.0.113.45)";
export const CLERK_LAPTOP = "Finance clerk's laptop FIN-LT-07";
export const FILE_SERVER = "Finance file server FIN-FS-01";
export const SECOND_LAPTOP = "Operations laptop OPS-LT-03";

export const EVENTS: IntrusionEvent[] = [
  {
    id: "recon",
    when: "2026-10-05T10:00",
    text: "Someone collects the names and job titles of Northgate's finance staff from a professional networking site and the company's 'Meet the team' page.",
    phase: "Reconnaissance",
    tactic: "Reconnaissance",
    detected: false,
    victim: "Northgate Robotics finance staff",
  },
  {
    id: "weaponize",
    when: "2026-10-19T08:00",
    text: "The attacker registers the domain northgate-invoices.example and builds a spreadsheet whose macro downloads a remote access tool.",
    phase: "Weaponization",
    tactic: "Resource Development",
    detected: false,
    capability: MACRO,
    infrastructure: MAIL_DOMAIN,
  },
  {
    id: "delivery",
    when: "2026-10-26T09:12",
    text: "An email headed 'Overdue invoice' arrives for a finance clerk from accounts@northgate-invoices.example, with the spreadsheet attached.",
    phase: "Delivery",
    tactic: "Initial Access",
    detected: false,
    capability: MACRO,
    infrastructure: MAIL_DOMAIN,
    victim: CLERK_LAPTOP,
  },
  {
    id: "exploit",
    when: "2026-10-26T09:20",
    text: "The clerk opens the spreadsheet and clicks 'Enable content'. The macro runs.",
    phase: "Exploitation",
    tactic: "Execution",
    detected: false,
    capability: MACRO,
    victim: CLERK_LAPTOP,
  },
  {
    id: "install",
    when: "2026-10-26T09:21",
    text: "A remote access tool is saved to the clerk's laptop, and a scheduled task is created to start it at every logon.",
    phase: "Installation",
    tactic: "Persistence",
    detected: false,
    capability: RAT,
    victim: CLERK_LAPTOP,
  },
  {
    id: "c2",
    when: "2026-10-26T09:31",
    text: "The clerk's laptop begins connecting every ten minutes over HTTPS to updates.parcel-track.example at 203.0.113.45.",
    phase: "Command and Control",
    tactic: "Command and Control",
    detected: false,
    capability: RAT,
    infrastructure: C2,
    victim: CLERK_LAPTOP,
  },
  {
    id: "credentials",
    when: "2026-10-27T14:05",
    text: "The attacker reads passwords from the laptop's memory and obtains the password of an IT support account that had signed in to it.",
    phase: "Actions on Objectives",
    tactic: "Credential Access",
    detected: false,
    capability: RAT,
    victim: CLERK_LAPTOP,
  },
  {
    id: "discovery",
    when: "2026-10-27T14:30",
    text: "From the laptop, the attacker lists the file shares and servers that the support account can reach.",
    phase: "Actions on Objectives",
    tactic: "Discovery",
    detected: false,
    capability: RAT,
    victim: CLERK_LAPTOP,
  },
  {
    id: "lateral",
    when: "2026-10-28T11:15",
    text: "Using the support account, the attacker signs in to the finance file server FIN-FS-01 from the clerk's laptop.",
    phase: "Actions on Objectives",
    tactic: "Lateral Movement",
    detected: false,
    victim: FILE_SERVER,
  },
  {
    id: "exfiltration",
    when: "2026-10-30T02:40",
    text: "4 GB of supplier contracts and bank details is uploaded from FIN-FS-01 to 203.0.113.45.",
    phase: "Actions on Objectives",
    tactic: "Exfiltration",
    detected: true,
    infrastructure: C2,
    victim: FILE_SERVER,
  },
];

/**
 * Records the investigators have not looked at yet. A pivot on a known element finds them:
 * a second laptop contacting the same server, the same tool on it, and who registered the sending domain.
 */
export const UNDISCOVERED: IntrusionEvent[] = [
  {
    id: "second-install",
    when: "2026-10-26T15:02",
    text: "The same remote access tool, with the same file hash, is on an operations laptop.",
    phase: "Installation",
    tactic: "Persistence",
    detected: false,
    capability: RAT,
    victim: SECOND_LAPTOP,
  },
  {
    id: "second-c2",
    when: "2026-10-26T15:10",
    text: "An operations laptop has been connecting to updates.parcel-track.example every ten minutes.",
    phase: "Command and Control",
    tactic: "Command and Control",
    detected: false,
    capability: RAT,
    infrastructure: C2,
    victim: SECOND_LAPTOP,
  },
  {
    id: "registration",
    when: "2026-10-19T08:05",
    text: "Registration records show that northgate-invoices.example was registered with the contact address domains@quillmail.example, which registered two other look-alike invoice domains the same week.",
    phase: "Weaponization",
    tactic: "Resource Development",
    detected: false,
    adversary: REGISTRANT,
    infrastructure: MAIL_DOMAIN,
  },
];

export const ALL_RECORDS: IntrusionEvent[] = [...EVENTS, ...UNDISCOVERED];
