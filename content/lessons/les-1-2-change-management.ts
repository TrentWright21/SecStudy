import type { Lesson } from "@/lib/content/schemas";

export const LES_1_2_CHANGE_MANAGEMENT: Lesson = {
  id: "les-1-2-change-management",
  examVersion: "SY0-801",
  objectiveIds: ["1.2"],
  subtopicIds: ["1.2.a", "1.2.b", "1.2.c", "1.2.d"],
  title: "Change management and its security impact",
  estimatedMinutes: 25,
  status: "authored",
  overview:
    "Many outages and breaches start with a change: a firewall rule opened \"temporarily\", a patch that broke authentication, a server nobody documented. " +
    "Change management is the process that makes changes deliberate, reviewed, reversible and recorded. Objective 1.2 is a scenario objective, so expect questions " +
    "that describe a change going wrong and ask which step was skipped or what should happen next.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Renovating a kitchen in a rented flat:\n\n" +
      "- You ask the landlord first (**approval**) and say who is responsible (**ownership**).\n" +
      "- You check what else is affected: the water is shut off for the whole building (**impact analysis**, **stakeholders**).\n" +
      "- You do the work on a weekday morning when neighbors are out (**maintenance window**).\n" +
      "- You keep the old taps in case the new ones leak (**backout plan**).\n" +
      "- Afterwards you update the floor plan so the next plumber knows where the pipes are (**documentation**).\n\n" +
      "Skip any step and the change might still work, but when it doesn't, nobody knows what happened or how to undo it.",
  },
  technical: [
    {
      heading: "Business processes",
      body:
        "The terms SY0-801 lists, in the order a change usually meets them:\n\n" +
        "- **Ownership**: one named person or team is accountable for the change and its outcome.\n" +
        "- **Stakeholders**: everyone affected (users, support, security, business owners, sometimes customers) who must be consulted or informed.\n" +
        "- **Impact analysis**: what the change touches, what could break, how long it takes, and how it changes the security posture (new ports, new accounts, disabled controls).\n" +
        "- **Test results**: evidence from a non-production environment that the change works and does not break other things.\n" +
        "- **Backout planning**: the exact steps, time limit and trigger for reverting to the last known good state.\n" +
        "- **Fail forward**: when reverting is impossible or riskier than pushing ahead (for example after an irreversible data migration), the team fixes the problem with a further change instead of rolling back. It should be a planned decision, not an improvisation.\n" +
        "- **Change advisory board (CAB) / approval process**: a group that reviews risk, timing and readiness and approves, rejects or defers the change. Low-risk, repeatable changes may be pre-approved as standard changes.\n" +
        "- **Maintenance window**: an agreed time when disruption is acceptable.\n" +
        "- **Standard operating procedures (SOPs)**: documented, repeatable steps for carrying out routine changes consistently.\n\n" +
        "NIST SP 800-53 captures the same ideas as controls: configuration change control (CM-3) and impact analyses (CM-4).",
      deepDive:
        "Emergency changes (for example patching an actively exploited vulnerability) may skip the normal CAB meeting, but they still need an owner, a record and a retrospective review. " +
        "\"Emergency\" is the most common excuse for undocumented changes, which later become security gaps.",
    },
    {
      heading: "Technical implications",
      body:
        "Changes that look small can have security side effects:\n\n" +
        "- **Allow lists / deny lists**: a new application or service may need to be added to an allow list (application control, firewall, email). Forgetting breaks the change; adding too broadly weakens the control.\n" +
        "- **Restricted activities**: some actions are limited during a change, or only certain roles may do them (for example no other changes to the same system during the window).\n" +
        "- **Downtime**: planned unavailability affects availability and must be agreed.\n" +
        "- **Service restart / application restart**: restarts can drop sessions, reset temporary settings, or fail to come back up. Plan and verify them.\n" +
        "- **Legacy applications**: old software may not support new protocols or patches; changes around it need extra testing, and it may need compensating controls.\n" +
        "- **Dependencies**: changing one component can force changes in others (libraries, certificates, integrations). Missing a dependency is a classic cause of failed changes.",
    },
    {
      heading: "Documentation and version control",
      body:
        "After the change, **update diagrams** (network, data flow) and **policies and procedures** so they match reality. Out-of-date diagrams mislead incident responders and auditors.\n\n" +
        "**Version control** (for code, infrastructure-as-code, configuration files and documents) records who changed what and when, makes review possible, and gives a reliable way to roll back to a known good version. " +
        "It also supports accountability, which links back to AAA and non-repudiation when commits are signed.",
    },
  ],
  visuals: [
    {
      component: "ChangeSequence",
      caption: "Sequence a production change, then identify change-management elements in scenarios",
      teaches: "Builds the order of a controlled change (request, impact, test, backout, approval, window, implement, document) and the ability to name each element from a description.",
    },
  ],
  realWorld: {
    heading: "Example: a 'quick' firewall change at a fictional retailer",
    body:
      "Lakeside Outfitters (fictional) needs a partner to reach a new inventory API.\n\n" +
      "- **Without change management**: an engineer opens TCP 443 from *any* source to the API server on a Friday night. The partner connects. Nobody updates the diagram. " +
      "Three months later an attacker finds the exposed API, and responders waste hours because the diagram shows no such rule.\n" +
      "- **With change management**: the request names an owner; impact analysis notes the API holds customer data, so the rule is limited to the partner's IP range; " +
      "staging tests pass; the backout plan is to remove the rule; the CAB approves it for Tuesday's window; the engineer follows the firewall SOP; " +
      "the diagram, rule documentation and the firewall config in version control are updated the same day.",
  },
  examFocus: [
    "Scenario questions often describe a failed change and ask what was missing: no backout plan, no testing, no impact analysis, wrong window, or no documentation update.",
    "The CAB approves changes; the owner is accountable for them. Don't confuse the two.",
    "A backout plan restores the previous state; fail forward fixes the problem with a further change when reverting isn't viable.",
    "Remember technical side effects: allow lists, restarts, legacy apps and dependencies are frequent answer choices.",
    "Updating diagrams and procedures is part of the change, not an optional extra.",
  ],
  confusions: [
    {
      a: "Backout plan",
      b: "Fail forward",
      distinction: "Backout reverts to the last known good state. Fail forward keeps the change and applies a further fix because reverting is impossible or riskier.",
    },
    {
      a: "Owner",
      b: "Stakeholder",
      distinction: "The owner is accountable for the change. Stakeholders are everyone affected who must be consulted or informed.",
    },
    {
      a: "Impact analysis",
      b: "Test results",
      distinction: "Impact analysis predicts what the change will affect. Test results are evidence from trying the change in a non-production environment.",
    },
    {
      a: "Allow list",
      b: "Deny list",
      distinction: "An allow list permits only listed items and blocks everything else; a deny list blocks listed items and permits everything else. Allow lists are stricter and need updating when changes add new software.",
    },
  ],
  terminology: [
    { term: "Change advisory board (CAB)", definition: "A group that reviews the risk, timing and readiness of proposed changes and approves, rejects or defers them." },
    { term: "Impact analysis", definition: "Assessment of what a change affects, including dependencies, downtime and security consequences." },
    { term: "Backout plan", definition: "Pre-planned steps and triggers for reverting a change to the last known good state." },
    { term: "Fail forward", definition: "Resolving a failed change by applying a further fix instead of rolling back, used when reverting is impossible or riskier." },
    { term: "Maintenance window", definition: "An agreed period when changes may be made because disruption is acceptable." },
    { term: "Standard operating procedure (SOP)", definition: "Documented, repeatable steps for performing a routine task consistently." },
    { term: "Dependency", definition: "A component that another component relies on, so changing one can require changing the other." },
    { term: "Version control", definition: "A system that records every change to files such as code or configuration, who made it and when, and allows reverting to earlier versions." },
  ],
  memoryAids: [
    "Before you change it: Own it, Assess it, Test it, plan the Exit, get it Approved. (O-A-T-E-A)",
    "If you can't go back, go forward: that's fail forward.",
    "The change isn't done until the diagram is updated.",
  ],
  checks: [
    { questionId: "q-1-2-001" },
    { questionId: "q-1-2-002" },
    { questionId: "q-1-2-003" },
    { questionId: "q-1-2-004" },
    { questionId: "q-1-2-005" },
    { questionId: "q-1-2-006" },
  ],
  summary: [
    "Change management makes changes deliberate, reviewed, reversible and recorded.",
    "Every change needs an owner, stakeholder input, impact analysis, test results and a backout plan before CAB approval.",
    "Fail forward means fixing with a further change when rollback isn't viable.",
    "Watch the technical side effects: allow lists, restarts, downtime, legacy apps and dependencies.",
    "Finish by updating diagrams, procedures and version control.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-53r5"],
};
