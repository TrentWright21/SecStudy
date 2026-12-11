import type { Lesson } from "@/lib/content/schemas";

export const LES_4_3_VULN_PRIORITIZATION: Lesson = {
  id: "les-4-3-vuln-prioritization",
  examVersion: "SY0-801",
  objectiveIds: ["4.3"],
  subtopicIds: ["4.3.b", "4.3.c"],
  title: "Prioritizing, fixing and reporting vulnerabilities",
  estimatedMinutes: 35,
  status: "authored",
  overview:
    "Day 35 was about finding vulnerabilities. A real scan finds hundreds, and no team can fix them all at once, so the skill the exam tests is deciding what comes first and proving it was fixed. " +
    "Today covers the rest of objective 4.3: severity assessment, reviewing a penetration test report, remediation, verification, and reporting, both inside the organization and with outsiders through bug bounty programs and responsible disclosure policies.",
  foundation: {
    heading: "The plain-English version",
    body:
      "A building inspector hands you a list of 200 defects. You don't start at the top and work down:\n\n" +
      "- **How bad is it?** A gas leak beats a cracked tile. That's severity.\n" +
      "- **Is someone already taking advantage of it?** If burglars are using a broken window this week, it jumps the queue.\n" +
      "- **Where is it?** A broken lock on the front door matters more than one on a shed behind a locked gate.\n" +
      "- **What does it protect?** The nursery comes before the store room.\n" +
      "- **Is something else already covering it?** A boarded-up window is less urgent than an open one, but you still have to replace the glass.\n\n" +
      "Then you fix things, and you **check that the fix worked** instead of taking the builder's word for it. Finally you **report**: the owner hears what's fixed and what isn't, and if a passer-by spots a problem, there's a clear and safe way for them to tell you.",
  },
  technical: [
    {
      heading: "Severity assessment: the score is not the priority",
      body:
        "Day 13 covered **CVSS**, which scores how severe a vulnerability is in general, on a 0 to 10 scale. It's the usual starting point, but a base score knows nothing about your environment. Priority comes from combining it with context:\n\n" +
        "- **Exploitation**: is it being used in real attacks? CISA's **KEV** catalog lists vulnerabilities with reliable evidence of active exploitation. FIRST's **EPSS** is a model that estimates the probability, from 0 to 1, that a published CVE will be exploited in the wild in the next 30 days.\n" +
        "- **Exposure**: can an attacker reach it? Internet-facing beats internal, which beats isolated.\n" +
        "- **Asset criticality**: what does the system do and hold? This comes straight from the owner and classification recorded in the inventory (Day 35).\n" +
        "- **Compensating controls**: is something already blocking the attack path, such as a firewall rule or a disabled feature?\n" +
        "- **Risk tolerance**: how much risk the organization has decided it will carry, and for how long.\n\n" +
        "The classic exam scenario: a 9.8 on an isolated lab machine against a 7.2 that is being actively exploited on a domain controller. Fix the 7.2 first.\n\n" +
        "Some organizations use a published decision model instead of scores. CISA's **SSVC** sorts each vulnerability into one of four decisions: **Track**, a second Track level flagged for closer monitoring (both mean remediate within standard update timelines), **Attend** (sooner than standard, with supervisor attention) and **Act** (as soon as possible, with leadership attention).",
      deepDive:
        "Three numbers answer three different questions. CVSS: how bad is it if exploited? EPSS: how likely is it to be exploited soon? KEV: has it already been exploited? A vulnerability can be critical by CVSS and still very unlikely to be attacked, or moderate by CVSS and under attack today. CVSS v4.0 has its own Environmental metric group for adjusting a score to your environment (Day 13), which is the same idea expressed inside the scoring system.",
    },
    {
      heading: "Reviewing a penetration test report",
      body:
        "NIST SP 800-115 defines **penetration testing** as security testing in which assessors mimic real-world attacks to identify methods for circumventing the security features of a system. It runs in phases: **planning** (rules are identified, management approval is finalized and documented, goals are set), **discovery** (information gathering, scanning and vulnerability analysis), **attack** (attempting to exploit what was found, which verifies that potential vulnerabilities are real) and **reporting**.\n\n" +
        "A scan says 'this might be vulnerable'. A penetration test says 'we got in, and here is how'. That changes how you read the report:\n\n" +
        "- **Check the scope and rules first.** What was tested, what was off limits, and when? A clean result says nothing about systems that were out of scope.\n" +
        "- **Findings are confirmed.** Each should come with evidence, the affected systems, a severity rating and a recommended fix. There are few false positives to argue about.\n" +
        "- **Look for chains.** Testers combine weaknesses. Three 'medium' findings (a default password, a flat network, an over-privileged service account) can add up to full control of the environment. Prioritize the link that breaks the chain most cheaply.\n" +
        "- **Feed it into the normal process.** Every finding gets an owner and a due date, like a scan finding, and gets retested once fixed.\n\n" +
        "Limits to remember: a penetration test is a snapshot of one period, it's labor-intensive, and SP 800-115 warns that systems may be damaged or made inoperable during testing, which is why it needs careful planning and approval.",
      deepDive:
        "Penetration test types (known, partially known and unknown environment) and reconnaissance are covered in Domain 5 with audits and assessments. For 4.3 the exam's interest is what you do with the report when it lands on your desk: validate the scope, rank the findings in context, assign owners, and verify the fixes.",
    },
    {
      heading: "Remediation: four responses",
      body:
        "NIST SP 800-40r4 lists four ways to respond to the risk from a software vulnerability:\n\n" +
        "- **Mitigate**: reduce the risk by eliminating the vulnerability or limiting its use. **Patching** is the main method; others are disabling the vulnerable feature, or isolating the asset with firewalls and network segmentation.\n" +
        "- **Accept**: keep the risk as it is, relying on existing controls or judging the impact low enough.\n" +
        "- **Transfer**: share some of the consequences with another party, for example through cybersecurity insurance, or by moving to a service where the provider does the patching.\n" +
        "- **Avoid**: remove the attack surface entirely, for example by uninstalling the vulnerable software or decommissioning the asset.\n\n" +
        "Patching itself has more than one speed. **Routine patching** follows a regular cycle with phased rollouts, starting with a small group of machines to catch problems early. **Emergency patching** uses the same approach on a much faster schedule when a vulnerability is being exploited. An **emergency mitigation** is a temporary measure applied before a patch exists, and should be replaced by the permanent fix. **Unpatchable assets**, such as unsupported or fragile legacy systems, need long-term mitigations like isolation, reviewed periodically.\n\n" +
        "When a fix can't be applied in time, the organization grants an **exception**: a documented, approved decision to delay or not remediate, owned by someone with the authority to accept the risk, with a **compensating control** in place and an expiry date. An exception without an end date is just an unpatched system.",
      deepDive:
        "Patches go through change management (Day 6): confirm the patch's authenticity and integrity, test it, schedule it, and have a backout plan. SP 800-40r4's point is that patching should be planned as preventive maintenance and a cost of doing business, not treated as an interruption each time.",
    },
    {
      heading: "Verification: prove the fix worked",
      body:
        "A ticket marked 'done' is a claim. Verification is the evidence. SP 800-40r4 says a patch's deployment can be verified to ensure that it has been installed successfully and taken effect, and then monitored so it isn't later removed or rolled back.\n\n" +
        "- **Rescan**: run the same scan again, ideally credentialed, and confirm the finding is gone. This is the standard check.\n" +
        "- **Retest**: for penetration test findings, the testers repeat the attack and confirm it now fails.\n" +
        "- **Audit**: review records and samples to confirm the process is being followed: patches applied within policy deadlines, exceptions approved and still valid.\n\n" +
        "Common ways a 'fixed' finding isn't: the patch was installed but the service was never restarted, it reached most servers but not all, the system was later rebuilt from an old image, or only a workaround was applied. Close a finding only when the evidence says it's gone.",
    },
    {
      heading: "Reporting: inside and outside",
      body:
        "**Internal reporting** gets the right information to the people who can act:\n\n" +
        "- **System owners**: their open findings, the priority and the due date.\n" +
        "- **Management**: trends rather than lists. How many critical findings are open, how long fixes take, what is overdue, and which risks have been accepted.\n" +
        "- **Auditors and regulators**: evidence that the process works.\n\n" +
        "**External reporting** covers people outside the organization who find flaws in your systems, and flaws you find in someone else's:\n\n" +
        "- A **responsible disclosure policy** (also called a vulnerability disclosure policy) tells outsiders how to report a flaw safely. CISA's directive for US federal agencies shows what one contains: which systems are in scope, which kinds of testing are allowed, how to submit a report, a commitment not to pursue legal action against good-faith research, and when the reporter can expect a reply. Without one, a well-meaning finder may stay silent or publish instead.\n" +
        "- A **bug bounty program** is similar but pays rewards for valid findings, usually scaled by severity and limited to a defined scope. A disclosure policy doesn't have to pay anything.\n" +
        "- **Coordinated disclosure**: the finder reports privately, the vendor develops a fix, and details are published once users can protect themselves. CISA's process aims for the vendor, the reporter and CISA to disclose at the same time. If a vendor is unresponsive, CISA may disclose as early as 45 days after first trying to make contact.",
      deepDive:
        "The opposite of responsible disclosure is full disclosure: publishing the details immediately, before a fix exists. It maximizes pressure on the vendor and also hands attackers a head start. A reasonable deadline is the compromise: enough time to fix, not enough to ignore the report indefinitely.",
    },
  ],
  visuals: [
    {
      component: "PriorityLab",
      caption: "Prioritize ten vulnerabilities for a fictional retailer, then sort six reports by channel",
      teaches: "Shows how exploitation, exposure, asset value and compensating controls reorder a list sorted by CVSS, with a point-by-point breakdown for every finding, and separates internal reporting, bug bounties and responsible disclosure.",
    },
  ],
  realWorld: {
    heading: "Example: 412 findings and one small team",
    body:
      "Lakeside Outfitters (fictional) gets its monthly scan: 412 findings, 31 of them critical or high. Two engineers handle patching.\n\n" +
      "1. **Filter by exploitation.** Four of the findings are in CISA's KEV catalog. One is on the VPN gateway, which faces the internet and gives remote access to everything. It goes through emergency change approval and is patched that night.\n" +
      "2. **Add exposure and asset value.** A 9.8 on a test server with no route to production waits for the normal cycle. A 7.2 privilege escalation on the domain controller, also in KEV, does not.\n" +
      "3. **Use what's already in place.** The file server has an exploited flaw, but a firewall rule blocks the vulnerable port from user networks. It moves to this month's cycle instead of tonight.\n" +
      "4. **Handle what can't be fixed.** The warehouse label printers can't take the update until the vendor ships new firmware. The operations manager signs a 90-day exception, and the printers move to their own network segment as a compensating control.\n" +
      "5. **Verify.** A credentialed rescan the following week shows the VPN and domain controller findings gone, and two laptops that missed the browser update because they were switched off.\n" +
      "6. **Report.** Owners get their lists. Leadership gets one page: critical findings open, median days to fix, overdue items, and the one accepted risk with its expiry date.\n\n" +
      "The same month, a customer emails support about a flaw in the online store. Nobody knows who should handle it, and it sits for nine days. The fix for that isn't technical either: Lakeside publishes a disclosure policy with a security contact address and a promised response time.",
  },
  examFocus: [
    "CVSS measures technical severity. Priority adds exploitation (KEV, EPSS), exposure, asset criticality and compensating controls.",
    "Actively exploited on a critical or exposed system beats a higher score on an isolated one.",
    "A penetration test exploits weaknesses and proves impact; a vulnerability scan only identifies them. Check a report's scope before trusting what it didn't find.",
    "Can't patch? Look for the answer with a compensating control (often segmentation) and a documented, time-limited exception.",
    "'Verify the fix' or 'validate remediation' almost always means rescan.",
    "Bug bounty pays outside researchers. A responsible disclosure policy tells them how to report safely and doesn't require payment.",
    "Risk responses: mitigate (fix or reduce), accept, transfer (insurance), avoid (remove the thing).",
  ],
  confusions: [
    { a: "CVSS", b: "EPSS", distinction: "CVSS: how severe the vulnerability is if exploited (0 to 10). EPSS: how likely it is to be exploited in the next 30 days (probability 0 to 1)." },
    { a: "Vulnerability scan", b: "Penetration test", distinction: "A scan identifies possible weaknesses automatically. A penetration test has people exploit them to prove what an attacker could really do." },
    { a: "Bug bounty", b: "Responsible disclosure policy", distinction: "Both invite outside reports. A bounty pays rewards; a disclosure policy sets the rules and safe harbor without promising payment." },
    { a: "Compensating control", b: "Exception", distinction: "The exception is the approved decision not to fix yet. The compensating control is the alternative protection that makes that decision tolerable." },
    { a: "Emergency mitigation", b: "Patch", distinction: "A mitigation reduces the risk temporarily, often before a patch exists. The patch is the permanent fix and should replace it." },
    { a: "Rescan", b: "Audit", distinction: "A rescan checks that a specific finding is technically gone. An audit checks that the remediation process and its records are sound." },
    { a: "Risk transfer", b: "Risk avoidance", distinction: "Transfer shares the consequences with another party, such as an insurer. Avoidance removes the vulnerable thing so the risk no longer exists." },
  ],
  terminology: [
    { term: "Severity assessment", definition: "Judging how serious a vulnerability is for your organization, combining its score with exploitation, exposure and asset value." },
    { term: "EPSS", definition: "Exploit Prediction Scoring System: an estimate of the probability that a CVE will be exploited in the wild within 30 days." },
    { term: "SSVC", definition: "Stakeholder-Specific Vulnerability Categorization: a decision model with outcomes Track, Track*, Attend and Act." },
    { term: "Penetration test", definition: "Authorized testing in which assessors mimic real attacks to find ways around a system's security features." },
    { term: "Remediation", definition: "Removing a vulnerability, usually by patching, reconfiguring or replacing the affected component." },
    { term: "Exception", definition: "A documented, approved, time-limited decision to delay or forgo remediation, with compensating controls." },
    { term: "Rescan", definition: "Repeating the scan after remediation to confirm the finding is gone." },
    { term: "Bug bounty program", definition: "A program that pays outside researchers for valid vulnerability reports within a defined scope." },
    { term: "Responsible disclosure policy", definition: "Published rules for how outsiders may test and report vulnerabilities, with a commitment not to pursue good-faith reporters." },
    { term: "Coordinated disclosure", definition: "Finder and vendor agree to publish details only once a fix or mitigation is available." },
  ],
  memoryAids: [
    "CVSS = how bad. EPSS = how likely. KEV = already happening.",
    "Priority = severity + exploited + exposed + important, minus what's already protecting it.",
    "Four risk responses: MATA. Mitigate, Accept, Transfer, Avoid.",
    "Fixed isn't fixed until the rescan says so.",
    "Bounty = bucks. Disclosure policy = directions.",
  ],
  checks: [
    { questionId: "q-4-3-007" },
    { questionId: "q-4-3-008" },
    { questionId: "q-4-3-009" },
    { questionId: "q-4-3-010" },
    { questionId: "q-4-3-011" },
    { questionId: "q-4-3-012" },
  ],
  summary: [
    "CVSS is the starting point for severity; exploitation, exposure, asset criticality and compensating controls decide the order of work.",
    "A penetration test report contains confirmed, exploited findings and attack chains; read its scope first and track its findings like any others.",
    "Respond by mitigating (usually patching), accepting, transferring or avoiding the risk. Exceptions are documented, approved and time-limited.",
    "Verify every fix with a rescan or retest; audit the process.",
    "Report internally to owners and management; give outsiders a responsible disclosure policy, and optionally a bug bounty.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "first-cvss-v31", "cisa-kev", "first-epss", "cisa-ssvc", "nist-sp800-115", "nist-sp800-40r4", "cisa-bod-20-01", "cisa-cvd-process"],
};
