import type { Lesson } from "@/lib/content/schemas";

export const LES_3_4_BACKUPS_METRICS: Lesson = {
  id: "les-3-4-backups-metrics",
  examVersion: "SY0-801",
  objectiveIds: ["3.4"],
  subtopicIds: ["3.4.c", "3.4.d"],
  title: "Backups, recovery testing and recovery metrics",
  estimatedMinutes: 35,
  status: "authored",
  overview:
    "Yesterday's redundancy keeps services running when a component fails. Backups are what save you when data itself is lost, corrupted or encrypted by ransomware. " +
    "Today finishes objective 3.4 and Domain 3: backup design (retention, immutability, scope), how to prove recovery works (restoration testing, failover, simulation, parallel processing), and the numbers the exam expects you to read and calculate: RTO, RPO, MTTR and MTBF.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Imagine writing a long report:\n\n" +
      "- A **backup** is a saved copy from earlier. If today's file is ruined, you go back to it.\n" +
      "- **RPO** is how much work you can stand to redo. If you save every hour, you lose at most an hour.\n" +
      "- **RTO** is how long you can stand to be without the report while you get the copy back.\n" +
      "- An **immutable** backup is a copy sealed in a glass case: nobody, including an attacker with your password, can change or delete it until the seal expires.\n" +
      "- A backup you've **never tried to restore** is only a hope.\n\n" +
      "And for equipment: **MTBF** is how long a machine usually runs before breaking; **MTTR** is how long it usually takes to fix.",
  },
  technical: [
    {
      heading: "Backup design: scope, retention and immutability",
      body:
        "- **Scope**: what gets backed up. Not just data files: also system configurations, applications, encryption keys, identity systems and the documentation needed to rebuild. The joint #StopRansomware Guide also recommends keeping **golden images** (preconfigured system templates) so machines can be rebuilt quickly. Anything out of scope is gone if it's lost.\n" +
        "- **Types**: a **full** backup copies everything; an **incremental** copies what changed since the last backup of any kind (small and fast, but a restore needs the full plus every incremental); a **differential** copies what changed since the last full (bigger each day, but a restore needs only the full plus the latest differential). A **snapshot** captures a point-in-time state, often on the same storage system.\n" +
        "- **Retention**: how long backups are kept. Long enough to recover from problems discovered late (attackers may be inside for weeks before ransomware runs) and to meet legal requirements, but not so long that old data becomes a liability (Day 28).\n" +
        "- **Immutability**: backups that can't be altered or deleted for a set period, even by administrators. This defeats ransomware that hunts for and destroys backups. The #StopRansomware Guide's related advice: **maintain offline, encrypted backups of critical data**, because ransomware tries to delete or encrypt any backup it can reach.\n" +
        "- **Offsite**: NIST SP 800-34 says to store backups offsite, weighing distance, accessibility, security, environment and cost.",
      deepDive:
        "A widely used rule of thumb is 3-2-1: three copies of data, on two different types of media, with one copy offsite. Many organizations now add an offline or immutable copy. Treat it as a memory aid for 'several copies, separated', not an official standard.",
    },
    {
      heading: "Proving recovery works: testing",
      body:
        "Backups fail silently: jobs skip files, media degrades, keys go missing. The #StopRansomware Guide says to regularly test the availability and integrity of backups; NIST says test in conditions as close to real operations as possible, document results in an after-action report, and feed lessons back into the plan.\n\n" +
        "The testing terms in objective 3.4:\n\n" +
        "- **Restoration testing**: actually restoring data or whole systems from backup and checking they work. Also measures how long a restore really takes, which tells you whether the RTO is achievable.\n" +
        "- **Simulation**: walking through or acting out a disaster scenario without touching production. Finds gaps in plans, contacts and decisions at low cost and risk. A discussion-based version is often called a tabletop exercise.\n" +
        "- **Parallel processing**: bringing up the recovery systems and running them **alongside** production, comparing results, while production keeps serving users. Proves the alternate site works without risking an outage.\n" +
        "- **Failover**: actually switching production to the standby system or alternate site. The most realistic test and the riskiest, so it's planned carefully and includes failing back.\n\n" +
        "Order of realism and risk: simulation, then restoration testing, then parallel processing, then failover.",
    },
    {
      heading: "Business continuity, disaster recovery and capacity planning",
      body:
        "- **Business continuity (BC)**: keeping the organization's essential functions going during and after a disruption. It covers people, premises, suppliers and processes, not just IT (for example: taking orders by phone while the website is down).\n" +
        "- **Disaster recovery (DR)**: the IT-focused part: restoring systems, data and infrastructure after a major disruption, often at an alternate site.\n" +
        "- Both start from a **business impact analysis (BIA)**, which NIST describes as determining critical processes, the resources they need, and recovery priorities.\n" +
        "- **Capacity planning**: making sure there are enough resources to meet demand, now, during growth, and during a disruption. It covers **people** (enough trained staff, including when some are unavailable), **technology** (compute, storage, network headroom, and enough capacity at the recovery site to actually carry the load) and **infrastructure** (space, power, cooling).",
    },
    {
      heading: "Recovery metrics: RTO, RPO, MTTR, MTBF",
      body:
        "- **Recovery time objective (RTO)**: the maximum time a system can be down before the impact is unacceptable. It looks **forward** from the failure. Drives the recovery strategy: a short RTO needs a hot site or automatic failover.\n" +
        "- **Recovery point objective (RPO)**: the point in time to which data must be recoverable: in effect, the maximum data loss measured in time. It looks **backward** from the failure. Drives backup frequency: an RPO of one hour means backups or replication at least hourly.\n" +
        "- NIST also defines **maximum tolerable downtime (MTD)**: the total outage the organization can accept. The RTO must normally be shorter than the MTD.\n" +
        "- **Mean time to repair (MTTR)**: the average time to fix a failed component and restore service. MTTR = total repair time ÷ number of failures. Lower is better.\n" +
        "- **Mean time between failures (MTBF)**: the average operating time between failures of a repairable system. MTBF = total uptime ÷ number of failures. Higher is better.\n\n" +
        "**Worked example**: over 1,000 hours a server fails 4 times and is down 20 hours in total.\n\n" +
        "1. Uptime = 1,000 − 20 = 980 hours.\n" +
        "2. MTBF = 980 ÷ 4 = **245 hours**.\n" +
        "3. MTTR = 20 ÷ 4 = **5 hours**.\n" +
        "4. Availability = MTBF ÷ (MTBF + MTTR) = 245 ÷ 250 = **98%**.\n\n" +
        "RTO and RPO are **targets** set by the business; MTTR and MTBF are **measurements** of what actually happens. If the measured MTTR is longer than the RTO, the plan doesn't work.",
    },
  ],
  visuals: [
    {
      component: "RecoveryTimeline",
      caption: "RPO/RTO timeline, an MTBF and MTTR calculator, then name the metric",
      teaches: "Shows how backup frequency sets worst-case data loss against the RPO and recovery duration sets downtime against the RTO, and calculates MTBF, MTTR and availability.",
    },
  ],
  realWorld: {
    heading: "Example: backups that existed but couldn't save the company time",
    body:
      "Pinecrest Timber (fictional) was hit by ransomware on a Friday night. It had nightly backups, so it expected to lose a day at most.\n\n" +
      "What went wrong:\n\n" +
      "1. The backup server was on the same network with the same admin credentials. The attackers deleted the last 30 days of backups before encrypting anything.\n" +
      "2. An older offsite copy existed, but nobody had ever restored from it. The first full restore took four days, against an RTO of eight hours.\n" +
      "3. The backups didn't include the identity server's configuration, so every system had to be re-joined by hand.\n\n" +
      "The fix: immutable and offline backup copies with separate credentials, scope extended to configurations and golden images, quarterly restoration tests timed against the RTO, and a yearly parallel test at the recovery site.",
  },
  examFocus: [
    "RTO = how long down (forward from failure); RPO = how much data lost (backward from failure).",
    "RPO drives backup frequency; RTO drives recovery strategy and site type.",
    "MTBF = uptime ÷ failures (higher is better); MTTR = repair time ÷ failures (lower is better).",
    "Immutable or offline backups defeat ransomware that deletes reachable backups.",
    "Restoration testing proves backups work; parallel processing tests the recovery site without interrupting production; failover actually switches over.",
    "Business continuity keeps the whole business running; disaster recovery restores IT.",
  ],
  confusions: [
    {
      a: "RTO",
      b: "RPO",
      distinction: "RTO is the target time to restore service; RPO is the maximum acceptable data loss, measured as time before the failure.",
    },
    {
      a: "MTTR",
      b: "MTBF",
      distinction: "MTTR is how long repairs take on average; MTBF is how long the system runs between failures on average.",
    },
    {
      a: "Incremental backup",
      b: "Differential backup",
      distinction: "Incremental copies changes since the last backup of any kind; differential copies changes since the last full backup.",
    },
    {
      a: "Parallel processing",
      b: "Failover",
      distinction: "Parallel runs recovery systems alongside production; failover actually moves production to them.",
    },
    {
      a: "Business continuity",
      b: "Disaster recovery",
      distinction: "Business continuity keeps essential business functions going; disaster recovery restores the IT systems they depend on.",
    },
  ],
  terminology: [
    { term: "Recovery time objective (RTO)", definition: "The maximum time a system can be down before the impact is unacceptable." },
    { term: "Recovery point objective (RPO)", definition: "The point in time to which data must be recoverable; the maximum tolerable data loss." },
    { term: "Mean time to repair (MTTR)", definition: "Average time to repair a failed component and restore service." },
    { term: "Mean time between failures (MTBF)", definition: "Average operating time between failures of a repairable system." },
    { term: "Immutable backup", definition: "A backup that cannot be changed or deleted for a set retention period." },
    { term: "Retention (backups)", definition: "How long backup copies are kept before being deleted." },
    { term: "Restoration testing", definition: "Restoring from backup to verify that data and systems can actually be recovered." },
    { term: "Parallel processing (testing)", definition: "Running recovery systems alongside production to verify them without an outage." },
    { term: "Failover", definition: "Switching operations to a standby system or alternate site." },
    { term: "Capacity planning", definition: "Ensuring enough people, technology and infrastructure to meet demand, including during a disruption." },
    { term: "Business impact analysis (BIA)", definition: "Analysis that identifies critical processes, their resource needs and recovery priorities." },
  ],
  memoryAids: [
    "RPO = Point in the Past (data). RTO = Time to Turn back on.",
    "MTBF: Between Failures, bigger is better. MTTR: To Repair, smaller is better.",
    "Untested backup = no backup.",
  ],
  checks: [
    { questionId: "q-3-4-013" },
    { questionId: "q-3-4-014" },
    { questionId: "q-3-4-015" },
    { questionId: "q-3-4-016" },
    { questionId: "q-3-4-017" },
    { questionId: "q-3-4-018" },
  ],
  summary: [
    "Back up everything needed to rebuild (scope), keep copies long enough (retention) and make at least one copy offline or immutable.",
    "Prove recovery with restoration tests, simulations, parallel processing and planned failovers; record results and fix the plan.",
    "Business continuity keeps the business running; disaster recovery restores IT; capacity planning ensures enough people, technology and infrastructure.",
    "RTO limits downtime and drives the recovery strategy; RPO limits data loss and drives backup frequency.",
    "MTBF and MTTR measure reliability and repair speed; availability = MTBF ÷ (MTBF + MTTR).",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-34r1", "cisa-stopransomware-guide"],
};
