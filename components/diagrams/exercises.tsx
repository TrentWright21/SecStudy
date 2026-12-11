"use client";
/** Lesson-specific exercises built on the reusable kit. Content only; logic lives in kit.tsx. */
import { Sequencer, Sorter } from "./kit";

export function ChangeSequence() {
  return (
    <div className="space-y-8">
      <Sequencer
        prompt="Order the steps for a production firewall change at a fictional retailer"
        steps={[
          { text: "Submit a change request naming the owner, the business reason and the systems affected", why: "Every change needs a documented request and an accountable owner before anything else." },
          { text: "Run an impact analysis: dependencies, downtime, security effects, who is affected", why: "You cannot judge risk or plan a window until you know what the change touches." },
          { text: "Test the change in staging and record the results", why: "Test results are evidence the approvers rely on." },
          { text: "Write the backout plan and decide what would trigger it", why: "Approvers need to know how you will recover if it goes wrong." },
          { text: "Present to the change advisory board (CAB) for approval", why: "The CAB approves with the impact analysis, test results and backout plan in hand." },
          { text: "Schedule the maintenance window and notify stakeholders", why: "Approved changes go into an agreed window so users and support teams are prepared." },
          { text: "Implement the change following the standard operating procedure", why: "SOPs make the change repeatable and reduce mistakes." },
          { text: "Verify the result, then update diagrams, documentation and version control", why: "Documentation must match reality, or the next change starts from wrong assumptions." },
        ]}
      />
      <Sorter
        prompt="Which change-management element does this describe?"
        buckets={["Impact analysis", "Backout plan", "Maintenance window", "Fail forward", "Dependencies", "Allow list update"]}
        items={[
          { text: "If the new load balancer config breaks checkout, restore the previous config file and restart the service.", answer: 1, why: "A pre-planned way to return to the last known good state." },
          { text: "Changes to the payroll system happen only Sunday 01:00-04:00, when nobody is running payroll.", answer: 2, why: "An agreed time that minimizes business disruption." },
          { text: "The database schema migration can't be reversed, so the team deploys a hotfix to repair the bug instead of rolling back.", answer: 3, why: "Fixing forward with a new change when reverting is impossible or riskier." },
          { text: "Before the TLS library upgrade, the team lists which apps, partners and devices will be affected and whether any will lose connectivity.", answer: 0, why: "Identifying what a change affects, including its security consequences." },
          { text: "Upgrading the authentication service also requires upgrading the client library used by three internal apps.", answer: 4, why: "One component relies on another, so changing one forces work on the other." },
          { text: "A new monitoring agent must be added to the application control policy, or endpoints will block it.", answer: 5, why: "Application allow lists must be updated as part of the change, or the change fails or a control is bypassed." },
        ]}
      />
    </div>
  );
}
