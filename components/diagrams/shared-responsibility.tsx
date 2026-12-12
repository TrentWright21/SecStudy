"use client";
/** Day 23: shared responsibility slider across on-premises, IaaS, PaaS and SaaS, then a who-fixes-it quiz. */
import { useState } from "react";
import { cn } from "@/components/ui";
import { Sorter } from "./kit";

const MODELS = ["On-premises", "IaaS", "PaaS", "SaaS"] as const;
type Who = "You" | "Provider";

// Index = model. Based on the NSA "Uphold the Cloud Shared Responsibility Model" information sheet (March 2024)
// and NIST SP 800-145 service model definitions.
const LAYERS: { name: string; who: [Who, Who, Who, Who] }[] = [
  { name: "Data", who: ["You", "You", "You", "You"] },
  { name: "Accounts and access control", who: ["You", "You", "You", "You"] },
  { name: "Endpoints that connect", who: ["You", "You", "You", "You"] },
  { name: "Service configuration and settings", who: ["You", "You", "You", "You"] },
  { name: "Application code", who: ["You", "You", "You", "Provider"] },
  { name: "Runtime, middleware, platform software", who: ["You", "You", "Provider", "Provider"] },
  { name: "Operating system", who: ["You", "You", "Provider", "Provider"] },
  { name: "Virtualization and tenant isolation", who: ["You", "Provider", "Provider", "Provider"] },
  { name: "Physical servers, storage and network", who: ["You", "Provider", "Provider", "Provider"] },
  { name: "Data center facilities and power", who: ["You", "Provider", "Provider", "Provider"] },
];

const NOTE = [
  "You own everything, from the building to the data.",
  "The provider runs the hardware and keeps tenants isolated. You secure the OS, network security policies, applications and data (NIST: the consumer controls OS, storage and deployed apps).",
  "The provider secures the hardware, OS, networking and platform software. You secure your code, configure the service, and set network policies between your applications.",
  "The provider secures the application and everything beneath it. You still configure the service, manage access and protect your data.",
];

export function SharedResponsibility() {
  const [m, setM] = useState(1);
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <label className="block text-sm">
          <span className="font-medium">Service model: {MODELS[m]}</span>
          <input
            type="range"
            min={0}
            max={3}
            step={1}
            value={m}
            onChange={(e) => setM(Number(e.target.value))}
            className="mt-2 w-full accent-[var(--color-accent)]"
            aria-valuetext={MODELS[m]}
          />
          <span className="mt-1 flex justify-between text-xs text-muted">
            {MODELS.map((x) => <span key={x}>{x}</span>)}
          </span>
        </label>
        <p className="text-sm text-muted" aria-live="polite">{NOTE[m]}</p>
        <ul className="space-y-1">
          {LAYERS.map((l) => {
            const who = l.who[m];
            return (
              <li
                key={l.name}
                className={cn(
                  "flex items-center justify-between rounded-md border px-3 py-1.5 text-sm",
                  who === "You" ? "border-accent/50 bg-accent/10" : "border-border bg-surface-2 text-muted",
                )}
              >
                <span>{l.name}</span>
                <span className="text-xs font-semibold uppercase tracking-wide">{who === "You" ? "Customer" : "Provider"}</span>
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-muted">The top four rows never move: data, access, endpoints and configuration stay with the customer in every model.</p>
      </div>
      <Sorter task="cloud-responsibility"
        prompt="Who is responsible for fixing this?"
        buckets={["Customer", "Cloud provider"]}
        items={[
          { text: "A SaaS HR app's storage is readable by every employee because an admin set sharing to 'everyone in the organization'.", answer: 0, why: "In SaaS the customer still configures the service and manages access." },
          { text: "An IaaS virtual machine is breached through an unpatched operating system.", answer: 0, why: "In IaaS the customer controls and patches the OS." },
          { text: "A flaw in the hypervisor lets one tenant read another tenant's memory.", answer: 1, why: "The provider maintains isolation between customers and secures the virtualization layer." },
          { text: "A PaaS web app is vulnerable to SQL injection in the team's own code.", answer: 0, why: "In PaaS the customer secures its application code." },
          { text: "A PaaS database engine's underlying operating system needs a kernel patch.", answer: 1, why: "In PaaS the provider secures the OS and platform software." },
          { text: "A former contractor still has a working account in the company's SaaS CRM.", answer: 0, why: "Accounts and access control are always the customer's responsibility." },
          { text: "Power to the data center hosting a public cloud region fails.", answer: 1, why: "Physical facilities and power belong to the provider in every cloud model." },
          { text: "An IaaS security group allows SSH from the whole internet.", answer: 0, why: "In IaaS the customer configures network security policies." },
        ]}
      />
    </div>
  );
}
