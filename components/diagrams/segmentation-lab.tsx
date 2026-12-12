"use client";
/**
 * Day 25 lab: build a segmented network with a DMZ for a fictional company.
 * Part 1 places assets into security zones, part 2 places security devices,
 * part 3 chooses fail-open or fail-closed behavior.
 */
import { useState } from "react";
import { Button, cn } from "@/components/ui";
import { Feedback, Sorter } from "./kit";
import { useFirstTries, useLabTask } from "@/components/labs/lab-context";

const ZONES = ["Internet-facing DMZ", "Internal user LAN", "Restricted data zone", "Management zone", "Guest network"] as const;

interface Asset {
  name: string;
  zone: number;
  why: string;
}

const ASSETS: Asset[] = [
  { name: "Public website (web server)", zone: 0, why: "Anyone on the internet must reach it, so it lives in the DMZ where a compromise does not land the attacker on the internal network." },
  { name: "Inbound email relay", zone: 0, why: "It accepts mail from the internet, then forwards it inward. Internet-facing services belong in the DMZ." },
  { name: "Customer database", zone: 2, why: "It holds the most sensitive data. Only the application servers that need it should reach it, from a restricted zone, never directly from the internet." },
  { name: "Payroll server", zone: 2, why: "Sensitive personal and financial data goes in the most restricted zone, reachable only by the HR application and administrators." },
  { name: "Employee laptops", zone: 1, why: "Users browse the web and open email, which makes their devices a common entry point. Keep them in the user zone, separated from servers." },
  { name: "Jump server for administrators", zone: 3, why: "Administrators connect to the jump server first, then to servers. It sits in a hardened management zone so admin access has one controlled, logged path." },
  { name: "Switch and firewall management interfaces", zone: 3, why: "Management interfaces should never be reachable from user or guest networks. Put them on a separate management network." },
  { name: "Visitor Wi-Fi access point", zone: 4, why: "Visitors are untrusted. The guest network gets internet access only, with no route to internal zones." },
];

interface Placement {
  device: string;
  options: string[];
  answer: number;
  why: string;
}

const PLACEMENTS: Placement[] = [
  {
    device: "Network IPS that must block exploits aimed at the public website",
    options: ["Passive, on a copy of traffic in the guest network", "Inline, between the internet firewall and the DMZ", "On each employee laptop"],
    answer: 1,
    why: "An IPS can only block traffic that passes through it, so it goes inline at the division between networks, where the attack traffic flows. NIST SP 800-94 places inline sensors at network divisions such as external connections.",
  },
  {
    device: "IDS for watching traffic between user LAN and restricted data zone without risking an outage",
    options: ["Passive, fed by a network tap or a switch mirror (SPAN) port", "Inline, as the only path to the database", "In the DMZ, facing the internet"],
    answer: 0,
    why: "A passive sensor sees a copy of the traffic, so if it fails, traffic still flows. It can alert but cannot block. That fits the 'watch without risking an outage' requirement.",
  },
  {
    device: "Reverse proxy that terminates TLS and filters requests for the public website",
    options: ["In the restricted data zone, next to the database", "On the guest network", "In the DMZ, in front of the web servers"],
    answer: 2,
    why: "A reverse proxy receives internet requests on behalf of the web servers, so it sits in the DMZ in front of them and can inspect and filter what reaches them.",
  },
  {
    device: "Forward web proxy that filters staff browsing",
    options: ["In the management zone", "Between the internal user LAN and the internet", "Between the DMZ and the database"],
    answer: 1,
    why: "A forward proxy acts for internal users going out to the web, so it sits on the outbound path from the user LAN.",
  },
  {
    device: "Firewall rule set between the DMZ and the restricted data zone",
    options: ["Allow all traffic so the application never breaks", "Allow the internet to reach the database directly for speed", "Allow only the web servers to reach the database on its one database port; deny everything else"],
    answer: 2,
    why: "Traffic not expressly permitted should be blocked (NIST SP 800-41). Only the specific flow the application needs is allowed.",
  },
];

export function SegmentationLab() {
  const [zones, setZones] = useState<(number | null)[]>(ASSETS.map(() => null));
  const [checked, setChecked] = useState(false);
  const [place, setPlace] = useState<(number | null)[]>(PLACEMENTS.map(() => null));

  const zoneScore = ASSETS.filter((a, i) => zones[i] === a.zone).length;
  const placeScore = PLACEMENTS.filter((p, i) => place[i] === p.answer).length;
  // In a lab: the zone design is graded when it is first checked, and each device on its first placement.
  const reportZones = useLabTask("segment-zones", () => ASSETS.map((a) => ({ text: a.name, answer: ZONES[a.zone], why: a.why })));
  const firstPlacement = useFirstTries("segment-devices", PLACEMENTS.length, () => PLACEMENTS.map((p) => ({ text: p.device, answer: p.options[p.answer], why: p.why })));

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h4 className="font-semibold">Part 1: put each Willowcreek Analytics asset in a security zone</h4>
        <p className="text-sm text-muted">Willowcreek (fictional) has five zones. Choose one for each asset, then check your design.</p>
        <ul className="space-y-2">
          {ASSETS.map((a, i) => {
            const right = zones[i] === a.zone;
            return (
              <li key={a.name} className="space-y-1 rounded-md border border-border p-3">
                <label className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-medium">{a.name}</span>
                  <select
                    className="rounded-md border border-border bg-surface px-2 py-1 text-sm"
                    value={zones[i] ?? ""}
                    onChange={(e) => {
                      const v = e.target.value === "" ? null : Number(e.target.value);
                      setZones((prev) => prev.map((x, j) => (j === i ? v : x)));
                    }}
                  >
                    <option value="">Choose a zone</option>
                    {ZONES.map((z, zi) => (
                      <option key={z} value={zi}>{z}</option>
                    ))}
                  </select>
                </label>
                {checked && zones[i] !== null && <Feedback ok={right} title={right ? "Correct zone" : `Better in: ${ZONES[a.zone]}`} why={a.why} />}
              </li>
            );
          })}
        </ul>
        <Button
          onClick={() => {
            setChecked(true);
            reportZones({ right: zoneScore, total: ASSETS.length });
          }}
          disabled={zones.some((z) => z === null)}
        >
          Check my zones
        </Button>
        {checked && (
          <p className="text-sm font-medium" role="status">
            {zoneScore} of {ASSETS.length} assets in the right zone.
          </p>
        )}
      </section>

      <section className="space-y-3">
        <h4 className="font-semibold">Part 2: place the security devices</h4>
        {PLACEMENTS.map((p, i) => (
          <div key={p.device} className="space-y-2 rounded-md border border-border p-3">
            <p className="text-sm font-medium">{p.device}</p>
            <div className="grid gap-2">
              {p.options.map((o, oi) => (
                <Button
                  key={o}
                  variant="secondary"
                  aria-pressed={place[i] === oi}
                  className={cn("h-auto justify-start whitespace-normal py-2 text-left", place[i] === oi && (oi === p.answer ? "border-success" : "border-danger"))}
                  onClick={() => {
                    setPlace((prev) => prev.map((x, j) => (j === i ? oi : x)));
                    firstPlacement(i, oi === p.answer);
                  }}
                >
                  {o}
                </Button>
              ))}
            </div>
            {place[i] !== null && <Feedback ok={place[i] === p.answer} title={place[i] === p.answer ? "Good placement" : "Not quite"} why={p.why} />}
          </div>
        ))}
        <p className="text-sm font-medium" aria-live="polite">{placeScore} of {PLACEMENTS.length} devices placed well.</p>
      </section>

      <Sorter task="segment-failure-modes"
        prompt="Part 3: should this device fail open or fail closed?"
        buckets={["Fail closed (block when it fails)", "Fail open (pass traffic when it fails)"]}
        items={[
          { text: "Firewall in front of the restricted data zone holding payroll records", answer: 0, why: "Confidentiality matters most here. An outage is better than an open path to sensitive data." },
          { text: "Passive IDS watching a copy of traffic", answer: 1, why: "A passive sensor is out of the traffic path, so its failure never blocks anything; it effectively fails open by design." },
          { text: "Inline IPS on a hospital's link to its patient-monitoring system, where an outage could endanger patients", answer: 1, why: "When availability is a safety issue, fail open and alert, accepting less inspection over a dangerous outage." },
          { text: "Badge-controlled door to the server room when the access system loses power", answer: 0, why: "For a secure area, fail secure (locked) protects the assets. Note: doors on emergency exit routes must fail safe (unlocked) for life safety." },
          { text: "Content filter on the guest Wi-Fi where the business is happy to lose guest access for a while", answer: 0, why: "Guest internet is low priority, so blocking when the filter fails costs little and avoids unfiltered traffic." },
          { text: "Inline web application firewall for a store where the business has accepted the risk of brief uninspected traffic over lost sales", answer: 1, why: "The stated risk decision favors availability, so the device fails open. The choice is a business decision based on risk." },
        ]}
      />
    </div>
  );
}
