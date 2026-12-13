import type { Lesson } from "@/lib/content/schemas";

/**
 * Day 3. A prerequisite lesson: it is filed under prerequisite topic 0.1, not
 * under an exam objective (see content/objectives/prerequisites.ts).
 */
export const LES_0_1_NETWORKING_FOUNDATIONS: Lesson = {
  id: "les-0-1-networking-foundations",
  examVersion: "SY0-801",
  objectiveIds: ["0.1"],
  subtopicIds: ["0.1.a", "0.1.b", "0.1.c", "0.1.d"],
  title: "Networking foundations for Security+",
  estimatedMinutes: 25,
  status: "authored",
  overview:
    "Security+ does not test networking for its own sake, but it keeps assuming you have it. A firewall question says 'Layer 4'. A log question shows `TCP 10.44.7.31:50212 -> 203.0.113.9:23` and expects you to see a problem. " +
    "An attack question says the gateway's MAC address changed. This lesson is the base those questions stand on: the layers, the three kinds of address, how TCP and UDP differ, and the handful of port numbers worth knowing by heart. " +
    "If you already work with networks, treat it as a quick check. If you do not, it is the most useful hour of the first week.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think of sending a document to a colleague in another city's office.\n\n" +
      "- You write the **document**. That is the application's data.\n" +
      "- You put it in an envelope marked with the **department** it is for. That is the port: it says which program gets the data.\n" +
      "- The envelope goes in a box labelled with the two **street addresses**. Those are the IP addresses: they name the two computers, however far apart.\n" +
      "- The box is handed to a local courier who only knows the **next stop**. That is the MAC address: it names the next device on this one stretch of the journey.\n\n" +
      "Each label is read by a different party, and nobody opens more wrapping than they need. The courier never reads the document. " +
      "That is the whole idea of network layers, and it is why security tools are described by how deep into the wrapping they look.",
  },
  technical: [
    {
      heading: "Layers: the OSI model and the TCP/IP model",
      body:
        "The **OSI model** (ITU-T X.200, the same text as ISO/IEC 7498-1) divides communication into seven layers. Nobody runs 'OSI' as software; it is the shared vocabulary. From the top:\n\n" +
        "- **7 Application**: the protocols the software itself uses, such as HTTP, SMTP and DNS.\n" +
        "- **6 Presentation**: translation, encryption and compression of the data.\n" +
        "- **5 Session**: opening, keeping and closing the conversation between two devices.\n" +
        "- **4 Transport**: delivery between two programs. TCP and UDP live here, and so do **ports**. The unit is a **segment**.\n" +
        "- **3 Network**: moving data between different networks, which is routing. IP and ICMP live here, and so do **IP addresses**. The unit is a **packet**.\n" +
        "- **2 Data link**: moving data between two devices on the same network. Ethernet lives here, and so do **MAC addresses**. The unit is a **frame**.\n" +
        "- **1 Physical**: cables, radio and the bits themselves.\n\n" +
        "The **TCP/IP model** is what the internet actually runs, and RFC 1122 describes it in four layers: **application** (which does the work of the upper OSI layers), **transport** (TCP and UDP), **internet** (IP and ICMP) and **link** (the connection to the directly attached network).\n\n" +
        "**Encapsulation** ties the layers together. NIST's firewall guide puts it this way: the data produced by a layer is encapsulated in a larger container by the layer below it. " +
        "So a web request gets a TCP header (now a segment), then an IP header (now a packet), then an Ethernet header (now a frame). The receiver removes them in the reverse order.\n\n" +
        "Why a security student cares: devices and controls are named by the layer they read.\n\n" +
        "- A **switch** works at Layer 2: it forwards frames by destination MAC address, inside one network.\n" +
        "- A **router** works at Layer 3: it forwards packets by destination IP address, from network to network.\n" +
        "- A **Layer 4 firewall** decides on IP addresses, protocol and ports.\n" +
        "- A **Layer 7 firewall**, such as a web application firewall, reads the application's own requests.",
      deepDive:
        "The two models do not line up perfectly, and you do not need them to. RFC 1122 says its application layer combines the functions of the top OSI layers, and people still say 'Layer 7' when they are talking about a TCP/IP network. " +
        "On the exam, 'Layer 2', 'Layer 3', 'Layer 4' and 'Layer 7' are the numbers that matter. Layers 5 and 6 are rarely named on their own.",
    },
    {
      heading: "Addresses: MAC, IPv4, IPv6 and the prefix",
      body:
        "**MAC address**: the address of a network interface, used at the data link layer. It only matters on the local network: once a packet crosses a router, it travels in a new frame with different MAC addresses.\n\n" +
        "**IPv4 address**: 32 bits, written as four numbers, such as `10.44.7.25`. A **prefix** (CIDR notation) says how many of the leading bits name the network. In `10.44.7.0/24` the first 24 bits are the network, which leaves 256 addresses; a /16 holds 65,536; a /32 is a single host. " +
        "A /24 is the same thing as the older subnet mask `255.255.255.0`. This notation replaced the old Class A, B and C scheme.\n\n" +
        "**IPv6 address**: 128 bits, written as eight groups of hexadecimal separated by colons, with one run of zero groups shortened to `::`. IPv6 has no broadcast addresses. `::1` is the loopback address and `fe80::/10` is link-local.\n\n" +
        "**Private addresses** (RFC 1918) are for use inside an organization and are not routed on the public internet:\n\n" +
        "- `10.0.0.0/8`\n" +
        "- `172.16.0.0/12` (172.16.0.0 to 172.31.255.255)\n" +
        "- `192.168.0.0/16`\n\n" +
        "Other ranges to recognize: `127.0.0.0/8` is **loopback** (the machine talking to itself), and `169.254.0.0/16` is **link-local**. " +
        "`192.0.2.0/24`, `198.51.100.0/24` and `203.0.113.0/24` are reserved for documentation, which is why this course's examples use them for 'internet' addresses.\n\n" +
        "**Default gateway**: the router a host sends a packet to when the destination is not on its own network.\n\n" +
        "**NAT** (network address translation): how hosts with private addresses reach the internet. The gateway replaces the private source address with its own public one and remaps the source port so that it can route the replies back. " +
        "NIST is explicit that NAT is a routing function, not a security control, even though it hides internal addresses.",
    },
    {
      heading: "Three helpers: DNS, DHCP and ARP",
      body:
        "Before your laptop can send that web request it needs three answers, and each comes from a protocol attackers like to abuse.\n\n" +
        "**DNS** (Domain Name System) turns a name into an address. A **resolver** asks **name servers** for records and keeps each answer for its time to live (TTL). Record types to recognize: **A** (a host's address), **MX** (mail server), **CNAME** (alias) and **NS** (name server for a domain). DNS uses port 53, over UDP or TCP.\n\n" +
        "**DHCP** (Dynamic Host Configuration Protocol) hands a host its configuration when it joins a network. Four messages: the client broadcasts **Discover**, a server answers with an **Offer**, the client sends a **Request**, the server confirms with an **Acknowledgment**. The server uses UDP port 67 and the client UDP port 68. " +
        "The Discover is a broadcast to the whole local network, so any machine there can answer it. The DHCP standard's own security section admits that unauthorized DHCP servers may be easily set up and can send clients false information.\n\n" +
        "**ARP** (Address Resolution Protocol) finds the MAC address that goes with an IP address on the local network. The sender broadcasts a request to every station; the owner of that IP address replies directly with its MAC address, and the sender stores the pair in its ARP table. " +
        "The protocol defines no check on who is replying, and a newly received mapping simply replaces the stored one.\n\n" +
        "Those three design facts are the root of three attacks you will meet on Day 20: forged DNS answers that get cached (cache poisoning), a rogue DHCP server, and ARP poisoning to get on-path.",
    },
    {
      heading: "TCP, UDP, ports and ICMP",
      body:
        "**TCP** (Transmission Control Protocol) gives programs a reliable, in-order stream. It numbers the data, checks it and retransmits what is lost. Before any data moves, the two ends set up a connection with the **three-way handshake**:\n\n" +
        "1. The client sends **SYN**.\n" +
        "2. The server answers **SYN-ACK**.\n" +
        "3. The client answers **ACK**.\n\n" +
        "A connection ends with **FIN** from each side, or is cut off with **RST** (reset).\n\n" +
        "**UDP** (User Datagram Protocol) sends single messages with the minimum of mechanism: no handshake, and in the standard's words delivery and duplicate protection are not guaranteed. It suits short exchanges such as DNS queries, DHCP, NTP, SNMP and classic syslog.\n\n" +
        "**Ports** are 16-bit numbers (0 to 65535) that say which program at each end the data belongs to. One connection is identified by both ends together: source address and port, destination address and port. IANA divides the numbers into three ranges:\n\n" +
        "- **0 to 1023**: system ports, also called well-known ports. Servers listen here: 22, 53, 443.\n" +
        "- **1024 to 49151**: user (registered) ports, such as 3389.\n" +
        "- **49152 to 65535**: dynamic or private ports, never assigned to a service. Clients take their temporary source ports from high numbers like these; current Windows versions use exactly this range by default.\n\n" +
        "So in `10.44.7.31:50212 -> 203.0.113.9:23` the high number is the client's throwaway source port and **23 is the service being asked for**.\n\n" +
        "**ICMP** (Internet Control Message Protocol) is IP's own error and control channel: echo and echo reply (what ping uses), destination unreachable, time exceeded, redirect. ICMP has **no ports**. A firewall rule for it names the protocol and the message type.\n\n" +
        "Where this leads: a stateful firewall watches the handshake and then lets the rest of that connection through, while for UDP it can only remember the addresses and ports for a while. A flood of SYNs that never finish the handshake is the SYN flood of Day 20.",
    },
    {
      heading: "The ports worth knowing by heart",
      body:
        "An open port is a service someone can reach, which is why 'ports and services' sits in the exam's vulnerability objective. Learn these in pairs: the older protocol that sends everything readable, and what replaced it.\n\n" +
        "- **20, 21 FTP** (data, control): clear text. Replaced by **SFTP** (file transfer over SSH, so port **22**) or **FTPS** (FTP over TLS, **990** for control).\n" +
        "- **22 SSH**: encrypted remote login. It replaced **23 Telnet**, which is clear text.\n" +
        "- **25 SMTP**: mail between servers. **587** is mail submission from a mail client.\n" +
        "- **53 DNS** (UDP and TCP).\n" +
        "- **67, 68 DHCP** (UDP): server and client.\n" +
        "- **69 TFTP** (UDP): trivial file transfer.\n" +
        "- **80 HTTP**: clear text. **443 HTTPS**: HTTP over TLS.\n" +
        "- **110 POP3** and **143 IMAP**: reading mail, clear text. Over TLS they are **995 POP3S** and **993 IMAPS**.\n" +
        "- **123 NTP** (UDP): time synchronization.\n" +
        "- **445 SMB**: Windows file sharing.\n" +
        "- **3389 RDP**: Windows remote desktop.\n\n" +
        "You will add a few more later in the course, when they are needed: SNMP 161 and 162 and syslog 514 with monitoring (Day 37), LDAP 389 and LDAPS 636 with identity (Day 38).",
      deepDive:
        "A port number is a convention, not a guarantee. Nothing stops an administrator from running SSH on port 2222, or an attacker from sending something else entirely to port 443 because firewalls usually allow it. " +
        "That gap between 'the port' and 'what is really inside' is exactly what a Layer 7 firewall exists to close.",
    },
  ],
  visuals: [
    {
      component: "PacketJourney",
      caption: "Wrap a web request, then follow it from laptop to server",
      teaches: "The order in which headers are added, and which header a switch, a router, a Layer 4 firewall and a Layer 7 firewall each act on.",
    },
  ],
  realWorld: {
    heading: "Example: reading three firewall log lines",
    body:
      "Harborlight Dental (fictional) has one office network, `10.44.7.0/24`, behind a firewall whose public address is `198.51.100.44`. Three lines from one afternoon:\n\n" +
      "`14:07:55 ALLOW UDP 10.44.7.31:53811 -> 10.44.7.10:53`\n\n" +
      "A workstation asked the office DNS server a question. Private source, private destination, UDP, port 53: ordinary.\n\n" +
      "`14:07:58 DENY TCP 10.44.7.31:50212 -> 203.0.113.9:23`\n\n" +
      "Three seconds later the same workstation tried to open Telnet to an address on the internet. The source port is just the client's throwaway number; the destination port is what matters. " +
      "Nothing in a dental office should be starting clear-text remote logins to the outside. The firewall blocked it, and the workstation now needs a look: what program made that connection?\n\n" +
      "`14:31:20 DENY TCP 192.0.2.77:44120 -> 198.51.100.44:3389`\n\n" +
      "Someone on the internet tried remote desktop against the office's public address. That is background noise on any public address, and the rule that drops it is doing its job. It would be a very different line if it said ALLOW.\n\n" +
      "Each reading used the same four things: source, destination, protocol and destination port. That is the habit this lesson is for.",
  },
  examFocus: [
    "This lesson is not an exam objective, but its vocabulary is used in several. 'Layer 4 firewall' means addresses, ports and connection state; 'Layer 7' means it understands the application's requests (objective 4.1, Day 33).",
    "Ports and services (objective 2.4, Day 17): every open port is a reachable service. Know the clear-text and encrypted pairs: Telnet 23 and SSH 22, HTTP 80 and HTTPS 443, FTP 21 and SFTP 22 or FTPS 990, IMAP 143 and IMAPS 993, POP3 110 and POP3S 995.",
    "Network attacks (objective 2.5, Day 20) abuse the helpers: ARP replies are not checked (ARP poisoning), any host can answer a DHCP broadcast (rogue DHCP server), DNS answers are cached (cache poisoning), and a TCP handshake can be left unfinished (SYN flood).",
    "Log and packet-capture questions (objectives 4.4 and 4.8) expect you to read source address, destination address, protocol and destination port at a glance.",
    "A private (RFC 1918) address means an internal host. NIST's firewall guide lists the private ranges among the addresses that should not cross the network perimeter, so one arriving from the internet is spoofed or misrouted.",
  ],
  confusions: [
    {
      a: "TCP",
      b: "UDP",
      distinction: "TCP sets up a connection with a three-way handshake and delivers a reliable, ordered stream. UDP sends single messages with no handshake and no delivery guarantee.",
    },
    {
      a: "MAC address",
      b: "IP address",
      distinction: "A MAC address names an interface on the local network and changes at every router. An IP address names the host end to end, across networks.",
    },
    {
      a: "Switch",
      b: "Router",
      distinction: "A switch forwards frames inside one network by MAC address (Layer 2). A router forwards packets between networks by IP address (Layer 3).",
    },
    {
      a: "Port",
      b: "Protocol",
      distinction: "In 'TCP 443', TCP is the transport protocol and 443 is the port. HTTPS is the application protocol that normally uses that port.",
    },
    {
      a: "OSI model",
      b: "TCP/IP model",
      distinction: "OSI has seven layers and supplies the vocabulary (Layer 2, Layer 7). TCP/IP has four layers and is what networks actually run.",
    },
    {
      a: "DNS",
      b: "DHCP",
      distinction: "DNS turns names into addresses. DHCP gives a host its own address and settings when it joins the network.",
    },
    {
      a: "Private address",
      b: "Public address",
      distinction: "Private (RFC 1918) addresses are reused inside organizations and are not routed on the internet; a gateway doing NAT swaps them for a public address.",
    },
  ],
  terminology: [
    { term: "Encapsulation", definition: "Each layer wraps the data from the layer above in its own header; the receiver unwraps in reverse order." },
    { term: "Segment", definition: "The transport-layer unit: application data plus a TCP header." },
    { term: "Packet", definition: "The network-layer unit: a segment plus an IP header carrying source and destination IP addresses." },
    { term: "Frame", definition: "The data-link-layer unit: a packet plus a header carrying source and destination MAC addresses." },
    { term: "MAC address", definition: "The data-link-layer address of a network interface, used only on the local network." },
    { term: "CIDR prefix", definition: "The /n after an address: the number of leading bits that name the network, as in 10.44.7.0/24." },
    { term: "Default gateway", definition: "The router a host sends packets to when the destination is on another network." },
    { term: "NAT", definition: "Network address translation: a gateway rewrites private source addresses to a public address and tracks the mapping." },
    { term: "ARP", definition: "Address Resolution Protocol: finds the MAC address for an IP address on the local network by broadcast request." },
    { term: "DHCP", definition: "Dynamic Host Configuration Protocol: gives a host its address and settings through Discover, Offer, Request and Acknowledgment." },
    { term: "DNS", definition: "Domain Name System: resolvers ask name servers for records such as A, MX, CNAME and NS, and cache the answers." },
    { term: "TCP", definition: "Transmission Control Protocol: connection-oriented, reliable, ordered delivery at the transport layer." },
    { term: "UDP", definition: "User Datagram Protocol: connectionless transport with no delivery or duplicate protection." },
    { term: "Three-way handshake", definition: "How a TCP connection opens: SYN from the client, SYN-ACK from the server, ACK from the client." },
    { term: "Port", definition: "A 16-bit number that identifies which program on a host a segment or datagram is for." },
    { term: "Well-known port", definition: "A port from 0 to 1023, which IANA calls a system port, where standard services listen." },
    { term: "ICMP", definition: "Internet Control Message Protocol: IP's error and control messages, such as echo and destination unreachable. It has no ports." },
    { term: "Loopback address", definition: "An address a host uses to reach itself: 127.0.0.0/8 in IPv4 and ::1 in IPv6." },
  ],
  memoryAids: [
    "Layers 1 to 7: Please Do Not Throw Sausage Pizza Away (Physical, Data link, Network, Transport, Session, Presentation, Application).",
    "Going down the stack the data becomes a Segment, then a Packet, then a Frame: 'Some People Fidget'.",
    "Switch reads MAC, router reads IP, Layer 4 reads ports, Layer 7 reads the request.",
    "TCP handshake as a phone call: 'Hello?' (SYN) 'Hello, I hear you.' (SYN-ACK) 'Good, I hear you too.' (ACK)",
    "22 is the safe one, 23 is not: SSH sits one below the Telnet it replaced.",
  ],
  checks: [
    { questionId: "q-0-1-001" },
    { questionId: "q-0-1-002" },
    { questionId: "q-0-1-003" },
    { questionId: "q-0-1-004" },
    { questionId: "q-0-1-005" },
    { questionId: "q-0-1-006" },
  ],
  summary: [
    "Layers are wrapping: data, then a TCP or UDP header (segment), then an IP header (packet), then an Ethernet header (frame). Devices are named by the layer they read.",
    "MAC addresses work on the local network and change at each router; IP addresses name the hosts end to end; ports name the programs.",
    "TCP opens with SYN, SYN-ACK, ACK and delivers reliably; UDP just sends; ICMP carries IP's error messages and has no ports.",
    "DNS finds the address, DHCP hands out the configuration and ARP finds the local MAC address. ARP and DHCP accept an answer from any machine on the local network, and DNS answers are cached: Day 20's attacks start there.",
    "Private ranges are 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16; they reach the internet through NAT.",
    "Know the pairs: Telnet 23 and SSH 22, HTTP 80 and HTTPS 443, FTP 21 and SFTP 22, IMAP 143 and IMAPS 993, POP3 110 and POP3S 995.",
  ],
  sourceIds: [
    "itu-x200",
    "cloudflare-osi",
    "rfc-1122",
    "nist-sp800-41r1-full",
    "cloudflare-switch",
    "nist-glossary-router",
    "rfc-4632",
    "rfc-4291",
    "rfc-1918",
    "iana-ipv4-special",
    "rfc-1034",
    "rfc-2131",
    "rfc-826",
    "rfc-9293",
    "rfc-768",
    "rfc-792",
    "iana-ports",
    "ms-port-requirements",
  ],
};
