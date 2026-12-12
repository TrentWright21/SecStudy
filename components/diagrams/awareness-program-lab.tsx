"use client";
/**
 * Day 50 exercise: security awareness.
 * Part 1 sorts situations by delivery method. Part 2 shows three phishing simulations and asks which statements
 * for a managerial report the results support; the rates and the verdicts are computed by lib/awareness/metrics.
 * Part 3 scores six people's behaviour risk and asks which type of training each needs next.
 * Part 4 matches situations to the common training topics in the objective.
 * The company, people and results are invented for the exercise.
 */
import { WEIGHTS, clickRate, comparable, highestClickRate, nextTraining, pct, reportRate, reportingRoseEverywhere, riskBand, riskScore, totals, type Difficulty, type TrainingType } from "@/lib/awareness/metrics";
import { CAMPAIGNS, COMPLETION, DEPTS, PEOPLE } from "@/lib/awareness/scenario";
import { Sorter, type SorterItem } from "./kit";

// ------------------------------------------------------------------ Part 2: simulation results

const DIFFICULTY: Record<Difficulty, string> = { least: "Least difficult to detect", moderate: "Moderately difficult to detect", very: "Very difficult to detect" };

const [MARCH, JUNE, SEPTEMBER] = CAMPAIGNS;
const T1 = totals(MARCH);
const T2 = totals(JUNE);
const T3 = totals(SEPTEMBER);

const CLAIMS: { text: string; holds: boolean; why: string }[] = [
  {
    text: "Between March and June, two emails of the same difficulty, the click rate fell and the reporting rate rose.",
    holds: comparable(MARCH, JUNE) && clickRate(T2) < clickRate(T1) && reportRate(T2) > reportRate(T1),
    why: `Both emails were rated least difficult, so they can be compared. Clicks fell from ${pct(clickRate(T1))} to ${pct(clickRate(T2))}, and reports rose from ${pct(reportRate(T1))} to ${pct(reportRate(T2))}.`,
  },
  {
    text: "The September result shows that the training has stopped working, because more people clicked than in June.",
    holds: comparable(JUNE, SEPTEMBER) && clickRate(T3) > clickRate(T2),
    why: `The click rate did rise, from ${pct(clickRate(T2))} to ${pct(clickRate(T3))}, but the September email was rated very difficult and the June one least difficult, so the two are not comparable. NIST's Phish Scale guide says a very difficult email 'might understandably result in high click rates'. Reporting rose again, to ${pct(reportRate(T3))}.`,
  },
  {
    text: "Everyone completed the yearly module, so the risk from phishing has been dealt with.",
    holds: COMPLETION === 1 && T3.clicked === 0,
    why: `Completion measures attendance, not behaviour. With ${pct(COMPLETION)} completion, ${T3.clicked} people still clicked in September.`,
  },
  {
    text: "Sales had the highest click rate on both of the easier emails, so it is a candidate for targeted training.",
    holds: highestClickRate(MARCH) === "Sales" && highestClickRate(JUNE) === "Sales",
    why: `Sales clicked most in March (${pct(clickRate(MARCH.results.Sales))}) and again in June (${pct(clickRate(JUNE.results.Sales))}). A pattern in one group, on comparable emails, is a good reason for targeted training.`,
  },
  {
    text: "Reporting rose in every department in every campaign.",
    holds: reportingRoseEverywhere(CAMPAIGNS),
    why: "All four departments reported more each time, even on the hardest email. Reporting is the behaviour the program most wants: one early report lets the security team warn everyone else.",
  },
];

const CLAIM_ITEMS: SorterItem[] = CLAIMS.map((c) => ({ text: c.text, answer: c.holds ? 0 : 1, why: c.why }));

// ------------------------------------------------------------------ Part 3: people

const TYPES: TrainingType[] = ["onboarding", "ongoing", "targeted", "corrective"];
const TYPE_LABEL: Record<TrainingType, string> = { onboarding: "Initial/onboarding", ongoing: "Ongoing", targeted: "Targeted", corrective: "Corrective" };

const PERSON_WHY: Record<string, string> = {
  Maya: "Three clicks out of four is a repeated mistake, so the next step is corrective training: private, specific to what went wrong, and supportive. NIST's guidance is that simulations 'should not be punitive, nor should any employee be called out for their response'. Her role will bring targeted training as well.",
  Priya: "A clean record and four reports. She stays on the ongoing program, and she is worth thanking: people who report are the program working.",
  Lena: "A new starter is trained before, or as soon as, she is given access. Until the initial training is done there is no record to score.",
  Jon: "His own record is clean, but an administrator's account is what attackers most want. Targeted training covers the attacks aimed at his role, such as attempts to capture an administrator's sign-in.",
  Omar: "One click is not a pattern. The overdue refresher is part of the ongoing program, so the next step is simply to complete it.",
  Dana: "One click and two reports is an ordinary record. It is the role that matters: someone who arranges payments on request is the natural target for business email compromise, so the training is targeted at that.",
};

const PEOPLE_ITEMS: SorterItem[] = PEOPLE.map((p) => {
  const score = riskScore(p);
  return {
    text: `${p.name}: ${p.role}`,
    facts: [
      ["Last four simulations", p.trained ? `Clicked ${p.clicks}, reported ${p.reports}` : "None received yet"],
      ["Training", !p.trained ? "Initial training not yet done" : p.overdue ? "Yearly refresher overdue" : "Up to date"],
      ["High-exposure role", p.highExposure ? "Yes" : "No"],
      ["Risk score", p.trained ? `${score} (${riskBand(score)})` : "Not scored yet"],
    ],
    answer: TYPES.indexOf(nextTraining(p)),
    why: PERSON_WHY[p.name],
  };
});

// ------------------------------------------------------------------ component

export function AwarenessProgramLab() {
  return (
    <div className="space-y-8">
      <section className="space-y-4" aria-label="Choose how to deliver the training">
        <h4 className="text-sm font-semibold">Part 1: how is the training delivered?</h4>
        <Sorter task="delivery-methods"
          prompt="Which delivery method is this?"
          buckets={["LMS", "Self-service portal", "One-to-one", "One-to-many"]}
          items={[
            {
              text: "Every employee is assigned a 20-minute module with a quiz. The system records who finished and their scores, and sends reminders to those who have not.",
              answer: 0,
              why: "A learning management system assigns courses, tracks completion and scores, and reminds people. Its records are also the evidence an auditor asks for.",
            },
            {
              text: "The security lead sits down with the finance director to walk through how payment requests will be verified from now on.",
              answer: 2,
              why: "One trainer and one learner. It costs the most per person, so it is kept for people whose role or situation justifies it.",
            },
            {
              text: "At 11 p.m. an employee wants to know how to report a suspicious text message. She finds the short guide and the report form herself on the intranet.",
              answer: 1,
              why: "A self-service portal lets people find guidance and act on it when they need it, without waiting for a course or a person.",
            },
            {
              text: "A live session for all 135 staff explains a new scam that is targeting the company's customers.",
              answer: 3,
              why: "One presenter and many learners: a briefing, a webinar or a recorded video. It reaches everyone quickly and is the same for all of them.",
            },
            {
              text: "A manager needs a list of who is overdue on the yearly refresher, by department.",
              answer: 0,
              why: "Tracking and reporting on completion is what an LMS is for. The list comes from its records.",
            },
            {
              text: "After clicking three simulated phishing emails, an employee has a private half-hour coaching session with a trainer.",
              answer: 2,
              why: "Corrective training is usually delivered one-to-one. It is private, and it deals with what that person actually found difficult.",
            },
          ]}
        />
      </section>

      <section className="space-y-4" aria-label="Read the phishing simulation results">
        <h4 className="text-sm font-semibold">Part 2: what do the results support?</h4>
        <p className="text-sm text-muted">
          Pinecrest Timber (fictional) sent three simulated phishing emails this year to all 135 staff. Each email was rated for how hard it is to detect. You are drafting the report for the managers. Decide which statements the results
          support.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {CAMPAIGNS.map((c) => {
            const t = totals(c);
            return (
              <div key={c.id} className="space-y-2 rounded-lg bg-surface-2 p-4 text-xs" data-testid={`campaign-${c.id}`}>
                <p className="text-sm font-medium">{c.label}</p>
                <p className="text-muted">{DIFFICULTY[c.difficulty]}</p>
                <ul className="space-y-1">
                  {DEPTS.map((d) => (
                    <li key={d}>
                      {d}: clicked {pct(clickRate(c.results[d]))}, reported {pct(reportRate(c.results[d]))}
                    </li>
                  ))}
                </ul>
                <p className="font-medium">
                  All staff: clicked {pct(clickRate(t))}, reported {pct(reportRate(t))}
                </p>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-muted">Yearly awareness module completed by {pct(COMPLETION)} of staff.</p>
        <Sorter task="report-claims" prompt="Do the results support this statement?" buckets={["Supported", "Not supported"]} items={CLAIM_ITEMS} />
      </section>

      <section className="space-y-4" aria-label="Score behavior risk and choose the training">
        <h4 className="text-sm font-semibold">Part 3: personnel behavior risk scoring</h4>
        <p className="text-sm text-muted">
          Pinecrest gives each person a simple risk score from their last four simulations: {WEIGHTS.click} points for each click, {WEIGHTS.overdue} if the yearly refresher is overdue, {WEIGHTS.highExposure} for a high-exposure role, and one
          point off for each report. A score of 7 or more is high and 3 to 6 is medium. The score is used to decide who needs help, not to punish. For each person, choose the training they need next.
        </p>
        <Sorter task="training-needs" prompt="Which training does this person need next?" buckets={TYPES.map((t) => TYPE_LABEL[t])} items={PEOPLE_ITEMS} />
      </section>

      <section className="space-y-4" aria-label="Match the situation to the training topic">
        <h4 className="text-sm font-semibold">Part 4: which topic covers it?</h4>
        <p className="text-sm text-muted">Several topics overlap. Choose the most specific one.</p>
        <Sorter task="training-topics"
          prompt="Which training topic covers this?"
          buckets={["Social engineering", "Emerging security topics", "Password and credential management", "Remote work", "BYOD", "Business email compromise", "Removable media and cables", "Situational awareness", "Operational security"]}
          items={[
            {
              text: "An email that appears to come from a known supplier says its bank details have changed, and asks for this month's payment to go to the new account.",
              answer: 5,
              why: "A request that 'appears to come from a known source making a legitimate request' is business email compromise. The defence is to verify any change of payment details by calling a number you already hold.",
            },
            {
              text: "Free charging cables are handed out at a trade show, and a USB stick labelled 'Salaries' is found in the car park.",
              answer: 6,
              why: "Removable media and cables. A USB device can carry malware or pose as a keyboard and type commands. Found devices go to IT, and unknown cables and chargers are not plugged in.",
            },
            {
              text: "An employee posts a photo of her new staff badge online and mentions next week's server room move.",
              answer: 8,
              why: "Operational security is about denying adversaries information about capabilities and intentions. Small details posted in public are exactly what an attacker's reconnaissance collects.",
            },
            {
              text: "A caller claiming to be from the IT help desk says there is a virus on an employee's computer and asks her to install a remote support tool.",
              answer: 0,
              why: "Social engineering: a pretext, borrowed authority and urgency. The answer is to end the call and contact the help desk through the known number.",
            },
            {
              text: "An employee uses the same password for the payroll system and a shopping site, and keeps it in a note on the desktop.",
              answer: 2,
              why: "Password and credential management: a unique, long password for each account, kept in a password manager, with MFA wherever it is offered.",
            },
            {
              text: "A stranger without a badge follows staff through the entrance, and nobody asks who they are visiting.",
              answer: 7,
              why: "Situational awareness: noticing what is out of place around you, such as tailgating, an unattended laptop or someone watching a screen, and acting on it or reporting it.",
            },
            {
              text: "An employee works from a café on public Wi-Fi with the screen facing the room, and at home lets a family member use the work laptop.",
              answer: 3,
              why: "Remote work training covers following the organization's telework rules, using the VPN, securing home Wi-Fi, locking the device and keeping work equipment for work.",
            },
            {
              text: "Staff have started pasting customer records into a public AI chatbot to draft replies faster.",
              answer: 1,
              why: "Emerging security topics are the new risks the yearly course has not caught up with yet, such as safe use of AI tools and AI-generated voices in scam calls. They are usually delivered as short updates.",
            },
            {
              text: "An employee reads work email on a personal phone that has no screen lock and has not been updated for two years.",
              answer: 4,
              why: "BYOD training explains the conditions for using a personal device for work: a screen lock, current updates, the management app, and reporting the device at once if it is lost.",
            },
          ]}
        />
      </section>
    </div>
  );
}
