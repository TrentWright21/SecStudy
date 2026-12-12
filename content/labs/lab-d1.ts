/**
 * Domain 1 labs (General Security Concepts), objectives 1.1 to 1.3.
 *
 * Each lab runs the simulation from its lesson. The task ids here are the ids
 * the simulation reports under (see lib/labs/schema.ts).
 */
import type { Lab } from "@/lib/labs/schema";

export const LABS_D1: Lab[] = [
  {
    id: "lab-1-001",
    examVersion: "SY0-801",
    title: "Name the security goal that failed",
    summary: "Read eight incident reports and pick every goal of the CIA triad that each one violated.",
    scenario:
      "You have joined the security team at Willowcreek Analytics (fictional) as a junior analyst. Before anyone decides how to respond to a problem, the team lead wants it described in terms of what was lost. The queue holds eight short incident reports: a storage bucket left open, a build file edited, a flood of traffic, a deleted database and others. Some of them damaged more than one goal.",
    objective: "Classify an incident by the security goal or goals it violates (confidentiality, integrity, availability), so that the control chosen answers the right problem.",
    objectiveIds: ["1.1"],
    lessonId: "les-1-1-cia-aaa",
    component: "CiaTriadClassifier",
    difficulty: "foundational",
    estimatedMinutes: 6,
    tasks: [
      {
        id: "cia-classify",
        title: "Classify the eight reports",
        criterion: "Select every violated goal, and only those, for each report. A report counts only when the whole selection is right.",
        hint: "Ask three questions of every report: did someone see data they should not, was something changed or destroyed improperly, and can the people who need it still use it? More than one answer can be yes.",
        solution:
          "Take the goals one at a time. Disclosure to anyone unauthorized is a confidentiality failure. An improper change is an integrity failure, and so is destruction, which is why the deleted database counts against integrity as well as availability. Anything that stops authorized people using a system or data is an availability failure. Two reports break two goals: the deleted database (integrity and availability) and the ransomware that copied the files before encrypting them (confidentiality and availability).",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-glossary-confidentiality", "nist-glossary-integrity", "nist-glossary-availability"],
    status: "authored",
  },
  {
    id: "lab-1-002",
    examVersion: "SY0-801",
    title: "Label twelve controls by category and type",
    summary: "Give each of twelve controls its category (who or what carries it out) and its type (what it does).",
    scenario:
      "Lakeside Outfitters (fictional) is preparing its first control inventory for an auditor. The spreadsheet lists twelve controls already in place, from a firewall rule to a sprinkler system, but the two columns the auditor cares about are empty: the control category and the control type. You have been asked to fill in both for every row.",
    objective: "Label a control with one of the four categories and one of the six types named in the exam objectives, and explain the difference between the two labels.",
    objectiveIds: ["1.1"],
    lessonId: "les-1-1-controls",
    component: "ControlGrid",
    difficulty: "foundational",
    estimatedMinutes: 8,
    tasks: [
      {
        id: "control-grid",
        title: "Fill in category and type for each control",
        criterion: "Choose both the category and the type for each of the twelve controls. A control counts only when both labels are right.",
        hint: "The two labels answer different questions. Category: is it carried out by a system, by people following a procedure, by a management decision, or by something you can touch? Type: when does it act in relation to the harm, and does it stop, discourage, notice, repair, replace or instruct?",
        solution:
          "Settle the category first by who or what carries the control out: a system (technical), people following a procedure (operational), a policy or management decision (managerial), or a tangible barrier or the environment (physical). Then settle the type by what it does: stops the harm before it happens (preventive), discourages the attempt (deterring), notices it (detective), repairs or limits the damage afterwards (corrective), stands in for a preferred control that cannot be used (compensating), or tells people what they must do (directive). The usual slips are warnings, which deter and do not prevent, and the isolated legacy server, which is compensating because patching was the control that could not be applied.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-53r5"],
    status: "authored",
  },
  {
    id: "lab-1-003",
    examVersion: "SY0-801",
    title: "Run a firewall change through change management",
    summary: "Put the eight steps of a production change in order, then name the change-management element in six situations.",
    scenario:
      "Lakeside Outfitters (fictional) needs a new rule on its production firewall before a sales event. The last unplanned change to that firewall took the checkout page down for an hour, so this one goes through the full change process. You own the change: first lay out the steps in the order they must happen, then show that you can recognize the elements of the process when they turn up in other teams' changes.",
    objective: "Sequence a production change from request to documentation, and recognize impact analysis, backout plans, maintenance windows, dependencies and related elements in a scenario.",
    objectiveIds: ["1.2"],
    lessonId: "les-1-2-change-management",
    component: "ChangeSequence",
    difficulty: "foundational",
    estimatedMinutes: 10,
    tasks: [
      {
        id: "change-order",
        title: "Order the steps of the change",
        criterion: "Move the eight steps into the order they should happen, then check the order once. Steps in the right position count.",
        hint: "Work out what the approvers need in front of them before they can say yes, and what can only happen after they have.",
        solution:
          "The change starts with a documented request that names an owner. Next comes the evidence the approvers will rely on: the impact analysis, the test results from staging and the backout plan. Only then does the change go to the change advisory board. After approval it is scheduled into a maintenance window and stakeholders are told, it is implemented by following the standard operating procedure, and it ends with verifying the result and updating diagrams, documentation and version control.",
        passPct: 75,
      },
      {
        id: "change-elements",
        title: "Name the change-management element",
        criterion: "Match each of six situations to the element of change management it describes.",
        hint: "Look at what the sentence is about: what the change touches, how to get back, when it may happen, what else must change with it, or which control has to learn about it.",
        solution:
          "Each element answers one question. Impact analysis: what will this change affect, including its security consequences? Dependencies: what else has to change because this did? Backout plan: how do we return to the last known good state? Fail forward: when going back is impossible or riskier, what new change repairs it? Maintenance window: when can this happen with the least disruption? Allow list update: which application control must be told about the new software so it is not blocked?",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-53r5"],
    status: "authored",
  },
  {
    id: "lab-1-004",
    examVersion: "SY0-801",
    title: "Diagnose six certificate chains",
    summary: "Inspect the certificate chain behind six HTTPS connections and say what, if anything, is wrong with each.",
    scenario:
      "You are on the help desk rota at a managed service provider. Six customers have reported browser warnings, or want confirmation that a site is safe to use. For each one you can see the chain the server presented: every certificate's subject, issuer, expiry date and a note. Today's date in the lab is 1 March 2027. One of the six connections has nothing wrong with it.",
    objective: "Find the reason a certificate chain fails validation (expiry, name mismatch, revocation, an untrusted root or a missing intermediate) and recognize a chain that is valid.",
    objectiveIds: ["1.3"],
    lessonId: "les-1-3-pki-certificates",
    component: "CertChain",
    difficulty: "intermediate",
    estimatedMinutes: 8,
    tasks: [
      {
        id: "cert-diagnose",
        title: "Diagnose each connection",
        criterion: "Choose the right diagnosis for each of the six connections. Your first choice for a connection is the one that counts.",
        hint: "Check each chain the way a browser does, in a fixed order: the dates, the name the site was reached by, whether every issuer is present and leads to a trusted root, and the revocation status.",
        solution:
          "Run the same four checks on every chain. Dates: compare each \"valid to\" with today, 1 March 2027. Name: the host in the address bar must appear in the subject alternative names; a wildcard covers one label. Path: each certificate's issuer must be the subject of the certificate above it, the server has to send any intermediate, and the chain has to end at a root that is in the trust store, which a self-signed server certificate is not. Revocation: an OCSP answer of \"revoked\" overrides good dates and names. A chain that passes all four is valid.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "rfc-5280", "rfc-6960"],
    status: "authored",
  },
  {
    id: "lab-1-005",
    examVersion: "SY0-801",
    title: "Pick the cryptographic tool for the job",
    summary: "Step through a TLS 1.3 handshake, then match seven needs to the key-protection tool or obfuscation technique that fits.",
    scenario:
      "Copperline Freight (fictional) is training its new platform engineers on where keys and sensitive values should live. The session starts with a walk through the TLS 1.3 handshake that protects the customer portal, which is there to read and is not graded. Then come seven short cases, each describing one need: a laptop that should release its disk key only after a clean boot, a bank protecting the signing keys of its certificate authority, card numbers that should never sit in a payment system, and more. Each need has one best fit.",
    objective: "Tell a TPM, an HSM, a key management system and a secure enclave apart, and tell tokenization, data masking and steganography apart, from a description of the need.",
    objectiveIds: ["1.3"],
    lessonId: "les-1-3-tls-tools",
    component: "TlsHandshake",
    difficulty: "intermediate",
    estimatedMinutes: 8,
    tasks: [
      {
        id: "crypto-tools",
        title: "Match each need to a tool or technique",
        criterion: "Choose the best fit for each of the seven needs.",
        hint: "For the hardware, ask where the key lives and how much work it has to do: one device, a whole service, or many services. For the data techniques, ask what a person looking at the result would see.",
        solution:
          "Four of the options protect keys. A TPM is a chip in one device that holds keys and measures the boot. An HSM is dedicated, tamper-resistant hardware that holds and uses keys at volume. A key management system runs the life cycle of many keys from one place. A secure enclave is an isolated area of a processor that the main operating system cannot read. The other three change what is seen: tokenization swaps a value for a random stand-in that only a vault can map back, masking hides part of a value from people who do not need all of it, and steganography hides the fact that data is there at all.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "rfc-8446"],
    status: "authored",
  },
];
