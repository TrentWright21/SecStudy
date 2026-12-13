"use client";
import { CheckCircle2, CircleDashed, XCircle } from "lucide-react";
import { Card, CardHeader } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { firstAttemptSuccess, flashcardRetention, masteryAll, masteryByDomain, mockExamBenchmark, pbqReadiness } from "@/lib/state/derived";

type Verdict = "met" | "not-met" | "no-data";

function Row({ verdict, title, detail }: { verdict: Verdict; title: string; detail: string }) {
  const icon =
    verdict === "met" ? <CheckCircle2 className="h-5 w-5 text-success" aria-label="Met" /> : verdict === "not-met" ? <XCircle className="h-5 w-5 text-danger" aria-label="Not met" /> : <CircleDashed className="h-5 w-5 text-muted" aria-label="Not measurable yet" />;
  return (
    <li className="flex gap-3 px-5 py-4" data-verdict={verdict}>
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div>
        <p className="font-medium">{title}</p>
        <p className="mt-0.5 text-sm text-muted">{detail}</p>
      </div>
    </li>
  );
}


/**
 * The readiness benchmarks, computed from the learner's own work. They are
 * this app's conservative preparation checks, not CompTIA criteria, and none
 * of them is a scaled score or a chance of passing. Shown on the Exam
 * Readiness page and in the Day 60 readiness review.
 */
export function ReadinessBenchmarks() {
  const state = useStore((s) => s.state);
  const now = useNow();
  const mastery = masteryAll(state, now);
  const domains = masteryByDomain(mastery);

  const evidenced = mastery.filter((m) => m.distinctQuestions >= 6).length;
  const total = mastery.length;

  // Mock exams: first sittings of full-length forms from the reserved pool (retakes do not count).
  const mock = mockExamBenchmark(state);

  // PBQs: exam-mode attempts at PBQs never submitted before, in any mode.
  const pbq = pbqReadiness(state);

  const lowDomains = domains.filter((d) => d.score !== null && d.score < 80);
  const scoredDomains = domains.filter((d) => d.score !== null);

  // Flashcard retention: the course's cards only. Reviews of the learner's own cards are left out.
  const retention = flashcardRetention(state, now);
  const recall = retention.recall;
  const ownNote = retention.own > 0 ? ` Reviews of your own cards (${retention.own}) are not counted.` : "";

  // Unseen-question success: first attempts at exam-objective questions only, outside the diagnostic.
  const first = firstAttemptSuccess(state);
  const firstAcc = first.accuracy;

  return (
    <Card data-testid="readiness-benchmarks">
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
          detail={(recall === null ? "No repeat reviews of the course's cards in the last 30 days. A card's first review does not count, because there is nothing to recall yet." : `${Math.round(recall * 100)}% of ${retention.n} reviews were recalled (rated Hard, Good or Easy).`) + ownNote}
        />
        <Row
          verdict={firstAcc === null ? "no-data" : first.n >= 100 && firstAcc >= 0.85 ? "met" : "not-met"}
          title="Success on unseen questions (85%+ over 100+ first attempts)"
          detail={firstAcc === null ? "No first attempts outside the diagnostic yet." : `${Math.round(firstAcc * 100)}% across ${first.n} first attempt(s).`}
        />
      </ul>
    </Card>
  );
}
