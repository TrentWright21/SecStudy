import { NotBuiltYet, PageHeader } from "@/components/ui";

export default function LabsPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Labs" description="Guided, hands-on exercises in a simulated environment." />
      <NotBuiltYet
        phase="Phase 5 (see docs/IMPLEMENTATION_PLAN.md)"
        what={[
          "Offer 30+ guided labs with a fictional organization: log analysis, firewall rules, certificate inspection, hardening checklists, incident triage",
          "Check each step's result and explain mistakes",
          "Record completion and feed lab results into objective mastery",
        ]}
        now="Until then, the interactive diagrams inside each lesson (for example the CIA classifier and AAA flow on day 4) are the hands-on practice."
      />
    </div>
  );
}
