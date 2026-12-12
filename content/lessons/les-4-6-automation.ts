import type { Lesson } from "@/lib/content/schemas";

export const LES_4_6_AUTOMATION: Lesson = {
  id: "les-4-6-automation",
  examVersion: "SY0-801",
  objectiveIds: ["4.6"],
  subtopicIds: ["4.6.a", "4.6.b", "4.6.c", "4.6.d"],
  title: "Automation, orchestration and AI in security operations",
  estimatedMinutes: 35,
  status: "authored",
  overview:
    "A security team can't hire its way out of a workload that grows every year. Automation lets machines do the repeatable work so that people can do the judgement. " +
    "Objective 4.6 has four parts: the use cases (user and resource provisioning, desired state management, anomaly detection, ticket management), the considerations before you automate (guardrails, logic, process engineering, complexity, cost, process risks, deployment), what AI adds to security operations and what it changes, and the workflows that tie tools together (CI/CD, automation workflows, integrations).",
  foundation: {
    heading: "The plain-English version",
    body:
      "Start with a thermostat. You set the temperature you want. The thermostat keeps measuring the room and switches the heating on or off until the room matches. You don't tell it what to do each hour; you tell it the result you want. That is **desired state management**, and it is the idea behind most modern automation.\n\n" +
      "Now think of a restaurant kitchen:\n\n" +
      "- A timer that switches the oven off is **automation**: one task done without a person.\n" +
      "- The system that takes an order, sends each dish to the right station in the right sequence and tells the waiter when the table is ready is **orchestration**: many automated tasks coordinated into one workflow.\n" +
      "- The recipe everyone follows is a **playbook**.\n" +
      "- The guard on the meat slicer is a **guardrail**: it doesn't slow the work, it stops the one mistake you can't undo.\n\n" +
      "Automation is fast, tireless and consistent. It is also consistently wrong when its instructions are wrong, and it will repeat a mistake a thousand times before breakfast. Most of this lesson is about getting the first without the second.",
  },
  technical: [
    {
      heading: "Use cases of automation and scripting",
      body:
        "A **script** is a short program that carries out a task. **Automation** is running tasks without a person. **Orchestration** coordinates several automated tasks, often across different tools, into one workflow. The objective names five use cases:\n\n" +
        "- **User provisioning**: creating, changing and removing accounts from an authoritative record, usually the HR system (Day 38). New starters have the right access on day one, and leavers lose theirs the same day, with no ticket to forget.\n" +
        "- **Resource provisioning**: building servers, networks, storage and cloud services from templates. This is infrastructure as code (Day 23): every environment is built the same way, from a reviewed definition, with the secure settings already in place.\n" +
        "- **Desired state management**: you declare how systems should be configured, and a tool continuously compares each system with that declaration and corrects any difference. A setting changed by hand, by mistake or by an attacker, is called **drift**, and it is reversed automatically. This is how a secure baseline (Day 32) stays in force after deployment day.\n" +
        "- **Anomaly detection**: learning what normal looks like, for a user, a host or a network, and flagging departures from it. It finds things no fixed rule describes, at the price of more false positives.\n" +
        "- **Ticket management**: opening a case automatically when an alert fires, attaching the evidence, assigning it, escalating it if nobody responds, merging duplicates and closing it when the fix is confirmed. Nothing is lost between tools, and every incident has a record.\n\n" +
        "What automation buys in each case is speed, consistency and an audit trail: the machine does the same thing every time and writes down that it did it.",
      deepDive:
        "Desired state tools are **declarative**: you describe the end result ('this port is closed'), not the steps. A script is usually **imperative**: it lists steps ('run this command to close the port'). The practical difference is what happens on the second run. A well-built desired state tool is **idempotent**: applying the same definition twice leaves the system exactly as it was after the first time. That makes it safe to run every few minutes. The Kubernetes documentation explains the idea with the thermostat: the temperature you set is the desired state, the room's temperature is the current state, and the control loop acts to bring the current state closer to the desired one.",
    },
    {
      heading: "Considerations before you automate",
      body:
        "The objective lists seven. In a scenario question, the right answer usually names one of them.\n\n" +
        "- **Guardrails**: limits built into the automation so that a mistake stays small. Examples: a list of things it must never touch, a ceiling on how much it may change in one run, a dry-run mode, a required approval for high-impact actions, an automatic rollback, and a way to stop it quickly.\n" +
        "- **Automation logic**: the rules and decision paths the automation follows. A logic error is repeated at machine speed, so test the logic with the inputs you don't expect: an empty file, a duplicate, a missing field.\n" +
        "- **Process engineering**: understanding and fixing the process before automating it. Map the manual steps, remove the unnecessary ones, write the result down, then automate. Automating a broken process only produces broken results faster.\n" +
        "- **Complexity**: every script and connection between tools is something that can fail and has to be maintained. Workflows that span many tools are hard to troubleshoot, and a change in one tool can quietly break another.\n" +
        "- **Financial**: automation costs money before it saves any: tools, engineering time, training and upkeep. A task done twice a year may never repay the effort. Compare the full cost with the hours and errors saved.\n" +
        "- **Process risks**: what the organization takes on by depending on automation. It can become a single point of failure; it can fail silently; staff lose the skill to do the task by hand; and the automation's own credentials are powerful and worth stealing. Someone must own it and be able to support it after its author moves on.\n" +
        "- **Deployment**: how it is introduced. Put it under version control and change management (Day 6), test it away from production, run it first in a mode that reports what it would do without doing it, start with a small scope, and keep a rollback plan.",
      deepDive:
        "Guardrails and approvals are not the same thing. Sending every change to a person for approval feels safe, but a reviewer who sees two hundred routine changes a day stops reading them, and the speed that justified the automation is gone. Good guardrails let routine work through untouched and stop only the abnormal run: the one that would delete far more than usual, touch a protected system or act outside its scope. The lab's first part is built around that difference.",
    },
    {
      heading: "AI in security operations",
      body:
        "The objective names four capabilities:\n\n" +
        "- **Chatbot**: a conversational assistant. An analyst asks a question in plain language, such as 'summarize this alert' or 'write a query for failed sign-ins from this address', and gets an answer. It advises; a person acts.\n" +
        "- **Predictive analysis**: using past data to forecast what is likely to happen, for example which vulnerabilities are most likely to be exploited or which systems are heading for failure, so the team can act first.\n" +
        "- **AI-augmented baselines**: a model learns normal behaviour for each user, device or application and keeps that baseline current as things change, in place of thresholds someone set by hand once.\n" +
        "- **Agentic**: an AI system that plans and carries out a sequence of actions through tools, with little human direction: gather evidence, check reputation, isolate a host, write the ticket.\n\n" +
        "And six outcomes: **efficiency** (routine triage done in seconds), **enforcing baselines** (deviations found and corrected), **continuous improvement** (each incident tunes the detections), **productivity** (analysts spend time on judgement, not copying data between screens), **reduced downtime** (faster detection and response, and failures predicted before they happen) and **proactivity** (acting on forecasts instead of waiting for alerts).\n\n" +
        "AI brings its own risks, covered on Day 18, including wrong but confident answers (hallucinations) and prompt injection through the data it reads. The more an AI system can do by itself, the more those risks matter. Guidance published in May 2026 by CISA with partner agencies in Australia, the United States, Canada, New Zealand and the United Kingdom names the main risks of agentic AI as privilege escalation, emergent behaviours and accountability gaps, and advises against giving agents broad or unrestricted access, especially to sensitive data and critical systems. It recommends layered defences, strong identity management, oversight, threat modelling and continuous monitoring. In practice: give an agent its own identity with least privilege, log everything it does, and require a person's approval for high-impact actions.",
    },
    {
      heading: "SecOps workflows: CI/CD, automation workflows and integrations",
      body:
        "**CI/CD** stands for continuous integration and continuous delivery (or deployment). Developers merge small changes often; each change is automatically built, tested, scanned and, if everything passes, released. The automated sequence is the **pipeline**. NIST SP 800-204D describes the pipeline's build, test, package and deploy stages as the operations of the software supply chain.\n\n" +
        "For security the pipeline is both an opportunity and a target. It is the place to run checks on every change (the static analysis and secrets scanning from Day 34). It also holds source code, signing keys and credentials to production, so whoever controls the pipeline controls what ships. NSA and CISA's guidance on defending CI/CD environments lists the main threats: insecure code, **poisoned pipeline execution** (an attacker alters the build configuration so the pipeline runs their commands), insufficient access controls, insecure configuration, insecure third-party services and exposed secrets. Its key mitigations:\n\n" +
        "- A **two-person rule**: no developer can merge their own code without another person's review.\n" +
        "- **Least privilege** and MFA on the pipeline, with short-lived credentials in place of long-term ones.\n" +
        "- **Secrets management**: never pass secrets in plain text; keep them in a secrets manager.\n" +
        "- **Signing** the pipeline configuration and build outputs, and verifying the signatures.\n" +
        "- **Security scanning inside the pipeline**: static analysis, dynamic analysis, and scanning of dependencies and images.\n" +
        "- **Audit logs** of who committed, reviewed and deployed what, and when.\n\n" +
        "**Automation workflows** are the same idea applied to operations: a defined sequence that starts from a trigger and runs steps across tools. A phishing workflow might take a reported message, extract its links, check their reputation, search for other recipients, quarantine the copies and open a ticket. The documented version of such a sequence is a **playbook**, and the platform that runs it is security orchestration, automation and response (SOAR, Day 37).\n\n" +
        "**Integrations** are the connections that make workflows possible: programming interfaces (APIs) and connectors through which the SIEM, ticketing system, endpoint tools, firewalls and identity provider exchange data and instructions. Every integration needs a credential, so each one is also a new path between systems. Give each its own least-privilege account, store its secret in a vault, and log what it does.",
      deepDive:
        "Two pipeline principles are worth remembering beyond the exam. First, build once and promote: the artifact that passed the tests should be the same file that reaches production, identified by its signature or hash. A pipeline that rebuilds for production ships something nobody tested. Second, a gate that doesn't block is only a report. A scan that runs after release, or a test whose failure is ignored, gives the appearance of control without the substance. Today's lab asks you to find both mistakes in a release workflow.",
    },
  ],
  visuals: [
    {
      component: "AutomationGuardrailsLab",
      caption: "Choose guardrails for a nightly account automation, find the insecure steps in a release pipeline, and match automation use cases and AI capabilities",
      teaches: "Shows how one flawed rule and one bad input file can lock out a company, why a protected list and a change limit beat approving everything by hand, which pipeline steps undermine its security, and how the named use cases and AI capabilities differ.",
    },
  ],
  realWorld: {
    heading: "Example: the workflow that blocked its own company",
    body:
      "Copperline Freight (fictional) receives about 300 reported phishing emails a week. Two analysts spend most of their time on them, so the team builds an automated workflow.\n\n" +
      "1. **Process engineering first.** They write down what the analysts do by hand: read the report, extract links and sender, check reputation, look for other recipients, remove the copies, block the sender, reply to the reporter. Two steps turn out to be done differently by each analyst; they agree one way.\n" +
      "2. **Build the workflow.** A reported message triggers the playbook. Integrations with the mail system, a reputation service, the web proxy and the ticketing system carry out each step. Each integration gets its own limited account.\n" +
      "3. **First deployment, and a mistake.** The workflow goes straight to production. On day three an attacker sends phishing emails that forge Copperline's own domain as the sender. The workflow does what its logic says and blocks the sender's domain: the company's own. Internal email stops for forty minutes.\n" +
      "4. **Guardrails.** The team adds a protected list (their own domains, key customers, the payroll provider) that the workflow may never block, a limit of twenty blocks per hour before it pauses and pages a person, and an approval step for any block that would affect more than fifty mailboxes.\n" +
      "5. **Redeploy properly.** The new version runs for two weeks in report-only mode, where it records what it would have done and analysts compare that with their own decisions. Then it is switched on for low-risk actions first.\n" +
      "6. **Outcome.** Time to deal with a reported phish falls from hours to minutes. The analysts now review the workflow's weekly report, tune its rules and handle the cases it escalates.\n\n" +
      "The cost was real: three weeks of engineering time, a subscription, and one outage. The team decides not to automate its quarterly firewall review, which happens too rarely to repay the effort.",
  },
  examFocus: [
    "A setting changed by hand is reverted automatically: desired state management. The change itself is configuration drift.",
    "Automation caused widespread damage from one bad input: the missing control is a guardrail (limits, protected items, approval for high-impact actions).",
    "Automate a documented, stable process. Fixing the process first is process engineering.",
    "Too many interconnected scripts that nobody fully understands: complexity. Dependence, silent failure and powerful automation credentials: process risks.",
    "Introduce automation gradually: test, report-only mode, small scope, rollback plan. That is the deployment consideration.",
    "Chatbot answers questions; predictive analysis forecasts; AI-augmented baselines learn 'normal'; agentic AI takes actions by itself and needs least privilege and human oversight.",
    "CI/CD pipeline controls: two-person review, least privilege, short-lived credentials, secrets management, signed artifacts, scans that block the release, audit logs.",
    "Automation = one task without a person. Orchestration = many automated tasks coordinated across tools. Integrations = the API connections between the tools.",
  ],
  confusions: [
    { a: "Automation", b: "Orchestration", distinction: "Automation performs a single task without a person. Orchestration coordinates many automated tasks, often across several tools, into one workflow." },
    { a: "User provisioning", b: "Resource provisioning", distinction: "User provisioning creates and removes accounts and access for people. Resource provisioning builds infrastructure such as servers, networks and storage." },
    { a: "Guardrail", b: "Manual approval", distinction: "A guardrail lets routine work run and stops only abnormal or high-impact actions. Approving every change by hand removes the speed and trains reviewers to stop reading." },
    { a: "Automation logic", b: "Process engineering", distinction: "Logic is the rules inside the automation. Process engineering is getting the underlying process right before any automation is built." },
    { a: "Anomaly detection", b: "Desired state management", distinction: "Anomaly detection flags behaviour that departs from normal and leaves the response to something else. Desired state management corrects configuration that departs from the declared state." },
    { a: "Chatbot", b: "Agentic AI", distinction: "A chatbot answers and advises; a person takes the action. An agentic system plans and takes actions through tools itself." },
    { a: "Continuous integration", b: "Continuous delivery", distinction: "Integration merges, builds and tests every change. Delivery carries the tested build automatically towards release." },
  ],
  terminology: [
    { term: "Automation", definition: "Performing a task without human intervention, usually with scripts or a platform." },
    { term: "Orchestration", definition: "Coordinating multiple automated tasks, across tools, into a single workflow." },
    { term: "Desired state management", definition: "Declaring how systems should be configured and using a tool to detect and correct any difference continuously." },
    { term: "Configuration drift", definition: "The gradual difference between a system's actual configuration and its approved one." },
    { term: "Guardrail", definition: "A limit built into automation, such as a change ceiling or protected list, that keeps a mistake from spreading." },
    { term: "Process engineering", definition: "Analysing, simplifying and documenting a process before automating it." },
    { term: "Agentic AI", definition: "An AI system that plans and carries out multi-step actions through tools with limited human direction." },
    { term: "AI-augmented baseline", definition: "A model-maintained picture of normal behaviour that updates as conditions change." },
    { term: "CI/CD", definition: "Continuous integration and continuous delivery or deployment: automated building, testing and release of code changes through a pipeline." },
    { term: "Poisoned pipeline execution", definition: "An attack in which a pipeline is made to run an attacker's commands by altering its build configuration." },
    { term: "Playbook", definition: "A documented sequence of response steps for a type of event, which a workflow can automate." },
    { term: "Integration", definition: "A connection, usually through an API, that lets security tools exchange data and trigger actions in one another." },
  ],
  memoryAids: [
    "Thermostat: set the state you want, and the loop closes the gap.",
    "Automation plays one instrument; orchestration conducts the band.",
    "Fix it, write it, then script it: process engineering comes first.",
    "A gate that never closes is a report.",
    "The more an AI can do alone, the less it should be allowed to reach.",
  ],
  checks: [
    { questionId: "q-4-6-001" },
    { questionId: "q-4-6-002" },
    { questionId: "q-4-6-003" },
    { questionId: "q-4-6-004" },
    { questionId: "q-4-6-005" },
    { questionId: "q-4-6-006" },
  ],
  summary: [
    "Automation use cases: user provisioning, resource provisioning, desired state management, anomaly detection and ticket management; the gains are speed, consistency and an audit trail.",
    "Before automating, weigh guardrails, logic, process engineering, complexity, cost, process risks and deployment; automation repeats mistakes as faithfully as good work.",
    "AI adds chatbots, predictive analysis, AI-augmented baselines and agentic systems; autonomy must be matched by least privilege, logging and human oversight.",
    "A CI/CD pipeline is where security checks run on every change and also a high-value target: protect it with review, least privilege, secrets management, signing and audit logs.",
    "Automation workflows and integrations connect tools into playbooks; each integration is a credential and a path that needs the same care as any other account.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nsa-cisa-cicd", "nist-sp800-204d", "k8s-controllers", "cisa-agentic-ai-2026"],
};
