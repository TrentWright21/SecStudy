import type { Lesson } from "@/lib/content/schemas";

export const LES_1_1_CONTROLS: Lesson = {
  id: "les-1-1-controls",
  examVersion: "SY0-801",
  objectiveIds: ["1.1"],
  subtopicIds: ["1.1.a", "1.1.b", "1.1.c"],
  title: "Security controls, defense in depth and Zero Trust principles",
  estimatedMinutes: 25,
  status: "authored",
  overview:
    "A security control is anything that reduces risk: a firewall rule, a policy, a locked door, a log review. The exam expects you to label any control two ways at once: " +
    "its **category** (who or what implements it) and its **type** (what it does). This lesson gives you both grids, then shows how controls are layered " +
    "(defense in depth), scoped (least privilege) and continuously checked (Zero Trust).",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think about protecting a house.\n\n" +
      "- A **policy** that the family agrees on (\"lock the door when you leave\") is **managerial**.\n" +
      "- The **habit** of checking the locks every night is **operational**: people carry it out.\n" +
      "- The **lock** and the **fence** are **physical**.\n" +
      "- The **smart alarm** that texts you is **technical**.\n\n" +
      "Each of those also has a job. The fence **prevents** entry. A \"beware of dog\" sign **deters**. The alarm **detects**. " +
      "Calling the glazier to fix a broken window **corrects**. A house rule that guests must sign the guest book **directs** behavior. " +
      "And if the lock is broken and you can't replace it today, wedging a chair under the handle is a **compensating** control.\n\n" +
      "No single one of these is enough, so you use several at once. That is **defense in depth**.",
  },
  technical: [
    {
      heading: "Control categories: who or what implements it",
      body:
        "The SY0-801 objectives list four categories:\n\n" +
        "- **Technical (logical)**: enforced by hardware or software. Firewalls, encryption, MFA, ACLs, EDR, login banners.\n" +
        "- **Managerial (administrative)**: decisions and documents that govern security. Policies, risk assessments, security plans, vendor requirements.\n" +
        "- **Operational**: day-to-day procedures carried out mainly by people. Log reviews, backups run by an operator, change procedures, awareness training delivery.\n" +
        "- **Physical (environmental)**: tangible protections and the environment. Locks, fences, bollards, lighting, cameras, fire suppression, HVAC.\n\n" +
        "A useful test: if you removed every person, would the control still work? If yes, it is probably technical or physical. If it is a decision or document, it is managerial. " +
        "If a person has to *do* something repeatedly, it is operational.",
      deepDive:
        "Classification depends on what is being described. \"Video surveillance\" is a physical control; the analyst who watches the feed each shift is performing an operational procedure. " +
        "Exam questions usually make one reading clearly better: look for the verb (enforces, decides, performs, blocks).",
    },
    {
      heading: "Control types: what it does",
      body:
        "The objectives list six types. Most relate to **when** the control acts relative to an incident:\n\n" +
        "1. **Preventive**: stops the event from happening. Firewall deny rule, door lock, MFA.\n" +
        "2. **Deterring**: discourages an attacker from trying, without physically or technically stopping them. Warning signs, visible cameras, login banners.\n" +
        "3. **Detective**: identifies an event during or after it happens. IDS, log review, file integrity monitoring, motion sensors.\n" +
        "4. **Corrective**: limits damage and restores normal operation after an event. Restoring from backup, quarantining malware, sprinklers, patching after an incident.\n" +
        "5. **Compensating**: an alternative used when the preferred control is not feasible, giving similar protection. Isolating an unpatchable legacy system; extra monitoring when duties can't be separated.\n" +
        "6. **Directive**: tells people what to do or not do. Policies, standards, procedures, signs saying \"authorized personnel only.\"\n\n" +
        "One control can be described by both a category and a type: an IDS is **technical / detective**; an acceptable use policy is **managerial / directive**.",
      deepDive:
        "Preventive vs deterring is the most common trap. A lock *prevents*; a sign that says the door is alarmed *deters*. A camera is usually *detective* (it records what happened), " +
        "but if the question stresses that it is clearly visible to discourage intruders, *deterring* is the intended answer. Recovery is sometimes taught as its own type in other frameworks; " +
        "SY0-801 folds it into corrective.",
    },
    {
      heading: "Defense in depth and least privilege",
      body:
        "**Defense in depth** layers independent controls so that a single failure does not lead to compromise. A phishing email might pass the mail filter (technical/preventive), " +
        "be reported by a trained user (operational/detective), and still fail to run because of application allow-listing (technical/preventive) while EDR alerts (technical/detective). " +
        "Good layering mixes categories and types instead of stacking three products that fail the same way.\n\n" +
        "**Least privilege** means giving users, services and processes only the access needed for their assigned tasks, and no more. NIST SP 800-53 makes it a control in its own right (AC-6). " +
        "It limits the blast radius: a compromised account can only reach what it was allowed to reach. Practical forms include role-based access, separate admin accounts, " +
        "just-in-time elevation and regular access reviews to remove privilege creep.",
    },
    {
      heading: "Zero Trust principles",
      body:
        "NIST SP 800-207 describes Zero Trust as moving defenses from a static network perimeter to users, assets and resources. The core idea: **no implicit trust based on network location**. " +
        "Being on the internal LAN or VPN does not, by itself, grant access.\n\n" +
        "Key principles from SP 800-207, paraphrased:\n\n" +
        "- Treat every data source and computing service as a resource to protect.\n" +
        "- Secure all communication, regardless of where on the network it happens.\n" +
        "- Grant access **per session**, to individual resources.\n" +
        "- Decide access with **dynamic policy**: identity, device health, behavior and other attributes.\n" +
        "- Monitor the security posture of every asset, and authenticate and authorize strictly **before** access is allowed.\n\n" +
        "Architecturally, a **policy engine** makes the decision and a **policy administrator** carries it out (together, the policy decision point), while a " +
        "**policy enforcement point** sits in front of the resource and opens or closes the connection. You will build this out in detail on the Zero Trust architecture day (objective 3.2).",
      deepDive:
        "Zero Trust and least privilege reinforce each other: Zero Trust decides *whether* this session may reach this resource right now; least privilege decides *how much* it may do once there. " +
        "Neither replaces defense in depth. A Zero Trust deployment still needs logging, backups and incident response.",
    },
  ],
  visuals: [
    {
      component: "ControlGrid",
      caption: "Sort 12 real controls into the category/type grid",
      teaches: "Trains you to label each control on both axes (category and type), the exact skill the exam tests, with feedback on every choice.",
    },
  ],
  realWorld: {
    heading: "Example: a credit union closes one risk with several layers",
    body:
      "Harbor Point Credit Union (fictional) runs a loan-processing server on an old operating system that the vendor no longer patches. Replacing it will take a year.\n\n" +
      "- **Managerial / directive**: the risk committee records the risk, accepts it for 12 months, and requires the controls below.\n" +
      "- **Technical / compensating**: the server moves to its own VLAN; only two application servers can reach it on one port.\n" +
      "- **Technical / preventive**: staff reach the loan app only through a gateway that checks MFA and device health for every session (a Zero Trust policy enforcement point).\n" +
      "- **Operational / detective**: an analyst reviews that VLAN's firewall logs daily against a checklist.\n" +
      "- **Physical / preventive**: the server sits in a locked rack in a badge-controlled room.\n" +
      "- **Operational / corrective**: nightly backups are tested monthly so the system can be restored.\n\n" +
      "No single control fixes the missing patches. Together they make exploitation much harder and recovery faster: defense in depth.",
  },
  examFocus: [
    "Expect a scenario describing a control and asking for its category or its type. Read which one is asked: a firewall is technical (category) and preventive (type).",
    "Compensating = 'the preferred control cannot be used, so we use this instead.' Look for words like legacy, cannot be patched, budget or business constraint.",
    "Deterring controls discourage but do not stop: signs, visible cameras, banners. If it physically or technically blocks, it is preventive.",
    "Directive controls are instructions: policies, procedures, 'authorized personnel only' signs.",
    "Zero Trust answers center on 'never trust by network location, verify every request with identity and device context.' A flat VPN that trusts everything inside is the opposite.",
  ],
  confusions: [
    {
      a: "Preventive",
      b: "Deterring",
      distinction: "Preventive actually stops the action (lock, deny rule). Deterring only discourages it (warning sign, banner); a determined attacker is not blocked.",
    },
    {
      a: "Detective",
      b: "Corrective",
      distinction: "Detective finds the problem (IDS alert, log review). Corrective fixes or contains it afterwards (quarantine, restore from backup).",
    },
    {
      a: "Managerial",
      b: "Operational",
      distinction: "Managerial is the decision or document (the backup policy). Operational is people carrying out the procedure (an operator running and checking backups).",
    },
    {
      a: "Compensating",
      b: "Corrective",
      distinction: "Compensating replaces a control you cannot implement, before any incident. Corrective acts after an incident to restore or contain.",
    },
    {
      a: "Least privilege",
      b: "Zero Trust",
      distinction: "Least privilege limits how much access an identity has. Zero Trust decides per session whether access is granted at all, with no trust from network location.",
    },
  ],
  terminology: [
    { term: "Security control", definition: "A safeguard or countermeasure that reduces risk to confidentiality, integrity or availability." },
    { term: "Technical control", definition: "A control implemented by hardware or software, also called a logical control." },
    { term: "Managerial control", definition: "A control made of decisions and documents such as policies and risk assessments, also called administrative." },
    { term: "Operational control", definition: "A control carried out mainly by people as a routine procedure, such as log reviews or backup operations." },
    { term: "Physical control", definition: "A tangible or environmental protection such as locks, fences, lighting or fire suppression." },
    { term: "Compensating control", definition: "An alternative control used when the preferred one is not feasible, providing comparable risk reduction." },
    { term: "Directive control", definition: "A control that instructs people what to do or not do, such as a policy or procedure." },
    { term: "Deterring control", definition: "A control that discourages an attacker from attempting an action without blocking it." },
    { term: "Defense in depth", definition: "Layering independent controls so that the failure of one does not lead to compromise." },
    { term: "Least privilege", definition: "Granting only the access needed to perform assigned tasks (NIST SP 800-53 control AC-6)." },
    { term: "Zero Trust", definition: "A security model with no implicit trust based on network location; every access request is authenticated and authorized per session using dynamic policy (NIST SP 800-207)." },
    { term: "Policy enforcement point (PEP)", definition: "The Zero Trust component that sits in front of a resource and enables, monitors and terminates connections based on the policy decision." },
  ],
  memoryAids: [
    "Categories answer WHO or WHAT: Tech (machines), Managerial (managers decide), Operational (operators do), Physical (things you can touch).",
    "Types follow an incident's timeline: Deter (before they try), Prevent (stop the attempt), Detect (notice it), Correct (fix it). Directive tells people the rules; Compensating stands in when the usual control can't.",
    "Zero Trust: location is not a credential.",
  ],
  checks: [
    { questionId: "q-1-1-013" },
    { questionId: "q-1-1-014" },
    { questionId: "q-1-1-015" },
    { questionId: "q-1-1-016" },
    { questionId: "q-1-1-017" },
    { questionId: "q-1-1-018" },
  ],
  summary: [
    "Every control has a category (technical, managerial, operational, physical) and a type (preventive, deterring, detective, corrective, compensating, directive).",
    "Deterring discourages, preventive blocks; detective finds, corrective fixes.",
    "Compensating controls stand in when the preferred control is not feasible, such as isolating an unpatchable system.",
    "Defense in depth layers different kinds of controls so one failure is not fatal.",
    "Least privilege limits how much access an identity has; Zero Trust removes trust based on network location and checks every session.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-207", "nist-sp800-53r5"],
};
