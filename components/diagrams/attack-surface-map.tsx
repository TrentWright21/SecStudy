"use client";
/** Day 15: explore the attack surface of a fictional company, then classify scenarios by vector. */
import { useState } from "react";
import { Building2, Cloud, Globe, Laptop, Network, Usb } from "lucide-react";
import { cn } from "@/components/ui";
import { Sorter } from "./kit";

interface Hotspot {
  label: string;
  vector: string;
  risk: string;
  control: string;
}

const ZONES: { name: string; icon: typeof Globe; spots: Hotspot[] }[] = [
  {
    name: "Browsers",
    icon: Globe,
    spots: [
      { label: "Unvetted browser extension", vector: "Browser-based: extensions", risk: "An extension with broad permissions can read every page, including session tokens and form data, and can be sold or updated to turn malicious.", control: "Allow only approved extensions through browser management; review permissions." },
      { label: "Session cookie for the payroll app", vector: "Browser-based: cookies and session tokens", risk: "A stolen session token lets an attacker reuse the logged-in session without the password or MFA (session hijacking).", control: "Secure and HttpOnly cookies, short session lifetimes, re-authentication for sensitive actions, token binding where supported." },
      { label: "Browser-saved passwords", vector: "Browser-based: password managers", risk: "Malware on the endpoint (infostealers) targets stored browser credentials; a compromised vault exposes every account.", control: "Use a managed password manager with a strong primary credential and MFA; keep endpoints protected." },
    ],
  },
  {
    name: "Network",
    icon: Network,
    spots: [
      { label: "Edge firewall with an unpatched management interface", vector: "Network-based: infrastructure devices", risk: "Routers, firewalls and VPN appliances are high-value targets; they often lack endpoint protection and expose management services.", control: "Patch promptly (check KEV), restrict management interfaces to an admin network, disable unused services." },
      { label: "Hypervisor hosting 40 virtual servers", vector: "Network-based: virtualized devices", risk: "Compromising the hypervisor or its management console exposes every guest at once; VM escape crosses isolation.", control: "Patch hypervisors, isolate management networks, restrict console access with MFA." },
      { label: "Weak session keys on a legacy protocol", vector: "Network-based: session keys", risk: "If session keys are weak, reused or exposed, captured traffic can be decrypted or sessions taken over.", control: "Modern protocols with ephemeral key exchange (TLS 1.3, Day 10); retire legacy ciphers." },
    ],
  },
  {
    name: "Remote access",
    icon: Building2,
    spots: [
      { label: "RDP open to the internet", vector: "Remote access: remote desktop", risk: "Internet-exposed RDP invites password spraying, credential stuffing and exploitation, a common ransomware entry point.", control: "Never expose RDP directly; put it behind a VPN or gateway with MFA, lockout and logging." },
      { label: "VNC server with no password on a lab PC", vector: "Remote access: VNC", risk: "VNC without strong authentication gives anyone who reaches it full screen and keyboard control.", control: "Require authentication, tunnel it over an encrypted connection, restrict source addresses." },
      { label: "VPN with single-factor login", vector: "Remote access: VPN", risk: "A phished or reused password gives an attacker a trusted connection inside the network.", control: "Phishing-resistant MFA, patching the VPN appliance, least-privilege network access after connecting." },
    ],
  },
  {
    name: "Endpoints",
    icon: Laptop,
    spots: [
      { label: "Admin workstation running PowerShell scripts", vector: "Endpoint-based: built-in and living-off-the-land tools", risk: "Attackers abuse native tools such as PowerShell, WMIC or PsExec that are already present and trusted, so their activity blends in.", control: "Centralized logging, behavioral baselines, application allowlisting and monitoring of common LOLBins (joint CISA/NSA/FBI guidance)." },
      { label: "Personal tablets on the corporate Wi-Fi", vector: "Endpoint-based: mobile devices and tablets", risk: "Unmanaged devices may be unpatched, jailbroken or carrying malicious apps.", control: "Mobile device management, separate guest network, compliance checks before access." },
      { label: "Server the domain controller trusts", vector: "Endpoint-based: trusted devices", risk: "A device that other systems trust (for single sign-on, management or file shares) lets an attacker move laterally once compromised.", control: "Zero Trust: verify each request, minimize standing trust, segment." },
    ],
  },
  {
    name: "Suppliers",
    icon: Cloud,
    spots: [
      { label: "Managed service provider with admin access", vector: "Supply chain: managed service provider", risk: "Compromising one MSP can be an initial access vector into many customer networks at once (joint advisory AA22-131A).", control: "MFA on MSP accounts, least privilege, logging, contracts that assign responsibilities, removing accounts when contracts end." },
      { label: "SaaS HR platform holding employee data", vector: "Supply chain: SaaS provider", risk: "A breach at the provider exposes your data; misconfigured integrations grant broad access.", control: "Vendor assessment, contract and right-to-audit clauses, SSO with MFA, review of OAuth integrations." },
      { label: "Logistics partner that ships laptops", vector: "Supply chain: logistics provider", risk: "Hardware can be tampered with or swapped in transit (counterfeit or implanted components).", control: "Trusted shippers, tamper-evident packaging, verification on receipt (NIST SP 800-161r1 C-SCRM)." },
    ],
  },
  {
    name: "External media",
    icon: Usb,
    spots: [
      { label: "USB stick found in the car park", vector: "External media: malicious USB", risk: "Dropped drives exploit curiosity; some devices pose as keyboards and type commands the instant they are plugged in.", control: "Block or control removable media, disable autorun, train users to hand found media to IT." },
    ],
  },
];

const TOTAL = ZONES.reduce((n, z) => n + z.spots.length, 0);

export function AttackSurfaceMap() {
  const [open, setOpen] = useState<string | null>(null);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const reveal = (id: string) => {
    setOpen(id === open ? null : id);
    setSeen((s) => new Set(s).add(id));
  };

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <p className="text-sm text-muted">
          Lakeside Outfitters (fictional) attack surface. Open each weakness to see the vector, the risk and the control. Explored {seen.size} of {TOTAL}.
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          {ZONES.map((z) => {
            const Icon = z.icon;
            return (
              <div key={z.name} className="rounded-lg border border-border p-3">
                <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
                  <Icon className="h-4 w-4" aria-hidden /> {z.name}
                </p>
                <ul className="space-y-1.5">
                  {z.spots.map((s) => {
                    const id = `${z.name}:${s.label}`;
                    const isOpen = open === id;
                    return (
                      <li key={id}>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => reveal(id)}
                          className={cn(
                            "w-full rounded-md border px-2.5 py-1.5 text-left text-sm",
                            isOpen ? "border-accent bg-accent/10" : seen.has(id) ? "border-border bg-surface-2" : "border-border hover:bg-surface-2",
                          )}
                        >
                          {s.label}
                        </button>
                        {isOpen && (
                          <div className="mt-1.5 space-y-1 rounded-md bg-surface-2 p-2.5 text-sm" role="status">
                            <p className="font-medium">{s.vector}</p>
                            <p><span className="text-muted">Risk:</span> {s.risk}</p>
                            <p><span className="text-muted">Control:</span> {s.control}</p>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
      <Sorter task="surface-vectors"
        prompt="Which vector category fits?"
        buckets={["Browser-based", "Network-based", "Remote access", "Endpoint-based", "Supply chain", "External media"]}
        items={[
          { text: "An attacker copies a user's session cookie and opens the user's webmail without a password prompt.", answer: 0, why: "Stolen cookies and session tokens are browser-based vectors." },
          { text: "Attackers exploit a flaw in a branch office router's web management page.", answer: 1, why: "Routers, switches and firewalls are infrastructure devices: network-based." },
          { text: "Ransomware operators sign in to an internet-facing remote desktop server with a sprayed password.", answer: 2, why: "Exposed RDP is a remote access vector." },
          { text: "After gaining a foothold, the intruder uses the built-in PowerShell and PsExec instead of uploading malware.", answer: 3, why: "Abusing native tools is living off the land, an endpoint-based vector." },
          { text: "An IT outsourcing firm's remote management tool is used to push ransomware to all of its clients.", answer: 4, why: "A compromised managed service provider is a supply chain vector reaching many customers." },
          { text: "A conference giveaway drive registers as a keyboard and types commands when plugged in.", answer: 5, why: "Malicious USB devices are the external media vector." },
          { text: "A popular browser add-on is sold to a new owner who pushes an update that captures form data.", answer: 0, why: "Extensions run inside the browser with broad permissions: browser-based." },
          { text: "A cloud HR provider suffers a breach exposing the records of all its customers' employees.", answer: 4, why: "SaaS providers are part of the supply chain." },
        ]}
      />
    </div>
  );
}
