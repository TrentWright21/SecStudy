import type { Pbq } from "@/lib/pbq/schema";

const PHASE_OPTIONS = [
  { id: "prep", label: "Preparation" },
  { id: "detect", label: "Detection and analysis" },
  { id: "contain", label: "Containment" },
  { id: "eradicate", label: "Eradication" },
  { id: "recover", label: "Recovery" },
  { id: "post", label: "Post-incident activity" },
];

const ACQUIRE_OPTIONS = [
  { id: "logical", label: "Logical backup: copy the files and folders" },
  { id: "memory", label: "Memory dump" },
  { id: "capture", label: "Packet capture" },
  { id: "snapshot", label: "Snapshot" },
  { id: "bit", label: "Bit-level copy through a write blocker" },
];

const LEVEL_OPTIONS = [
  { id: "none", label: "No access" },
  { id: "read", label: "Read only" },
  { id: "write", label: "Read and change" },
];

/**
 * Domain 4 PBQs: incident response (4.7), investigation data (4.8), firewalls and application
 * security (4.1), asset identification (4.2), vulnerability remediation (4.3), monitoring (4.4),
 * access control and accounts (4.5) and automation (4.6). All organizations, people, addresses and
 * logs are invented.
 */
export const PBQS_D4: Pbq[] = [
  {
    id: "pbq-4-001",
    examVersion: "SY0-801",
    title: "A compromised mailbox at Willowcreek Analytics",
    format: "ir-sequencing",
    objectiveIds: ["4.7"],
    difficulty: "intermediate",
    estimatedMinutes: 10,
    scenario:
      "At 09:20 the Willowcreek Analytics help desk takes a call: clients of a finance analyst are receiving invoice emails that the analyst did not send. The SIEM shows a sign-in to the analyst's mailbox from an unfamiliar country at 02:14, and a forwarding rule created at 02:16 that copies all of the mailbox's mail to an outside address.\n\n" +
      "You are the incident handler on call. Willowcreek has a mailbox-compromise playbook, written and rehearsed earlier in the year.",
    parts: [
      {
        id: "sequence",
        kind: "order",
        prompt: "Put the response steps in the order they should happen.",
        points: 7,
        hint: "Reason from what each step depends on. You cannot contain what you have not scoped, nothing is removed before the evidence is preserved, and service is not restored before the cause is gone.",
        explanation:
          "The order follows the dependencies between the steps: confirm the incident, find its scope, contain it and preserve the evidence, remove what the attacker left, restore and verify, then review. Containing and preserving can happen side by side, so either order between those two is accepted.",
        items: [
          { id: "validate", text: "Check the sign-in records and the forwarding rule to confirm that this is an incident", rank: 1, why: "Detection is followed by analysis: validate the report and decide whether it is an incident before acting on it." },
          { id: "scope", text: "Find out which other accounts the same address signed in to, what mail was forwarded and since when", rank: 2, why: "Once an incident is declared, the first questions are about scope. You cannot contain what you have not scoped." },
          { id: "contain", text: "Disable the account, end its sessions and block the attacker's address", rank: 3, why: "Containment limits the damage while the incident is still in progress. It repairs nothing, but it stops the spread." },
          { id: "preserve", text: "Export the sign-in records and a copy of the forwarding rule, and record their hashes", rank: 3, why: "Evidence is preserved before anything is removed. It can be done alongside containment, so either order is accepted." },
          { id: "eradicate", text: "Delete the forwarding rule and every other change the attacker made, in every affected mailbox", rank: 4, why: "Eradication removes every foothold. It comes after containment and after the evidence has been preserved." },
          { id: "recover", text: "Return the mailbox with new credentials, confirm with the analyst that it works and monitor it closely", rank: 5, why: "Recovery returns the service to normal and verifies it, and only once the cause has been removed." },
          { id: "review", text: "Hold a blameless review of the response and update the mailbox-compromise playbook", rank: 6, why: "Lessons learned come after the pressure is off, and the improvements flow back into preparation." },
        ],
      },
      {
        id: "phases",
        kind: "match",
        prompt: "Name the phase of incident response that each of these activities belongs to.",
        points: 6,
        hint: "Ask what the activity achieves: getting ready, noticing and confirming, stopping the spread, removing the cause, returning to normal, or learning from it.",
        explanation:
          "Writing and rehearsing a playbook is preparation. Correlating an alert with a report is detection and analysis. Blocking and ending sessions is containment, deleting what the attacker created is eradication, returning service under close monitoring is recovery, and the review with owned actions is post-incident activity.",
        reuse: true,
        options: PHASE_OPTIONS,
        slots: [
          { id: "block", label: "The attacker's address is blocked and the account's sessions are ended", accept: ["contain"], why: "Blocking addresses and ending sessions stops the incident spreading, which is containment." },
          { id: "tabletop", label: "Months earlier, the team wrote the mailbox playbook and ran a tabletop exercise on it", accept: ["prep"], why: "Playbooks and exercises are preparation: they are done before any incident so that the response is possible." },
          { id: "actions", label: "A review agrees to require number matching for sign-in prompts, with an owner and a date", accept: ["post"], why: "A lessons-learned review turns each lesson into an action with an owner and a date, after the incident." },
          { id: "rules", label: "The forwarding rule is deleted from every mailbox where it was found", accept: ["eradicate"], why: "Removing what the attacker created, on all affected systems, is eradication." },
          { id: "correlate", label: "The SIEM alert for the unfamiliar sign-in is correlated with the help desk call", accept: ["detect"], why: "Validating an alert and correlating it with other sources is the analysis that follows detection." },
          { id: "return", label: "The mailboxes are returned to their users and watched closely for two weeks", accept: ["recover"], why: "Returning systems to normal operation and monitoring them closely is recovery." },
        ],
      },
      {
        id: "judgement",
        kind: "form",
        prompt: "Make three decisions that come up during the response.",
        points: 3,
        hint: "Think about who might be reading the team's email, what a root cause has to be useful for, and who decides legal questions.",
        explanation:
          "An attacker with access to mail may read the team's plans, so the response is coordinated out of band. A root cause must be something the organization can fix, and 'a user made a mistake' never is. Which notification rules apply is a legal question, decided by legal counsel.",
        fields: [
          {
            id: "comms",
            label: "The team is about to coordinate the response by email. What should it do?",
            type: "choice",
            options: [
              { id: "tickets", label: "Carry on, but mark each email as confidential" },
              { id: "oob", label: "Coordinate out of band, such as by phone, because the attacker may be reading mail" },
              { id: "nothing", label: "Carry on, because only one mailbox was affected" },
              { id: "silent", label: "Stop communicating until the incident is over" },
            ],
            accept: ["oob"],
            why: "An attacker who controls a mailbox may be reading email. Coordinating by a separate channel, such as phone calls, keeps the response plans away from them.",
          },
          {
            id: "root",
            label: "The draft report gives the root cause as 'the analyst typed a password into a fake page'. What is wrong with that?",
            type: "choice",
            options: [
              { id: "private", label: "A report should not say how the attacker got in" },
              { id: "attacker", label: "The root cause is always the attacker, so nothing else is needed" },
              { id: "fixable", label: "A root cause is something the organization can fix, such as a sign-in that a stolen password alone could pass" },
              { id: "ransom", label: "Root cause analysis is only done for ransomware" },
            ],
            accept: ["fixable"],
            why: "Root cause analysis keeps asking why until it reaches something the organization can change. 'A user made a mistake' is never that answer.",
          },
          {
            id: "notify",
            label: "The forwarded mail included customers' personal data. Who determines which notification rules and deadlines apply?",
            type: "choice",
            options: [
              { id: "helpdesk", label: "The help desk" },
              { id: "analyst", label: "The analyst whose mailbox it was" },
              { id: "vendor", label: "The supplier of the SIEM" },
              { id: "legal", label: "Legal counsel" },
            ],
            accept: ["legal"],
            why: "Mandatory reporting depends on laws, regulations and contracts, and legal counsel determines which of them apply.",
          },
        ],
      },
    ],
    solution: [
      "Confirm before acting. Check the sign-in records and the forwarding rule to validate the report, then scope the incident: which accounts, what mail and since when.",
      "Contain and preserve next, in either order: disable the account, end its sessions and block the address, and export the records and the rule with their hashes before anything is deleted.",
      "Only then eradicate (delete the rule and every other change, in every affected mailbox), recover (new credentials, verified with the analyst, monitored closely) and hold the lessons-learned review.",
      "For the phases, ask what each activity achieves. The playbook and tabletop were preparation, the correlation was detection and analysis, and the action with an owner and a date is post-incident activity.",
      "During the response, coordinate out of band because the attacker may read email, look for a root cause the organization can fix, and let legal counsel decide which notification rules apply.",
    ],
    lessonIds: ["les-4-7-ir-prep-investigation", "les-4-7-ir-containment-post"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-61r3", "cisa-ir-playbooks"],
    status: "authored",
  },
  {
    id: "pbq-4-002",
    examVersion: "SY0-801",
    title: "Collecting evidence at Northgate Robotics",
    format: "ir-sequencing",
    objectiveIds: ["4.7", "4.8"],
    difficulty: "intermediate",
    estimatedMinutes: 9,
    scenario:
      "Northgate Robotics has confirmed that an intruder used a file server in the office server room to stage stolen design files. The server is still running. The intruder also used a virtual machine hosted with a cloud provider, and a contractor's laptop, now powered off, has been handed in.\n\n" +
      "Legal counsel says the matter may end in court, so every item must be collected and handled in a way that can be defended later.",
    parts: [
      {
        id: "volatility",
        kind: "order",
        prompt: "Put the evidence from the running file server in the order it should be collected, the most volatile first.",
        points: 6,
        hint: "Take first whatever disappears soonest. Ask what would be lost if the server were switched off, then what changes with every minute of use, then what is held safely somewhere else.",
        explanation:
          "Collection follows the order of volatility. Memory, the process list and network connections vanish at power-off, so they come first and may be taken in either order. Temporary files come next, then the disks, then logs already held on another system, and last the archived tapes, which will still be there next week.",
        items: [
          { id: "memory", text: "The contents of memory (RAM)", rank: 1, why: "Memory is lost the moment the server is powered off and changes every second while it runs." },
          { id: "processes", text: "The list of running processes and open network connections", rank: 1, why: "The process table and connections are as volatile as memory, so these two may be taken in either order." },
          { id: "temp", text: "Temporary files on the server", rank: 2, why: "Temporary files are cleared on restart or when the system needs the space." },
          { id: "disk", text: "A bit-level copy of the server's disks", rank: 3, why: "The disks survive a shutdown but are altered by normal use, so they follow the volatile data." },
          { id: "remote", text: "The server's logs already held on the central log server", rank: 4, why: "Logs held on another system are out of the intruder's reach and stay until their retention period ends." },
          { id: "tapes", text: "Last month's backup tapes in the archive", rank: 5, why: "Archival media is the most stable evidence and is collected last." },
        ],
      },
      {
        id: "handling",
        kind: "select",
        display: "list",
        pick: 4,
        prompt: "Choose the four practices that keep this evidence defensible.",
        points: 4,
        hint: "Evidence is only useful if you can show it has not changed and can account for everyone who held it. Be wary of anything that alters the server before it has been collected.",
        explanation:
          "Hashing shows the evidence has not changed, the custody record accounts for everyone who handled it, analysis on copies protects the original, and trusted tools avoid relying on programs the intruder may have altered. Shutting down, cleaning the server or letting logs rotate each destroys evidence before it is collected.",
        items: [
          { id: "shutdown", text: "Shut the server down first, so that nothing changes during collection", correct: false, why: "Shutting down destroys memory and the other volatile evidence before it has been collected." },
          { id: "hash", text: "Hash each image when it is collected and record the value", correct: true, why: "Comparing the hash later shows that the evidence has not changed since collection." },
          { id: "clean", text: "Run a malware clean-up on the server before imaging it", correct: false, why: "Cleaning alters the system and removes the very evidence the image is meant to capture." },
          { id: "custody", text: "Record who collected each item, where and when, and every hand-over afterwards", correct: true, why: "This is the chain of custody. A gap in it lets someone argue that the evidence was altered." },
          { id: "copies", text: "Carry out the analysis on copies and keep the originals untouched", correct: true, why: "Analysts work on copies, never on the original evidence." },
          { id: "rotate", text: "Let log rotation carry on as normal and ask for the logs later", correct: false, why: "Routine processes such as log rotation destroy evidence. Preservation means suspending them for the relevant data." },
          { id: "tools", text: "Collect with the team's own trusted tools, not the programs installed on the server", correct: true, why: "Programs on a compromised system cannot be trusted, because the intruder may have changed them." },
        ],
      },
      {
        id: "acquire",
        kind: "form",
        prompt: "Choose how each of these should be acquired.",
        points: 3,
        hint: "Match the method to where the evidence lives: in RAM, on a physical drive including deleted files, or in a virtual machine you cannot touch physically.",
        explanation:
          "Malware that exists only in RAM needs a memory dump. A drive that may hold deleted files needs a bit-level copy, made through a write blocker so the original is not changed. A cloud virtual machine is preserved quickly, with no physical access, by taking a snapshot.",
        fields: [
          {
            id: "ram",
            label: "Malware on the running file server that was never written to disk",
            type: "choice",
            options: ACQUIRE_OPTIONS,
            accept: ["memory"],
            why: "A memory dump copies the contents of RAM, which holds running programs and malware that never touched the disk.",
          },
          {
            id: "laptop",
            label: "The contractor's laptop drive, including any deleted files",
            type: "choice",
            options: ACQUIRE_OPTIONS,
            accept: ["bit"],
            why: "A bit-level copy includes free space and slack space, where deleted data remains. The write blocker stops anything being written to the original.",
          },
          {
            id: "cloud",
            label: "The cloud virtual machine, before it is isolated and rebuilt",
            type: "choice",
            options: ACQUIRE_OPTIONS,
            accept: ["snapshot"],
            why: "A snapshot preserves the state of a virtual machine or cloud volume at a moment in time, with no physical access needed.",
          },
        ],
      },
    ],
    solution: [
      "On the running server, collect by volatility. Memory, the process list and network connections go first because a power-off erases them. Either order between those is fine.",
      "Then temporary files, then a bit-level copy of the disks, then the logs that already sit on the central log server, and last the archived backup tapes.",
      "Keep the evidence defensible: hash each image at collection, keep the chain of custody, analyse copies only and use trusted tools. Do not shut down, clean up or let log rotation run first.",
      "Pick the acquisition method by where the data lives: a memory dump for RAM, a bit-level copy through a write blocker for the laptop drive, and a snapshot for the cloud virtual machine.",
    ],
    lessonIds: ["les-4-7-ir-prep-investigation", "les-4-8-investigation-data"],
    sourceIds: ["comptia-secplus-v8-objectives", "rfc-3227", "nist-sp800-86"],
    status: "authored",
  },
  {
    id: "pbq-4-003",
    examVersion: "SY0-801",
    title: "Fixing the branch firewall at Copperline Freight",
    format: "firewall",
    objectiveIds: ["4.1", "3.2"],
    difficulty: "intermediate",
    estimatedMinutes: 8,
    scenario:
      "A review of the firewall at a Copperline Freight branch found rules that allow far more than the branch needs. The firewall checks its rules from top to bottom, the first rule that matches decides, and anything that matches no rule is dropped.\n\n" +
      "Edit the rule table so that it meets all eight requirements. You can change, add, delete and reorder rules. Any table that meets the requirements is a right answer.",
    parts: [
      {
        id: "rules",
        kind: "firewall",
        prompt: "Edit the rules until every requirement is met.",
        points: 8,
        hint: "Find the rules that use \"any\". Replace each one with a rule that names exactly who needs the access, and let everything else fall through to the implicit deny.",
        explanation:
          "Two starting rules are too broad. \"Allow guest to any\" gives visitors the file server and the management network, and \"allow any to the file server on remote desktop\" opens it to staff and to the internet. Narrowing each rule to the one source and destination that needs it meets every requirement, because whatever is not expressly allowed is dropped.",
        objects: [
          { id: "staff", label: "Staff network" },
          { id: "guest", label: "Guest Wi-Fi" },
          { id: "files", label: "File server" },
          { id: "mgmt", label: "Management network" },
          { id: "internet", label: "Internet" },
        ],
        ports: [
          { port: 22, label: "SSH" },
          { port: 443, label: "HTTPS" },
          { port: 445, label: "File sharing (SMB)" },
          { port: 3389, label: "Remote desktop (RDP)" },
        ],
        initial: [
          { id: "r1", action: "allow", src: "guest", dst: "any", port: "any" },
          { id: "r2", action: "allow", src: "staff", dst: "files", port: 445 },
          { id: "r3", action: "allow", src: "any", dst: "files", port: 3389 },
          { id: "r4", action: "allow", src: "staff", dst: "internet", port: 443 },
        ],
        maxRules: 6,
        tests: [
          { id: "t1", label: "Staff can use file sharing on the file server", src: "staff", dst: "files", port: 445, expect: "allow", why: "Staff need the file server for their work, on the file sharing port only." },
          { id: "t2", label: "Staff can browse the internet over HTTPS", src: "staff", dst: "internet", port: 443, expect: "allow", why: "Outbound web access for staff is a stated need." },
          { id: "t3", label: "Guests can browse the internet over HTTPS", src: "guest", dst: "internet", port: 443, expect: "allow", why: "The guest zone exists to give visitors internet access and nothing else." },
          { id: "t4", label: "Administrators on the management network can reach the file server by remote desktop", src: "mgmt", dst: "files", port: 3389, expect: "allow", why: "Administration comes from the management zone, which is the one source that needs remote desktop." },
          { id: "t5", label: "Guests cannot use file sharing on the file server", src: "guest", dst: "files", port: 445, expect: "deny", why: "Guests are untrusted visitors and have no reason to reach internal servers." },
          { id: "t6", label: "Guests cannot reach the management network by SSH", src: "guest", dst: "mgmt", port: 22, expect: "deny", why: "The management zone is never reachable from user or guest zones." },
          { id: "t7", label: "Nobody on the internet can reach the file server by remote desktop", src: "internet", dst: "files", port: 3389, expect: "deny", why: "Remote desktop exposed to the internet invites password spraying and is a common way in for ransomware." },
          { id: "t8", label: "Staff PCs cannot reach the file server by remote desktop", src: "staff", dst: "files", port: 3389, expect: "deny", why: "Staff use file sharing. Only administrators need a desktop session on the server." },
        ],
        solution: [
          { id: "s1", action: "allow", src: "guest", dst: "internet", port: 443 },
          { id: "s2", action: "allow", src: "staff", dst: "files", port: 445 },
          { id: "s3", action: "allow", src: "mgmt", dst: "files", port: 3389 },
          { id: "s4", action: "allow", src: "staff", dst: "internet", port: 443 },
        ],
      },
      {
        id: "logic",
        kind: "form",
        prompt: "Answer two questions about how the rule list behaves.",
        points: 2,
        hint: "The firewall stops at the first rule that matches. Think about what that means for a rule placed lower down, and for a packet that matches nothing.",
        explanation:
          "First match wins, so a specific deny placed below a broad allow never takes effect. A packet that matches no rule reaches the end of the list and is dropped by the implicit deny, which is why narrow allow rules are enough.",
        fields: [
          {
            id: "nomatch",
            label: "A packet matches none of the rules in the list. What happens to it?",
            type: "choice",
            options: [
              { id: "allowed", label: "It is allowed, because no rule denies it" },
              { id: "dropped", label: "It is dropped by the implicit deny at the end of the list" },
              { id: "first", label: "The first rule in the list is applied to it" },
              { id: "logged", label: "It is allowed and logged for review" },
            ],
            accept: ["dropped"],
            why: "A final implicit deny drops anything that is not expressly permitted.",
          },
          {
            id: "below",
            label: "Someone adds \"deny guest to the file server, any port\" at the bottom of the original table. What does it change?",
            type: "choice",
            options: [
              { id: "blocks", label: "Guests can no longer reach the file server" },
              { id: "all", label: "All guest traffic is blocked" },
              { id: "nothing", label: "Nothing, because the broad allow above it matches first" },
              { id: "staff", label: "Staff lose access to the file server" },
            ],
            accept: ["nothing"],
            why: "Rules are checked top to bottom and the first match decides. \"Allow guest to any\" matches before the new deny is ever reached.",
          },
        ],
      },
    ],
    solution: [
      "Read the table from the top and look for \"any\". Rule 1 allows the guest Wi-Fi to reach everything, and rule 3 allows everyone to reach the file server by remote desktop. Those two rules cause all four failures.",
      "Change rule 1 to allow guests to the internet on HTTPS only. Guests then match no rule for the file server or the management network, so the implicit deny drops that traffic.",
      "Change the source of rule 3 from \"any\" to the management network. Staff and internet sources no longer match it, and remote desktop to the file server is dropped for them.",
      "Leave rules 2 and 4 as they are and check each requirement again. No deny rules are needed: narrow allow rules and the implicit deny do the work.",
    ],
    lessonIds: ["les-4-1-endpoint-network-defenses", "les-3-2-zones-placement", "les-2-3-technical-vectors"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-41r1"],
    status: "authored",
  },
  {
    id: "pbq-4-004",
    examVersion: "SY0-801",
    title: "Setting up access at Harborview Dental",
    format: "access-control",
    objectiveIds: ["4.5"],
    difficulty: "intermediate",
    estimatedMinutes: 9,
    scenario:
      "Harborview Dental is moving to a new practice system with three areas: the appointment calendar, the clinical notes and the payment ledger. Access is given to roles, and each member of staff is placed in one role.\n\n" +
      "- **Reception** books and changes appointments. Reception tells patients what they owe, so it needs to see the ledger but never changes it. It has no reason to open clinical notes.\n" +
      "- **Dentists** look at the calendar to see their day but do not book appointments. They write the clinical notes. They take no part in billing.\n" +
      "- **Billing** records payments and refunds in the ledger. It needs appointment dates to match charges to visits but never changes appointments. It must not see clinical notes.",
    parts: [
      {
        id: "matrix",
        kind: "form",
        prompt: "Set each role's access to each area. Give the least access that lets the role do its job.",
        points: 9,
        hint: "Read each job description for three things: what the role changes, what it only needs to see, and what it has no reason to open at all.",
        explanation:
          "Least privilege means each role gets only what its job needs. A role that changes an area gets read and change, a role that only looks gets read only, and a role with no stated need gets no access. Reception and Billing never open clinical notes, and Dentists never open the ledger.",
        fields: [
          { id: "rec-cal", label: "Reception: appointment calendar", type: "choice", options: LEVEL_OPTIONS, accept: ["write"], why: "Reception books and changes appointments, so it must be able to change the calendar." },
          { id: "rec-notes", label: "Reception: clinical notes", type: "choice", options: LEVEL_OPTIONS, accept: ["none"], why: "Reception has no reason to open clinical notes, so it gets no access to them." },
          { id: "rec-ledger", label: "Reception: payment ledger", type: "choice", options: LEVEL_OPTIONS, accept: ["read"], why: "Reception tells patients what they owe but never changes the ledger, so read only is enough." },
          { id: "den-cal", label: "Dentists: appointment calendar", type: "choice", options: LEVEL_OPTIONS, accept: ["read"], why: "Dentists look at their day but do not book appointments, so they only need to read the calendar." },
          { id: "den-notes", label: "Dentists: clinical notes", type: "choice", options: LEVEL_OPTIONS, accept: ["write"], why: "Dentists write the clinical notes, so they need to read and change them." },
          { id: "den-ledger", label: "Dentists: payment ledger", type: "choice", options: LEVEL_OPTIONS, accept: ["none"], why: "Dentists take no part in billing, so the ledger is closed to them." },
          { id: "bil-cal", label: "Billing: appointment calendar", type: "choice", options: LEVEL_OPTIONS, accept: ["read"], why: "Billing needs appointment dates to match charges to visits and never changes appointments." },
          { id: "bil-notes", label: "Billing: clinical notes", type: "choice", options: LEVEL_OPTIONS, accept: ["none"], why: "Billing must not see clinical notes, so it gets no access to them." },
          { id: "bil-ledger", label: "Billing: payment ledger", type: "choice", options: LEVEL_OPTIONS, accept: ["write"], why: "Billing records payments and refunds, so it must be able to change the ledger." },
        ],
      },
      {
        id: "models",
        kind: "match",
        prompt: "The practice adds four more requirements. Match each one to the access control model it describes.",
        points: 4,
        hint: "Job functions point to one model, a condition applied to every request points to another, a clock points to a third, and rights that appear for a task and then vanish point to a fourth.",
        explanation:
          "Permissions attached to job functions are role-based access control. A condition applied to every request, whoever makes it, is rule-based. A decision that depends on the time of day is time-based. Rights granted for an approved task and removed automatically are just-in-time access.",
        reuse: false,
        options: [
          { id: "jit", label: "Just-in-time access" },
          { id: "dac", label: "Discretionary access control" },
          { id: "rule", label: "Rule-based access control" },
          { id: "rbac", label: "Role-based access control" },
          { id: "mac", label: "Mandatory access control" },
          { id: "time", label: "Time-based access control" },
        ],
        slots: [
          { id: "roles", label: "Permissions are attached to the Reception, Dentist and Billing job functions, and staff are placed in them", accept: ["rbac"], why: "Privileges assigned to roles, and people assigned to roles, is role-based access control." },
          { id: "contractor", label: "The IT contractor gets administrator rights only for an approved task, and they are removed after two hours", accept: ["jit"], why: "Nobody holds the rights permanently: they are granted for a short period and removed automatically." },
          { id: "hours", label: "Reception accounts cannot sign in after the practice closes at 18:30", accept: ["time"], why: "The access decision depends on the time of day, which is time-based access control." },
          { id: "country", label: "Any request from outside the country is denied, whoever makes it", accept: ["rule"], why: "A condition written by an administrator and evaluated for every request, whoever makes it, is rule-based." },
        ],
      },
      {
        id: "manage",
        kind: "form",
        prompt: "Answer two questions about keeping this access under control.",
        points: 2,
        hint: "One of these is a periodic check that access is still needed. The other separates rules people follow from settings a system enforces.",
        explanation:
          "A periodic check that every account and permission is still needed is an access review, and it is what catches permissions that have piled up. A written rule that people follow, such as needing a manager's approval, is an administrative policy. A setting the system enforces is a logical policy.",
        fields: [
          {
            id: "review",
            label: "Every quarter the practice manager confirms or removes each person's access. What is this called?",
            type: "choice",
            options: [
              { id: "lockout", label: "Account lockout" },
              { id: "report", label: "Policy report" },
              { id: "review", label: "Access review" },
              { id: "sso", label: "Single sign-on" },
            ],
            accept: ["review"],
            why: "An access review, also called recertification, is the periodic check that every account and permission is still needed.",
          },
          {
            id: "policy",
            label: "\"The practice manager must approve every access request\" is which kind of policy?",
            type: "choice",
            options: [
              { id: "logical", label: "Logical (technical) policy" },
              { id: "admin", label: "Administrative policy" },
              { id: "mac", label: "Mandatory access control policy" },
            ],
            accept: ["admin"],
            why: "It is a written rule that people follow. A logical policy is one a system enforces, such as locking accounts after repeated failures.",
          },
        ],
      },
    ],
    solution: [
      "Take one role at a time and sort the three areas into change, see only and no need. Reception changes the calendar, sees the ledger and has no need for clinical notes.",
      "Dentists change clinical notes, see the calendar and have no part in billing. Billing changes the ledger, sees the calendar and must not see clinical notes.",
      "For the models, look for the deciding detail: job functions (role-based), a condition applied to everyone (rule-based), a clock (time-based), or rights that are granted for a task and then removed (just-in-time).",
      "The quarterly confirmation is an access review. The approval requirement is an administrative policy, because people follow it and no system setting enforces it.",
    ],
    lessonIds: ["les-4-5-access-control"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-rbac-project", "nist-sp800-53r5-oscal-pdf"],
    status: "authored",
  },
  {
    id: "pbq-4-005",
    examVersion: "SY0-801",
    title: "Choosing security tools for Northgate Robotics",
    format: "tool-selection",
    objectiveIds: ["4.4", "4.1"],
    difficulty: "intermediate",
    estimatedMinutes: 7,
    scenario:
      "An internal review at Northgate Robotics ended with a list of seven things the company cannot do today. The new security lead has a budget for tools and has asked you to name the right tool for each need.\n\n" +
      "Choose one tool for each need, then answer three follow-up questions from the review.",
    parts: [
      {
        id: "tools",
        kind: "match",
        prompt: "Choose the tool that meets each need. Every tool is used at most once.",
        points: 7,
        hint: "Find the verb in each need: correlate, stop data leaving, record and isolate, report weaknesses, decode traffic, check before admitting, block web attacks.",
        explanation:
          "A SIEM collects and correlates logs. DLP watches for sensitive data leaving. EDR records endpoint behavior and can isolate a host. A vulnerability scanner reports weaknesses on a schedule. A packet analyzer decodes captured traffic. NAC checks a device before it joins the network, and a WAF blocks attacks on web applications. Antivirus and a honeypot are useful tools that meet none of these seven needs.",
        reuse: false,
        options: [
          { id: "nac", label: "Network access control (NAC)" },
          { id: "av", label: "Antivirus" },
          { id: "siem", label: "SIEM" },
          { id: "waf", label: "Web application firewall (WAF)" },
          { id: "scanner", label: "Vulnerability scanner" },
          { id: "honeypot", label: "Honeypot" },
          { id: "dlp", label: "Data loss prevention (DLP)" },
          { id: "analyzer", label: "Packet analyzer" },
          { id: "edr", label: "Endpoint detection and response (EDR)" },
        ],
        slots: [
          { id: "n1", label: "Collect logs from firewalls, servers and applications in one place and correlate events between them", accept: ["siem"], why: "A SIEM collects logs from across the organization, normalizes them and correlates events from different sources." },
          { id: "n2", label: "Stop design files being emailed or uploaded outside the company", accept: ["dlp"], why: "DLP watches for sensitive data leaving by email, web or removable media and alerts or blocks." },
          { id: "n3", label: "Record what each workstation is doing, detect suspicious behavior and cut a workstation off remotely", accept: ["edr"], why: "EDR continuously records endpoint activity, detects suspicious behavior and lets analysts isolate the host." },
          { id: "n4", label: "Report every week which servers have known weaknesses", accept: ["scanner"], why: "Vulnerability scanners run on a schedule and report new weaknesses." },
          { id: "n5", label: "Capture the traffic on one network segment and decode it packet by packet during an investigation", accept: ["analyzer"], why: "A packet analyzer captures network traffic and decodes it packet by packet." },
          { id: "n6", label: "Check that a laptop is patched and protected before it joins the network, and quarantine it if not", accept: ["nac"], why: "NAC checks a device's posture and puts non-compliant devices in a quarantine network to remediate." },
          { id: "n7", label: "Block SQL injection and cross-site scripting aimed at the customer portal", accept: ["waf"], why: "A WAF sits in front of web servers and blocks attacks on the web application." },
        ],
      },
      {
        id: "follow",
        kind: "form",
        prompt: "Answer three follow-up questions from the review.",
        points: 3,
        hint: "The first is about a published set of secure settings, the second about software installed on each host, and the third about a decoy that nobody has a reason to touch.",
        explanation:
          "A benchmark is a published set of secure configuration recommendations that tools measure systems against. Agent-based collection filters and normalizes logs on the host and sends them in near real time, at the cost of installing software everywhere. A canary account is a decoy account, so any sign-in attempt on it is a high-confidence alert.",
        fields: [
          {
            id: "benchmark",
            label: "Servers are to be measured against a published set of secure configuration recommendations, with drift reported. What is that published set called?",
            type: "choice",
            options: [
              { id: "playbook", label: "A playbook" },
              { id: "signature", label: "A signature" },
              { id: "benchmark", label: "A benchmark" },
              { id: "honeyfile", label: "A honeyfile" },
            ],
            accept: ["benchmark"],
            why: "Benchmarks are published secure configuration recommendations. Monitoring tools measure systems against one and report drift.",
          },
          {
            id: "agent",
            label: "Logs must be filtered and normalized on each host and sent in near real time. Installing software on every host is accepted. Which collection method is this?",
            type: "choice",
            options: [
              { id: "agentless", label: "Agentless collection" },
              { id: "agent", label: "Agent-based collection" },
              { id: "capture", label: "Packet capture" },
            ],
            accept: ["agent"],
            why: "An agent on each host filters, aggregates and normalizes its logs and sends them on, usually in near real time.",
          },
          {
            id: "canary",
            label: "Which deception tool is a decoy user that nobody uses, so that any sign-in attempt on it signals an intruder?",
            type: "choice",
            options: [
              { id: "honeynet", label: "Honeynet" },
              { id: "honeyfile", label: "Honeyfile" },
              { id: "honeypot", label: "Honeypot" },
              { id: "canary", label: "Canary account" },
            ],
            accept: ["canary"],
            why: "A canary account is a decoy user or service account. Any sign-in attempt on it signals an intruder exploring the directory.",
          },
        ],
      },
    ],
    solution: [
      "Match each need to what a tool is built to do. Correlating logs from many sources is a SIEM. Stopping sensitive data leaving is DLP. Recording endpoint behavior and isolating a host is EDR.",
      "A weekly report of known weaknesses comes from a vulnerability scanner. Decoding traffic packet by packet is a packet analyzer. Checking a device before it joins is NAC, and blocking web attacks is a WAF.",
      "Antivirus detects known malware and a honeypot is a decoy server. Both are real tools, but neither meets any of the seven needs, so they stay unused.",
      "The follow-ups: a benchmark is the published secure configuration, agent-based collection normalizes logs on the host, and a canary account is the decoy user.",
    ],
    lessonIds: ["les-4-4-monitoring", "les-4-1-endpoint-network-defenses", "les-4-1-hardening-deception"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-92", "cis-benchmarks"],
    status: "authored",
  },
  {
    id: "pbq-4-006",
    examVersion: "SY0-801",
    title: "Tightening the mail relay rules at Pinecrest Timber",
    format: "firewall",
    objectiveIds: ["4.1", "3.2"],
    difficulty: "advanced",
    estimatedMinutes: 8,
    scenario:
      "Pinecrest Timber receives email through a mail relay in its screened subnet. The relay passes accepted mail to the internal mail server. An audit found that the firewall rules around the relay allow much more than that.\n\n" +
      "The firewall checks its rules from top to bottom, the first rule that matches decides, and anything that matches no rule is dropped. Edit the table so that it meets all six requirements. Any table that meets them is a right answer.",
    parts: [
      {
        id: "rules",
        kind: "firewall",
        prompt: "Edit the rules until every requirement is met.",
        points: 7,
        hint: "Rule 1 matches before anything below it can. Decide exactly who needs to reach the relay and on which port, and ask whether the internet should reach the internal mail server at all.",
        explanation:
          "Rule 1 allows everything to the relay, so the deny for SSH beneath it never takes effect. Rule 3 lets the internet deliver mail straight to the internal server, which bypasses the relay. Allowing only mail from the internet to the relay, SSH from the admin workstation to the relay, and mail from the relay to the internal server meets every requirement.",
        objects: [
          { id: "internet", label: "Internet" },
          { id: "relay", label: "Mail relay (screened subnet)" },
          { id: "mailsrv", label: "Internal mail server" },
          { id: "admin", label: "Admin workstation" },
        ],
        ports: [
          { port: 22, label: "SSH" },
          { port: 25, label: "Email (SMTP)" },
          { port: 443, label: "HTTPS" },
        ],
        initial: [
          { id: "r1", action: "allow", src: "any", dst: "relay", port: "any" },
          { id: "r2", action: "deny", src: "internet", dst: "relay", port: 22 },
          { id: "r3", action: "allow", src: "internet", dst: "mailsrv", port: 25 },
          { id: "r4", action: "allow", src: "relay", dst: "mailsrv", port: 25 },
        ],
        maxRules: 6,
        tests: [
          { id: "t1", label: "The internet can deliver email to the relay", src: "internet", dst: "relay", port: 25, expect: "allow", why: "Receiving mail from the internet is the relay's job, so this one port is published." },
          { id: "t2", label: "The relay can pass email to the internal mail server", src: "relay", dst: "mailsrv", port: 25, expect: "allow", why: "Accepted mail has to reach the internal server, and the relay is the only system that should send it there." },
          { id: "t3", label: "The admin workstation can manage the relay over SSH", src: "admin", dst: "relay", port: 22, expect: "allow", why: "The relay still has to be administered, from the one workstation set aside for it." },
          { id: "t4", label: "The internet cannot reach SSH on the relay", src: "internet", dst: "relay", port: 22, expect: "deny", why: "An administration port open to the internet is an unnecessary part of the attack surface." },
          { id: "t5", label: "The internet cannot reach the relay's web console over HTTPS", src: "internet", dst: "relay", port: 443, expect: "deny", why: "Only what must be public should be exposed. The relay's console is not a public service." },
          { id: "t6", label: "The internet cannot deliver email straight to the internal mail server", src: "internet", dst: "mailsrv", port: 25, expect: "deny", why: "Internal systems have no direct route from the internet. Mail must pass through the relay in the screened subnet." },
        ],
        solution: [
          { id: "s1", action: "allow", src: "internet", dst: "relay", port: 25 },
          { id: "s2", action: "allow", src: "admin", dst: "relay", port: 22 },
          { id: "s3", action: "allow", src: "relay", dst: "mailsrv", port: 25 },
        ],
      },
      {
        id: "why",
        kind: "form",
        prompt: "Answer three questions about the design.",
        points: 3,
        hint: "Think about rule order for the first, about what an attacker gains from a compromised relay for the second, and about limiting how often a source may connect for the third.",
        explanation:
          "In the starting table the deny in rule 2 sits below a broader allow that matches first, so it never takes effect. The relay is in the screened subnet so that an attacker who takes it over is still outside the internal network. Capping how many connections a source may make in a period is rate limiting.",
        fields: [
          {
            id: "rule2",
            label: "A deny rule for one port is listed below a broad allow rule. Why does the deny never take effect?",
            type: "choice",
            options: [
              { id: "syntax", label: "A deny rule cannot name a single port" },
              { id: "implicit", label: "The implicit deny overrides every other deny rule" },
              { id: "first", label: "The allow above it matches the same traffic first" },
              { id: "state", label: "SSH traffic is not inspected by rule-based firewalls" },
            ],
            accept: ["first"],
            why: "First match wins. A specific deny placed below a broad allow is never reached by the traffic it was meant to stop.",
          },
          {
            id: "dmz",
            label: "Why does internet mail go to a relay in the screened subnet and not straight to the internal mail server?",
            type: "choice",
            options: [
              { id: "outside", label: "If the relay is compromised, the attacker is still outside the internal network" },
              { id: "speed", label: "A relay delivers mail faster than an internal server" },
              { id: "encrypt", label: "Only a relay can encrypt mail in transit" },
              { id: "backup", label: "The relay keeps the backup copy of every mailbox" },
            ],
            accept: ["outside"],
            why: "Hosts that must be reached from the internet sit in the screened subnet, so that a compromise there leaves the attacker outside the internal network.",
          },
          {
            id: "rate",
            label: "Pinecrest wants to cap how many connections one internet source can open to the relay each minute. Which feature does that?",
            type: "choice",
            options: [
              { id: "stateful", label: "Stateful inspection" },
              { id: "rate", label: "Rate limiting" },
              { id: "utm", label: "Unified threat management" },
              { id: "deny", label: "Implicit deny" },
            ],
            accept: ["rate"],
            why: "Rate limiting caps how many requests or connections a source may make in a period, which slows floods and guessing.",
          },
        ],
      },
    ],
    solution: [
      "Start with rule 1, \"allow any to the relay, any port\". It matches all traffic to the relay before rule 2 is reached, so the SSH deny does nothing and the relay's web console is open to the internet.",
      "Replace rule 1 with the two flows the relay needs: allow the internet to the relay on SMTP, and allow the admin workstation to the relay on SSH. Everything else to the relay then falls to the implicit deny.",
      "Delete rule 3. The internet has no business delivering mail to the internal server directly, and with the rule gone that traffic matches nothing and is dropped.",
      "Keep rule 4, relay to the internal mail server on SMTP, and check all six requirements. Rule 2 can be deleted too, because the implicit deny now covers it.",
    ],
    lessonIds: ["les-4-1-endpoint-network-defenses", "les-3-2-zones-placement"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-41r1"],
    status: "authored",
  },
  {
    id: "pbq-4-007",
    examVersion: "SY0-801",
    title: "An after-hours upload at Northgate Robotics",
    format: "log-analysis",
    objectiveIds: ["4.8", "4.7"],
    difficulty: "advanced",
    estimatedMinutes: 9,
    scenario:
      "Northgate Robotics' morning report shows 6.4 GB leaving the design file server overnight. An analyst has merged records from six sources into one timeline, with every time converted to UTC. The file server CAD-FS-02 has the address 10.20.8.44, and svc-cad is the service account that the design software uses on that server.\n\n" +
      "Work out which records belong to the incident, what they show, and what to do first.",
    parts: [
      {
        id: "lines",
        kind: "select",
        display: "lines",
        prompt: "Select every line that is part of the incident.",
        points: 6,
        hint: "Follow one account and one server through the night. Ordinary staff arriving and leaving, and a scheduled job that ran as usual, are not part of it.",
        explanation:
          "Lines 2 to 7 tell one story: the service account's password is guessed, the account adds a firewall rule, design files are packed into an archive, an outside name is looked up, and 6.4 GB flows to that address. The badge records, the morning sign-in with MFA and the scheduled backup are normal activity.",
        items: [
          { id: "l01", text: "21:58:10 badge    door=main-exit badge=j.ferrand result=exit", correct: false, why: "A member of staff leaving the building in the evening." },
          { id: "l02", text: "23:41:07 auth     user=svc-cad src=10.20.6.30 result=FAIL (38 times in 4 minutes)", correct: true, why: "A burst of failed sign-ins for a service account from a shop-floor address is password guessing." },
          { id: "l03", text: "23:45:19 auth     user=svc-cad src=10.20.6.30 result=OK mfa=none", correct: true, why: "The guessing ends in a success from the same source, so the password was found." },
          { id: "l04", text: "23:47:02 device   fw-core change by svc-cad: added allow 10.20.8.44 -> any 443", correct: true, why: "A service account for design software has no reason to change the firewall. The rule opens the way out." },
          { id: "l05", text: "23:49:30 endpoint CAD-FS-02 user=svc-cad run=archive.exe in=D:\\Designs\\* out=d.zip", correct: true, why: "The whole design folder is packed into one archive, ready to be sent." },
          { id: "l06", text: "23:52:11 dns      10.20.8.44 query=upload.quickshare.example answer=203.0.113.90", correct: true, why: "The file server looks up an outside file-sharing name just before the upload." },
          { id: "l07", text: "23:53:00 flow     10.20.8.44 -> 203.0.113.90:443 duration=00:41:12 out=6.4 GB", correct: true, why: "6.4 GB leaves the file server for the address in the DNS answer." },
          { id: "l08", text: "00:40:00 report   scheduled backup of CAD-FS-02 completed, 212 GB to backup server", correct: false, why: "The nightly scheduled backup to the internal backup server, running as it does every night." },
          { id: "l09", text: "06:02:44 badge    door=main-entry badge=j.ferrand result=entry", correct: false, why: "The same member of staff arriving for work." },
          { id: "l10", text: "06:05:13 auth     user=j.ferrand src=10.20.3.17 result=OK mfa=push", correct: false, why: "A normal morning sign-in that passed MFA." },
        ],
      },
      {
        id: "meaning",
        kind: "form",
        prompt: "Answer four questions about what the records can and cannot show.",
        points: 4,
        hint: "Failures followed by a success say something about the password. Flow records summarize a conversation but hold none of its content.",
        explanation:
          "Failures followed by a success from one source show the password was guessed. The flow record answers how much left, to where and when, but it contains no content. The endpoint record of the archive being made is what shows the design folder was the likely content. A firewall rule change is found in the firewall's own device log.",
        fields: [
          {
            id: "auth",
            label: "What does the authentication log show about the svc-cad password?",
            type: "choice",
            options: [
              { id: "known", label: "The attacker knew it before that night" },
              { id: "guessed", label: "It was guessed after many failed attempts" },
              { id: "fatigue", label: "It was bypassed with repeated MFA prompts" },
              { id: "changed", label: "It was changed by an administrator" },
            ],
            accept: ["guessed"],
            why: "An authentication log answers whether a password was guessed, stolen or known. Thirty-eight failures followed by a success from one address is guessing.",
          },
          {
            id: "flow",
            label: "Which question can a flow record answer?",
            type: "choice",
            options: [
              { id: "content", label: "Which files were in the upload" },
              { id: "who", label: "Which person was at the keyboard" },
              { id: "volume", label: "How much data left, to which address and when" },
              { id: "how", label: "How the attacker got the password" },
            ],
            accept: ["volume"],
            why: "Flow records summarize a conversation: addresses, ports, times, packets and bytes. They show who talked to whom and how much.",
          },
          {
            id: "content",
            label: "Which kind of record is the best evidence of what was in the upload?",
            type: "choice",
            options: [
              { id: "fw", label: "The firewall's device log" },
              { id: "dns", label: "The DNS query log" },
              { id: "flowrec", label: "The network flow record" },
              { id: "endpoint", label: "The endpoint log of programs run" },
            ],
            accept: ["endpoint"],
            why: "Flow data contains no content. The endpoint record shows the design folder being packed into an archive three minutes before the upload began.",
          },
          {
            id: "source",
            label: "Where is a change to a firewall's rules recorded?",
            type: "choice",
            options: [
              { id: "app", label: "The design software's application log" },
              { id: "authlog", label: "The authentication log" },
              { id: "physical", label: "The physical access log" },
              { id: "device", label: "The firewall's own device log" },
            ],
            accept: ["device"],
            why: "Configuration changes and administrator sign-ins on a piece of equipment are found in that device's own log.",
          },
        ],
      },
      {
        id: "contain",
        kind: "select",
        display: "list",
        pick: 3,
        prompt: "Choose the three actions to take first.",
        points: 3,
        hint: "Containment stops the damage without destroying evidence. Check the time of the backup against the time the attacker got in.",
        explanation:
          "Containment acts on the account, the machine and the traffic: disable svc-cad and end its sessions, isolate the file server while it stays powered on, and block the destination and the rule that was added. Powering off or deleting the archive destroys evidence, and the 00:40 backup was taken after the attacker was already in.",
        items: [
          { id: "poweroff", text: "Power off CAD-FS-02 straight away", correct: false, why: "Powering off destroys memory and running processes, which are evidence. Isolation keeps the server on but cut off." },
          { id: "disable", text: "Disable the svc-cad account and end its sessions", correct: true, why: "Disabling a compromised account and ending its sessions is a containment action." },
          { id: "restore", text: "Restore CAD-FS-02 from the 00:40 backup and return it to service", correct: false, why: "Recovery comes after containment and eradication, and this backup was taken after the attacker was already on the server." },
          { id: "isolate", text: "Isolate CAD-FS-02 from the network and leave it powered on", correct: true, why: "Isolation stops further uploads while memory and running processes remain available for collection." },
          { id: "delete", text: "Delete the attacker's files from the server to tidy up", correct: false, why: "Those files are evidence of what was taken and how. Nothing is removed before the evidence is preserved." },
          { id: "block", text: "Block the address the data went to and reverse the account's firewall changes", correct: true, why: "Blocking the attacker's address and tightening firewall rules are containment actions on traffic." },
        ],
      },
    ],
    solution: [
      "Follow svc-cad. At 23:41 it fails 38 times from 10.20.6.30 and then succeeds with no MFA: the password was guessed. Two minutes later the same account adds a firewall rule that lets the file server reach anything on port 443.",
      "On the file server, the design folder is packed into d.zip, an outside file-sharing name is looked up, and 6.4 GB flows to the address in the answer. Lines 2 to 7 are the incident.",
      "The badge records and the morning sign-in are ordinary. The backup is scheduled and goes to the internal backup server, so it is not part of the incident, although it was taken after the compromise.",
      "Each record answers a different question: the authentication log shows the password was guessed, the device log shows the rule change, the endpoint log shows what was packed, and the flow record shows how much left and where it went.",
      "Contain first: disable svc-cad, isolate the server while it stays on, and block the destination and the added rule. Do not power off, delete files or restore from the 00:40 backup.",
    ],
    lessonIds: ["les-4-8-investigation-data", "les-4-7-ir-containment-post"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-92", "rfc-7011", "nist-sp800-61r3"],
    status: "authored",
  },
  {
    id: "pbq-4-008",
    examVersion: "SY0-801",
    title: "Remediating three scan findings at Lakeside Outfitters",
    format: "remediation",
    objectiveIds: ["4.3"],
    difficulty: "intermediate",
    estimatedMinutes: 8,
    scenario:
      "Lakeside Outfitters' monthly credentialed scan produced three findings that need a decision today. The asset inventory adds the context.\n\n" +
      "- **Finding A, shop web server.** A flaw in the web server software. The server faces the internet and runs the online shop. The flaw is in CISA's catalog of known exploited vulnerabilities, and the vendor has released a patch.\n" +
      "- **Finding B, label printer controller.** The controller in the warehouse runs an operating system that is no longer supported, so no patch will ever exist. It is due to be replaced in 18 months. It only needs to talk to the warehouse management server.\n" +
      "- **Finding C, staff wiki.** A flaw in the wiki's file preview plugin. The wiki is reachable only from inside the company. No patch has been released yet, and nobody uses the preview feature.",
    parts: [
      {
        id: "a",
        kind: "select",
        display: "list",
        pick: 3,
        prompt: "Finding A: choose the three right actions for the shop web server.",
        points: 3,
        hint: "The flaw is being exploited in real attacks and the server faces the internet, so the monthly cycle is too slow. Speed does not remove the need to test the patch or to prove the fix worked.",
        explanation:
          "A vulnerability that is being exploited calls for emergency patching: the usual approach on a much faster schedule. The patch still goes through change management, with a test and a backout plan, and the finding is closed only when a rescan shows it is gone. Waiting, open-ended exceptions and trusting the base score alone all leave an exploited flaw on an internet-facing server.",
        items: [
          { id: "wait", text: "Apply the patch in next month's routine patch window", correct: false, why: "Routine patching is too slow for a flaw that is being exploited now on an internet-facing server." },
          { id: "emergency", text: "Apply the vendor's patch as an emergency patch, well ahead of the routine cycle", correct: true, why: "Emergency patching uses the normal approach on a much faster schedule when a vulnerability is being exploited." },
          { id: "exception", text: "Grant an exception with no end date so that the shop is not disturbed", correct: false, why: "An exception needs a compensating control and an expiry date. Without an end date it is just an unpatched system." },
          { id: "change", text: "Fast-track change management: test the patch and have a backout plan", correct: true, why: "Patches go through change management even when urgent: test the patch, schedule it and be able to back it out." },
          { id: "score", text: "Accept the risk, because the CVSS base score is below 9", correct: false, why: "A base score knows nothing about context. Known exploitation, internet exposure and a critical asset make this the top priority." },
          { id: "rescan", text: "Rescan the server afterwards and close the finding only when it is gone", correct: true, why: "A rescan is the standard check that the patch was installed and took effect." },
          { id: "close", text: "Close the ticket as soon as the patch has been installed", correct: false, why: "A ticket marked done is a claim. A patch can be installed and still not take effect, for example if the service was never restarted." },
        ],
      },
      {
        id: "b",
        kind: "select",
        display: "list",
        pick: 3,
        prompt: "Finding B: choose the three right actions for the label printer controller.",
        points: 3,
        hint: "No patch will ever exist, so the answer is a long-term mitigation plus the paperwork that makes the delay a decision instead of an oversight.",
        explanation:
          "An unpatchable asset needs a long-term mitigation such as isolation, and that mitigation is reviewed periodically. Because the fix cannot be applied, the delay is recorded as an exception: approved by someone with the authority to accept the risk, with a compensating control and an expiry date.",
        items: [
          { id: "patch", text: "Schedule the vendor's patch for the next maintenance window", correct: false, why: "The operating system is unsupported, so there is no patch to schedule." },
          { id: "segment", text: "Isolate the controller on its own network segment that only the warehouse management server can reach", correct: true, why: "Isolation with segmentation is the long-term mitigation for an asset that cannot be patched." },
          { id: "false", text: "Mark the finding as a false positive so that it stops appearing in reports", correct: false, why: "The finding is real. Hiding it removes the record, not the risk." },
          { id: "exception", text: "Record an approved exception with an owner and an expiry date", correct: true, why: "A delay in remediation is granted as a documented, approved exception with a compensating control and an end date." },
          { id: "leave", text: "Leave it as it is, because it has run for years without trouble", correct: false, why: "Taking no action and recording nothing is ignoring the risk, not accepting it." },
          { id: "review", text: "Review the mitigation periodically until the controller is replaced", correct: true, why: "Long-term mitigations for unpatchable assets are reviewed periodically to confirm they still hold." },
        ],
      },
      {
        id: "c",
        kind: "form",
        prompt: "Finding C and the overall plan: answer four questions.",
        points: 4,
        hint: "With no patch available, look for a temporary measure. Then name the response by what it does: reducing the risk and removing the attack surface are different responses.",
        explanation:
          "With no patch yet, the unused plugin is disabled as an emergency mitigation and patched when the fix is released. Disabling a vulnerable feature is mitigating; uninstalling the software so that the attack surface is gone is avoiding. Finding A comes first because it is being exploited, faces the internet and sits on a critical system.",
        fields: [
          {
            id: "now",
            label: "What should be done about finding C today?",
            type: "choice",
            options: [
              { id: "wait", label: "Nothing until the vendor releases a patch" },
              { id: "disable", label: "Disable the preview plugin now, and patch when the fix is released" },
              { id: "insure", label: "Buy insurance to cover the wiki" },
              { id: "retire", label: "Decommission the wiki server" },
            ],
            accept: ["disable"],
            why: "An emergency mitigation is a temporary measure applied before a patch exists. Disabling an unused feature costs nothing and is later replaced by the permanent fix.",
          },
          {
            id: "response",
            label: "Disabling the vulnerable feature is which of the four responses?",
            type: "choice",
            options: [
              { id: "accept", label: "Accept" },
              { id: "avoid", label: "Avoid" },
              { id: "mitigate", label: "Mitigate" },
              { id: "transfer", label: "Transfer" },
            ],
            accept: ["mitigate"],
            why: "Mitigating reduces the risk by eliminating the vulnerability or limiting its use, and disabling the vulnerable feature is one of its methods.",
          },
          {
            id: "uninstall",
            label: "Uninstalling the plugin for good, so that the attack surface no longer exists, would be which response?",
            type: "choice",
            options: [
              { id: "accept", label: "Accept" },
              { id: "avoid", label: "Avoid" },
              { id: "mitigate", label: "Mitigate" },
              { id: "transfer", label: "Transfer" },
            ],
            accept: ["avoid"],
            why: "Avoiding removes the attack surface entirely, for example by uninstalling the vulnerable software.",
          },
          {
            id: "first",
            label: "Which finding should be dealt with first?",
            type: "choice",
            options: [
              { id: "a", label: "Finding A, the shop web server" },
              { id: "b", label: "Finding B, the label printer controller" },
              { id: "c", label: "Finding C, the staff wiki" },
            ],
            accept: ["a"],
            why: "Priority comes from context: finding A is being exploited in real attacks, is reachable from the internet and is on the system that runs the shop.",
          },
        ],
      },
    ],
    solution: [
      "Rank by context, not by score alone. Finding A is known to be exploited, faces the internet and runs the shop, so it comes first.",
      "For finding A, patch on an emergency schedule, still with a tested patch and a backout plan, then rescan and close the finding only when the scan shows it is gone.",
      "Finding B can never be patched. Isolate the controller so that only the warehouse management server can reach it, record an approved exception with an owner and an expiry date, and review the mitigation until the replacement arrives.",
      "Finding C has no patch yet and the feature is unused, so disable the plugin today as an emergency mitigation and patch when the fix is released. Disabling is mitigating; uninstalling for good would be avoiding.",
    ],
    lessonIds: ["les-4-3-vuln-prioritization"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-40r4", "cisa-kev"],
    status: "authored",
  },
  {
    id: "pbq-4-009",
    examVersion: "SY0-801",
    title: "Closing the gaps in asset discovery at Riverbend Water",
    format: "tool-selection",
    objectiveIds: ["4.2"],
    difficulty: "intermediate",
    estimatedMinutes: 10,
    scenario:
      "An internal audit at Riverbend Water found that the security team's weekly network scan misses a good deal. Riverbend runs offices, a cloud account, a meter-reading application written in house and a network of pump controllers. The audit lists six gaps.\n\n" +
      "Choose the identification method that closes each gap, answer four questions about scanning, then retire an old billing server properly.",
    parts: [
      {
        id: "methods",
        kind: "match",
        prompt: "Choose the method that closes each gap. Every method is used at most once.",
        points: 6,
        hint: "Ask where the weakness lives: in a cloud setting, in an address record, in software on a host, or in code the organization wrote. Then ask what the method is allowed to touch.",
        explanation:
          "A public bucket is a cloud setting, which is what cloud security posture management watches. Lease history in IP address management ties an address at a given time to a device. A credentialed scan signs in and reads the real patch list without anything being installed. Agents suit laptops that are away when the network scan runs. Flaws in code the organization wrote are found by reviewing and statically analyzing that code. Passive discovery listens to traffic and sends nothing.",
        reuse: false,
        options: [
          { id: "port", label: "Port scan" },
          { id: "agent", label: "Agent-based scanning" },
          { id: "cspm", label: "Cloud security posture management (CSPM)" },
          { id: "noncred", label: "Non-credentialed vulnerability scan" },
          { id: "sast", label: "Source code review with static analysis" },
          { id: "ipam", label: "IP address management (IPAM)" },
          { id: "passive", label: "Passive discovery" },
          { id: "dast", label: "Dynamic analysis of the running application" },
          { id: "cred", label: "Credentialed vulnerability scan" },
        ],
        slots: [
          { id: "bucket", label: "A storage bucket in the cloud account was open to the public for weeks. The weekly scan of servers reported nothing.", accept: ["cspm"], why: "The open bucket is a setting in the provider's management layer, not a flaw in software on a host. CSPM continuously checks cloud settings against policy." },
          { id: "lease", label: "An alert names the address 10.60.14.37 at 02:10 last Tuesday. Addresses are handed out by DHCP, and nobody can say which device held that one then.", accept: ["ipam"], why: "IPAM tracks address leases, so its lease history ties an address at a given time back to the device that held it." },
          { id: "billing", label: "On the billing servers the scanner guesses at missing patches from what the services announce. The team wants the real patch list read from each server, and the supplier allows no extra software on them.", accept: ["cred"], why: "A credentialed scan signs in and reads the real patch list and configuration, so it finds more and guesses less. Nothing is installed on the server." },
          { id: "laptops", label: "Field engineers' laptops are almost never on the office network when the scheduled scan runs.", accept: ["agent"], why: "An agent runs on the device itself, so it reports wherever the laptop is and sees it from the inside." },
          { id: "app", label: "The meter-reading application's flaws are new, so no scanner has a signature for them. The team wants every change examined as the code is checked in, without running it.", accept: ["sast"], why: "For software the organization writes, the flaws are new, so you look in the code. Static analysis examines code without running it and can run at every check-in." },
          { id: "pumps", label: "The pump controllers can crash when probed. The team must learn which devices are on that network without sending them a single packet.", accept: ["passive"], why: "Passive discovery listens to traffic without sending a packet. Active discovery, including a port scan, sends probes." },
        ],
      },
      {
        id: "scans",
        kind: "form",
        prompt: "Answer four questions that came up in the audit.",
        points: 4,
        hint: "Two questions are about how a scanner goes wrong or goes stale. One is about equipment that scanning can harm. One is about a purchase that security never heard of.",
        explanation:
          "A missed vulnerability is a false negative, the more dangerous error because nobody goes looking. A scanner only knows what is in its signature database, so update it before every scan. Fragile equipment is scanned on a schedule, with denial-of-service tests switched off and extra care. Hardware and services bought outside the approved process are shadow IT.",
        fields: [
          {
            id: "fn",
            label: "A scan reports nothing on a server that is later shown to have carried a published flaw the whole time. What is that result called?",
            type: "choice",
            options: [
              { id: "tp", label: "A true positive" },
              { id: "fp", label: "A false positive" },
              { id: "fn", label: "A false negative" },
              { id: "tn", label: "A true negative" },
            ],
            accept: ["fn"],
            why: "A false negative misses a vulnerability that is there. A false positive reports one that is not.",
          },
          {
            id: "db",
            label: "What must be updated before each scan so that the scanner can recognize recently published flaws?",
            type: "choice",
            options: [
              { id: "sigs", label: "Its database of vulnerability signatures" },
              { id: "ports", label: "The list of open ports from the last scan" },
              { id: "scores", label: "The severity scores in last month's report" },
              { id: "owners", label: "The owner recorded for each asset" },
            ],
            accept: ["sigs"],
            why: "Scanners rely on a repository of signatures and only know what is in it, so it is updated before every scan.",
          },
          {
            id: "fragile",
            label: "The pump controllers must still be actively scanned once a year. Which approach suits them?",
            type: "choice",
            options: [
              { id: "peak", label: "Scan without warning at the busiest hour, to see a realistic load" },
              { id: "weekly", label: "Scan them every week, like the office servers" },
              { id: "never", label: "Leave them out for good, because a scan cannot help fragile devices" },
              { id: "careful", label: "Schedule the scan, switch off its denial-of-service tests and take extra care" },
            ],
            accept: ["careful"],
            why: "Scanning can slow or crash fragile systems. Schedule it, switch off the denial-of-service tests and take extra care with old or sensitive equipment.",
          },
          {
            id: "shadow",
            label: "The audit also found tablets that a depot bought from its own budget, outside the purchasing process, without telling security. What is this called?",
            type: "choice",
            options: [
              { id: "drift", label: "Drift" },
              { id: "shadow", label: "Shadow IT" },
              { id: "enum", label: "Enumeration" },
              { id: "creep", label: "Permission creep" },
            ],
            accept: ["shadow"],
            why: "Shadow IT is hardware and services bought outside the approved process that security never hears about.",
          },
        ],
      },
      {
        id: "retire",
        kind: "order",
        prompt: "Riverbend is retiring an old billing server. A disposal company will destroy its drives. Put the four steps in order.",
        points: 4,
        hint: "Nothing can be copied off a drive that has been destroyed, and a certificate cannot be cited before it exists.",
        explanation:
          "Retention comes first: keep what law or policy requires before anything is destroyed. Then the drives are destroyed, the certificate that proves it is filed, and the inventory is updated to show the server as disposed of, with the certificate as evidence.",
        items: [
          { id: "cert", text: "File the certificate of destruction that the disposal company sends back", rank: 3, why: "The certificate is the evidence that a third party destroyed the drives, so it follows the destruction." },
          { id: "keep", text: "Check the retention rules and copy off the records that must be kept", rank: 1, why: "Data retention rules are followed first. Once the drives are destroyed nothing can be recovered from them." },
          { id: "inventory", text: "Close the inventory record as disposed, citing the certificate", rank: 4, why: "Updating the inventory is the last step, and it points to the evidence gathered before it." },
          { id: "destroy", text: "Take the server out of service and send its drives to the disposal company", rank: 2, why: "The storage is sanitized only after the records that must be kept are safe." },
        ],
      },
      {
        id: "leftovers",
        kind: "select",
        display: "list",
        pick: 3,
        prompt: "Choose the three other things belonging to the retired server that must be removed.",
        points: 3,
        hint: "Remove what would let something else pass itself off as the old server, or reach where it used to reach. Keep the evidence.",
        explanation:
          "Decommissioning removes the server's accounts, certificates, firewall rules and DNS records, so that nothing left behind can be reused. The retained records and the certificate of destruction are kept, and the inventory is updated, not erased.",
        items: [
          { id: "kept", text: "The billing records copied off under the retention rules", correct: false, why: "Those are the records that law or policy says must be kept." },
          { id: "dns", text: "Its DNS records", correct: true, why: "DNS records for a server that no longer exists are removed as part of decommissioning." },
          { id: "invrec", text: "Its inventory record, deleted so that no trace remains", correct: false, why: "The inventory is updated to show the server as disposed of. Deleting the record loses the evidence of what happened to it." },
          { id: "fw", text: "The firewall rules that allowed traffic to and from it", correct: true, why: "Firewall rules for a server that no longer exists are removed as part of decommissioning." },
          { id: "certdoc", text: "The certificate of destruction", correct: false, why: "It is the evidence that the drives were destroyed, so it is kept." },
          { id: "acct", text: "Its service accounts and certificates", correct: true, why: "Its accounts and certificates are removed, so that nothing left behind can still be used." },
        ],
      },
    ],
    solution: [
      "Sort the six gaps by where the weakness lives. A cloud setting needs CSPM, an address at a point in time needs IPAM lease history, and code written in house needs source code review with static analysis.",
      "For hosts, ask what the method may touch. The billing servers allow a sign-in but no installed software, so a credentialed scan fits. The laptops are away during the scan, so they need an agent. The pump controllers must not be probed at all, so use passive discovery.",
      "A missed flaw is a false negative. The signature database is updated before each scan. Fragile equipment is scanned on a schedule, with denial-of-service tests off. Purchases outside the approved process are shadow IT.",
      "Retire the server in this order: keep the records that retention rules require, destroy the drives, file the certificate, then close the inventory record citing it.",
      "Remove the DNS records, the firewall rules, and the service accounts and certificates. Keep the retained records and the certificate, and update the inventory record instead of deleting it.",
    ],
    lessonIds: ["les-4-2-assets-identification"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-115", "ms-ipam-define", "ncsc-cspm", "nist-sp800-218", "nist-sp1800-5"],
    status: "authored",
  },
  {
    id: "pbq-4-010",
    examVersion: "SY0-801",
    title: "Working out who can open what at Lakeside Outfitters",
    format: "access-control",
    objectiveIds: ["4.5"],
    difficulty: "advanced",
    estimatedMinutes: 11,
    scenario:
      "Lakeside Outfitters keeps its shared files in one folder tree. The file server works the way most do:\n\n" +
      "- An entry set on a folder also applies to every folder inside it.\n" +
      "- A person's access to a folder is everything their groups are allowed there, including entries that flow down from the folders above.\n" +
      "- A Deny entry wins over any Allow.\n\n" +
      "The owner has four requirements:\n\n" +
      "1. Every member of staff may read Shared and Shared/Warehouse. Only warehouse staff change files in Warehouse.\n" +
      "2. Only the finance team may open Shared/Finance or anything inside it.\n" +
      "3. Interns must never open Payroll.\n" +
      "4. People hold only the access their current job needs, and access is given to groups, not to named individuals.",
    exhibits: [
      {
        title: "Folder entries and group membership today",
        text:
          "Entries set on each folder\n" +
          "Shared                   Staff: Allow read\n" +
          "Shared/Warehouse         Warehouse: Allow read and change\n" +
          "Shared/Finance           Finance: Allow read and change\n" +
          "Shared/Finance/Payroll   Interns: Deny all\n" +
          "                         t.lindqvist (one person): Allow read and change\n" +
          "\n" +
          "Group membership\n" +
          "Amara         payroll clerk                  Staff, Finance\n" +
          "Bo            finance intern                 Staff, Finance, Interns\n" +
          "Carmen        finance analyst since March,   Staff, Finance, Warehouse\n" +
          "              warehouse lead before that\n" +
          "Dev           warehouse picker               Staff, Warehouse\n" +
          "T. Lindqvist  finance manager                Staff, Finance",
      },
    ],
    parts: [
      {
        id: "effective",
        kind: "form",
        prompt: "Work out the access each person has today, as the server is configured.",
        points: 6,
        hint: "For each person, list their groups, then collect every entry for those groups on the folder and on each folder above it. Look for a Deny last.",
        explanation:
          "Entries flow down. The Staff read entry on Shared reaches Warehouse, Finance and Payroll, so every member of staff can read all of them. The Finance entry reaches Payroll, so the whole finance team can change payroll files, except the intern: the Deny set on Payroll wins over what Bo would inherit. Carmen is still in the Warehouse group from her old job, so she can still change warehouse files.",
        fields: [
          { id: "amara-payroll", label: "Amara in Shared/Finance/Payroll", type: "choice", options: LEVEL_OPTIONS, accept: ["write"], why: "Amara is in Finance, and the Finance entry set on Shared/Finance flows down into Payroll. No Deny applies to her." },
          { id: "bo-payroll", label: "Bo in Shared/Finance/Payroll", type: "choice", options: LEVEL_OPTIONS, accept: ["none"], why: "Bo is in Interns, and the Deny set on Payroll wins over the read and change he would inherit through Finance." },
          { id: "bo-finance", label: "Bo in Shared/Finance", type: "choice", options: LEVEL_OPTIONS, accept: ["write"], why: "The Deny is set on Payroll only. In Shared/Finance, Bo's Finance membership gives him read and change." },
          { id: "dev-payroll", label: "Dev in Shared/Finance/Payroll", type: "choice", options: LEVEL_OPTIONS, accept: ["read"], why: "Dev is in Staff, and the Staff read entry set on Shared flows down through Finance into Payroll. Nothing denies it." },
          { id: "carmen-warehouse", label: "Carmen in Shared/Warehouse", type: "choice", options: LEVEL_OPTIONS, accept: ["write"], why: "Carmen is still in the Warehouse group, so she keeps read and change there although she left that job." },
          { id: "amara-warehouse", label: "Amara in Shared/Warehouse", type: "choice", options: LEVEL_OPTIONS, accept: ["read"], why: "Amara is not in Warehouse, but the Staff read entry set on Shared flows down into Warehouse." },
        ],
      },
      {
        id: "fix",
        kind: "select",
        display: "list",
        pick: 3,
        prompt: "Choose the three changes that bring the server into line with the owner's requirements without taking away anything a requirement allows.",
        points: 3,
        hint: "Test each change against all four requirements. A Deny on a group catches everyone in that group, and a change that fixes one folder can break another.",
        explanation:
          "Stopping the Shared entries from flowing into Finance leaves only the Finance team with access there, which meets requirement 2. Taking Carmen out of Warehouse ends her permission creep; she still reads Warehouse as a member of Staff. The entry for one named person is not needed, because the finance manager already has the access through the Finance group. A Deny for Staff would lock out the finance team too, since they are all in Staff.",
        items: [
          { id: "deny-staff", text: "Add 'Staff: Deny all' on Shared/Finance", correct: false, why: "Everyone in finance is also in Staff, and a Deny wins over any Allow, so this locks the finance team out of its own folder." },
          { id: "break-finance", text: "Stop the entries set on Shared from flowing into Shared/Finance", correct: true, why: "With the Staff read entry no longer reaching Finance, only the Finance group's entry applies there and below, which is requirement 2." },
          { id: "drop-deny", text: "Remove the Interns entry on Payroll, since Bo is already in Finance", correct: false, why: "Bo's Finance membership is exactly why the Deny is needed. Without it the intern could change payroll files." },
          { id: "carmen", text: "Take Carmen out of the Warehouse group", correct: true, why: "Access from an old role that was never removed is permission creep. She can still read Warehouse through Staff, as requirement 1 allows." },
          { id: "break-warehouse", text: "Stop the entries set on Shared from flowing into Shared/Warehouse", correct: false, why: "Requirement 1 says every member of staff may read Warehouse, and that read comes from the entry on Shared." },
          { id: "person", text: "Delete the entry on Payroll for one named person", correct: true, why: "Access goes to groups, not individuals. The finance manager already has read and change through the Finance group." },
          { id: "dev-intern", text: "Add Dev to the Interns group", correct: false, why: "It would block Payroll for him but leave him reading Finance, and the group would no longer match a job." },
        ],
      },
      {
        id: "proofing",
        kind: "match",
        prompt: "A new finance clerk starts next month. Match each thing HR and IT do to its name.",
        points: 4,
        hint: "Three of these happen before any account exists: single the person out, check the evidence, then check that the evidence belongs to the person in front of you.",
        explanation:
          "Identity proofing has three steps. Resolution collects enough attributes to single out one person. Validation checks that the evidence is genuine and accurate. Verification confirms that the person presenting the evidence is the person it belongs to. Provisioning then creates the account and gives it the standard access for the job.",
        reuse: false,
        options: [
          { id: "verification", label: "Verification" },
          { id: "deprov", label: "Deprovisioning" },
          { id: "resolution", label: "Resolution" },
          { id: "provisioning", label: "Provisioning" },
          { id: "validation", label: "Validation" },
        ],
        slots: [
          { id: "collect", label: "HR collects the starter's full name, date of birth and home address, enough to single out one person", accept: ["resolution"], why: "Resolution collects enough attributes to single out one person." },
          { id: "genuine", label: "HR checks that the passport offered is genuine and that its details are accurate", accept: ["validation"], why: "Validation checks that the evidence is genuine and accurate." },
          { id: "photo", label: "On a video call, HR compares the person with the photo in the passport", accept: ["verification"], why: "Verification confirms that the person presenting the evidence is the person it belongs to." },
          { id: "account", label: "The new HR record triggers creation of the account, with the standard permissions for the job", accept: ["provisioning"], why: "Provisioning creates the account and gives it access, triggered by the HR record." },
        ],
      },
      {
        id: "leaver",
        kind: "order",
        prompt: "Another finance analyst leaves Lakeside on Friday. Put the four steps in the usual order.",
        points: 4,
        hint: "Close the door first and keep the evidence. The step that cannot be undone comes last.",
        explanation:
          "Disable the account and end its sessions at once, which closes the door while keeping the data and the evidence. Recovering the devices and transferring the files and mailbox come next, in either order. The account is deleted later, once the retention policy allows.",
        items: [
          { id: "transfer", text: "Transfer ownership of the analyst's files and mailbox", rank: 2, why: "The data stays available to the business while the account is disabled. This and recovering the devices can be done in either order." },
          { id: "delete", text: "Delete the account once the retention policy allows", rank: 3, why: "Deleting is the step that cannot be undone, so it comes last." },
          { id: "disable", text: "Disable the account and end its active sessions", rank: 1, why: "Disabling first closes the door while keeping the evidence and the data." },
          { id: "recover", text: "Recover the laptop and the security token", rank: 2, why: "Devices and tokens are recovered once the account can no longer be used. This and the transfer can be done in either order." },
        ],
      },
    ],
    solution: [
      "Work one person at a time. Collect the entries for each of their groups on the folder and on every folder above it, then check for a Deny.",
      "The Staff read entry on Shared flows all the way down, so Dev can read Payroll and Amara can read Warehouse. The Finance entry flows into Payroll, so Amara can change payroll files. Bo is denied in Payroll but not in Finance. Carmen still changes Warehouse through her old group.",
      "Fix the three faults: stop the Shared entries flowing into Finance, take Carmen out of Warehouse, and delete the entry for one named person on Payroll. A Deny for Staff would lock out finance as well.",
      "Identity proofing is resolution, then validation, then verification. Provisioning creates the account from the HR record.",
      "For a leaver: disable the account and end its sessions, then recover devices and transfer files in either order, and delete the account only when retention allows.",
    ],
    lessonIds: ["les-4-5-federation-sso"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-63a-4", "nist-sp800-53r5-ac-2-3"],
    status: "authored",
  },
  {
    id: "pbq-4-011",
    examVersion: "SY0-801",
    title: "Monitoring settings on a branch router at Copperline Freight",
    format: "command",
    objectiveIds: ["4.4"],
    difficulty: "intermediate",
    estimatedMinutes: 7,
    scenario:
      "Copperline Freight is connecting its depot routers to the central SIEM. An engineer runs a summary command on the router at one depot. The SIEM's log server is 10.40.0.20 and the network management system is 10.40.0.21.\n\n" +
      "Read the output, decide which events the router reports, and correct its settings.",
    exhibits: [
      {
        title: "Output of the summary command",
        text:
          "depot-rtr-07> show monitoring summary\n" +
          "Clock           local clock, not synchronized\n" +
          "Syslog          to 10.40.0.20, UDP port 514\n" +
          "                sends severity 3 and anything more severe\n" +
          "SNMP            version 2c, community \"public\", read-only\n" +
          "Notifications   to 10.40.0.21, UDP port 162\n" +
          "Flow export     off\n" +
          "Mirror session  none",
      },
    ],
    parts: [
      {
        id: "sent",
        kind: "select",
        display: "lines",
        prompt: "These seven events happened on the router in the last hour. Each line starts with its syslog severity number. Select every event that the router sends to the log server.",
        points: 3,
        hint: "Syslog severities run from 0 to 7. Decide which end of that scale is the serious one before you compare each number with 3.",
        explanation:
          "In syslog, lower numbers are more severe: 0 is Emergency and 7 is Debug. A router that sends severity 3 and anything more severe sends severities 0 to 3. The events at 1 (Alert), 2 (Critical) and 3 (Error) are sent. The events at 4, 5, 6 and 7 are not.",
        items: [
          { id: "e6", text: "6  Interface ge-0/0/3 changed state to up", correct: false, why: "Severity 6 is Informational, which is less severe than 3." },
          { id: "e4", text: "4  Fan 2 speed is below its threshold", correct: false, why: "Severity 4 is Warning, one step less severe than the threshold of 3." },
          { id: "e2", text: "2  Power supply 1 has failed", correct: true, why: "Severity 2 is Critical, which is more severe than 3." },
          { id: "e5", text: "5  Configuration saved by user admin", correct: false, why: "Severity 5 is Notice, which is less severe than 3." },
          { id: "e3", text: "3  Sign-in failed for user svc-backup from 10.40.3.8", correct: true, why: "Severity 3 is Error, which is the threshold itself." },
          { id: "e7", text: "7  Routing hello sent on ge-0/0/1", correct: false, why: "Severity 7 is Debug, the least severe level." },
          { id: "e1", text: "1  Chassis temperature is above the shutdown limit", correct: true, why: "Severity 1 is Alert, which is more severe than 3." },
        ],
      },
      {
        id: "settings",
        kind: "form",
        prompt: "Choose the change that answers each concern.",
        points: 4,
        hint: "Two of the lines use a protocol version or transport that sends everything readable. One line explains why events cannot be put in order. One feature that is switched off records conversations without their contents.",
        explanation:
          "Classic syslog on UDP 514 has no acknowledgment and no encryption; syslog over TLS uses TCP port 6514. SNMP version 2c sends its community string in plain text, and SNMPv3 adds authentication and privacy. Events from different sources can only be put in order when every clock follows a common time source. Flow records say who talked to whom, when, on which ports and how much, and are cheap to keep for months.",
        fields: [
          {
            id: "syslog",
            label: "Event messages must not be readable on their way to the log server, or lost without anyone knowing. What should the Syslog line change to?",
            type: "choice",
            options: [
              { id: "second", label: "A second log server, still on UDP port 514" },
              { id: "tls", label: "Syslog over TLS on TCP port 6514" },
              { id: "traps", label: "SNMP notifications in place of syslog" },
              { id: "debug", label: "Severity 7 and anything more severe" },
            ],
            accept: ["tls"],
            why: "UDP 514 has no acknowledgment, so messages can be lost, and no encryption. TLS transport for syslog is registered on TCP port 6514.",
          },
          {
            id: "snmp",
            label: "Anyone who captures traffic at the depot can read the SNMP community string. What should the SNMP line change to?",
            type: "choice",
            options: [
              { id: "long", label: "Version 2c with a long random community string" },
              { id: "v1", label: "Version 1 with a read-only community string" },
              { id: "v3", label: "Version 3 with authentication and privacy" },
            ],
            accept: ["v3"],
            why: "Versions 1 and 2c send the community string in plain text however long it is. SNMPv3 adds authentication and encryption.",
          },
          {
            id: "clock",
            label: "The SIEM cannot put this router's events in order with the firewall's. Which change fixes that?",
            type: "choice",
            options: [
              { id: "sync", label: "Synchronize the router's clock to the common time source" },
              { id: "mirror", label: "Create a mirror session on the uplink port" },
              { id: "write", label: "Give the management system write access through SNMP" },
              { id: "flow", label: "Turn on flow export" },
            ],
            accept: ["sync"],
            why: "Every clock must follow a common time source, or events from different sources cannot be put in order.",
          },
          {
            id: "record",
            label: "Investigators want a record, kept for months, of which addresses the depot talked to, on which ports and how much, without storing what was said. Which change gives that?",
            type: "choice",
            options: [
              { id: "capture", label: "Mirror the uplink port to a packet analyzer and keep every packet" },
              { id: "all", label: "Send every syslog severity to the log server" },
              { id: "poll", label: "Poll the interface counters with SNMP every minute" },
              { id: "flow", label: "Turn on flow export to a collector" },
            ],
            accept: ["flow"],
            why: "A flow record says who talked to whom, when, on which ports and how much, but not what was said, so it is cheap to keep for a long time.",
          },
        ],
      },
      {
        id: "terms",
        kind: "form",
        prompt: "Answer three questions about the protocols in the output.",
        points: 3,
        hint: "In syslog, messages travel from the device that produced them to the server that stores them. In SNMP, queries and unprompted messages use neighbouring port numbers.",
        explanation:
          "In syslog terms the router is the originator and the log server is the collector. An SNMP agent answers the manager's queries on UDP 161 and sends unsolicited notifications, called traps, to UDP 162.",
        fields: [
          {
            id: "role",
            label: "In syslog terms, what is the server at 10.40.0.20?",
            type: "choice",
            options: [
              { id: "originator", label: "The originator" },
              { id: "relay", label: "A relay" },
              { id: "collector", label: "The collector" },
            ],
            accept: ["collector"],
            why: "Syslog messages go from an originator, through optional relays, to a collector. The router is the originator.",
          },
          {
            id: "traps",
            label: "What are the messages called that the router's SNMP agent sends without being asked?",
            type: "choice",
            options: [
              { id: "binds", label: "Binds" },
              { id: "traps", label: "Traps" },
              { id: "polls", label: "Polls" },
              { id: "flows", label: "Flows" },
            ],
            accept: ["traps"],
            why: "Agents send unsolicited notifications called traps when something changes.",
          },
          {
            id: "query",
            label: "On which port does the router's SNMP agent receive the management system's queries?",
            type: "choice",
            options: [
              { id: "u161", label: "UDP 161" },
              { id: "u162", label: "UDP 162" },
              { id: "u514", label: "UDP 514" },
              { id: "t6514", label: "TCP 6514" },
            ],
            accept: ["u161"],
            why: "SNMP queries use UDP 161. Traps go to UDP 162.",
          },
        ],
      },
    ],
    solution: [
      "Syslog severities run from 0 (Emergency) to 7 (Debug), and lower numbers are more severe. A threshold of 3 therefore sends severities 0 to 3: the temperature, power supply and failed sign-in events.",
      "Replace syslog on UDP 514 with syslog over TLS on TCP 6514, and replace SNMP version 2c with version 3.",
      "Synchronize the clock to the common time source so that the SIEM can order events, and turn on flow export for a long-lived record of conversations without their contents.",
      "The log server is the syslog collector. Unprompted SNMP messages are traps, sent to UDP 162; queries arrive on UDP 161.",
    ],
    lessonIds: ["les-4-4-monitoring"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-92", "rfc-5424", "rfc-3410", "rfc-7011", "iana-ports"],
    status: "authored",
  },
  {
    id: "pbq-4-012",
    examVersion: "SY0-801",
    title: "A desired-state report at Pinecrest Timber",
    format: "command",
    objectiveIds: ["4.6"],
    difficulty: "intermediate",
    estimatedMinutes: 10,
    scenario:
      "Pinecrest Timber has written down how its 40 sawmill servers should be configured and given that definition to a desired-state tool. Last night the tool ran for the first time, in a mode that reports what it would change without changing anything.\n\n" +
      "Read the report, put the steps for introducing a second definition in order, and name what went wrong in five other automation projects.",
    exhibits: [
      {
        title: "Last night's report",
        text:
          "desired-state run   02:00   mode: report only   scope: 40 servers\n" +
          "\n" +
          "setting                       declared     found       servers that differ\n" +
          "remote admin from internet    blocked      allowed     2\n" +
          "audit logging                 on           off         1\n" +
          "local administrator accounts  1            3           1\n" +
          "time source                   10.70.0.5    10.70.0.5   0\n" +
          "disk encryption               on           on          0\n" +
          "guest account                 disabled     enabled     4\n" +
          "\n" +
          "changes this run would make: 8\n" +
          "change limit: 10 per run\n" +
          "protected list: db-ledger-01 (this tool never changes it)",
      },
    ],
    parts: [
      {
        id: "read",
        kind: "form",
        prompt: "Answer six questions about the report and about what the tool does next.",
        points: 6,
        hint: "The tool compares what it finds with what was declared and corrects the difference. Think about what is left to correct on a second run, and about what each of the last three lines of the report is for.",
        explanation:
          "Four settings differ from the declared state. A definition that states the end result is declarative. A well-built desired-state tool is idempotent: a second run with nothing changed in between finds nothing to do. A setting changed by hand is drift, and the next run reverses it and records that it did. A change limit is a guardrail for the abnormal run: it halts and alerts a person. A protected list names what the automation must never touch.",
        fields: [
          { id: "drift", label: "How many of the six settings differ from the declared state on at least one server?", type: "number", answer: 4, tolerance: 0, unit: "settings", why: "Remote admin, audit logging, local administrator accounts and the guest account each differ on at least one server." },
          {
            id: "style",
            label: "The definition says 'guest account: disabled'. It does not list commands to run. What is that style called?",
            type: "choice",
            options: [
              { id: "imperative", label: "Imperative" },
              { id: "declarative", label: "Declarative" },
              { id: "agentless", label: "Agentless" },
              { id: "interactive", label: "Interactive" },
            ],
            accept: ["declarative"],
            why: "A declarative definition describes the end result. An imperative script lists the steps.",
          },
          { id: "second", label: "The tool is switched to enforce and run tonight, then run again five minutes later with nothing touched in between. How many changes does the second run make?", type: "number", answer: 0, tolerance: 0, unit: "changes", why: "The tool is idempotent: applying the same definition twice leaves the servers exactly as they were after the first time." },
          {
            id: "revert",
            label: "Next week a technician enables the guest account by hand on one server. What happens at the next enforcing run?",
            type: "choice",
            options: [
              { id: "keep", label: "Nothing, because a change made by hand overrides the definition" },
              { id: "learn", label: "The tool rewrites the definition to match the server" },
              { id: "reverse", label: "The tool disables the account again and records that it did" },
              { id: "stop", label: "The tool stops running on all 40 servers" },
            ],
            accept: ["reverse"],
            why: "A setting changed by hand is drift. The tool compares each server with the declaration and corrects the difference.",
          },
          {
            id: "limit",
            label: "One night a faulty definition would make 46 changes. What should the change limit do?",
            type: "choice",
            options: [
              { id: "halt", label: "Halt the run and alert a person" },
              { id: "partial", label: "Make 10 of the changes and drop the other 36 without a word" },
              { id: "raise", label: "Raise itself so that the run can finish" },
              { id: "each", label: "Ask a person to approve each of the 46 changes in turn" },
            ],
            accept: ["halt"],
            why: "A ceiling on how much one run may change keeps a mistake small. Good guardrails let routine runs through and stop only the abnormal one.",
          },
          {
            id: "protected",
            label: "Next month someone switches off audit logging on db-ledger-01, against the definition. What does an enforcing run do about it?",
            type: "choice",
            options: [
              { id: "fix", label: "Turns audit logging back on, as on any other server" },
              { id: "unlist", label: "Takes the server off the protected list, then changes it" },
              { id: "all", label: "Refuses to change any server until it is fixed" },
              { id: "leave", label: "Leaves the server alone; a person has to make that change" },
            ],
            accept: ["leave"],
            why: "A protected list is a guardrail: the things the automation must never touch. The report still shows the difference, so a person can act on it.",
          },
        ],
      },
      {
        id: "rollout",
        kind: "order",
        prompt: "A second definition, for the mill's network switches, has just been written. Put the five steps for introducing it in order.",
        points: 5,
        hint: "Nothing touches production until the definition is controlled and tested. In production, look before you change, and change a few before you change all.",
        explanation:
          "Put the automation under version control and change management, test it away from production, run it first in a mode that reports what it would do, start with a small scope with a rollback plan, and only then widen it.",
        items: [
          { id: "small", text: "Enforce it on a small group of production switches, with a rollback plan ready", rank: 4, why: "Starting with a small scope keeps a mistake small, and the rollback plan undoes it." },
          { id: "vc", text: "Put the definition under version control and have the change approved", rank: 1, why: "Automation goes under version control and change management before it is used." },
          { id: "all", text: "Widen enforcement to every switch", rank: 5, why: "The full scope comes last, after the small group has shown that the definition behaves." },
          { id: "report", text: "Run it against the production switches in report-only mode and read the report", rank: 3, why: "The first production run reports what it would do without doing it." },
          { id: "test", text: "Apply it to test switches away from production", rank: 2, why: "It is tested away from production before it runs against anything that matters." },
        ],
      },
      {
        id: "considerations",
        kind: "match",
        prompt: "Pinecrest reviews five other automation projects. Match each account to the consideration it illustrates. Two considerations are not used.",
        points: 5,
        hint: "Ask what was missing: a tested decision rule, a cost comparison, someone who can support it, a cleaned-up process, or a design simple enough to troubleshoot.",
        explanation:
          "A rule that mishandles an unexpected input is a fault in the automation logic. A task too rare to repay the engineering time is a financial question. Depending on one author and losing the manual skill are process risks. Mapping and trimming the manual steps first is process engineering. A workflow spanning many tools, where a change in one quietly breaks another, shows complexity.",
        reuse: false,
        options: [
          { id: "guardrails", label: "Guardrails" },
          { id: "logic", label: "Automation logic" },
          { id: "engineering", label: "Process engineering" },
          { id: "complexity", label: "Complexity" },
          { id: "financial", label: "Financial" },
          { id: "risks", label: "Process risks" },
          { id: "deployment", label: "Deployment" },
        ],
        slots: [
          { id: "owner", label: "A rule read a missing 'owner' field as permission to delete the server. Nobody had tried it with incomplete records.", accept: ["logic"], why: "Automation logic is the rules and decision paths. It has to be tested with the inputs you don't expect, such as a missing field." },
          { id: "rare", label: "The task comes up twice a year and takes an hour by hand. Automating it would take three weeks of engineering.", accept: ["financial"], why: "Automation costs money before it saves any. A task done twice a year may never repay the effort." },
          { id: "author", label: "Only the engineer who built the workflow understands it. She is leaving, and nobody remembers how to do the job by hand.", accept: ["risks"], why: "Process risks are what the organization takes on by depending on automation: lost manual skill, and nobody able to support it after its author moves on." },
          { id: "signoffs", label: "The manual procedure has two sign-offs that nobody can explain. The team maps it and removes them before writing any script.", accept: ["engineering"], why: "Process engineering is understanding and fixing the process before automating it." },
          { id: "tools", label: "The workflow passes data through six tools. An update to one of them quietly broke the hand-off to the next.", accept: ["complexity"], why: "Workflows that span many tools are hard to troubleshoot, and a change in one tool can quietly break another." },
        ],
      },
    ],
    solution: [
      "Compare the declared and found columns: four settings differ. A definition that states the end result is declarative.",
      "A desired-state tool corrects differences and is idempotent, so a second run with nothing changed makes 0 changes, and a guest account enabled by hand is disabled again at the next run.",
      "The change limit and the protected list are guardrails. A run that would exceed the limit halts and alerts a person, and a protected server is never changed by the tool.",
      "Introduce a new definition in this order: version control and approval, test away from production, report-only run in production, a small group with a rollback plan, then every switch.",
      "Match each account to what was missing: automation logic (the missing field), financial (the rare task), process risks (the departing author), process engineering (the unexplained sign-offs) and complexity (six tools).",
    ],
    lessonIds: ["les-4-6-automation"],
    sourceIds: ["comptia-secplus-v8-objectives", "k8s-controllers"],
    status: "authored",
  },
  {
    id: "pbq-4-013",
    examVersion: "SY0-801",
    title: "Findings from a patient portal review at Harborview Dental",
    format: "remediation",
    objectiveIds: ["4.1"],
    difficulty: "intermediate",
    estimatedMinutes: 8,
    scenario:
      "Harborview Dental asked a reviewer to look at its patient portal, the code repository behind it, and how its clinics browse the web. The reviewer captured the portal's response to a successful sign-in and wrote four notes.\n\n" +
      "Set the session cookie's attributes, choose the fix for each note, and answer three questions about protecting patient data.",
    exhibits: [
      {
        title: "Portal response after a successful sign-in",
        text:
          "HTTP/1.1 200 OK\n" +
          "Content-Type: text/html\n" +
          "Set-Cookie: session=8f2c41d09a7e; Path=/",
      },
      {
        title: "Reviewer's notes",
        text:
          "Note 1  The booking form checks the date of birth format in the browser only.\n" +
          "        The server accepts whatever it is sent.\n" +
          "Note 2  A commit made in March added the payment service's API key to\n" +
          "        config/settings.txt. A later commit deleted that line.\n" +
          "Note 3  The reminder tool for clinic PCs is emailed to clinics as an unsigned\n" +
          "        installer.\n" +
          "Note 4  Reception PCs browse through the head-office filtering proxy.\n" +
          "        The dentists' laptops, used at home and at conferences, are not\n" +
          "        filtered at all.",
      },
    ],
    parts: [
      {
        id: "cookie",
        kind: "match",
        prompt: "The session cookie is set with no protective attributes. Match each requirement to the attribute that meets it.",
        points: 3,
        hint: "One attribute is about the connection, one is about scripts in the page, and one is about where a request comes from.",
        explanation:
          "Secure limits the cookie to encrypted (HTTPS) connections. HttpOnly hides it from page scripts, so cross-site scripting cannot read it. SameSite limits when the cookie is sent with requests coming from other sites, which helps against cross-site request forgery.",
        reuse: false,
        options: [
          { id: "samesite", label: "SameSite" },
          { id: "path", label: "Path" },
          { id: "secure", label: "Secure" },
          { id: "expires", label: "Expires" },
          { id: "httponly", label: "HttpOnly" },
        ],
        slots: [
          { id: "https", label: "The cookie must never be sent over an unencrypted connection", accept: ["secure"], why: "Secure limits the cookie to encrypted (HTTPS) connections." },
          { id: "scripts", label: "Scripts running in the page must not be able to read the cookie", accept: ["httponly"], why: "HttpOnly hides the cookie from page scripts, so cross-site scripting cannot read it." },
          { id: "othersites", label: "The cookie must not go out with requests that start on other sites", accept: ["samesite"], why: "SameSite limits when cookies are sent with requests coming from other sites, which helps against cross-site request forgery." },
        ],
      },
      {
        id: "fixes",
        kind: "match",
        prompt: "Choose the fix for each of the reviewer's notes. Three fixes are not used.",
        points: 4,
        hint: "Ask where the check or the control has to live for it to hold: on the server, in the key itself, in the file that is sent out, or on the device that travels.",
        explanation:
          "Input is validated on the server, because checks in the browser can be bypassed. A secret that has reached a repository must be rotated, not just deleted, and secrets scanning stops the next one before the commit is accepted. Code signing lets clinics confirm who published the installer and that it has not been altered. A filtering agent works wherever the device is, while a central proxy only covers traffic that passes through it.",
        reuse: false,
        options: [
          { id: "browser", label: "Add a stricter format check to the form in the browser" },
          { id: "agent", label: "Install a content filtering agent on each device" },
          { id: "rotate", label: "Rotate the key, and scan for secrets before commits are accepted" },
          { id: "purge", label: "Delete the settings file from the newest version of the code" },
          { id: "server", label: "Validate the input on the server and reject anything unexpected" },
          { id: "sign", label: "Sign the file with the publisher's private key" },
          { id: "zip", label: "Send the file inside a password-protected archive" },
        ],
        slots: [
          { id: "n1", label: "Note 1: the date of birth check", accept: ["server"], why: "Input validation belongs on the server. Checks in the browser are for convenience and can be bypassed." },
          { id: "n2", label: "Note 2: the API key in the repository", accept: ["rotate"], why: "The key is still in the repository's history, so it must be rotated, not just deleted. Secrets scanning catches the next one before the commit is accepted." },
          { id: "n3", label: "Note 3: the reminder tool's installer", accept: ["sign"], why: "Code signing lets users verify who published the software and that it has not been altered." },
          { id: "n4", label: "Note 4: the dentists' laptops", accept: ["agent"], why: "Agent-based filtering enforces the policy on the device, so it works at home, in a hotel or in the office." },
        ],
      },
      {
        id: "data",
        kind: "form",
        prompt: "Answer three questions about protecting patient data.",
        points: 3,
        hint: "Data loss prevention watches three places and recognizes data in three ways. Code can be examined with or without running it.",
        explanation:
          "Copying to USB drives and printing happen on the endpoint, so that is where data loss prevention has to watch for them. Recognizing a file by its classification mark is recognition by label. Static code analysis examines source code without running it.",
        fields: [
          {
            id: "where",
            label: "Harborview wants to stop patient lists being copied to USB drives or printed. Where must data loss prevention watch?",
            type: "choice",
            options: [
              { id: "endpoint", label: "On the endpoints" },
              { id: "network", label: "On the network and in email" },
              { id: "cloud", label: "In cloud storage" },
            ],
            accept: ["endpoint"],
            why: "Copying to USB drives and printing are endpoint activity. Network and email DLP watches messages and uploads leaving the organization.",
          },
          {
            id: "how",
            label: "The DLP tool recognizes a patient list because the file carries Harborview's 'Restricted' classification mark. Which recognition method is that?",
            type: "choice",
            options: [
              { id: "pattern", label: "By pattern" },
              { id: "fingerprint", label: "By fingerprint" },
              { id: "label", label: "By label" },
            ],
            accept: ["label"],
            why: "DLP recognizes data by pattern, such as card numbers, by label, such as classification marks, or by fingerprinting specific documents.",
          },
          {
            id: "sast",
            label: "Which check examines the portal's source code for injection flaws and hardcoded credentials without running it?",
            type: "choice",
            options: [
              { id: "dynamic", label: "Dynamic analysis" },
              { id: "static", label: "Static code analysis" },
              { id: "filter", label: "Content filtering" },
              { id: "signing", label: "Code signing" },
            ],
            accept: ["static"],
            why: "Static code analysis examines source code without running it. Dynamic analysis tests the running application.",
          },
        ],
      },
    ],
    solution: [
      "Give the session cookie all three attributes: Secure for encrypted connections only, HttpOnly to hide it from page scripts, and SameSite to limit requests that start on other sites.",
      "Note 1: validate on the server, because a browser check can be bypassed. Note 2: rotate the key, because it is still in the repository's history, and add secrets scanning before commits.",
      "Note 3: sign the installer so that clinics can verify its publisher and integrity. Note 4: put a filtering agent on the laptops, because the proxy only covers devices whose traffic passes through it.",
      "USB copying and printing are watched on the endpoints. A classification mark is recognition by label. Static code analysis reads source code without running it.",
    ],
    lessonIds: ["les-4-1-app-email-security"],
    sourceIds: ["comptia-secplus-v8-objectives", "rfc-6265"],
    status: "authored",
  },
  {
    id: "pbq-4-014",
    examVersion: "SY0-801",
    title: "Closing tickets after patch week at Harborview Dental",
    format: "command",
    objectiveIds: ["4.3"],
    difficulty: "intermediate",
    estimatedMinutes: 8,
    scenario:
      "Last month's credentialed scan at Harborview Dental found a missing patch on six groups of hosts, read from each host's list of installed software. The teams patched last week and marked all six tickets as done. The practice's rule is that a ticket closes on evidence, not on the note.\n\n" +
      "You ran the scan again last night. Where the scanner holds credentials for a host it signs in. Where it does not, it can read only open ports and service banners.",
    exhibits: [
      {
        title: "What the teams wrote when they marked the tickets done",
        text:
          "T-401  mail01          Patch installed Tuesday.\n" +
          "T-402  web01 to web04  Patch pushed to the web server group.\n" +
          "T-403  files02         Patched Wednesday. Rebuilt Friday after a disk fault.\n" +
          "T-404  xray-pc         Patched by the imaging supplier.\n" +
          "T-405  laptop-17       User says the update ran.\n" +
          "T-406  print01         Patch installed Monday.",
      },
      {
        title: "Last night's scan, by ticket",
        text:
          "T-401  mail01          signed in     patch present\n" +
          "T-402  web01 to web04  signed in     patch present on three, missing on web03\n" +
          "T-403  files02         signed in     patch missing; system image dated March\n" +
          "T-404  xray-pc         no sign-in    ports and banners read; nothing reported\n" +
          "T-405  laptop-17       not reached   host was offline\n" +
          "T-406  print01         signed in     patch present",
      },
    ],
    parts: [
      {
        id: "tickets",
        kind: "match",
        prompt: "Decide what happens to each ticket. A decision may be used more than once.",
        points: 6,
        hint: "A ticket closes only when the scan could see the patch and found it on every host. Ask of each line whether the scanner was able to look, and what it saw.",
        explanation:
          "Two tickets have the evidence: the scanner signed in and found the patch. Two are not fixed: the patch reached three of four web servers, and the file server was rebuilt from an image older than the patch. Two could not be checked: without a sign-in the scanner cannot read the installed software, so 'nothing reported' proves nothing, and a host that was offline was not scanned at all. Those two are scanned again before anyone decides.",
        reuse: true,
        options: [
          { id: "reopen", label: "Not fixed: reopen the ticket" },
          { id: "again", label: "Not verified: scan again before deciding" },
          { id: "close", label: "Verified: close the ticket" },
        ],
        slots: [
          { id: "t401", label: "T-401, mail01", accept: ["close"], why: "A credentialed rescan shows the patch in place. That is the standard evidence for closing." },
          { id: "t402", label: "T-402, web01 to web04", accept: ["reopen"], why: "The patch reached most of the servers but not all. The finding is still real on web03." },
          { id: "t403", label: "T-403, files02", accept: ["reopen"], why: "The server was rebuilt from an image that predates the patch, so the fix was rolled back." },
          { id: "t404", label: "T-404, xray-pc", accept: ["again"], why: "Without signing in, the scanner sees only ports and banners and cannot read the patch list. Nothing reported is not evidence of a fix." },
          { id: "t405", label: "T-405, laptop-17", accept: ["again"], why: "The host was offline, so nothing was checked. A user's word is a claim, not evidence." },
          { id: "t406", label: "T-406, print01", accept: ["close"], why: "The scanner signed in and found the patch." },
        ],
      },
      {
        id: "checks",
        kind: "match",
        prompt: "Three other checks are planned for next month. Name the kind of verification each one is.",
        points: 3,
        hint: "One repeats a scan, one repeats an attack, and one reviews records to see whether the process was followed.",
        explanation:
          "Running the same scan again and confirming that the finding is gone is a rescan. When testers repeat the attack from a penetration test and confirm that it now fails, that is a retest. Reviewing records and samples to confirm that patches met their deadlines and that exceptions are approved and still valid is an audit.",
        reuse: false,
        options: [
          { id: "retest", label: "Retest" },
          { id: "tabletop", label: "Tabletop exercise" },
          { id: "audit", label: "Audit" },
          { id: "impact", label: "Impact analysis" },
          { id: "rescan", label: "Rescan" },
        ],
        slots: [
          { id: "c1", label: "The scanner runs last month's checks again on the hosts that were patched", accept: ["rescan"], why: "Running the same scan again and confirming the finding is gone is a rescan." },
          { id: "c2", label: "The testers who broke into the booking site repeat their attack and confirm that it fails", accept: ["retest"], why: "For penetration test findings, the testers repeat the attack and confirm it now fails: a retest." },
          { id: "c3", label: "A reviewer samples closed tickets against the patching deadlines and checks that each exception is approved and in date", accept: ["audit"], why: "Reviewing records and samples to confirm that the process is being followed is an audit." },
        ],
      },
      {
        id: "report",
        kind: "form",
        prompt: "Answer three questions about what happens after the tickets are sorted.",
        points: 3,
        hint: "A fix has to stay in place, and each audience needs the information it can act on.",
        explanation:
          "A verified patch is then monitored, so that it is not later removed or rolled back. System owners get their own open findings with the priority and the due date. Management gets trends: how many critical findings are open, how long fixes take, what is overdue and which risks have been accepted.",
        fields: [
          {
            id: "after",
            label: "Once a patch has been verified, what does the guidance ask for next?",
            type: "choice",
            options: [
              { id: "nothing", label: "Nothing more: a verified patch cannot come off again" },
              { id: "monitor", label: "Monitoring, so that it is not later removed or rolled back" },
              { id: "reinstall", label: "Installing it a second time, to be sure that it took effect" },
              { id: "exception", label: "An exception on file, in case the patch is ever removed" },
            ],
            accept: ["monitor"],
            why: "A patch is verified as installed and effective, and then monitored so that it is not later removed or rolled back.",
          },
          {
            id: "owners",
            label: "Who should receive each open finding with its priority and due date?",
            type: "choice",
            options: [
              { id: "public", label: "Outside researchers, through the disclosure policy" },
              { id: "board", label: "The practice's partners, as a full list every week" },
              { id: "owner", label: "The owner of the system that the finding is on" },
              { id: "vendor", label: "The scanner's vendor, so that its checks improve" },
            ],
            accept: ["owner"],
            why: "System owners receive their open findings, the priority and the due date, because they are the people who can act.",
          },
          {
            id: "managers",
            label: "What should the monthly report to the practice's managers show?",
            type: "choice",
            options: [
              { id: "trends", label: "Trends: critical findings open, time to fix, overdue work, risks accepted" },
              { id: "all", label: "Every finding on every host, together with the scanner's full technical output" },
              { id: "names", label: "The names of the staff whose tickets were reopened during the month" },
              { id: "score", label: "One number: the highest severity score found anywhere in the month" },
            ],
            accept: ["trends"],
            why: "Management needs trends rather than lists: how many critical findings are open, how long fixes take, what is overdue and which risks have been accepted.",
          },
        ],
      },
    ],
    solution: [
      "Read last night's scan, not the notes. Close T-401 and T-406, where the scanner signed in and found the patch. Reopen T-402, because web03 was missed, and T-403, because the rebuild from a March image removed the patch.",
      "T-404 and T-405 are not verified. Without a sign-in the scanner cannot read the installed software, and an offline host was not scanned. Scan both again, with credentials, before deciding.",
      "Next month's checks are a rescan, a retest and an audit. Verified patches are monitored, owners get their own findings with dates, and managers get trends.",
    ],
    lessonIds: ["les-4-3-vuln-prioritization", "les-4-2-assets-identification"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-40r4"],
    status: "authored",
  },
];
