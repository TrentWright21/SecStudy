import type { Lesson } from "@/lib/content/schemas";

export const LES_2_3_HUMAN_PHYSICAL_VECTORS: Lesson = {
  id: "les-2-3-human-physical-vectors",
  examVersion: "SY0-801",
  objectiveIds: ["2.3"],
  subtopicIds: ["2.3.k", "2.3.l", "2.3.m", "2.3.n", "2.3.o"],
  title: "Threat vectors: people, IoT, OT, physical and signals",
  estimatedMinutes: 30,
  status: "authored",
  overview:
    "The last group of 2.3 vectors lives outside the classic IT stack: people who are deceived or let in, smart devices nobody patches, industrial systems that move physical things, locks and doors, and the radio signals all around us. " +
    "These vectors matter because attackers choose the weakest path, and a propped-open door or a default printer password can be easier than any exploit. This completes objective 2.3.",
  foundation: {
    heading: "The plain-English version",
    body:
      "A bank vault can have a perfect lock and still be robbed if:\n\n" +
      "- someone in a convincing uniform is let in to \"fix the alarm\" (**human**),\n" +
      "- the security camera has the factory password and anyone can watch it (**IoT**),\n" +
      "- the machine that controls the vault's air supply can be reprogrammed (**OT**),\n" +
      "- the back door key has been copied a dozen times (**physical**), or\n" +
      "- a thief standing next to a guard copies the guard's contactless badge (**signal**).\n\n" +
      "Security is only as strong as the easiest way in, and these are often the easiest.",
  },
  technical: [
    {
      heading: "Human-based vectors",
      body:
        "SY0-801 lists these human-based vectors:\n\n" +
        "- **Impersonation**: pretending to be someone trusted (an executive, IT support, a vendor) to obtain access or information. Counter with verification through a known channel and call-back procedures.\n" +
        "- **Contractor**: legitimate third parties with access, or attackers dressed as them. Require work orders, escorts where needed, and time-limited access.\n" +
        "- **Visitor**: anyone on site temporarily. Sign-in, ID checks, dated badges and escorts.\n" +
        "- **Biometric**: biometrics are not secret (faces and fingerprints can be photographed or lifted) and cannot be changed if compromised. Use liveness detection and treat biometrics as one factor among others.\n" +
        "- **Watering hole**: NIST describes it as an exploit \"where the attacker infects websites that are frequently visited by members of the group being targeted\", so the victims come to the trap. Counter with patched browsers, isolation and threat intelligence about sites your sector uses.",
    },
    {
      heading: "IoT-based and OT-based vectors",
      body:
        "**Internet of Things (IoT)**: network-connected **cameras**, **sensors** and **printers** (and thermostats, badge readers, smart TVs). Common weaknesses: default or hardcoded credentials, rare firmware updates, insecure web interfaces, and no monitoring. Printers also store copies of documents. Controls: change defaults, update firmware, put IoT on its own network segment, and inventory every device.\n\n" +
        "**Operational technology (OT)**: NIST SP 800-82 Rev. 3 describes OT as \"a broad range of programmable systems and devices that interact with the physical environment\", such as industrial control systems, building automation and transportation systems. " +
        "OT has unique performance, reliability and safety requirements: a reboot can stop a production line, patches may need vendor certification, and a successful attack can cause physical harm. " +
        "Key controls: strong segmentation between IT and OT, tightly controlled remote access through monitored jump hosts, and change management that involves engineers.",
      deepDive:
        "Terms you may see with OT: SCADA (supervisory control and data acquisition, for geographically spread systems like pipelines and grids), ICS (industrial control systems), PLC (programmable logic controller, the small computer that directly controls machinery) and HMI (human-machine interface). They are useful background: the SY0-801 objectives list OT as a vector without naming these components.",
    },
    {
      heading: "Physical-based vectors",
      body:
        "- **Lock and key**: traditional locks can be picked or bypassed, and keys can be copied or lost without anyone knowing. Use key control (registered keys, restricted keyways) or electronic access with audit logs for sensitive areas.\n" +
        "- **Access vestibule** (formerly called a mantrap): two interlocking doors where the second opens only after the first closes, so one person passes at a time. It defeats tailgating and piggybacking; as a vector, a poorly configured vestibule (both doors able to open, no anti-passback) gives false confidence.\n" +
        "- **Access passes**: badges and cards can be lost, shared, stolen or cloned. Revoke lost passes immediately, require photo badges to be visible, and pair cards with a PIN for sensitive areas.",
    },
    {
      heading: "Signal-based vectors",
      body:
        "- **Bluetooth**: short-range wireless for peripherals and phones. Risks include unauthorized pairing with discoverable devices, eavesdropping and exploiting vulnerable Bluetooth stacks. NIST SP 800-121 Rev. 2 is the guide to securing Bluetooth deployments. Turn off discoverability, require pairing authentication and patch.\n" +
        "- **Radio frequency (RF)**: any wireless signal, including Wi-Fi, wireless alarm sensors, key fobs and access cards. Attackers can intercept, replay or jam signals.\n" +
        "- **Near-field communication (NFC)**: NIST defines it as \"a form of contactless, close proximity, radio communications based on radio-frequency identification (RFID) technology\". Used in payments and access badges; risks include skimming and cloning by someone standing very close. Use cards with cryptographic authentication rather than static IDs.",
    },
  ],
  visuals: [
    {
      component: "FacilityWalk",
      caption: "Walk a fictional facility: spot the weaknesses, then classify them by vector",
      teaches: "Trains you to notice physical, human, IoT, OT and signal weaknesses in an ordinary-looking workplace, and to tell good practice from bad.",
    },
  ],
  realWorld: {
    heading: "Example: a red team visit to a fictional water utility",
    body:
      "Riverbend Water (fictional) hires a red team for a physical and wireless assessment. In one day they:\n\n" +
      "1. Clone a manager's contactless badge from a metre away in the canteen queue (**signal**, NFC/RF).\n" +
      "2. Use it at a side door that has no PIN pad (**physical**, access passes).\n" +
      "3. Ask a receptionist to let a \"fiber engineer\" into the comms room; no work order is checked (**human**, impersonation of a contractor).\n" +
      "4. Log in to a CCTV recorder with its default password and find it can reach the OT network (**IoT** leading to **OT**).\n\n" +
      "Fixes: badges with cryptographic authentication plus PINs at sensitive doors, a work-order check for all contractors, default-password removal and segmentation of cameras, and a firewall rule set between IT, IoT and OT networks.",
  },
  examFocus: [
    "An access vestibule stops tailgating and piggybacking; know it was formerly called a mantrap.",
    "Watering hole: compromise a website the target group visits, then wait. It's listed as a human-based vector.",
    "IoT weaknesses: default credentials, rare updates, no monitoring. Segment IoT onto its own network.",
    "OT puts safety and availability first; patching and rebooting are harder, so segmentation is the key control.",
    "NFC is close-proximity RFID-based radio; cloning and skimming happen at very short range.",
    "Biometrics can't be changed if compromised; liveness detection reduces spoofing.",
  ],
  confusions: [
    {
      a: "IoT",
      b: "OT",
      distinction: "IoT is connected everyday devices (cameras, sensors, printers). OT controls physical processes (industrial control systems, building automation), where safety is the top concern.",
    },
    {
      a: "Watering hole",
      b: "Phishing",
      distinction: "Phishing sends the lure to the victim. A watering hole compromises a site the victim already visits and waits for them.",
    },
    {
      a: "NFC",
      b: "Bluetooth",
      distinction: "Both are short-range radio. NFC works at very close proximity (tap distance) and is based on RFID; Bluetooth works over several metres for device pairing.",
    },
    {
      a: "Tailgating",
      b: "Impersonation",
      distinction: "Tailgating is following someone through a controlled door. Impersonation is pretending to be someone trusted; the two are often combined.",
    },
  ],
  terminology: [
    { term: "Access vestibule", definition: "Two interlocking doors that let one person through at a time, preventing tailgating (formerly mantrap)." },
    { term: "Watering hole attack", definition: "Compromising a website frequently visited by a target group so its members are infected when they visit." },
    { term: "Operational technology (OT)", definition: "Programmable systems and devices that interact with the physical environment, such as industrial control systems." },
    { term: "PLC", definition: "Programmable logic controller: an industrial computer that directly controls machinery or processes." },
    { term: "SCADA", definition: "Supervisory control and data acquisition: systems that monitor and control geographically distributed industrial processes." },
    { term: "NFC", definition: "Near-field communication: contactless, close-proximity radio based on RFID, used for payments and badges." },
    { term: "Liveness detection", definition: "A biometric check that the sample comes from a live person present at the sensor, not a photo or mold." },
    { term: "Badge cloning", definition: "Copying the data from an access card, often by reading it wirelessly, to create a working duplicate." },
  ],
  memoryAids: [
    "HIPOS: Human, IoT, Physical, OT, Signal, the vectors outside the server room.",
    "IoT: change the default, update the firmware, segment the network.",
    "One door closes, the next one opens: that's a vestibule.",
  ],
  checks: [
    { questionId: "q-2-3-025" },
    { questionId: "q-2-3-026" },
    { questionId: "q-2-3-027" },
    { questionId: "q-2-3-028" },
    { questionId: "q-2-3-029" },
    { questionId: "q-2-3-030" },
  ],
  summary: [
    "Human-based vectors: impersonation, contractors, visitors, biometrics and watering holes; verify identity through known channels.",
    "IoT devices (cameras, sensors, printers) often keep default credentials and old firmware; segment and update them.",
    "OT interacts with the physical world; safety and availability come first, so segmentation and controlled remote access are key.",
    "Physical vectors: locks and keys, access vestibules and access passes; control keys and revoke lost badges.",
    "Signal vectors: Bluetooth, RF and NFC can be intercepted, cloned, replayed or jammed.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-glossary-watering-hole", "nist-sp800-82r3", "nist-sp800-121r2", "nist-glossary-nfc"],
};
