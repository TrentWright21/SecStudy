"use client";
/** Day 24: pick an architecture for three fictional businesses, weighing technical and business considerations. */
import { useState } from "react";
import { Button, cn } from "@/components/ui";
import { Feedback, Sorter } from "./kit";
import { useFirstTries } from "@/components/labs/lab-context";

interface Option {
  label: string;
  ok: boolean;
  why: string;
}
interface Scenario {
  org: string;
  brief: string;
  needs: string[];
  options: Option[];
}

const SCENARIOS: Scenario[] = [
  {
    org: "Riverbend Water",
    brief: "Riverbend runs the controllers that dose chemicals and run pumps at its treatment plant. A failure could harm public health.",
    needs: [
      "Safety and availability come before confidentiality",
      "Controllers run 15-year-old firmware that cannot be patched quickly",
      "Engineers need plant data in the office for reports",
    ],
    options: [
      { label: "Move the control system to a public cloud so the provider patches it", ok: false, why: "OT controllers live next to the physical process and need predictable, local control. Putting them behind an internet dependency adds latency and a failure mode that can stop the plant. The provider cannot patch your firmware either." },
      { label: "Keep control on-premises in a physically and logically separated OT zone, and push data one way to the office network", ok: true, why: "OT stays local and isolated, so a compromise of the office network cannot reach the pumps. Data flows out to the business side for reports, but nothing flows in. This is the segmented design NIST SP 800-82 describes for OT." },
      { label: "Put controllers and office PCs on one flat network to make reporting easy", ok: false, why: "A flat network lets a phishing infection on an office PC reach the controllers. Legacy OT that cannot be patched needs compensating controls, and segmentation is the main one." },
      { label: "Rebuild the plant controls as cloud microservices", ok: false, why: "Microservices suit web applications that change often and scale. They do not fit safety-critical control loops that must keep working when a network link fails." },
    ],
  },
  {
    org: "Lakeside Outfitters",
    brief: "Lakeside sells outdoor gear online. Traffic triples during holiday sales, and the team releases website changes several times a week.",
    needs: [
      "Scale up for peak days, pay less in quiet months",
      "Small teams update parts of the site independently",
      "A fault in reviews must not take down checkout",
    ],
    options: [
      { label: "Buy enough on-premises servers for the busiest day of the year", ok: false, why: "That pays for peak capacity all year, and scaling means buying hardware weeks in advance. Cost and scalability are business considerations this option fails." },
      { label: "Run separate microservices for catalog, reviews, cart and checkout on a public cloud, with an API gateway in front", ok: true, why: "Each service scales and deploys on its own, and a failing reviews service can be isolated (for example with a circuit breaker) without stopping checkout. The gateway centralizes authentication and rate limiting. The trade-off: many more APIs to secure and monitor." },
      { label: "One large application on a single cloud virtual machine", ok: false, why: "A monolith on one VM is a single point of failure, and every small change redeploys the whole site. It also cannot scale parts independently." },
      { label: "An air-gapped data center", ok: false, why: "An online store must be reachable from the internet. Air gapping is for systems that must not connect at all." },
    ],
  },
  {
    org: "Northgate Robotics",
    brief: "Northgate designs robot arms under a defense contract. The design files are classified, and the contract requires that they never touch an internet-connected network.",
    needs: [
      "Highest confidentiality for design files",
      "Regulator requires data to stay in the country",
      "The sales team still uses everyday email and file sharing",
    ],
    options: [
      { label: "Store design files in a SaaS file-sharing service with MFA", ok: false, why: "MFA helps, but the contract forbids internet-connected storage, and SaaS data location may not meet the sovereignty requirement. Classification drives the architecture here." },
      { label: "An air-gapped on-premises network for design work, and a separate cloud tenant in an in-country region for sales", ok: true, why: "The air gap meets the contract for classified files, and the separate in-country cloud tenant gives sales usable tools while respecting data sovereignty. The cost: transfers across the gap must be controlled (for example scanned removable media), and patching the air-gapped side is slower." },
      { label: "One hybrid network where engineers can reach design files over VPN from home", ok: false, why: "Any path from the internet breaks the air-gap requirement, however strong the VPN." },
      { label: "Multicloud: copy design files to two providers for resilience", ok: false, why: "Resilience is good, but every copy is another internet-connected location holding classified data. This option fails the confidentiality and contract requirements." },
    ],
  },
];

export function ArchitecturePicker() {
  const [picks, setPicks] = useState<(number | null)[]>(SCENARIOS.map(() => null));
  const done = picks.filter((p, i) => p !== null && SCENARIOS[i].options[p].ok).length;
  // In a lab, the first choice for each business is the one that is graded.
  const first = useFirstTries("architecture-fit", SCENARIOS.length, () =>
    SCENARIOS.map((x) => {
      const best = x.options.find((o) => o.ok)!;
      return { text: `${x.org}: ${x.brief}`, answer: best.label, why: best.why };
    }),
  );

  return (
    <div className="space-y-8">
      <p className="text-sm text-muted">Read each brief and its requirements, then choose the architecture that best fits. You can change your answer after reading the feedback.</p>
      {SCENARIOS.map((s, si) => {
        const p = picks[si];
        return (
          <section key={s.org} className="space-y-3 rounded-lg border border-border p-4">
            <h4 className="font-semibold">{s.org}</h4>
            <p className="text-sm">{s.brief}</p>
            <ul className="list-disc pl-5 text-sm text-muted">
              {s.needs.map((n) => <li key={n}>{n}</li>)}
            </ul>
            <div className="grid gap-2">
              {s.options.map((o, oi) => (
                <Button
                  key={o.label}
                  variant="secondary"
                  aria-pressed={p === oi}
                  className={cn("h-auto justify-start whitespace-normal py-2 text-left", p === oi && (o.ok ? "border-success" : "border-danger"))}
                  onClick={() => {
                    setPicks((prev) => prev.map((x, i) => (i === si ? oi : x)));
                    first(si, o.ok);
                  }}
                >
                  {o.label}
                </Button>
              ))}
            </div>
            {p !== null && <Feedback ok={s.options[p].ok} title={s.options[p].ok ? "Good fit" : "Not the best fit"} why={s.options[p].why} />}
          </section>
        );
      })}
      <p className="text-sm font-medium" aria-live="polite">{done} of {SCENARIOS.length} businesses matched to a fitting architecture.</p>
      <Sorter task="architecture-considerations"
        prompt="Is this a technical or a business consideration (objective 3.1)?"
        buckets={["Technical", "Business"]}
        items={[
          { text: "How quickly the system can be restored after a failure", answer: 0, why: "Ease of recovery is a technical consideration." },
          { text: "Which country the data is stored and processed in", answer: 1, why: "Data sovereignty is a business consideration, driven by law and contracts." },
          { text: "Whether the platform's source code is open or proprietary", answer: 0, why: "Proprietary vs. open source is listed as a technical consideration." },
          { text: "Monthly spend compared with buying hardware", answer: 1, why: "Cost is a business consideration." },
          { text: "How much electrical power and cooling the racks need", answer: 0, why: "Power requirements are a technical consideration." },
          { text: "Who legally owns the infrastructure and the data on it", answer: 1, why: "Ownership is a business consideration." },
          { text: "Whether staff can actually use the system without workarounds", answer: 0, why: "Usability is a technical consideration; unusable security leads to workarounds." },
          { text: "Whether the design can grow with the business next year", answer: 1, why: "Scalability appears under business considerations in SY0-801 objective 3.1." },
        ]}
      />
    </div>
  );
}
