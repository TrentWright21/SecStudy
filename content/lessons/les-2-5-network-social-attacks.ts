import type { Lesson } from "@/lib/content/schemas";

export const LES_2_5_NETWORK_SOCIAL_ATTACKS: Lesson = {
  id: "les-2-5-network-social-attacks",
  examVersion: "SY0-801",
  objectiveIds: ["2.5"],
  subtopicIds: ["2.5.b", "2.5.c", "2.5.d"],
  title: "Physical, network and social engineering attacks",
  estimatedMinutes: 30,
  status: "authored",
  overview:
    "Day 16 covered physical and human vectors as paths in; today is about recognizing the attacks themselves from their indicators. " +
    "You'll cover physical attacks (tailgating, shoulder surfing, skimming, forced entry), network attacks (DDoS, protocol downgrade, rogue devices, sniffing, spoofing, on-path, DNS cache poisoning) " +
    "and social engineering (phishing and its variants, impersonation and deepfakes). The lab is a simulated packet capture.",
  foundation: {
    heading: "The plain-English version",
    body:
      "- **Physical**: following someone through a door (tailgating), reading a PIN over their shoulder (shoulder surfing), a fake card reader on a cash machine (skimming), or simply breaking a window (forced entry).\n" +
      "- **Network**: a post office where someone floods the counter with junk parcels (DDoS), convinces you to use an older, weaker envelope (downgrade), sets up a fake post box (rogue), reads postcards in transit (sniffing), forges the return address (spoofing), sits between you and the recipient reading and changing letters (on-path), or swaps the address book entry so your letters go to them (DNS poisoning).\n" +
      "- **Social engineering**: talking people into doing the attacker's work, by email, text, phone, QR code, or a convincing fake voice or video.",
  },
  technical: [
    {
      heading: "Physical attacks",
      body:
        "- **Tailgating**: following an authorized person through a controlled entrance (when they knowingly hold the door it's often called piggybacking). Indicators: people entering without badging; counters showing more entries than badge reads. Controls: access vestibules, guards, a culture of challenging.\n" +
        "- **Shoulder surfing**: watching someone's screen or keypad to capture PINs, passwords or data. Controls: privacy screens, keypad shields, awareness.\n" +
        "- **Skimming**: a hidden device copies card data at a reader (ATM, fuel pump, door reader), often with a camera for the PIN. Indicators: loose or bulky reader faces, cards cloned shortly after use. Controls: inspections, tamper-evident seals, chip and contactless cards.\n" +
        "- **Forced entry**: breaking doors, windows or locks. Indicators: damage, alarms; controls: hardened doors, sensors, lighting, CCTV.",
    },
    {
      heading: "Network attacks",
      body:
        "- **DDoS**: CISA, FBI and MS-ISAC describe a DDoS as using many sources (often botnets, sometimes spoofing IPs) to overwhelm a target, in three overlapping categories: **volume-based** (consume bandwidth), **protocol-based** (exploit layer 3-4 weaknesses, e.g. SYN floods) and **application layer** (layer 7, e.g. expensive web requests). Indicators: traffic spikes from many sources, half-open connections, service slowdowns.\n" +
        "- **Protocol downgrade**: forcing a connection to use an older, weaker protocol version or cipher (e.g. TLS 1.0 or stripping HTTPS to HTTP) so it can be attacked. Indicator: sessions negotiating weaker versions than both ends support. Control: disable legacy versions; TLS 1.3 detects downgrades.\n" +
        "- **Rogue**: unauthorized devices that impersonate infrastructure: rogue access points (including evil twins with a familiar SSID) and rogue DHCP servers. Controls: wireless intrusion detection, DHCP snooping, NAC.\n" +
        "- **Sniffing**: capturing traffic to read it. Effective against unencrypted protocols (FTP, Telnet, HTTP). Control: encrypt everything in transit.\n" +
        "- **Spoofing**: forging an identity: IP, MAC, ARP, email sender, caller ID. Often a step toward on-path or DDoS.\n" +
        "- **On-path** (formerly man-in-the-middle): the attacker sits between two parties, reading or altering traffic, often after ARP spoofing or a rogue access point. Indicators: duplicate IP/MAC entries, certificate warnings.\n" +
        "- **DNS cache poisoning**: getting a resolver to cache a forged answer so users are sent to the attacker. RFC 5452 requires resolvers to use unpredictable query IDs and source ports to make forged answers much harder; DNSSEC adds signed answers. Indicators: internal-looking IPs for external domains, unusually long TTLs.",
    },
    {
      heading: "Social engineering attacks",
      body:
        "- **Phishing**: fraudulent messages at scale. **Spear phishing** targets specific people with researched detail. **Whaling** targets senior executives.\n" +
        "- **Smishing** (SMS), **vishing** (voice calls, often with spoofed caller ID), **quishing** (QR codes).\n" +
        "- **Impersonation**: posing as IT, a vendor, an executive or an authority to get access, data or payments.\n" +
        "- **Deepfake**: AI-generated audio, video or images of real people. NSA, FBI and CISA warn that deepfakes are used to impersonate executives, commit financial fraud (fake calls or videos authorizing transfers) and gain access (fake identities in job interviews). They recommend real-time verification with liveness checks and MFA before financial transactions, provenance and detection tools, rehearsed response plans, and training with clear reporting.\n\n" +
        "Indicators across all of them: urgency, authority, secrecy, unusual payment methods or channels, and requests that bypass normal verification. The core control is **out-of-band verification**: confirm through a separate, known channel.",
    },
  ],
  visuals: [
    {
      component: "PacketCaptureLab",
      caption: "Lab: examine a simulated packet capture and flag the attacks",
      teaches: "Practises recognizing ARP spoofing, cleartext sniffing exposure, protocol downgrade, rogue DHCP, DNS cache poisoning and a SYN flood from packet summaries, while leaving normal traffic alone.",
    },
  ],
  realWorld: {
    heading: "Example: a deepfake call and a rogue hotspot at a fictional firm",
    body:
      "Copperline Freight (fictional):\n\n" +
      "- A finance manager joins a video call with what looks and sounds like the CFO, who asks for an urgent transfer to a new supplier. Policy requires a call-back to a known number and a second approver; the call-back reaches the real CFO, who is on holiday. **Deepfake** stopped by **out-of-band verification**.\n" +
      "- At an airport, a sales rep's laptop auto-joins a Wi-Fi network named like the company's guest network. The hotspot offers itself as gateway and DNS and returns a fake sign-in page for the company portal. **Rogue access point (evil twin)**, **DNS spoofing**, **on-path**. The always-on VPN and phishing-resistant MFA prevent credential theft.\n" +
      "- During quarter-end, the customer portal slows under traffic from thousands of IPs. Upstream DDoS protection absorbs the **volumetric** flood.",
  },
  examFocus: [
    "Tailgating vs piggybacking: both follow someone in; piggybacking has the employee's knowing help. Vestibules counter both.",
    "Skimming copies card data at a reader; shoulder surfing watches the person.",
    "On-path attacks often start with ARP spoofing or a rogue access point; duplicate MACs and certificate warnings are indicators.",
    "Protocol downgrade forces weaker versions; disable legacy protocols and ciphers.",
    "DNS cache poisoning sends users to attacker IPs; randomized IDs/ports (RFC 5452) and DNSSEC defend.",
    "Deepfakes impersonate executives for payments; verify out-of-band before acting.",
  ],
  confusions: [
    {
      a: "Spoofing",
      b: "On-path",
      distinction: "Spoofing forges an identity (IP, MAC, sender). On-path places the attacker between two parties; spoofing is often how they get there.",
    },
    {
      a: "Sniffing",
      b: "On-path",
      distinction: "Sniffing passively captures traffic. On-path actively relays and can alter it.",
    },
    {
      a: "Whaling",
      b: "Spear phishing",
      distinction: "Spear phishing targets specific individuals; whaling is spear phishing aimed at senior executives.",
    },
    {
      a: "DoS",
      b: "DDoS",
      distinction: "DoS comes from one or a few sources; DDoS comes from many distributed sources, often a botnet, and is harder to block.",
    },
  ],
  terminology: [
    { term: "Tailgating", definition: "Following an authorized person through a controlled entrance without authenticating." },
    { term: "Skimming", definition: "Capturing card data with a hidden device attached to a legitimate reader." },
    { term: "Protocol downgrade", definition: "Forcing a connection to use an older, weaker protocol version or cipher." },
    { term: "Evil twin", definition: "A rogue wireless access point that imitates a legitimate network's name." },
    { term: "ARP spoofing", definition: "Sending forged ARP messages to link the attacker's MAC address to another host's IP, often the gateway." },
    { term: "DNS cache poisoning", definition: "Getting a DNS resolver to cache a forged record so users are redirected." },
    { term: "Vishing", definition: "Social engineering by voice call, often with spoofed caller ID." },
    { term: "Deepfake", definition: "AI-generated synthetic audio, video or images that convincingly imitate a real person." },
  ],
  memoryAids: [
    "Sniff reads, spoof lies, on-path does both.",
    "Downgrade: make them speak the old language you can understand.",
    "Seen it, heard it? Still call back on a number you already know.",
  ],
  checks: [
    { questionId: "q-2-5-013" },
    { questionId: "q-2-5-014" },
    { questionId: "q-2-5-015" },
    { questionId: "q-2-5-016" },
    { questionId: "q-2-5-017" },
    { questionId: "q-2-5-018" },
  ],
  summary: [
    "Physical attacks: tailgating, shoulder surfing, skimming and forced entry.",
    "Network attacks: DDoS (volume, protocol, application), protocol downgrade, rogue devices, sniffing, spoofing, on-path and DNS cache poisoning.",
    "Social engineering: phishing, spear phishing, whaling, smishing, vishing, quishing, impersonation and deepfakes.",
    "Indicators include duplicate MACs, weaker-than-expected protocol versions, unauthorized DHCP offers, odd DNS answers and traffic floods.",
    "Encrypt in transit, harden switching and DNS, and verify requests out-of-band.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "cisa-ddos-guide", "rfc-5452", "csi-deepfake"],
};
