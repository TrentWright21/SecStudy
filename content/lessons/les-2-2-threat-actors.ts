import type { Lesson } from "@/lib/content/schemas";

export const LES_2_2_THREAT_ACTORS: Lesson = {
  id: "les-2-2-threat-actors",
  examVersion: "SY0-801",
  objectiveIds: ["2.2"],
  subtopicIds: ["2.2.a", "2.2.b", "2.2.c"],
  title: "Threat actors and motivations",
  estimatedMinutes: 25,
  status: "authored",
  overview:
    "Domain 2 starts with the question every defender asks after an alert: who is likely behind this, and what do they want? " +
    "Knowing the actor tells you what they will try next, how hard they will try, and which controls matter most. " +
    "Objective 2.2 asks you to describe threat actors, their motivations and their attributes. On the exam that usually means reading a short scenario and naming the most likely actor or motive from the evidence.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think about who might break into a house, and why:\n\n" +
      "- A teenager who found a lock-picking video and wants to see if it works (**unskilled attacker**, **curiosity**).\n" +
      "- A professional burglary crew that studies the street for weeks and sells what it takes (**organized crime**, **financial**).\n" +
      "- A neighbor in a feud who throws paint on the wall to make a point (**hacktivist**-style, **ideological** or **revenge**).\n" +
      "- The cleaner who already has a key (**insider**), who might steal, or might simply leave the door unlocked by mistake (**accidental**).\n" +
      "- A rival business that wants your recipes (**competitor**, **intellectual property**).\n" +
      "- A foreign intelligence service that wants to listen to your phone calls for years without you noticing (**state-sponsored**, **espionage**).\n\n" +
      "Each one has different **resources**, **skill** and **patience**, and each starts either **outside** or **inside** the house. Those three attributes are what separate them.",
  },
  technical: [
    {
      heading: "The threat actors SY0-801 lists",
      body:
        "- **Unskilled attacker**: uses tools, scripts and exploits other people wrote, with little understanding of how they work. Low sophistication and resources, but noisy and numerous; often opportunistic.\n" +
        "- **Hacktivist**: attacks to promote a cause (political, social, ideological). Favors defacement, DDoS and leaking documents to embarrass a target. Wants attention, not money.\n" +
        "- **Organized crime / crime syndicate**: a business. Well funded, organized, often highly capable. Ransomware, extortion, fraud, data theft for resale. Motive is almost always **financial**.\n" +
        "- **State-sponsored (nation-state)**: backed by a government. The most resources and highest sophistication; patient, stealthy, long-term campaigns (often called advanced persistent threats, covered in 2.3). Motives: espionage, political influence, disruption of critical infrastructure, sometimes funding the state.\n" +
        "- **Terrorist**: aims to cause fear, disruption or harm in support of an ideology, for example by attacking infrastructure that affects public safety.\n" +
        "- **Competitor**: a rival organization seeking an advantage: stealing intellectual property, customer lists or bids, or disrupting the target's service.\n" +
        "- **Insider**: someone who has or had authorized access. CISA defines an insider as any person who \"has or had authorized access to or knowledge of an organization's resources\". Insiders already bypass the perimeter and know where the valuable data is.\n" +
        "- **Accidental / unintentional**: an insider who causes harm without meaning to: misconfiguring a storage bucket, emailing the wrong file, falling for phishing. CISA splits unintentional insiders into **negligence** (carelessness) and **accidental** (a mistake).",
      deepDive:
        "CISA also describes **collusive** insider threats (an insider working with an outside actor, for example selling credentials to a ransomware crew) and **third-party** threats (contractors and vendors with access who are not formal members of the organization). " +
        "On the exam, a contractor who misuses access is still treated as an insider threat because the access was authorized.",
    },
    {
      heading: "Motivations",
      body:
        "SY0-801 lists these motivations. Most actors have a typical motive, but the scenario evidence always wins:\n\n" +
        "- **Financial**: money directly (fraud, theft) or indirectly (selling data). Organized crime, some insiders.\n" +
        "- **Extortion**: forcing payment by threatening harm, for example ransomware or threatening to publish stolen data.\n" +
        "- **Intellectual property**: stealing designs, source code, research. Competitors and nation-states.\n" +
        "- **Espionage**: long-term covert intelligence gathering. Nation-states, sometimes competitors.\n" +
        "- **Influence** and **political**: shaping opinion, elections or policy. Nation-states and hacktivists.\n" +
        "- **Ideological** and **ethical**: acting on beliefs. Hacktivists; \"ethical\" also covers people who believe they are exposing wrongdoing.\n" +
        "- **Fear / chaos**: making people afraid or causing disorder, for example by disrupting services the public relies on. Terrorists, some nation-states, some hacktivists.\n" +
        "- **Notoriety**: fame and bragging rights. Unskilled attackers, some hacktivist groups.\n" +
        "- **Revenge**: getting back at an organization, very often a disgruntled current or former employee.\n" +
        "- **General curiosity**: \"I wanted to see if it would work.\" Unskilled attackers.\n\n" +
        "Watch the evidence: a ransom note means extortion; a defaced homepage with a slogan means ideology; silent theft over months means espionage.",
    },
    {
      heading: "Attributes: internal/external, resources, sophistication",
      body:
        "SY0-801 compares actors on three attributes:\n\n" +
        "- **Internal vs external**: does the actor start with authorized access? Insiders and accidental insiders are internal; everyone else starts outside (unless they collude with or impersonate an insider).\n" +
        "- **Resources / funding**: time, money, staff and tooling. Lowest for unskilled attackers; high for organized crime; highest for nation-states.\n" +
        "- **Level of sophistication / capability**: from running a downloaded script to writing custom malware and zero-day exploits.\n\n" +
        "These map to how NIST risk assessment rates adversaries: SP 800-30 Rev. 1 uses an adversary's **capability**, **intent** and **targeting** as the basis for judging how likely an adversarial threat event is. " +
        "A highly capable actor with no interest in you is a lower likelihood than a moderately capable one that has already targeted your sector.",
      deepDive:
        "NIST's glossary also defines a threat source more broadly than a person: NISTIR 8286 describes it as \"a malicious person with harmful intent or an unintended or unavoidable situation\", including natural disasters, technical failures and human error. " +
        "That is why risk registers (Domain 5) include floods and hardware failures alongside attackers.",
    },
  ],
  visuals: [
    {
      component: "ThreatActorProfiler",
      caption: "Match incident evidence to the likely actor, then the motive",
      teaches: "Practises the exam skill of reading a scenario's clues (tools used, demands made, patience, access) and naming the most likely threat actor and motivation.",
    },
  ],
  realWorld: {
    heading: "Example: three incidents at a fictional water utility",
    body:
      "Riverbend Water (fictional) has three incidents in one quarter:\n\n" +
      "1. Its public website is replaced with a protest banner about a new dam project, and a group posts about it on social media. **Hacktivist, ideological/political.** Fix: patch the web CMS, add DDoS protection, monitor for further leaks.\n" +
      "2. Investigators find a remote access tool that has quietly collected engineering diagrams of the treatment plants for 14 months, using custom malware not seen elsewhere. **State-sponsored, espionage**, high resources and sophistication. Fix: full incident response, threat hunting, segmentation of the operational network, report to the national authority.\n" +
      "3. A billing clerk who was passed over for promotion exports the customer list before resigning. **Insider, revenge (possibly financial)**, internal with authorized access. Fix: data loss prevention, least privilege, offboarding that removes access promptly, monitoring of bulk exports.\n\n" +
      "Same organization, three very different actors, and three different priorities for defense.",
  },
  examFocus: [
    "Read the clues: custom tools, patience and huge resources point to a nation-state; ransom notes point to organized crime; slogans and leaks point to hacktivists; borrowed tools and noise point to unskilled attackers.",
    "An insider has, or had, authorized access. A former employee using credentials that were never disabled is still an insider threat.",
    "Accidental insiders cause real incidents without malice. Training and guardrails (not punishment alone) are the usual answer.",
    "Know the three attributes: internal/external, resources/funding, sophistication/capability.",
    "Extortion and financial are related but distinct: extortion forces payment through a threat; financial gain can come from quietly selling data.",
    "Competitors want intellectual property or advantage; nation-states want espionage, influence or disruption.",
  ],
  confusions: [
    {
      a: "Hacktivist",
      b: "Terrorist",
      distinction: "Both act on ideology, but hacktivists aim to embarrass or pressure (defacement, leaks, DDoS), while terrorists aim to cause fear or physical harm.",
    },
    {
      a: "Organized crime",
      b: "Nation-state",
      distinction: "Both are skilled and well funded. Organized crime wants money and moves fast; nation-states want intelligence or influence and stay hidden for long periods.",
    },
    {
      a: "Malicious insider",
      b: "Accidental insider",
      distinction: "Both have authorized access. The malicious insider intends harm (revenge, money); the accidental one causes harm through a mistake or carelessness.",
    },
    {
      a: "Unskilled attacker",
      b: "Hacktivist",
      distinction: "Skill level vs motive: an unskilled attacker is defined by low capability (and often curiosity or notoriety); a hacktivist is defined by a cause, and may be skilled or not.",
    },
  ],
  terminology: [
    { term: "Threat actor", definition: "The person or group responsible for a threat event; also called a threat agent or (in NIST terms) an adversarial threat source." },
    { term: "Insider", definition: "Any person who has or had authorized access to or knowledge of an organization's resources (CISA)." },
    { term: "Unskilled attacker", definition: "An attacker who relies on tools and exploits written by others, with limited understanding or resources." },
    { term: "Hacktivist", definition: "An attacker motivated by a political, social or ideological cause." },
    { term: "Organized crime", definition: "A structured criminal group that attacks for financial gain, for example through ransomware or fraud." },
    { term: "State-sponsored actor", definition: "An attacker backed by a government, with high resources and sophistication, often pursuing espionage or disruption." },
    { term: "Collusive insider threat", definition: "One or more insiders working with an external threat actor to compromise an organization (CISA)." },
    { term: "Third-party threat", definition: "Risk from contractors or vendors who have access but are not formal members of the organization (CISA)." },
  ],
  memoryAids: [
    "Who, why, how much: name the actor, the motive, and their resources.",
    "Money = crime. Message = hacktivist. Months of silence = nation-state. Mistake = accidental insider.",
    "Inside means access, not location: a remote contractor with a VPN account is an insider.",
  ],
  checks: [
    { questionId: "q-2-2-001" },
    { questionId: "q-2-2-002" },
    { questionId: "q-2-2-003" },
    { questionId: "q-2-2-004" },
    { questionId: "q-2-2-005" },
    { questionId: "q-2-2-006" },
  ],
  summary: [
    "SY0-801 actors: unskilled attacker, hacktivist, organized crime, state-sponsored, terrorist, competitor, insider, accidental/unintentional.",
    "Motivations range from financial and extortion to espionage, ideology, revenge, notoriety and curiosity; the scenario's evidence decides.",
    "Compare actors by internal/external, resources/funding and sophistication/capability.",
    "Insiders have or had authorized access; they can be malicious, negligent or accidental, and can collude with outsiders.",
    "Risk assessment weighs an adversary's capability, intent and targeting to judge likelihood.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "cisa-insider-threats", "nist-glossary-threat-source", "nist-sp800-30r1"],
};
