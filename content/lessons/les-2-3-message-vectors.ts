import type { Lesson } from "@/lib/content/schemas";

export const LES_2_3_MESSAGE_VECTORS: Lesson = {
  id: "les-2-3-message-vectors",
  examVersion: "SY0-801",
  objectiveIds: ["2.3"],
  subtopicIds: ["2.3.a", "2.3.b", "2.3.c", "2.3.d"],
  title: "Threat vectors: messages, images and attachments",
  estimatedMinutes: 30,
  status: "authored",
  overview:
    "A threat vector is the path an attacker uses to reach a target. Objective 2.3 lists many of them; today covers the ones that arrive in someone's hands: " +
    "messages (email, SMS, RCS, instant messaging, collaboration tools), images (QR codes, embedded content, CAPTCHA) and attachments (macros, RTF, PDF). " +
    "We start with the actor most associated with patient, multi-vector campaigns: the advanced persistent threat. Days 15 and 16 cover the technical, physical and signal vectors.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Imagine a con artist trying to get into an office building. They can phone reception, slip a note under the door, hand someone a flyer with a link, or mail a parcel that someone opens inside. " +
      "Each is a different **vector**, a way in. The con artist doesn't need to break a lock if someone holds the door.\n\n" +
      "Messages are the most common way in because they reach people directly, and people can be rushed, flattered or frightened into acting. " +
      "The tell-tale signs are the same across every channel: an unexpected sender, urgency, a request to do something unusual (sign in, pay, open, enable), and a route that bypasses the normal process.",
  },
  technical: [
    {
      heading: "Advanced persistent threat (APT)",
      body:
        "NIST defines an advanced persistent threat (citing SP 800-39) as \"an adversary with sophisticated levels of expertise and significant resources\" that uses multiple attack vectors (cyber, physical and deception) to establish and extend footholds in an organization, " +
        "in order to exfiltrate information or undermine its mission, and that pursues its objectives repeatedly over a long period while adapting to defenders.\n\n" +
        "- **Advanced**: custom tools, zero-days, careful tradecraft.\n" +
        "- **Persistent**: stays inside for months or years, re-entering if removed.\n" +
        "- **Threat**: organized, funded and directed, most often state-sponsored (Day 12).\n\n" +
        "APTs commonly begin with a well-researched message to a chosen person (spear phishing), which is why message-based vectors come first.",
    },
    {
      heading: "Message-based vectors",
      body:
        "- **Email**: phishing (broad), spear phishing (targeted at a person), whaling (aimed at executives), business email compromise (a real or spoofed business account asking for payments or data). Look for look-alike domains, mismatched reply-to addresses, urgency and unusual requests.\n" +
        "- **SMS**: smishing. Short links, delivery and bank themes, and small payments that harvest card details.\n" +
        "- **RCS (Rich Communication Services)**: the richer successor to SMS, with branding, images and buttons. Polished-looking fakes are easier, so check whether the business sender is verified.\n" +
        "- **Instant messaging**: impersonation of colleagues or executives from new or external accounts; gift-card and urgent payment requests.\n" +
        "- **Collaboration tools** (team chat, shared workspaces): attackers invite victims from external tenants, share malicious files, or post links in channels users trust. Trust in the tool is the weakness.\n\n" +
        "Joint guidance from CISA, NSA, FBI and MS-ISAC describes phishing's two main goals: stealing login credentials for initial access, and deploying malware for follow-on activity.",
      deepDive:
        "The same guidance recommends layered mitigations: user training and easy reporting; SPF, DKIM and DMARC (with a DMARC policy of reject) so spoofed mail is blocked; blocking macros by default; phishing-resistant MFA (FIDO or PKI-based, or number matching if push MFA is used); " +
        "URL denylists; and remote browser isolation to contain malicious links. Email authentication is covered in depth in Domain 4.",
    },
    {
      heading: "Image-based vectors",
      body:
        "- **QR codes** (quishing): the destination is hidden until scanned, and the scan usually happens on a personal phone outside corporate filtering. The FTC warns of scammers covering legitimate parking-meter QR codes with their own, leading to fake payment sites. Check the URL the camera shows before opening it.\n" +
        "- **Embedded content**: images and other objects inside messages or web pages can carry hidden links, tracking pixels that confirm an address is live, or text rendered as an image to slip past filters that read text.\n" +
        "- **CAPTCHA**: attackers use fake \"verify you are human\" pages to make malicious pages look legitimate, to keep security scanners from reaching the payload, or to trick users into following instructions (such as copying and running a command) that install malware. A real CAPTCHA never asks you to run anything.",
    },
    {
      heading: "Attachment-based vectors",
      body:
        "- **Embedded macros**: scripts inside office documents that run when the user enables content. The lure (\"enable editing to view the invoice\") is the attack. Blocking macros from the internet by default is the main control.\n" +
        "- **RTF (Rich Text Format) documents**: can embed objects and have been used to deliver exploits for document-parser vulnerabilities, sometimes without macros at all.\n" +
        "- **PDF files**: can contain links, embedded files and scripts, or simply act as a convincing lure that points to a credential-harvesting page.\n\n" +
        "Controls: attachment sandboxing (detonating files in an isolated environment), stripping or blocking risky file types, keeping document readers patched, and teaching users that an unexpected attachment is a reason to verify, not to open.",
    },
  ],
  visuals: [
    {
      component: "InboxTriage",
      caption: "Lab: triage a fictional inbox across email, SMS, RCS, chat and QR codes",
      teaches: "Builds the habit of checking sender, urgency, request and route, and shows that legitimate messages exist too.",
    },
  ],
  realWorld: {
    heading: "Example: one campaign, four vectors",
    body:
      "Willowcreek Analytics (fictional) is targeted by a group after its research data:\n\n" +
      "1. A spear-phishing **email** to a research lead links to a fake sign-in page. Phishing-resistant MFA stops the stolen password from working.\n" +
      "2. The group switches to **SMS**, posing as the IT help desk and asking for the MFA code. The user reports it instead.\n" +
      "3. A **collaboration tool** invitation from an external workspace named like a partner shares a \"project brief\" **PDF** pointing to the same fake page. External-tenant warnings and URL filtering block it.\n" +
      "4. Finally a parcel arrives with a **QR code** \"to register the new laptop\". Training pays off: the user checks the destination domain and reports it.\n\n" +
      "This persistence across channels is what makes an APT different from opportunistic phishing.",
  },
  examFocus: [
    "Match the channel to the term: email phishing, SMS smishing, voice vishing, QR quishing (social engineering attacks are covered in depth under objective 2.5).",
    "Macros are the classic attachment vector; blocking them by default is the key control.",
    "QR codes hide the destination and are often scanned on personal devices outside corporate controls.",
    "Fake CAPTCHA pages lend credibility and can trick users into running commands; a real CAPTCHA never asks you to run anything.",
    "APT = sophisticated, well resourced, multi-vector, persistent over a long period.",
    "Phishing's two goals: steal credentials or deliver malware. Phishing-resistant MFA defeats credential theft.",
  ],
  confusions: [
    {
      a: "Phishing",
      b: "Spear phishing",
      distinction: "Phishing is broad and untargeted. Spear phishing is researched and aimed at a specific person or group.",
    },
    {
      a: "SMS",
      b: "RCS",
      distinction: "Both are carrier messaging. RCS adds rich content (branding, images, buttons), which can make fake business messages look more convincing.",
    },
    {
      a: "Embedded content",
      b: "Attachment",
      distinction: "Embedded content is inside the message or page itself (images, pixels, objects). An attachment is a separate file the user must open.",
    },
    {
      a: "APT",
      b: "Organized crime campaign",
      distinction: "An APT pursues long-term objectives like espionage and stays hidden; organized crime usually monetizes quickly through ransom or fraud.",
    },
  ],
  terminology: [
    { term: "Threat vector", definition: "The path or method an attacker uses to reach a target." },
    { term: "Advanced persistent threat (APT)", definition: "A sophisticated, well-resourced adversary that uses multiple vectors to gain and keep access over a long period." },
    { term: "Smishing", definition: "Phishing delivered by SMS text message." },
    { term: "Quishing", definition: "Phishing that uses QR codes to hide a malicious destination." },
    { term: "Business email compromise (BEC)", definition: "Fraud using a compromised or spoofed business email account to request payments or sensitive data." },
    { term: "Macro", definition: "A script embedded in a document that can run when content is enabled." },
    { term: "Tracking pixel", definition: "A tiny embedded image whose download tells the sender a message was opened." },
    { term: "Sandboxing (attachments)", definition: "Opening a file in an isolated environment to observe its behavior before delivering it." },
  ],
  memoryAids: [
    "SURR: Sender, Urgency, Request, Route. Check all four on any message.",
    "Enable content = enable attacker.",
    "Scan, then read: look at the URL a QR code reveals before you open it.",
  ],
  checks: [
    { questionId: "q-2-3-001" },
    { questionId: "q-2-3-002" },
    { questionId: "q-2-3-003" },
    { questionId: "q-2-3-004" },
    { questionId: "q-2-3-005" },
    { questionId: "q-2-3-006" },
  ],
  summary: [
    "A threat vector is the path an attacker uses; messages are the most common because they reach people directly.",
    "APTs are sophisticated, well-resourced and persistent, and often start with spear phishing.",
    "Message vectors: email, SMS, RCS, instant messaging and collaboration tools; look at sender, urgency, request and route.",
    "Image vectors: QR codes hide destinations, embedded content hides links or tracks opens, fake CAPTCHAs add false credibility.",
    "Attachment vectors: macros, RTF and PDF; block macros by default, sandbox attachments and patch readers.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-glossary-apt", "cisa-phishing-guidance", "ftc-qr-codes"],
};
