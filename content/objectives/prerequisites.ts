import type { PrerequisiteTopic } from "@/lib/content/schemas";

/**
 * Prerequisite topics: taught by the course, not listed by the exam.
 *
 * The SY0-801 objectives name networking basics only in passing ("Ports and
 * services" under 2.4, "Layer 4/Layer 7" firewalls under 4.1, NetFlow, SNMP
 * and syslog under 4.4, packet captures under 4.8), and assume the rest. Day 3
 * teaches that assumed base. Its lesson, questions and flashcards sit under a
 * topic numbered "0.1" so that they can be told apart from exam objectives
 * everywhere: they never count toward objective coverage, mastery, readiness
 * or weak areas, and no exam-style question set draws on them.
 *
 * The topic list below is this course's own outline. It is not taken from a
 * CompTIA document.
 */
const g = (id: string, heading: string, terms: string[] = []) => ({ id, heading, terms });

export const PREREQUISITES: PrerequisiteTopic[] = [
  {
    id: "0.1",
    title: "Networking foundations",
    why:
      "Not an SY0-801 exam objective. The exam assumes this base: objective 2.4 lists ports and services, 2.5 network attacks, " +
      "3.2 zones and device placement, 4.1 Layer 4 and Layer 7 firewalls, 4.4 SNMP, syslog and NetFlow, and 4.8 packet captures.",
    subtopics: [
      g("0.1.a", "Network models and encapsulation", ["OSI model", "TCP/IP model", "Encapsulation", "Segment, packet, frame", "Switch", "Router"]),
      g("0.1.b", "Addresses and delivery", ["MAC address", "IPv4 and IPv6 addresses", "CIDR prefix", "Private and special-purpose ranges", "Default gateway", "ARP", "NAT"]),
      g("0.1.c", "TCP, UDP and ports", ["TCP three-way handshake", "UDP", "Port ranges", "Socket", "ICMP"]),
      g("0.1.d", "Core services and well-known ports", ["DNS", "DHCP", "Clear-text and encrypted protocol pairs", "Well-known ports"]),
    ],
  },
];
