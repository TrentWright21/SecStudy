import type { Flashcard } from "@/lib/content/schemas";

/** Cards for prerequisite topic 0.1 (networking foundations, Day 3). They are ordinary deck cards, filed under no exam objective. */
const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "0.1",
  lessonId: "les-0-1-networking-foundations",
  status: "authored" as const,
};

export const FLASHCARDS_0_1_NETWORKING: Flashcard[] = [
  { ...base, id: "fc-0-1-001", subtopicId: "0.1.a", kind: "process", front: "OSI layers, 1 to 7", back: "Physical, Data link, Network, Transport, Session, Presentation, Application.", note: "Please Do Not Throw Sausage Pizza Away." },
  { ...base, id: "fc-0-1-002", subtopicId: "0.1.a", kind: "concept", front: "Segment, packet, frame: which header does each add?", back: "Segment: TCP header with ports (Layer 4). Packet: IP header with IP addresses (Layer 3). Frame: Ethernet header with MAC addresses (Layer 2)." },
  { ...base, id: "fc-0-1-003", subtopicId: "0.1.a", kind: "comparison", front: "Switch vs router", back: "Switch: Layer 2, forwards frames inside one network by MAC address. Router: Layer 3, forwards packets between networks by IP address." },
  { ...base, id: "fc-0-1-004", subtopicId: "0.1.a", kind: "comparison", front: "What a Layer 4 firewall reads vs a Layer 7 firewall", back: "Layer 4: IP addresses, protocol, ports and connection state. Layer 7: the application's own requests, such as the HTTP request." },
  { ...base, id: "fc-0-1-005", subtopicId: "0.1.b", kind: "concept", front: "RFC 1918 private address ranges", back: "10.0.0.0/8, 172.16.0.0/12 (172.16 to 172.31) and 192.168.0.0/16. Not routed on the internet." },
  { ...base, id: "fc-0-1-006", subtopicId: "0.1.b", kind: "comparison", front: "MAC address vs IP address", back: "MAC: names an interface on the local network; changes at every router. IP: names the host end to end." },
  { ...base, id: "fc-0-1-007", subtopicId: "0.1.b", kind: "acronym", front: "NAT", back: "Network address translation: the gateway swaps private source addresses for its public one and tracks the port mappings. A routing function, not a security control." },
  { ...base, id: "fc-0-1-008", subtopicId: "0.1.b", kind: "acronym", front: "ARP", back: "Address Resolution Protocol: broadcast 'who has this IP address?'; the owner replies with its MAC address. Replies are not checked." },
  { ...base, id: "fc-0-1-009", subtopicId: "0.1.c", kind: "comparison", front: "TCP vs UDP", back: "TCP: handshake, then a reliable ordered stream. UDP: single messages, no handshake, no delivery guarantee." },
  { ...base, id: "fc-0-1-010", subtopicId: "0.1.c", kind: "process", front: "TCP three-way handshake", back: "SYN, SYN-ACK, ACK. FIN closes the connection; RST aborts it." },
  { ...base, id: "fc-0-1-011", subtopicId: "0.1.c", kind: "concept", front: "Port number ranges", back: "0 to 1023 system (well-known) ports; 1024 to 49151 user (registered) ports; 49152 to 65535 dynamic ports, used by clients as temporary source ports." },
  { ...base, id: "fc-0-1-012", subtopicId: "0.1.c", kind: "acronym", front: "ICMP", back: "Internet Control Message Protocol: IP's error and control messages (echo, destination unreachable, time exceeded). It has no ports." },
  { ...base, id: "fc-0-1-013", subtopicId: "0.1.d", kind: "process", front: "DHCP's four messages", back: "Discover (broadcast), Offer, Request, Acknowledgment. Server UDP 67, client UDP 68." },
  { ...base, id: "fc-0-1-014", subtopicId: "0.1.d", kind: "port", front: "SSH and Telnet ports", back: "SSH: TCP 22, encrypted. Telnet: TCP 23, clear text. Use SSH." },
  { ...base, id: "fc-0-1-015", subtopicId: "0.1.d", kind: "port", front: "HTTP and HTTPS ports", back: "HTTP: TCP 80, clear text. HTTPS: TCP 443, HTTP over TLS." },
  { ...base, id: "fc-0-1-016", subtopicId: "0.1.d", kind: "port", front: "FTP, SFTP and FTPS ports", back: "FTP: 21 control, 20 data, clear text. SFTP: over SSH, port 22. FTPS: FTP over TLS, 990 control." },
  { ...base, id: "fc-0-1-017", subtopicId: "0.1.d", kind: "port", front: "Mail ports: SMTP, IMAP, POP3", back: "SMTP 25, submission 587. IMAP 143, IMAPS 993. POP3 110, POP3S 995." },
  { ...base, id: "fc-0-1-018", subtopicId: "0.1.d", kind: "port", front: "DNS, DHCP and NTP ports", back: "DNS 53 (UDP and TCP). DHCP 67 server and 68 client (UDP). NTP 123 (UDP)." },
  { ...base, id: "fc-0-1-019", subtopicId: "0.1.d", kind: "port", front: "SMB and RDP ports", back: "SMB (Windows file sharing): TCP 445. RDP (Windows remote desktop): TCP 3389." },
];
