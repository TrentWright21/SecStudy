"use client";
import { CheckCircle2, CircleDashed, XCircle, Info } from "lucide-react";
import { Card, CardBody, CardHeader, PageHeader, ProgressBar } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { masteryAll, masteryByDomain, mockExamBenchmark, pbqReadiness, scheduleFor } from "@/lib/state/derived";
import { BLUEPRINT } from "@/lib/content";

type Verdict = "met" | "not-met" | "no-data";

function Row({ verdict, title, detail }: { verdict: Verdict; title: string; detail: string }) {
  const icon =
    verdict === "met" ? <CheckCircle2 className="h-5 w-5 text-success" aria-label="Met" /> : verdict === "not-met" ? <XCircle className="h-5 w-5 text-danger" aria-label="Not met" /> : <CircleDashed className="h-5 w-5 text-muted" aria-label="Not measurable yet" />;
  return (
    <li className="flex gap-3 px-5 py-4">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div>
        <p className="font-medium">{title}</p>
        <p className="mt-0.5 text-sm text-muted">{detail}</p>
      </div>
    </li>
  );
}

const MONTH = 30 * 86_400_000;

export default function ReadinessPage() {
  const state = useStore((s) => s.state);
  const now = useNow();
  const mastery = masteryAll(state, now);
  const domains = masteryByDomain(mastery);
  const sched = scheduleFor(state, now);
  const doneDays = sched.days.filter((d) => d.status === "completed").length;

  const evidenced = mastery.filter((m) => m.distinctQuestions >= 6).length;
  const total = mastery.length;

  // Mock exams: first sittings of full-length forms from the reserved pool (retakes do not count).
  const mock = mockExamBenchmark(state);

  // PBQs: exam-mode attempts at PBQs never submitted before, in any mode.
  const pbq = pbqReadiness(state);

  const lowDomains = domains.filter((d) => d.score !== null && d.score < 80);
  const scoredDomains = domains.filter((d) => d.score !== null);

  const recent = state.reviewLog.filter((r) => r.retrievability !== null && now.getTime() - new Date(r.at).getTime() < MONTH);
  const recall = recent.length ? recent.filter((r) => r.rating > 1).length / recent.length : null;

  // Unseen-question success: first attempts only, outside the diagnostic.
  const first = state.attempts.filter((a) => a.firstAttempt && a.context !== "diagnostic");
  const firstAcc = first.length ? first.reduce((s, a) => s + a.score, 0) / first.length : null;

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Exam Readiness" description="Conservative preparation benchmarks computed from your own work. These are not CompTIA criteria." />

      <Card className="flex gap-3 p-4 text-sm text-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
        <p>
          The real exam is scored on a {BLUEPRINT.scaleMin}-{BLUEPRINT.scaleMax} scale with {BLUEPRINT.passingScore} to pass, and CompTIA does not publish how
          raw answers map to that scale. This page never converts a practice percentage into a scaled score and never shows a probability of passing.
        </p>
      </Card>

      <Card>
        <CardHeader title="Benchmarks" />
        <ul className="divide-y divide-border">
          <Row
            verdict={evidenced === total ? "met" : evidenced === 0 ? "no-data" : "not-met"}
            title="Every objective studied with enough evidence"
            detail={`${evidenced} of ${total} objectives have 6+ distinct practice questions answered (diagnostic excluded).`}
          />
          <Row
            verdict={scoredDomains.length < 5 ? "no-data" : lowDomains.length ? "not-met" : "met"}
            title="No domain below 80% mastery"
            detail={
              scoredDomains.length < 5
                ? `${scoredDomains.length} of 5 domains have mastery evidence so far.`
                : lowDomains.length
                  ? `Below 80%: ${lowDomains.map((d) => `${d.domain.id}.0 (${d.score}%)`).join(", ")}.`
                  : "All five domains are at or above 80%."
            }
          />
          <Row
            verdict={mock.verdict}
            title={`${mock.threshold}%+ fully correct on ${mock.needed} of your ${mock.window} most recent full-length mock exams`}
            detail={
              mock.recent.length === 0
                ? "No full-length mock exam submitted yet. They are scheduled for days 52, 55 and 58, and are on the Practice Exams page."
                : `First sittings only, newest first: ${mock.recent.map((s) => `${s.pctCorrect}% (${s.correct} of ${s.total})`).join(", ")}. ${mock.reached} reached ${mock.threshold}%.` +
                  (mock.recent.length < mock.needed ? ` At least ${mock.needed} sittings are needed.` : "")
            }
          />
          <Row
            verdict={pbq.verdict}
            title={`${pbq.thresholdPct}%+ average on ${pbq.minPbqs} or more performance-based questions (PBQs) in exam mode`}
            detail={
              pbq.counted === 0
                ? "No exam-mode PBQ submitted yet. Exam-mode sets are scheduled for days 51, 54, 56 and 57, each mock exam opens with three, and the PBQ page has the rest."
                : `First attempts in exam mode only: ${pbq.averagePct}% average across ${pbq.counted} PBQ(s).` +
                  (pbq.counted < pbq.minPbqs ? ` At least ${pbq.minPbqs} are needed.` : "") +
                  " Partial credit follows this app's own rules, because CompTIA does not publish how PBQs are scored."
            }
          />
          <Row
            verdict={recall === null ? "no-data" : recall >= 0.85 ? "met" : "not-met"}
            title="Good flashcard retention (85%+ recalled in the last 30 days)"
            detail={recall === null ? "No flashcard reviews in the last 30 days." : `${Math.round(recall * 100)}% of ${recent.length} reviews were recalled (rated Hard, Good or Easy).`}
          />
          <Row
            verdict={firstAcc === null ? "no-data" : first.length >= 100 && firstAcc >= 0.85 ? "met" : "not-met"}
            title="Success on unseen questions (85%+ over 100+ first attempts)"
            detail={firstAcc === null ? "No first attempts outside the diagnostic yet." : `${Math.round(firstAcc * 100)}% across ${first.length} first attempt(s).`}
          />
        </ul>
      </Card>

      <Card>
        <CardHeader title="Domain mastery" description="Evidence-weighted average of objective mastery. Blank means no evidence yet." />
        <CardBody className="space-y-3">
          {domains.map((d) => (
            <div key={d.domain.id}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{d.domain.id}.0 {d.domain.name} <span className="text-muted">({d.domain.weight}%)</span></span>
                <span className="text-muted">{d.score === null ? "no evidence" : `${d.score}% · ${d.covered}/${d.total} objectives`}</span>
              </div>
              <ProgressBar value={d.score ?? 0} color={d.domain.color} label={`Domain ${d.domain.id} mastery`} />
            </div>
          ))}
        </CardBody>
      </Card>
      <p className="text-xs text-muted">Curriculum progress: {doneDays} of 60 days completed.</p>
    </div>
  );
}
