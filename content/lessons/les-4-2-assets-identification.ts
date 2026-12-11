import type { Lesson } from "@/lib/content/schemas";

export const LES_4_2_ASSETS_IDENTIFICATION: Lesson = {
  id: "les-4-2-assets-identification",
  examVersion: "SY0-801",
  objectiveIds: ["4.2", "4.3"],
  subtopicIds: ["4.2.a", "4.3.a"],
  title: "Asset management and finding vulnerabilities",
  estimatedMinutes: 35,
  status: "authored",
  overview:
    "You can't protect, patch or scan something you don't know you have. Objective 4.2 covers the asset management life cycle: planning, acquisition, assignment, monitoring and disposal, for hardware, software and data. " +
    "Objective 4.3 is vulnerability management, and today covers its first step: the four identification methods the exam names, which are scanning, IP address management (IPAM), cloud security posture management (CSPM) and source code review. Day 36 covers what to do with what you find.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think of a school that lends laptops to students:\n\n" +
      "- **Planning**: decide how many laptops are needed, what they must be able to do, and who will look after them.\n" +
      "- **Acquisition**: buy them from a supplier you trust, and check that what arrives is what you ordered.\n" +
      "- **Assignment**: put a numbered sticker on each one and write down which student has it.\n" +
      "- **Monitoring**: keep the list up to date, and count the laptops now and then to see that the list is still true.\n" +
      "- **Disposal**: when a laptop is retired, wipe it properly before it leaves the building, and cross it off the list.\n\n" +
      "Finding vulnerabilities is the regular health check for everything on that list. A health check only helps the things it's actually run on, which is why the list comes first. A laptop that isn't on the list never gets checked, never gets updated, and is the one that causes the trouble.",
  },
  technical: [
    {
      heading: "The asset management life cycle",
      body:
        "An **asset** is anything of value the organization must manage: hardware (servers, laptops, phones, network and IoT devices), software and licenses, virtual machines and cloud services, and data. NIST SP 1800-5 describes IT asset management as a set of policies and procedures used to track, audit and monitor the state of IT assets. The NIST Cybersecurity Framework 2.0 states the goal in one line: systems, hardware, software, services and data are managed throughout their life cycles.\n\n" +
        "The exam objective lists five stages. Each has a security consequence if it's skipped:\n\n" +
        "1. **Planning and scoping**: decide what counts as an asset and what will be tracked, and set requirements before buying: security features, how long the vendor will supply patches, and who will own and maintain it. Budget for the whole life, including disposal. Skipped: you end up with devices nobody can patch or support.\n" +
        "2. **Acquisition and procurement**: buy through an approved process from vetted suppliers. This is where supply chain risk is managed: counterfeit or tampered products, and vendors with poor security practices (Domain 2). The Cybersecurity Framework asks that critical suppliers are assessed before acquisition. Verify deliveries and record the asset before it's used. Skipped: **shadow IT**, meaning hardware and services bought outside the process that security never hears about.\n" +
        "3. **Assignment and accounting**: give every asset an **owner**, a named person or team responsible for it, and a **classification** based on how sensitive and how critical it is. Tag it and record who has it. Skipped: when a vulnerability or an alert appears, nobody knows whose problem it is or how urgent it is.\n" +
        "4. **Monitoring and asset tracking**: keep an **inventory** of hardware, software and data, and check it against reality with **enumeration**, which is actively discovering what's really on the network and what's installed. Skipped: the inventory drifts until it describes a network that no longer exists.\n" +
        "5. **Disposal and decommissioning**: retire the asset safely. Follow **data retention** rules first (keep what law or policy requires), then **sanitize** the storage (Day 28: clear, purge or destroy), obtain a certificate as evidence when a third party does the destruction, remove its accounts, certificates, firewall rules and DNS records, and update the inventory. Skipped: data walks out on old drives, and 'retired' servers stay online unpatched.",
      deepDive:
        "NIST SP 1800-5 lists what a working asset management system gives the security team: faster response to alerts because it reveals the location, configuration and owner of a device; a smaller attack surface because you can see that software is correctly patched; license counts that show what is really in use; and detailed system information for auditors. It also describes automatically detecting and alerting when unauthorized devices try to access the network. The guide itself uses a simpler three-phase life cycle (enrollment, operation, end-of-life); the five stages above are the exam's wording.",
    },
    {
      heading: "Identification method 1: vulnerability scanning",
      body:
        "A **vulnerability scanner** checks systems against a database of known weaknesses. NIST SP 800-115 says scanning identifies hosts and their attributes and can help identify outdated software versions, missing patches and misconfigurations. What you need to know to read a scan report:\n\n" +
        "- **It only knows what's in its database.** Scanners rely on a repository of signatures, so update it before every scan. A scan can't find a vulnerability nobody has published.\n" +
        "- **It makes mistakes.** SP 800-115 warns that scanners can have a high false positive error rate and that someone with networking and operating system expertise should interpret the results. A **false positive** reports a vulnerability that isn't there. A **false negative** misses one that is, and is the more dangerous error because nobody goes looking.\n" +
        "- **It can disrupt.** Scanning uses bandwidth and can slow or crash fragile systems; some scanners include denial-of-service tests, which can usually be switched off. Schedule scans, and take extra care with old or sensitive equipment.\n" +
        "- **How it looks matters.** A **non-credentialed** (unauthenticated) scan sees a host from the outside, as an attacker on the network would: open ports, service banners, what answers. A **credentialed** (authenticated) scan signs in and reads the real patch list and configuration, so it finds more and guesses less. SP 800-115 makes the same point about local scanning: it detects vulnerabilities in more detail than network-based scanning, and needs an administrative account to do it.\n\n" +
        "Scanning starts with **discovery**: finding which hosts exist. Active discovery sends probes; passive discovery listens to traffic without sending a packet. A port scanner finds hosts, open ports and services, but doesn't identify vulnerabilities by itself.",
      deepDive:
        "Scanners can run from the network (agentless) or from a small program installed on each device (agent-based). Agents suit laptops and remote workers, which are often absent when a scheduled network scan runs, and they see the device from the inside like a credentialed scan. A common false positive comes from version banners: some vendors fix a flaw without changing the version number the service announces, so a banner-only check flags software that's already fixed. The answer is evidence, not argument: check the installed build, record why the finding is false, and close it.",
    },
    {
      heading: "Identification methods 2 and 3: IPAM and CSPM",
      body:
        "**IP address management (IPAM)** is the record of your address space: which ranges exist, which addresses are assigned, to what, and by which DHCP and DNS servers. Microsoft's documentation describes IPAM as a framework for discovering, auditing and managing the IP address space of a network, including utilization statistics, an inventory of static addresses, and tracking of address leases. For vulnerability management it answers three questions:\n\n" +
        "- **What should I scan?** A scanner pointed at an incomplete list of ranges misses whole networks.\n" +
        "- **What is this?** An address that answers a scan but has no IPAM or inventory record is an unknown device: possibly a rogue one, possibly a forgotten one. Either way it's unmanaged.\n" +
        "- **Who had this address then?** Addresses handed out by DHCP change hands. Lease history lets you tie an address in a finding or an alert back to the device that held it at that time.\n\n" +
        "**Cloud security posture management (CSPM)** does for cloud settings what a scanner does for hosts. The UK National Cyber Security Centre describes CSPM as a category of tools designed to continuously monitor, assess and improve the security posture of cloud environments: they collect data from the cloud platforms about resources and services, evaluate it against predefined security policies and best practice, and often give remediation advice.\n\n" +
        "CSPM exists because of the shared responsibility model (Day 23): the provider secures the platform, but you configure your part of it, and misconfiguration is your side's most common failure. Typical findings: a storage bucket open to the public, an administrator account without MFA, a firewall rule allowing management ports from the whole internet, an unencrypted disk, logging switched off. A network vulnerability scanner won't see most of these, because they're settings in the provider's management layer, not flaws in software on a host.",
      deepDive:
        "The NCSC's caution is worth remembering: CSPM is a foundational piece of a cloud strategy, not a silver bullet. A tool that lists five thousand findings improves nothing until someone owns and fixes them. Tools that can automatically remediate need elevated permissions in your cloud accounts, which makes the tool itself a high-value target that must be protected.",
    },
    {
      heading: "Identification method 4: source code review",
      body:
        "Scanners find known flaws in software other people wrote. For software your own organization writes, the flaws are new, so you have to look in the code. NIST's Secure Software Development Framework (SP 800-218) has a practice for exactly this: review or analyze human-readable code to identify vulnerabilities and verify compliance with security requirements, before release.\n\n" +
        "- **Code review** is a person reading the code: usually a peer review of each change, sometimes an expert review of sensitive parts such as authentication.\n" +
        "- **Code analysis** uses tools. **Static analysis** (SAST, which Day 34 introduced as an application control) examines the code without running it and flags patterns such as unvalidated input reaching a database query, or a password written into the source. The framework's examples include running these checks automatically each time code is checked in, with a person reviewing what the tool reports.\n" +
        "- Every issue found is recorded and triaged in the team's normal issue tracker, like any other bug.\n\n" +
        "Source code review is different from testing the running application. **Dynamic analysis** (DAST), fuzzing and penetration testing exercise executable code from the outside; the framework treats that as a separate practice. Static methods can see every code path but can't see how the deployed system is configured; dynamic methods see the real running system but only the paths they happen to exercise. Mature teams use both.",
      deepDive:
        "Most applications are built largely from third-party libraries, so reviewing your own code isn't enough. The framework also asks teams to keep gathering information about vulnerabilities in their software and its third-party components from public sources such as vulnerability databases. Day 34's secrets scanning and static code analysis, run automatically in the repository, are the same idea built into the developers' daily workflow.",
    },
  ],
  visuals: [
    {
      component: "ScanReviewLab",
      caption: "Review a fictional vulnerability scan: reconcile it with the inventory, then triage seven findings",
      teaches: "Shows why the inventory comes before the findings (an unknown device, an asset the scan missed, a retired server still online), and how to tell a confirmed finding from a false positive and from a result that needs a credentialed rescan.",
    },
  ],
  realWorld: {
    heading: "Example: the device nobody owned",
    body:
      "Copperline Freight (fictional) runs its monthly scan of the warehouse network. One address answers that isn't in the inventory. IPAM shows it took a DHCP lease eight months ago and has renewed it ever since. A walk through the building finds it: a network camera that a contractor installed over the loading dock.\n\n" +
      "Every stage of the life cycle had been skipped:\n\n" +
      "- **Planning and acquisition**: the contractor bought it, so nobody checked the supplier or how long the vendor would support it.\n" +
      "- **Assignment**: it had no owner, so nobody changed the default password or applied updates.\n" +
      "- **Monitoring**: it wasn't in the inventory, so the patch process never knew it existed.\n\n" +
      "The scan finds the default password and firmware that's two years old. The fix is not only technical: Facilities becomes the owner, the camera goes into the inventory with a classification, it moves to the segment for building devices, and contractor installations now go through procurement.\n\n" +
      "The same review notices a second problem in the other direction: a server marked 'decommissioned' in the inventory still answers the scan. Nobody had patched it since the day it was retired on paper.",
  },
  examFocus: [
    "Know the five life cycle stages in order: planning/scoping, acquisition/procurement, assignment/accounting, monitoring/asset tracking, disposal/decommissioning.",
    "Ownership and classification belong to assignment. Inventory and enumeration belong to monitoring. Sanitization, destruction, certification and data retention belong to disposal.",
    "An unknown device on the network: the answer is usually inventory, enumeration or IPAM, then assigning an owner.",
    "Credentialed scans find more and produce fewer false positives; non-credentialed scans show the outside attacker's view.",
    "False positive: reported but not real. False negative: real but not reported. Update the scanner's signatures before scanning.",
    "Cloud misconfiguration (public bucket, open management port) points to CSPM. A flaw in software your own developers wrote points to source code review or static analysis.",
    "A scan identifies possible vulnerabilities; it doesn't exploit them. Exploiting is penetration testing (Day 36).",
  ],
  confusions: [
    { a: "Credentialed scan", b: "Non-credentialed scan", distinction: "Credentialed signs in and reads real patch levels and settings: more findings, fewer guesses. Non-credentialed sees only what's exposed on the network." },
    { a: "False positive", b: "False negative", distinction: "False positive: the scanner reports a problem that isn't there (wasted effort). False negative: it misses a real one (hidden risk)." },
    { a: "Inventory", b: "Enumeration", distinction: "Inventory is the record of what you believe you have. Enumeration is actively discovering what's really there, to test and correct the record." },
    { a: "IPAM", b: "Asset inventory", distinction: "IPAM tracks addresses, ranges, DHCP and DNS. The asset inventory tracks the things themselves: owner, classification, software, location. Each fills gaps in the other." },
    { a: "Vulnerability scanner", b: "CSPM", distinction: "A scanner looks for known flaws and missing patches on hosts. CSPM checks cloud service configuration against policy through the provider's management layer." },
    { a: "Source code review (static)", b: "Dynamic testing", distinction: "Static methods read or analyze the code without running it. Dynamic methods test the running application from the outside." },
    { a: "Sanitization", b: "Destruction", distinction: "Sanitization makes data unrecoverable, and the media may be reused. Destruction physically ruins the media so it can never be used again." },
  ],
  terminology: [
    { term: "Asset", definition: "Anything of value that must be managed: hardware, software, data, virtual and cloud resources." },
    { term: "Asset owner", definition: "The named person or team responsible for an asset and for decisions about it." },
    { term: "Shadow IT", definition: "Hardware, software or services used without going through the approved process, and so unknown to IT and security." },
    { term: "Enumeration", definition: "Actively discovering the devices, services and software that are really present." },
    { term: "Decommissioning", definition: "Formally retiring an asset: keeping required data, sanitizing storage, removing access and records, and updating the inventory." },
    { term: "Vulnerability scanner", definition: "A tool that checks systems against a database of known vulnerabilities and misconfigurations." },
    { term: "Credentialed scan", definition: "A scan that signs in to the target to read installed software, patches and configuration." },
    { term: "IPAM", definition: "IP address management: planning, tracking and auditing the address space together with DHCP and DNS." },
    { term: "CSPM", definition: "Cloud security posture management: tools that continuously check cloud configuration against security policy and best practice." },
    { term: "Static analysis (SAST)", definition: "Tool-based examination of source code without running it." },
  ],
  memoryAids: [
    "Five Ps for the asset life cycle: Plan it, Procure it, Pin a name on it, Patrol it, Purge it.",
    "Credentialed = inside view (reads the patch list). Non-credentialed = outside view (reads the banner).",
    "False Negative = Not Noticed. That's the one that hurts.",
    "Scanner for hosts, CSPM for cloud settings, code review for your own software, IPAM to know where to point all three.",
  ],
  checks: [
    { questionId: "q-4-2-001" },
    { questionId: "q-4-2-002" },
    { questionId: "q-4-2-003" },
    { questionId: "q-4-3-001" },
    { questionId: "q-4-3-002" },
    { questionId: "q-4-3-003" },
  ],
  summary: [
    "Asset management runs in five stages: planning, acquisition, assignment, monitoring, disposal. Each skipped stage leaves a specific gap.",
    "Every asset needs an owner and a classification; the inventory must be checked against reality by enumeration.",
    "Disposal means retention rules first, then sanitization or destruction with evidence, then removing access and updating records.",
    "Vulnerability scanners find known flaws, depend on current signatures, and produce false positives and false negatives; credentialed scans are more accurate.",
    "IPAM shows which addresses exist and who holds them; unknown addresses are unmanaged devices.",
    "CSPM continuously checks cloud configuration; source code review and static analysis find flaws in software you write.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp1800-5", "nist-csf-2", "nist-sp800-115", "ms-ipam-define", "ncsc-cspm", "nist-sp800-218", "nist-sp800-88r2", "nist-sp800-161r1"],
};
