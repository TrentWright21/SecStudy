import type { Lesson } from "@/lib/content/schemas";

export const LES_3_1_CLOUD: Lesson = {
  id: "les-3-1-cloud",
  examVersion: "SY0-801",
  objectiveIds: ["3.1"],
  subtopicIds: ["3.1.a"],
  title: "Cloud architecture and shared responsibility",
  estimatedMinutes: 30,
  status: "authored",
  overview:
    "Domain 3 (Security Architecture, 19% of the exam) starts with the architecture most organizations now use: cloud. Objective 3.1 asks you to compare the security implications of different architecture models. " +
    "Today covers what cloud is, service and deployment models, who is responsible for what, and three cloud-native ideas the exam lists by name: serverless, multicloud and infrastructure as code.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think about places to live:\n\n" +
      "- **On-premises** is owning a house: you fix the roof, the plumbing and the locks.\n" +
      "- **IaaS** is renting an unfurnished flat: the landlord owns the building and the wiring; you bring the furniture and lock your own door.\n" +
      "- **PaaS** is a serviced apartment: furnished and maintained, you just bring your belongings and decide who gets a key.\n" +
      "- **SaaS** is a hotel room: everything is provided, but you still choose who you give your key card to and what you leave lying around.\n\n" +
      "In every case, **your belongings and who you let in are your responsibility**. That's the core of the shared responsibility model.",
  },
  technical: [
    {
      heading: "What cloud is: characteristics, service and deployment models",
      body:
        "NIST SP 800-145 defines cloud computing by five essential characteristics: **on-demand self-service**, **broad network access**, **resource pooling**, **rapid elasticity** and **measured service**.\n\n" +
        "**Service models** (what you rent):\n\n" +
        "- **IaaS**: processing, storage and networks; you control the operating system, storage and deployed applications.\n" +
        "- **PaaS**: a platform to deploy your applications; you control the apps, not the underlying OS or infrastructure.\n" +
        "- **SaaS**: the provider's application; you control only your settings, users and data.\n\n" +
        "**Deployment models** (who shares it), which SY0-801 lists by name:\n\n" +
        "- **Public**: open use by the general public, on the provider's premises.\n" +
        "- **Private**: exclusive use by one organization, on or off premises.\n" +
        "- **Community**: exclusive use by a community of organizations with shared concerns (for example several hospitals or government agencies).\n" +
        "- **Hybrid**: two or more distinct clouds bound together so data and applications can move between them.",
    },
    {
      heading: "Shared responsibility",
      body:
        "An NSA information sheet on the shared responsibility model (March 2024) sets out how duties shift:\n\n" +
        "- **IaaS**: the provider secures physical resources and isolation between customers; the customer configures network security policies and secures the OS and applications.\n" +
        "- **PaaS**: the provider secures hardware, OS, networking and platform software; the customer secures its code, configures the service and sets network policies between its applications.\n" +
        "- **SaaS**: the provider secures the application and everything beneath; the customer configures the service, manages access control and secures its data.\n\n" +
        "The customer is **always** responsible for its data, endpoints, accounts and access policies. Most cloud breaches come from the customer's side: misconfiguration, weak identity controls and exposed storage (Day 17).",
      deepDive:
        "The same sheet warns that providers don't detect exploitation caused by customer mistakes, so customers should hunt for intrusions in their own tenant, read the SLA, use phishing-resistant MFA and secure their infrastructure as code.",
    },
    {
      heading: "Serverless, multicloud and infrastructure as code",
      body:
        "- **Serverless**: you deploy functions or containers that run on demand; the provider manages the servers, scaling and OS. Security implications: much less patching for you, but more focus on function permissions (each function should have least privilege), secure code, dependency hygiene, secrets handling and event inputs (every trigger is untrusted input). Short-lived functions also make traditional host monitoring harder, so rely on logging.\n" +
        "- **Multicloud**: using more than one cloud provider. Benefits: resilience and avoiding lock-in. Costs: each provider has different security tools, identity systems and defaults, so consistent policy, monitoring and skills are harder. Centralize identity and visibility.\n" +
        "- **Infrastructure as code (IaC)**: defining networks, servers and policies in version-controlled files and deploying them automatically. Benefits: repeatable, reviewable, consistent builds and fast rebuilds after incidents. Risks: one misconfigured template is copied everywhere, and secrets can leak into templates. Scan templates before deployment, review changes like code, and detect drift from the approved definitions.",
    },
    {
      heading: "Comparing cloud with on-premises",
      body:
        "Cloud shifts work and risk rather than removing them:\n\n" +
        "- **Gains**: elasticity, built-in redundancy across zones and regions, provider-managed physical security, faster patching of lower layers, strong native logging and identity tooling.\n" +
        "- **Trade-offs**: less control and visibility of lower layers, dependence on the provider's availability, data location and sovereignty questions (Day 24), shared infrastructure with other tenants, and an identity-centric attack surface where one stolen admin credential can expose everything.\n\n" +
        "Exam questions often ask which model fits a requirement: maximum control means on-premises or IaaS; least operational burden means SaaS; regulated sector sharing means community cloud; bursting from a private data center means hybrid.",
    },
  ],
  visuals: [
    {
      component: "SharedResponsibility",
      caption: "Shared responsibility slider, then decide who fixes each problem",
      teaches: "Shows which layers move to the provider as you go from on-premises to IaaS, PaaS and SaaS, and which stay with the customer in every model.",
    },
  ],
  realWorld: {
    heading: "Example: three workloads at a fictional freight company",
    body:
      "Copperline Freight (fictional) moves three workloads:\n\n" +
      "1. **Email to SaaS**. The provider patches everything, but Copperline must enforce MFA, configure sharing and retention, and offboard leavers. A breach later traces to a forwarding rule an attacker created in a compromised mailbox: a customer-side issue.\n" +
      "2. **Route-planning app to PaaS**. The team ships code; the provider patches the runtime. Copperline adds dependency scanning and least-privilege database access.\n" +
      "3. **Legacy warehouse system to IaaS**. Copperline still patches the old OS and configures security groups, but no longer worries about hardware or the data center.\n\n" +
      "All three are deployed with infrastructure as code, scanned before deployment, with alerts on drift.",
  },
  examFocus: [
    "Know NIST's five characteristics, three service models and four deployment models.",
    "Customer always owns data, access, endpoints and configuration, in every model.",
    "IaaS: customer patches the OS. PaaS: customer secures code. SaaS: customer configures and controls access.",
    "Community cloud = organizations with shared concerns; hybrid = two or more distinct clouds bound together.",
    "Serverless shifts OS patching to the provider but makes function permissions and input validation critical.",
    "IaC makes builds repeatable and reviewable, but one bad template spreads everywhere; scan templates and watch for drift.",
  ],
  confusions: [
    {
      a: "Private cloud",
      b: "Community cloud",
      distinction: "Private serves one organization; community serves several organizations with shared concerns.",
    },
    {
      a: "Hybrid cloud",
      b: "Multicloud",
      distinction: "Hybrid binds different deployment types (e.g. private plus public) for portability; multicloud uses several providers, usually public.",
    },
    {
      a: "PaaS",
      b: "Serverless",
      distinction: "Both hide the OS. Serverless goes further: code runs only on demand and scales automatically, with no long-running app instances to manage.",
    },
    {
      a: "IaaS",
      b: "PaaS",
      distinction: "In IaaS you manage and patch the OS; in PaaS the provider does, and you manage only your applications and their configuration.",
    },
  ],
  terminology: [
    { term: "Shared responsibility model", definition: "The division of security duties between a cloud provider and its customer, which shifts with the service model." },
    { term: "IaaS", definition: "Infrastructure as a service: rented compute, storage and networking where the customer manages the OS and up." },
    { term: "PaaS", definition: "Platform as a service: a managed platform where the customer deploys and secures its own applications." },
    { term: "SaaS", definition: "Software as a service: the provider's application, configured and used by the customer." },
    { term: "Community cloud", definition: "Cloud infrastructure for exclusive use by a group of organizations with shared concerns." },
    { term: "Serverless", definition: "A model where code runs on demand on provider-managed infrastructure, with no servers for the customer to manage." },
    { term: "Infrastructure as code (IaC)", definition: "Defining and deploying infrastructure from version-controlled, machine-readable files." },
    { term: "Configuration drift", definition: "Differences that build up between deployed infrastructure and its approved definition." },
  ],
  memoryAids: [
    "Your data, your doors: data and access are always yours.",
    "I-P-S: as you go from IaaS to PaaS to SaaS, the provider takes more of the stack.",
    "Code the infrastructure, then review it like code.",
  ],
  checks: [
    { questionId: "q-3-1-001" },
    { questionId: "q-3-1-002" },
    { questionId: "q-3-1-003" },
    { questionId: "q-3-1-004" },
    { questionId: "q-3-1-005" },
    { questionId: "q-3-1-006" },
  ],
  summary: [
    "NIST defines cloud by five characteristics, three service models and four deployment models (public, private, community, hybrid).",
    "Shared responsibility shifts lower layers to the provider from IaaS to PaaS to SaaS; data, access, endpoints and configuration stay with the customer.",
    "Serverless reduces patching but raises the importance of function permissions, inputs and logging.",
    "Multicloud adds resilience but complicates consistent security; centralize identity and visibility.",
    "Infrastructure as code gives repeatable, reviewable builds; scan templates, keep secrets out and detect drift.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-145", "nsa-cloud-shared-responsibility"],
};
