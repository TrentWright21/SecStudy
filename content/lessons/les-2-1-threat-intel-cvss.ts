import type { Lesson } from "@/lib/content/schemas";

export const LES_2_1_THREAT_INTEL_CVSS: Lesson = {
  id: "les-2-1-threat-intel-cvss",
  examVersion: "SY0-801",
  objectiveIds: ["2.1"],
  subtopicIds: ["2.1.a", "2.1.b"],
  title: "Threat intelligence, CVE and CVSS",
  estimatedMinutes: 30,
  status: "authored",
  overview:
    "Yesterday was about who attacks. Today is about how defenders learn what is coming and decide what to fix first. " +
    "Threat intelligence tells you which threats are active and likely; CVE gives every publicly known vulnerability a shared name; CVSS rates how severe it is. " +
    "Prioritization combines them with your own context, because no team can patch everything at once. Objective 2.1 asks you to explain these characteristics of threats and vulnerabilities.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think of a city's fire service:\n\n" +
      "- **Threat intelligence** is the weather report and the news: a heatwave is coming, and three warehouses in the next town burned last week. It tells you what is **likely**.\n" +
      "- A **CVE** is the official name for a specific known hazard, like \"model X space heater, faulty thermostat\", so every fire station means the same thing when they say it.\n" +
      "- **CVSS** is the hazard's danger rating: how easy it is to set off and how much damage it could do. It describes the hazard in general, not your building.\n" +
      "- **Prioritization** is deciding which buildings to inspect first: the ones with the faulty heater, near the dry forest, full of people, where fires are already happening.\n\n" +
      "A high danger rating on a heater stored in an empty, fireproof shed may matter less than a medium one in a crowded school.",
  },
  technical: [
    {
      heading: "Threats: likelihood, impact, feeds and sources",
      body:
        "Risk depends on **likelihood** (how probable it is that a threat acts on a weakness) and **impact** (how bad the result is). Threat intelligence improves both estimates.\n\n" +
        "**Intelligence sources** you should be able to name:\n\n" +
        "- **Open-source intelligence (OSINT)**: public information: vendor advisories, security blogs, researcher posts, public vulnerability databases, news, social media.\n" +
        "- **Government and industry sharing**: national agencies such as CISA publish alerts and the Known Exploited Vulnerabilities catalog; Information Sharing and Analysis Centers (ISACs) share intelligence within a sector.\n" +
        "- **Commercial / proprietary**: paid feeds and vendor research teams, often with curated indicators and analysis.\n" +
        "- **Internal**: your own logs, incidents, SIEM alerts and honeypots. Often the most relevant because it is about you.\n" +
        "- **Dark web monitoring**: watching criminal forums and marketplaces for leaked credentials, planned attacks or sale of your data.\n\n" +
        "**Threat feeds** deliver intelligence continuously, often as machine-readable indicators (IP addresses, domains, file hashes) that tools such as a SIEM or firewall can act on. " +
        "NIST SP 800-150 describes the content of shared threat information: indicators of compromise; tactics, techniques and procedures (TTPs); suggested actions to detect, contain or prevent attacks; and findings from incident analysis.",
      deepDive:
        "Indicators go stale fast: attackers change IP addresses and domains in hours. TTPs (how an actor operates) change slowly, so intelligence about behavior is usually more durable than a list of bad IPs.",
    },
    {
      heading: "The threat intelligence life cycle",
      body:
        "Intelligence is produced in a repeating cycle, commonly described in these phases:\n\n" +
        "1. **Requirements / planning**: what decisions does the organization need intelligence for? (\"Are ransomware groups targeting manufacturers like us?\")\n" +
        "2. **Collection**: gather data from the sources above.\n" +
        "3. **Processing**: normalize, de-duplicate, translate and structure the data.\n" +
        "4. **Analysis**: turn data into judgments: relevance, confidence, likely next steps.\n" +
        "5. **Dissemination**: deliver it in the right form to the right audience (indicators to the SOC tools, a one-page brief to executives).\n" +
        "6. **Feedback**: consumers say what was useful, which refines the next round of requirements.\n\n" +
        "A raw feed that nobody analyzes or acts on is data, not intelligence.",
    },
    {
      heading: "Vulnerabilities: CVE, types and CVSS",
      body:
        "**CVE (Common Vulnerabilities and Exposures)** is the program that names publicly disclosed vulnerabilities. A **CVE ID** (written CVE-year-number) is a unique identifier; the **CVE Record** holds the description and references. " +
        "IDs are assigned by **CVE Numbering Authorities (CNAs)**, organizations such as vendors and researchers, each covering a defined scope. A CVE identifies a vulnerability; it does not score it.\n\n" +
        "**Vulnerability types** you will meet across Domain 2 include memory issues (buffer overflow), injection (SQL injection, command injection), cross-site scripting, misconfiguration, weak or default credentials, outdated or unsupported software, race conditions and zero-days (unknown to the vendor, so no patch yet).\n\n" +
        "**CVSS (Common Vulnerability Scoring System)**, maintained by FIRST, rates technical severity from 0.0 to 10.0. The **base** metrics describe the vulnerability itself:\n\n" +
        "- **Exploitability**: Attack Vector (Network, Adjacent, Local, Physical), Attack Complexity, Privileges Required, User Interaction.\n" +
        "- **Scope** (v3.1): whether impact reaches beyond the vulnerable component.\n" +
        "- **Impact**: Confidentiality, Integrity, Availability (High, Low, None).\n\n" +
        "The ratings are **None 0.0, Low 0.1-3.9, Medium 4.0-6.9, High 7.0-8.9, Critical 9.0-10.0**. A vector string records the choices, for example `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H` (9.8 Critical).",
      deepDive:
        "CVSS v4.0 has four metric groups: Base, Threat, Environmental and Supplemental. It adds Attack Requirements (AT) and splits impact into the vulnerable system (VC/VI/VA) and subsequent systems (SC/SI/SA) instead of Scope. " +
        "Scores are labeled by which groups were used: CVSS-B (base only), CVSS-BT, CVSS-BE and CVSS-BTE. v4.0 calculates scores from MacroVector lookup tables rather than a single formula, so the exercise below uses v3.1, whose equations are short enough to compute and inspect.",
    },
    {
      heading: "Prioritization",
      body:
        "A CVSS base score is **not** a risk score for your organization. Prioritize by combining:\n\n" +
        "- **Severity** (CVSS base score).\n" +
        "- **Exploitation in the wild**: CISA's Known Exploited Vulnerabilities (KEV) catalog lists vulnerabilities with a CVE ID, reliable evidence of active exploitation and a clear remediation action. CISA recommends using it as an input to prioritization; US federal civilian agencies must remediate listed items under BOD 22-01.\n" +
        "- **Exposure**: is the system internet-facing or isolated?\n" +
        "- **Asset value**: does it hold sensitive data or support critical services?\n" +
        "- **Compensating controls**: is a WAF, segmentation or disabled feature already reducing the risk?\n\n" +
        "A 7.5 on an internet-facing payment server that is in KEV beats a 9.8 on an isolated lab machine.",
    },
  ],
  visuals: [
    {
      component: "CvssBuilder",
      caption: "Build a CVSS v3.1 vector and watch the score change",
      teaches: "Shows how each base metric moves the score, and practises turning a vulnerability description into a vector: who can reach it, what they need, and where the impact lands.",
    },
  ],
  realWorld: {
    heading: "Example: Monday morning at a fictional logistics company",
    body:
      "Copperline Freight (fictional) has 1,400 open vulnerabilities after a scan. The security lead works through them:\n\n" +
      "1. The sector ISAC warns that a ransomware group is exploiting a VPN appliance flaw against logistics firms. Copperline runs that appliance, and the CVE is in CISA's KEV catalog. **Fix today**, even though its CVSS is 8.1, not the highest on the list.\n" +
      "2. A 9.8 Critical in a library used only by an offline test server comes next week; the server is segmented and holds no real data.\n" +
      "3. Dozens of Medium findings on internal workstations go into the monthly patch cycle.\n\n" +
      "The scanner's severity ranking was the starting point; intelligence and context changed the order.",
  },
  examFocus: [
    "Know the CVSS severity bands: Low 0.1-3.9, Medium 4.0-6.9, High 7.0-8.9, Critical 9.0-10.0.",
    "CVE names a vulnerability; CVSS scores its severity. Don't swap them.",
    "Attack Vector Network is the most exploitable; Physical the least. User Interaction Required lowers the score.",
    "Prioritization uses more than CVSS: active exploitation (KEV), exposure, asset value and compensating controls.",
    "OSINT is public; proprietary feeds are paid; ISACs share within an industry; internal sources are your own telemetry.",
    "The intelligence life cycle ends in feedback, which feeds new requirements.",
  ],
  confusions: [
    {
      a: "CVE",
      b: "CVSS",
      distinction: "CVE is an identifier and record for a specific public vulnerability. CVSS is a scoring system that rates severity.",
    },
    {
      a: "CVSS base score",
      b: "Organizational risk",
      distinction: "The base score describes the vulnerability in general. Risk also depends on likelihood in your environment, exposure, asset value and existing controls.",
    },
    {
      a: "Indicator of compromise",
      b: "TTP",
      distinction: "An IoC is a specific artifact (hash, IP, domain) that changes quickly. A TTP describes how an actor operates and changes slowly.",
    },
    {
      a: "OSINT",
      b: "Proprietary intelligence",
      distinction: "OSINT comes from publicly available sources. Proprietary intelligence comes from paid or closed sources such as commercial feeds.",
    },
  ],
  terminology: [
    { term: "Threat feed", definition: "A continuous, often machine-readable stream of threat data such as malicious IPs, domains and file hashes." },
    { term: "OSINT", definition: "Open-source intelligence: information collected from publicly available sources." },
    { term: "ISAC", definition: "Information Sharing and Analysis Center: a sector-based organization through which members share threat intelligence." },
    { term: "CVE ID", definition: "A unique identifier assigned by the CVE Program to a publicly disclosed vulnerability." },
    { term: "CVE Numbering Authority (CNA)", definition: "An organization authorized to assign CVE IDs to vulnerabilities within its scope." },
    { term: "CVSS", definition: "Common Vulnerability Scoring System: FIRST's standard for rating vulnerability severity from 0.0 to 10.0." },
    { term: "KEV catalog", definition: "CISA's list of vulnerabilities with evidence of active exploitation in the wild, used to prioritize remediation." },
    { term: "Zero-day", definition: "A vulnerability unknown to the vendor or without an available patch, so defenders have had zero days to fix it." },
  ],
  memoryAids: [
    "CVE = the name. CVSS = the score. KEV = it's being exploited now.",
    "Severity bands 4-7-9: below 4 Low, 4 Medium, 7 High, 9 Critical.",
    "Intelligence cycle: Plan, Collect, Process, Analyze, Share, Feedback.",
  ],
  checks: [
    { questionId: "q-2-1-001" },
    { questionId: "q-2-1-002" },
    { questionId: "q-2-1-003" },
    { questionId: "q-2-1-004" },
    { questionId: "q-2-1-005" },
    { questionId: "q-2-1-006" },
  ],
  summary: [
    "Threat intelligence improves estimates of likelihood and impact; sources include OSINT, government and ISACs, commercial feeds, internal telemetry and dark web monitoring.",
    "Intelligence is produced in a life cycle from requirements to feedback.",
    "CVE gives public vulnerabilities shared identifiers, assigned by CNAs.",
    "CVSS rates technical severity from 0.0 to 10.0 using exploitability and impact metrics; bands are Low, Medium, High, Critical.",
    "Prioritize with severity plus active exploitation (KEV), exposure, asset value and compensating controls.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "first-cvss-v31", "first-cvss-v40", "cisa-kev", "cve-terminology", "nist-sp800-150"],
};
