import { NotBuiltYet, PageHeader } from "@/components/ui";

export default function PbqPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Performance-Based Questions" description="Simulation-style tasks similar in kind to the exam's PBQs." />
      <NotBuiltYet
        phase="Phase 5 (see docs/IMPLEMENTATION_PLAN.md)"
        what={[
          "Offer 40+ original PBQs: drag-and-drop matching, firewall rule ordering, log triage, network placement, and certificate troubleshooting",
          "Award partial credit where a task has several parts, and accept any valid end state where several solutions work",
          "Time each PBQ and show a step-by-step explanation afterwards",
        ]}
        now="CompTIA does not publish how many PBQs appear or exactly how they are scored, so the app will make no claims about either."
      />
    </div>
  );
}
