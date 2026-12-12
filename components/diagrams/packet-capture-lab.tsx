"use client";
/** Day 20 lab: examine a simulated packet capture summary and flag the attacks. All addresses are documentation ranges; the capture is invented. */
import { LineFlagger, type FlagLine } from "./kit";

const LINES: FlagLine[] = [
  { text: "#   Time      Source            Destination       Proto  Info   (simulated capture, branch office LAN 10.20.0.0/24)" },
  { text: "1   09:00:01  10.20.0.15        10.20.0.1         DNS    Standard query A intranet.lakeside.example" },
  { text: "2   09:00:01  10.20.0.1         10.20.0.15        DNS    Standard query response A 10.20.0.40" },
  { text: "3   09:00:04  10.20.0.66        Broadcast         ARP    10.20.0.1 is at aa:bb:cc:00:00:66", finding: { title: "Gratuitous ARP claiming the gateway's IP", category: "Network attack: spoofing (ARP) enabling on-path", fix: "Host .66 announces that the gateway's IP belongs to its own MAC, so traffic for the gateway flows through it. Dynamic ARP inspection and port security prevent this." } },
  { text: "4   09:00:04  10.20.0.66        Broadcast         ARP    10.20.0.1 is at aa:bb:cc:00:00:66  (duplicate use of 10.20.0.1 detected)", finding: { title: "Duplicate IP / MAC conflict for the gateway", category: "Network attack: on-path (ARP poisoning)", fix: "Repeated unsolicited ARP replies for the gateway are a classic on-path setup." } },
  { text: "5   09:00:09  10.20.0.15        192.0.2.10        FTP    Request: USER j.moreno" },
  { text: "6   09:00:09  10.20.0.15        192.0.2.10        FTP    Request: PASS Summer2026!", finding: { title: "Cleartext credentials over FTP", category: "Network attack: sniffing", fix: "Anyone sniffing the path (including the on-path host) can read this password. Use SFTP or FTPS and rotate the credential." } },
  { text: "7   09:00:12  10.20.0.15        198.51.100.7      TLS    Client Hello (offers TLS 1.3, 1.2)" },
  { text: "8   09:00:12  198.51.100.7      10.20.0.15        TLS    Server Hello (selects TLS 1.0, cipher TLS_RSA_WITH_RC4_128_SHA)", finding: { title: "Connection forced down to TLS 1.0 with a broken cipher", category: "Network attack: protocol downgrade", fix: "Both ends support modern TLS, but the handshake lands on TLS 1.0/RC4. Disable old versions and ciphers on servers and clients; TLS 1.3 includes downgrade protection." } },
  { text: "9   09:00:20  10.20.0.99        Broadcast         DHCP   DHCP Offer  router=10.20.0.99  dns=10.20.0.99", finding: { title: "Offer from an unauthorized DHCP server", category: "Network attack: rogue (DHCP server)", fix: "A rogue DHCP server hands out itself as gateway and DNS. DHCP snooping allows offers only from trusted ports." } },
  { text: "10  09:00:25  10.20.0.1         10.20.0.15        DNS    Standard query response A bank.example 10.20.0.99  (TXID 0x1a2b, TTL 604800)", finding: { title: "Forged DNS answer with a very long TTL", category: "Network attack: DNS cache poisoning", fix: "A local attacker IP returned for an external bank domain, cached for a week. Randomized query IDs and source ports (RFC 5452) and DNSSEC validation resist forged answers." } },
  { text: "11  09:01:00  (3,412 sources)   198.51.100.7      TCP    SYN  -> 443   [~90,000 packets/s, no ACKs]", finding: { title: "Flood of SYNs from thousands of sources", category: "Network attack: DDoS (protocol-based SYN flood)", fix: "Many sources, half-open connections exhausting server state. Upstream DDoS protection, SYN cookies and rate limiting help." } },
  { text: "12  09:01:30  10.20.0.15        10.20.0.40        HTTPS  Application Data (TLS 1.3)" },
  { text: "13  09:02:00  10.20.0.200       10.20.0.1         SSH    Encrypted packet (admin session from IT jump host)" },
];

export function PacketCaptureLab() {
  return <LineFlagger task="packet-capture" lines={LINES} intro="Flag every packet that shows an attack or exposure, then check." fixLabel="What it shows" />;
}
