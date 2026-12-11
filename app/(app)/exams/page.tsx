import { NotBuiltYet, PageHeader } from "@/components/ui";

export default function ExamsPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Practice Exams" description="Full-length timed mock exams drawn from a reserved question pool." />
      <NotBuiltYet
        phase="Phase 5 (see docs/IMPLEMENTATION_PLAN.md)"
        what={[
          "Run 5+ full mock exams (90 questions, 90 minutes) weighted by the official domain percentages",
          "Use only the reserved mock pool, so questions are unseen in daily practice",
          "Show results by domain and objective, flag-for-review, and a review mode afterwards",
          "Report raw percentages only, never a predicted scaled score",
        ]}
        now="The question bank already supports a timed-style mode with no feedback until the end."
      />
    </div>
  );
}
