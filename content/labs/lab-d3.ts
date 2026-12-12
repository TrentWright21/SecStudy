/**
 * Domain 3 labs (Security Architecture), objectives 3.1 to 3.4.
 *
 * Each lab runs the simulation from its lesson. The task ids here are the ids
 * the simulation reports under (see lib/labs/schema.ts).
 */
import type { Lab } from "@/lib/labs/schema";

export const LABS_D3: Lab[] = [
  {
    id: "lab-3-001",
    examVersion: "SY0-801",
    title: "Decide who fixes it under shared responsibility",
    summary: "Move a slider across on-premises, IaaS, PaaS and SaaS to see who owns each layer, then assign eight cloud problems to the customer or the provider.",
    scenario:
      "Pinecrest Timber (fictional) has moved its systems to a mix of cloud services over three years, and nobody is sure any more which problems are theirs to fix. The IT manager has a list of eight, some from Pinecrest's own services and some from incidents in the news: an open sharing setting, an unpatched virtual machine, a hypervisor flaw, a power failure at a cloud region and others. Use the slider to see how responsibility for each layer moves between the service models, which is not graded, then decide who has to act on each problem.",
    objective: "Apply the cloud shared responsibility model: say whether the customer or the provider is responsible for a given layer under IaaS, PaaS and SaaS.",
    objectiveIds: ["3.1"],
    lessonId: "les-3-1-cloud",
    component: "SharedResponsibility",
    difficulty: "foundational",
    estimatedMinutes: 8,
    tasks: [
      {
        id: "cloud-responsibility",
        title: "Assign each problem to an owner",
        criterion: "Choose the customer or the cloud provider for each of the eight problems.",
        hint: "Find the layer the problem sits in, then set the slider to the service model named in the problem and read off who owns that layer. Notice which rows never change hands.",
        solution:
          "Place each problem on a layer and read the model. Four layers stay with the customer in every model: its data, its accounts and access control, the endpoints that connect and the way the service is configured, so sharing settings, leftover accounts and open security groups are always the customer's. The facilities, physical hardware and the isolation between tenants are the provider's in every cloud model. The middle moves: under IaaS the customer patches the operating system, under PaaS the provider does while the customer still owns its own code, and under SaaS the provider owns the application too.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-145", "nsa-cloud-shared-responsibility"],
    status: "authored",
  },
  {
    id: "lab-3-002",
    examVersion: "SY0-801",
    title: "Choose an architecture for three businesses",
    summary: "Pick the architecture that fits a water utility, an online retailer and a defense contractor, then sort eight considerations into technical and business.",
    scenario:
      "You are the architect on call for three very different clients (all fictional). Riverbend Water runs controllers that dose chemicals. Lakeside Outfitters sells outdoor gear online and triples its traffic in the holidays. Northgate Robotics holds classified design files under a contract that forbids any internet-connected network. Each has a brief, three requirements and four proposals on the table. Afterwards, the firm's checklist needs eight considerations filed as technical or business.",
    objective: "Match an architecture model (on-premises, cloud, microservices, air-gapped, segmented OT) to an organization's requirements, and tell technical considerations from business ones.",
    objectiveIds: ["3.1"],
    lessonId: "les-3-1-infrastructure-models",
    component: "ArchitecturePicker",
    difficulty: "intermediate",
    estimatedMinutes: 10,
    tasks: [
      {
        id: "architecture-fit",
        title: "Pick the architecture for each business",
        criterion: "Choose the proposal that fits each of the three businesses. Your first choice for a business is the one that counts.",
        hint: "Find the one requirement in each brief that cannot be traded away: safety, the ability to scale, or a contract term. Rule out every proposal that breaks it before comparing the rest.",
        solution:
          "Start from the requirement that cannot bend. For the water utility it is safety and availability with firmware that cannot be patched quickly, so control stays on site in its own OT zone and data only flows out to the office. For the retailer it is scaling for peaks and releasing parts of the site independently, which is what separate services on a public cloud behind an API gateway provide. For the defense contractor it is the contract: classified files never touch an internet-connected network, so design work is air-gapped and the sales team gets a separate cloud tenant in an in-country region.",
        passPct: 66,
      },
      {
        id: "architecture-considerations",
        title: "Technical or business consideration?",
        criterion: "File each of the eight considerations as technical or business.",
        hint: "A technical consideration is about how the system behaves or is built. A business consideration is about money, law, ownership or growth. One of them is filed where the exam objectives put it, which may not be where you would.",
        solution:
          "Ask whether the item describes the system or the organization. Ease of recovery, power needs, usability and whether the platform is open source or proprietary describe the system: technical. Cost, who owns the infrastructure and data, and which country the data is kept in describe the organization's money and obligations: business. Scalability is the one to memorize, because objective 3.1 lists it under business considerations.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-82r3", "nist-sp800-204"],
    status: "authored",
  },
  {
    id: "lab-3-003",
    examVersion: "SY0-801",
    title: "Build a segmented network with a DMZ",
    summary: "Put eight assets into five security zones, place five security devices and decide how six devices should fail.",
    scenario:
      "Willowcreek Analytics (fictional) is replacing a flat office network after an audit. The new design has five zones: an internet-facing DMZ, the internal user LAN, a restricted data zone, a management zone and a guest network. You have the asset list, the security devices that were bought and the question the auditor will ask about each device: what happens when it breaks?",
    objective: "Assign assets to security zones, place intrusion sensors, proxies and firewall rules where they can do their job, and choose fail-open or fail-closed from what the business values most.",
    objectiveIds: ["3.2"],
    lessonId: "les-3-2-zones-placement",
    component: "SegmentationLab",
    difficulty: "intermediate",
    estimatedMinutes: 12,
    tasks: [
      {
        id: "segment-zones",
        title: "Put each asset in a zone",
        criterion: "Choose a zone for each of the eight assets, then check the design. The first check is the one that counts.",
        hint: "For each asset ask who has to be able to reach it and how sensitive it is. Anything the internet must reach goes in one place, the most sensitive data in another, and the paths administrators use are kept apart from everyone else's.",
        solution:
          "Sort by who must reach the asset. Services that accept connections from the internet, the public web server and the inbound mail relay, go in the DMZ so that a compromise does not land on the internal network. The customer database and the payroll server hold the most sensitive data and go in the restricted zone. Employee laptops browse and open mail, so they stay on the user LAN, away from servers. The administrators' jump server and the management interfaces of switches and firewalls go in the management zone. The visitor access point goes on the guest network, which has a route to the internet and nowhere else.",
      },
      {
        id: "segment-devices",
        title: "Place the security devices",
        criterion: "Choose where each of the five devices or rule sets belongs. Your first choice for each is the one that counts.",
        hint: "A device can only act on traffic that passes through it, and can only watch traffic it is shown. Work out which traffic each device is meant for and in which direction it flows.",
        solution:
          "Follow the traffic. An IPS has to be inline on the path the attack takes, so it sits between the internet firewall and the DMZ. An IDS that must not be able to cause an outage is passive, fed by a tap or a mirror port. A reverse proxy stands in front of the web servers in the DMZ and receives requests for them; a forward proxy stands on the way out, between the user LAN and the internet. Between the DMZ and the restricted zone, the rule set allows only the web servers to reach the database on its one port and denies everything else.",
      },
      {
        id: "segment-failure-modes",
        title: "Fail open or fail closed?",
        criterion: "Choose a failure mode for each of the six devices.",
        hint: "Ask what the organization would rather lose while the device is broken: the protection or the service. Where people could be hurt by an outage, that decides it.",
        solution:
          "The failure mode follows what matters most. Where confidentiality comes first, or the service is low priority, the device fails closed and blocks: the firewall in front of payroll data, the server room door, the guest content filter. Where an outage is a safety problem, or the business has accepted the risk of brief uninspected traffic, it fails open and passes traffic: the IPS on a patient-monitoring link and the web application firewall for the store. A passive IDS is out of the traffic path, so its failure blocks nothing.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-41r1", "nist-sp800-94"],
    status: "authored",
  },
  {
    id: "lab-3-004",
    examVersion: "SY0-801",
    title: "Make Zero Trust access decisions",
    summary: "Act as the policy decision point for five access requests, then match eight needs to a secure access option.",
    scenario:
      "Copperline Freight (fictional) has switched on a Zero Trust access service, and for its first day you are the policy decision point. Five requests arrive, each with what is known about the person's authentication, device, location and role, and the sensitivity of what they want. You can allow the session, require stronger authentication first, or deny it. Then the network team has eight connectivity needs to match to the right kind of secure access.",
    objective: "Decide an access request from identity, device health, role and resource sensitivity without trusting network location, and choose between tunnels, SSE, out-of-band management and secure file transfer.",
    objectiveIds: ["3.2"],
    lessonId: "les-3-2-zero-trust-access",
    component: "ZeroTrustSimulator",
    difficulty: "intermediate",
    estimatedMinutes: 10,
    tasks: [
      {
        id: "zt-decisions",
        title: "Decide the five requests",
        criterion: "Choose allow, step-up MFA or deny for each request. Your first decision on a request is the one that counts.",
        hint: "Check identity, device and role against the sensitivity of the resource, and leave the network the request came from out of it. Then ask whether the doubt that remains can be cleared by proving identity again.",
        solution:
          "Weigh the same signals every time and give no credit for location. When identity is strongly verified, the device is known and healthy and the role needs the resource, allow the session, whether it comes from head office or hotel Wi-Fi. When the device fails its health check, deny until it is fixed, even inside the office. When the only doubt is about identity, such as a stale password-only session reaching for highly sensitive records from an unusual place, ask for stronger authentication. When the authorization itself should not exist, as with a contractor whose contract has ended on an unknown device, deny: more authentication cannot fix that.",
      },
      {
        id: "secure-access-options",
        title: "Match the secure access option",
        criterion: "Choose the option that fits each of the eight needs.",
        hint: "Ask what is being connected: two whole networks, remote users to web and cloud apps, an administrator to a device when production is down, or one file from one organization to another.",
        solution:
          "Name what is being joined. Two networks joined permanently, such as a branch to head office or one data center to another, need a site-to-site tunnel. Remote users who need web filtering and control of cloud apps without sending traffic through head office need SSE, which is delivered from the cloud. Reaching management interfaces over a separate path that still works when production is down is out-of-band management. Scheduled exchange of files with an outside party calls for an encrypted, authenticated file transfer such as SFTP or FTPS.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-207"],
    status: "authored",
  },
  {
    id: "lab-3-005",
    examVersion: "SY0-801",
    title: "Label data and remove privilege creep",
    summary: "Name the state of five pieces of data and pick the protection that fits, label six items with a classification, then clean up one employee's permissions.",
    scenario:
      "Willowcreek Analytics (fictional) is preparing for a client's security review. Three things are on your list. Five pieces of data need their state named and a protection that fits that state. Six items need one of the company's four labels: public, confidential, restricted or critical. And Rosa, who moved from finance to marketing three months ago, still has every permission she ever had; mark the ones to remove.",
    objective: "Identify data at rest, in transit and in use and choose a protection suited to each, apply a classification scheme, and remove access that a changed role no longer needs.",
    objectiveIds: ["3.3", "3.2"],
    lessonId: "les-3-3-data-fundamentals",
    component: "DataLabeler",
    difficulty: "foundational",
    estimatedMinutes: 12,
    tasks: [
      {
        id: "data-states",
        title: "Name the state and pick the protection",
        criterion: "For each of the five items choose its data state and then the protection that fits. Your first choice of each counts, ten choices in all.",
        hint: "Look at what is happening to the data at that moment: sitting in storage, travelling between two systems, or open in memory in front of someone. The right protection is the one that works at that moment.",
        solution:
          "Decide the state from what the data is doing. Stored on a disk or in backup storage it is at rest, and encrypting the storage protects it, with backup keys kept apart from the backups. Moving between systems, in an upload or an API call, it is in transit, and an encrypted channel such as TLS or SFTP protects it. Decrypted in memory while someone works with it, it is in use: encryption cannot help while it has to be readable, so access control, least privilege, session timeouts and a protected endpoint do the work.",
      },
      {
        id: "data-labels",
        title: "Apply the classification labels",
        criterion: "Choose one of the four labels for each of the six items.",
        hint: "Two questions separate the labels in this scheme: how much harm would disclosure cause, and could the business keep running without the item?",
        solution:
          "This is one example scheme; organizations define their own. Public is anything published on purpose. Confidential is internal information that would cause some harm if disclosed, such as a project plan or salary bands. Restricted is highly sensitive personal data limited to a few named roles, with legal consequences if exposed. Critical is about how essential the item is: the key escrow and administrator recovery codes, whose loss or exposure would stop or compromise the whole business.",
      },
      {
        id: "privilege-creep",
        title: "Fix the permissions",
        criterion: "Mark every permission that should be removed and leave the rest, then review. The first review is the one that counts.",
        hint: "Compare each permission with the job she does now. Anything that belongs to the old job, or was granted for a one-off task, has no reason left to exist.",
        solution:
          "Apply least privilege to the current role. Email and calendar, the marketing campaign tool and the brand asset library are needed for marketing and stay. The invoice approval rights and the finance shared drive are left over from finance and go. Local administrator rights were a temporary exception for one software install and should have been removed afterwards. Rights that pile up as people change jobs are privilege creep, and a review when someone moves is what stops it.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives"],
    status: "authored",
  },
  {
    id: "lab-3-006",
    examVersion: "SY0-801",
    title: "Choose how to protect a record",
    summary: "Watch one customer record change under masking, tokenization, hashing, encryption and de-identification, then match six needs to a method.",
    scenario:
      "Harborview Dental (fictional) keeps patient records that include a name, an email address, a card number, a date of birth, a postcode and a diagnosis. Different people need different views of them: reception, the payment system, the researchers who study treatment outcomes. Apply each protection method to the sample record to see what it does, which is not graded, then choose the method for six needs.",
    objective: "Choose between masking, tokenization, hashing and encryption from what the data must still be usable for and whether the original must be recoverable.",
    objectiveIds: ["3.3"],
    lessonId: "les-3-3-data-protection",
    component: "DataTransformer",
    difficulty: "foundational",
    estimatedMinutes: 8,
    tasks: [
      {
        id: "data-methods",
        title: "Match each need to a method",
        criterion: "Choose the method that fits each of the six needs.",
        hint: "Ask two things about each need: does anyone have to get the original value back, and if so, who? Then ask whether the point is to hide a value or to prove that something has not changed.",
        solution:
          "Decide on recoverability. Encryption is reversible by anyone who holds the key, so it suits data that authorized people must read in full. Tokenization replaces the value with a random stand-in, and only the vault can map it back, which keeps the real value out of most systems. Masking hides part of the value from the viewer while the original stays in the source system. Hashing is one-way: it is for proving that a file is unchanged and for storing passwords so they can be checked but never recovered.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-188"],
    status: "authored",
  },
  {
    id: "lab-3-007",
    examVersion: "SY0-801",
    title: "Plan disaster recovery within a budget",
    summary: "Choose a recovery strategy for four systems so that every recovery time objective is met for 100 units a year, then match six needs to a redundancy solution.",
    scenario:
      "Lakeside Outfitters (fictional) has 100 units a year to spend on disaster recovery and four systems to cover: card payment processing, the customer support portal, the internal wiki and archived sales reports. Each has a recovery time objective set by the business. A hot site, a warm site, a cold site and backups alone each have a yearly cost and a typical recovery time, and the costs and times in the table are illustrative. Then the facilities team has six availability problems to match to the right equipment.",
    objective: "Select a recovery site strategy that meets each system's recovery time objective at the lowest cost, and choose between a UPS, a generator, a load balancer and a failover cluster.",
    objectiveIds: ["3.4"],
    lessonId: "les-3-4-resilience",
    component: "DrStrategyLab",
    difficulty: "intermediate",
    estimatedMinutes: 10,
    tasks: [
      {
        id: "dr-plan",
        title: "Build the recovery plan",
        criterion: "Give each of the four systems the cheapest strategy that still meets its recovery time objective, then check the plan. The first check is the one that counts.",
        hint: "Take one system at a time and find the slowest strategy that is still fast enough for it. Spending more than that on one system leaves too little for another.",
        solution:
          "For each system, pick the cheapest strategy whose typical recovery time is within the objective. Payments must be back within an hour, which only a hot site achieves. The support portal has a day, which a warm site meets. The wiki has a week, which a cold site meets. The archived reports have a month, so backups alone are enough. That comes to exactly the budget, and it shows the principle: the fastest and most expensive recovery goes only where an hour of downtime really hurts.",
        passPct: 100,
      },
      {
        id: "redundancy-solutions",
        title: "Match the redundancy solution",
        criterion: "Choose the solution for each of the six needs.",
        hint: "Separate the power problems from the server problems. For power, ask how long the gap is. For servers, ask whether the load is being shared out or one standby is waiting to take over.",
        solution:
          "Split the needs in two. For power, a UPS covers seconds to minutes: it bridges a flicker and the gap before backup power starts. A generator covers hours or days, for as long as there is fuel. For servers, a load balancer spreads requests across several machines and stops sending traffic to one that is down or being patched, while a failover cluster keeps a single workload such as a database running by having a standby node take over.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-34r1"],
    status: "authored",
  },
  {
    id: "lab-3-008",
    examVersion: "SY0-801",
    title: "Work with RPO, RTO, MTBF and MTTR",
    summary: "Explore a backup timeline and a reliability calculator, then name the recovery metric in six statements.",
    scenario:
      "Harborview Dental (fictional) lost a morning of appointments when a server failed, and the owners now want numbers. The timeline shows what a backup interval and a recovery time mean for three systems with different objectives, and the calculator turns failures and repair hours into MTBF, MTTR and availability. Both are there to experiment with and are not graded. Then six statements from the owners' meeting need the right metric attached.",
    objective: "Tell RPO from RTO and MTBF from MTTR, and say which decision each number drives.",
    objectiveIds: ["3.4"],
    lessonId: "les-3-4-backups-metrics",
    component: "RecoveryTimeline",
    difficulty: "foundational",
    estimatedMinutes: 8,
    tasks: [
      {
        id: "recovery-metrics",
        title: "Name the metric",
        criterion: "Choose RTO, RPO, MTTR or MTBF for each of the six statements.",
        hint: "Two of the four are targets the business sets and two are averages that are measured. Of the targets, one looks back from the failure and the other looks forward.",
        solution:
          "Separate targets from measurements. The objectives are targets: RPO looks back from the failure and limits how much data may be lost, so it decides how often backups or replication run; RTO looks forward and limits how long service may be down, so it decides how warm the recovery site must be. The means are measured averages: MTTR is how long a repair takes, and MTBF is how long a component runs between failures.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-34r1"],
    status: "authored",
  },
];
