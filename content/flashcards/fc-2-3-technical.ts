import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "2.3",
  lessonId: "les-2-3-technical-vectors",
  status: "authored" as const,
};

export const FLASHCARDS_2_3_TECHNICAL: Flashcard[] = [
  { ...base, id: "fc-2-3-016", subtopicId: "2.3.e", kind: "term", front: "Session hijacking", back: "Taking over an authenticated session by stealing its token or cookie; bypasses password and MFA." },
  { ...base, id: "fc-2-3-017", subtopicId: "2.3.e", kind: "concept", front: "Why browser extensions are a vector", back: "They run with broad permissions in every page and can be sold or updated to turn malicious." },
  { ...base, id: "fc-2-3-018", subtopicId: "2.3.e", kind: "term", front: "Infostealer", back: "Malware that harvests stored passwords, cookies and other secrets from an endpoint." },
  { ...base, id: "fc-2-3-019", subtopicId: "2.3.f", kind: "concept", front: "Why infrastructure devices are targeted", back: "Privileged network position, little endpoint protection, often patched slowly, exposed management interfaces." },
  { ...base, id: "fc-2-3-020", subtopicId: "2.3.f", kind: "concept", front: "Risk of a compromised hypervisor", back: "Control of every guest VM it hosts; VM escape breaks isolation." },
  { ...base, id: "fc-2-3-021", subtopicId: "2.3.g", kind: "acronym", front: "RDP", back: "Remote Desktop Protocol: remote control of a computer's desktop; never expose it directly to the internet." },
  { ...base, id: "fc-2-3-022", subtopicId: "2.3.g", kind: "acronym", front: "VNC", back: "Virtual Network Computing: remote screen sharing and control; require authentication and tunnel it." },
  { ...base, id: "fc-2-3-023", subtopicId: "2.3.g", kind: "comparison", front: "RDP vs VPN", back: "RDP controls one computer's desktop; a VPN connects a device to the network and extends trust to it." },
  { ...base, id: "fc-2-3-024", subtopicId: "2.3.h", kind: "acronym", front: "LOTL", back: "Living off the land: abusing native tools and processes already on a system." },
  { ...base, id: "fc-2-3-025", subtopicId: "2.3.h", kind: "concept", front: "Examples of LOLBins (Windows)", back: "PowerShell, cmd, WMIC, netsh, ntdsutil, PsExec." },
  { ...base, id: "fc-2-3-026", subtopicId: "2.3.h", kind: "concept", front: "How to detect living off the land", back: "Centralized out-of-band logging, behavioral baselines, application allowlisting and LOLBin monitoring." },
  { ...base, id: "fc-2-3-027", subtopicId: "2.3.i", kind: "acronym", front: "MSP", back: "Managed service provider: remotely runs customers' IT, often with privileged access." },
  { ...base, id: "fc-2-3-028", subtopicId: "2.3.i", kind: "acronym", front: "C-SCRM", back: "Cybersecurity supply chain risk management (NIST SP 800-161r1)." },
  { ...base, id: "fc-2-3-029", subtopicId: "2.3.i", kind: "concept", front: "Four supply chain vectors in SY0-801", back: "Third-party providers, managed service providers, logistics providers, SaaS providers." },
  { ...base, id: "fc-2-3-030", subtopicId: "2.3.j", kind: "concept", front: "Malicious USB keyboard emulation", back: "The device registers as a keyboard and types commands instantly; restrict removable devices." },
];
