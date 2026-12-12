"use client";
/**
 * Day 43 lab: using data, artifacts and sources in an investigation.
 * Part 1 matches investigation questions to the data source that answers them.
 * Part 2 parses five log excerpts, normalizes their times and correlates them (lib/investigation/timeline),
 * then asks the learner to flag the abnormal entries and choose the explanation the evidence supports.
 * Part 3 sorts evidence techniques. Part 4 sorts stakeholders.
 * The organization, people, addresses and log formats are invented for the exercise.
 */
import { useState } from "react";
import { useFirstTries, useLabKey } from "@/components/labs/lab-context";
import { cn } from "@/components/ui";
import { buildTimeline, clock, correlate, misplaced, normalizeLine, type LogEvent, type Rule, type SourceSchema, type TimedEvent } from "@/lib/investigation/timeline";
import { Feedback, LineFlagger, Sorter, flagKey, type FlagLine } from "./kit";

// ------------------------------------------------------------------ Part 2: the evidence

interface Source {
  id: string;
  label: string;
  short: string;
  zone: string;
  schema: SourceSchema;
  lines: string[];
}

const SOURCES: Source[] = [
  {
    id: "door",
    label: "Door controller (physical access log)",
    short: "door",
    zone: "prints local time, UTC+2",
    schema: { aheadOfUtc: 120, fields: { time: "t", user: "badge" }, kindField: "event", kinds: { entry: "badge-entry", exit: "badge-exit" } },
    lines: ["t=08:02 door=main event=entry badge=p.lindqvist", "t=17:47 door=main event=exit badge=p.lindqvist", "t=18:20 door=side event=entry badge=c.adeyemi"],
  },
  {
    id: "idp",
    label: "Sign-in log (authentication)",
    short: "sign-in",
    zone: "prints UTC",
    schema: {
      aheadOfUtc: 0,
      fields: { time: "time", user: "user", ip: "src", count: "repeated", mfaPrompts: "mfa_prompts" },
      kindField: "result",
      kinds: { success: "signin-ok", failure: "signin-failed" },
    },
    lines: [
      "time=06:09 result=success user=p.lindqvist src=10.20.4.114 mfa_prompts=1",
      "time=14:02 result=success user=j.moreau src=10.20.4.120 mfa_prompts=1",
      "time=17:31 result=failure user=p.lindqvist src=203.0.113.77 repeated=6",
      "time=17:33 result=success user=p.lindqvist src=203.0.113.77 mfa_prompts=4",
    ],
  },
  {
    id: "vpn",
    label: "VPN accounting (logical access)",
    short: "vpn",
    zone: "prints UTC",
    schema: { aheadOfUtc: 0, fields: { time: "ts", user: "acct", ip: "assigned" }, kindField: "type", kinds: { start: "vpn-start", stop: "vpn-end" } },
    lines: ["ts=17:36 type=start acct=p.lindqvist peer=203.0.113.77 assigned=10.99.0.23", "ts=18:05 type=stop acct=p.lindqvist assigned=10.99.0.23 sent_mb=2100"],
  },
  {
    id: "files",
    label: "File server audit log",
    short: "files",
    zone: "prints local time, UTC+2",
    schema: { aheadOfUtc: 120, fields: { time: "when", user: "account", ip: "client", count: "files" }, kindField: "op", kinds: { read: "file-read" } },
    lines: ["when=10:15 op=read account=p.lindqvist client=10.20.4.114 share=clients files=14", "when=19:40 op=read account=p.lindqvist client=10.99.0.23 share=clients files=1240"],
  },
  {
    id: "flow",
    label: "Flow records (IPFIX collector)",
    short: "flow",
    zone: "prints UTC",
    schema: { aheadOfUtc: 0, fields: { time: "end", ip: "dst", bytes: "bytes" }, defaultKind: "flow" },
    lines: ["end=17:58 src=10.20.1.10 sport=445 dst=10.99.0.23 bytes=2100000000"],
  },
];

const SHORT: Record<string, string> = Object.fromEntries(SOURCES.map((s) => [s.id, s.short]));
const AHEAD: Record<string, number> = Object.fromEntries(SOURCES.map((s) => [s.id, s.schema.aheadOfUtc]));

/** Every line, parsed and converted to the common shape. */
const EVENTS: LogEvent[] = SOURCES.flatMap((s) => s.lines.map((line) => normalizeLine(s.id, line, s.schema))).filter((e): e is LogEvent => e !== null);

const RAW = buildTimeline(EVENTS, AHEAD, false);
const TRUE = buildTimeline(EVENTS, AHEAD, true);
const MISPLACED = misplaced(EVENTS, AHEAD);
const FALSE_ALARM = correlate(RAW).some((f) => f.rule === "access-outside-session");
const FOUND = correlate(TRUE);

function describe(e: TimedEvent): string {
  const n = (e.count ?? 1).toLocaleString("en-US");
  switch (e.kind) {
    case "badge-entry":
      return `entry: ${e.user}`;
    case "badge-exit":
      return `exit: ${e.user}`;
    case "signin-failed":
      return `FAILED x${n}: ${e.user} from ${e.ip}`;
    case "signin-ok":
      return `ok: ${e.user} from ${e.ip}, ${e.mfaPrompts ?? 0} MFA prompt${e.mfaPrompts === 1 ? "" : "s"}`;
    case "vpn-start":
      return `start: ${e.user}, given address ${e.ip}`;
    case "vpn-end":
      return `end: ${e.user}, address ${e.ip}`;
    case "file-read":
      return `read ${n} file${n === "1" ? "" : "s"}: ${e.user} from ${e.ip}`;
    case "flow":
      return `${((e.bytes ?? 0) / 1e9).toFixed(1)} GB: file server to ${e.ip}`;
  }
}

const row = (e: TimedEvent, utc: boolean) => `${utc ? clock(e.at) : e.printed} ${SHORT[e.source].padEnd(7)} ${describe(e)}`;

const RULE: Record<Rule, { title: string; why: string }> = {
  "failed-burst": {
    title: "Burst of failed sign-ins",
    why: "Six failures in a row from an outside address: someone is guessing or testing a password.",
  },
  "failures-then-success": {
    title: "Success straight after the failures",
    why: "The same address then signs in. Joining the two entries is correlation, and it is what turns a list of failures into an alert.",
  },
  "mfa-fatigue": {
    title: "Four MFA prompts before one was approved",
    why: "Repeated push prompts until one is approved is MFA fatigue (Day 21). The door log shows the employee had already left the building.",
  },
  "mass-read": {
    title: "1,240 files read in one go",
    why: "The same account read 14 files during the working day. Reading 1,240 from a VPN address within minutes of connecting is collection before theft.",
  },
  "large-transfer": {
    title: "2.1 GB sent to the VPN address",
    why: "The flow record shows how much left the file server, when, and where it went, although nobody captured the contents.",
  },
  "access-outside-session": {
    title: "File access with no session open",
    why: "A VPN address was used when its session was not open. On a correctly ordered timeline this does not occur.",
  },
};

const TIMELINE_LINES: FlagLine[] = TRUE.map((e) => {
  const rules = FOUND.filter((f) => f.id === e.id).map((f) => f.rule);
  const text = row(e, true);
  if (rules.length === 0) return { text };
  return { text, finding: { title: rules.map((r) => RULE[r].title).join("; "), category: "Abnormal activity", fix: rules.map((r) => RULE[r].why).join(" ") } };
});

const CONCLUSIONS = [
  {
    id: "insider",
    label: "The employee copied the files from their desk before going home",
    ok: false,
    why: "The door log shows the employee left at 15:47 UTC. The 1,240 files were read at 17:40 UTC from a VPN address, not from the desk PC.",
  },
  {
    id: "unreliable",
    label: "Nothing can be concluded, because the logs contradict each other",
    ok: false,
    why: "The contradiction came from comparing local times with UTC. Once every source is converted to one zone, the logs agree.",
  },
  {
    id: "takeover",
    label: "The account was probably taken over and used from outside",
    ok: true,
    why: "Failed guesses, then a success after four MFA prompts, from an outside address, after the employee had left. Treat the account as compromised: disable it, end its sessions and reset its credentials. It is still a working theory. The employee's own devices and an interview, arranged with HR, will confirm or change it.",
  },
];

function TimelineInvestigation() {
  const [utc, setUtc] = useState(false);
  const [pick, setPick] = useState<string | null>(null);
  const picked = CONCLUSIONS.find((c) => c.id === pick);
  // The corrected timeline is not on screen until the times are converted, so its answer key is registered here.
  useLabKey("timeline-anomalies", () => flagKey(TIMELINE_LINES, "What it shows"));
  // In a lab the first conclusion chosen is the one that is graded.
  const first = useFirstTries("timeline-conclusion", 1, () =>
    CONCLUSIONS.filter((c) => c.ok).map((c) => ({ text: "What does the evidence support?", answer: c.label, why: c.why })),
  );

  return (
    <section className="space-y-4" aria-label="Investigate suspicious user behavior across log sources">
      <h4 className="text-sm font-semibold">Part 2: one account, five logs</h4>
      <p className="text-sm text-muted">
        An alert at Willowcreek Analytics (fictional) says the account p.lindqvist moved an unusual amount of data last night. Did the employee take client files, or did someone else use the account? Five
        systems each recorded part of the story, in their own format and their own time zone.
      </p>
      <div className="grid gap-3 lg:grid-cols-2">
        {SOURCES.map((s) => (
          <div key={s.id} className="rounded-lg border border-border p-3">
            <p className="text-xs font-semibold">
              {s.label} <span className="font-normal text-muted">· {s.zone}</span>
            </p>
            <ul className="mt-2 space-y-1 font-mono text-xs text-muted">
              {s.lines.map((line) => (
                <li key={line} className="break-all">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="text-sm text-muted">
        Parsing has pulled the fields out of each line, and normalization has given them common names: <code>badge</code>, <code>user</code>, <code>acct</code> and <code>account</code> are all the user. One thing
        is still not normalized: the time.
      </p>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" checked={utc} onChange={(e) => setUtc(e.target.checked)} className="mt-1" />
        <span>Convert every source to UTC before sorting</span>
      </label>
      {!utc ? (
        <div className="space-y-3" aria-live="polite">
          <ol className="overflow-x-auto rounded-lg border border-border bg-surface-2 p-3 font-mono text-xs" aria-label="Merged timeline">
            {RAW.map((e) => (
              <li key={e.id} className="whitespace-pre">
                {row(e, false)}
              </li>
            ))}
          </ol>
          <p className="text-sm" data-testid="tl-status">
            Sorted by the time printed in each log. {MISPLACED} of {EVENTS.length} entries are out of their true position
            {FALSE_ALARM ? ", and the correlation rules report files read from a VPN address after its session had closed" : ""}.
          </p>
          <p className="text-sm text-muted">Read it as it stands: the employee badges out after signing in remotely, and the files are read after the VPN session ends. Neither makes sense.</p>
        </div>
      ) : (
        <div className="space-y-4" aria-live="polite">
          <p className="text-sm" data-testid="tl-status">
            Sorted in UTC. Every entry is in its true position, and the impossible sequence has gone.
          </p>
          <LineFlagger task="timeline-anomalies" key="utc" lines={TIMELINE_LINES} fixLabel="What it shows" intro="This is the corrected timeline, with all times in UTC. Select every entry that shows abnormal activity." />
          <fieldset className="space-y-2 rounded-lg border border-border p-3">
            <legend className="px-1 text-sm font-semibold">What does the evidence support?</legend>
            {CONCLUSIONS.map((c) => (
              <label key={c.id} className={cn("flex items-start gap-2 rounded-md border px-2 py-1.5 text-sm", pick === c.id ? "border-accent bg-accent/10" : "border-transparent hover:bg-surface-2")}>
                <input type="radio" name="tl-conclusion" checked={pick === c.id} onChange={() => {
                    setPick(c.id);
                    first("conclusion", c.ok);
                  }} className="mt-1" />
                <span>{c.label}</span>
              </label>
            ))}
            {picked && <Feedback ok={picked.ok} title={picked.ok ? "Supported" : "Not supported"} why={picked.why} />}
          </fieldset>
        </div>
      )}
    </section>
  );
}

// ------------------------------------------------------------------ component

export function InvestigationTimelineLab() {
  return (
    <div className="space-y-8">
      <section className="space-y-4" aria-label="Match questions to data sources">
        <h4 className="text-sm font-semibold">Part 1: which source answers the question?</h4>
        <Sorter task="data-sources"
          prompt="Which data source answers this question best?"
          buckets={["Authentication log", "Physical access log", "NetFlow/IPFIX", "Packet capture", "Endpoint log", "Metadata"]}
          items={[
            {
              text: "How much data left the file server for an outside address last night, and at what time?",
              answer: 2,
              why: "Flow records summarize every conversation: addresses, ports, times and byte counts. They are small enough to keep for months.",
            },
            {
              text: "What exactly was typed into the unencrypted administration session?",
              answer: 3,
              why: "Only a packet capture holds the contents of the traffic. Flow records would show that the session happened, not what was in it.",
            },
            {
              text: "Was this password guessed, or did the person signing in know it first time?",
              answer: 0,
              why: "The authentication log shows the failures before the success, the address they came from and whether MFA was passed.",
            },
            {
              text: "Was the employee in the building when their account was used at their desk?",
              answer: 1,
              why: "Badge readers record who came through which door and when. Surveillance footage can then confirm who was actually holding the badge.",
            },
            {
              text: "Which program on the laptop launched the script, and which USB drive was plugged in?",
              answer: 4,
              why: "Endpoint logs and the endpoint security agent record process starts, file changes and removable devices on the machine itself.",
            },
            {
              text: "When was this document created, and which user name is recorded as its author?",
              answer: 5,
              why: "Metadata is data about data: a file's timestamps, owner and author, or an email's headers. It often survives when the content has been changed.",
            },
            {
              text: "The traffic was encrypted. Which internal host talked to the suspicious address, how often and for how long?",
              answer: 2,
              why: "Encryption hides the contents but not the conversation. Flow records still show who talked to whom, when and how much.",
            },
          ]}
        />
      </section>
      <TimelineInvestigation />
      <section className="space-y-4" aria-label="Sort evidence techniques">
        <h4 className="text-sm font-semibold">Part 3: keeping evidence intact</h4>
        <Sorter task="evidence-techniques"
          prompt="Which technique is this?"
          buckets={["Hashing (file or log integrity)", "Memory dump", "Bit-level copy", "Snapshot"]}
          items={[
            {
              text: "Before analysis starts, the examiner records a SHA-256 value for the exported log file, and checks it again before writing the report.",
              answer: 0,
              why: "A matching hash shows the file has not changed since it was collected.",
            },
            {
              text: "The contents of a running server's RAM are written to a file, so that processes, network connections and keys that exist only in memory can be examined.",
              answer: 1,
              why: "A memory dump captures the most volatile evidence. It has to be taken before the machine is powered off.",
            },
            {
              text: "Every sector of a laptop's drive is copied through a write blocker, including deleted files and unused space.",
              answer: 2,
              why: "A bit-level copy, also called a bit stream or forensic image, reproduces the whole medium, not only the files you can see.",
            },
            {
              text: "The cloud console saves the state of a running virtual machine at this moment, so that the investigation can work on a copy while the original is isolated.",
              answer: 3,
              why: "A snapshot records the state of a virtual machine or volume at a point in time. It is quick, and it needs no physical access.",
            },
            {
              text: "A technician copied the user's folders to an external drive by dragging them across. Deleted files are missing. What should have been made?",
              answer: 2,
              why: "Copying files is a logical copy. It leaves out deleted files and the remnants in free and slack space, which only a bit-level copy includes.",
            },
            {
              text: "Digests of the archived logs are kept on read-only media, so that any later change to a log file can be detected.",
              answer: 0,
              why: "This is log file integrity checking: calculate a message digest for each file and store it where it cannot be altered.",
            },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Sort stakeholders">
        <h4 className="text-sm font-semibold">Part 4: who do you bring in?</h4>
        <Sorter task="investigation-stakeholders"
          prompt="Which stakeholder does the investigator need?"
          buckets={["Human Resources (HR)", "Accounts", "Legal"]}
          items={[
            {
              text: "The evidence points at a named employee. Someone has to arrange the interview and decide whether any disciplinary process starts.",
              answer: 0,
              why: "HR owns the employment relationship and its procedures. Security supplies the evidence; it does not discipline staff.",
            },
            {
              text: "You need to know whether the supplier invoices the suspect approved were actually paid, and into which bank account.",
              answer: 1,
              why: "The accounts department holds the payment records and can read them properly. Fraud investigations depend on it.",
            },
            {
              text: "You are not sure whether you are allowed to read the personal messages found on an employee's company laptop.",
              answer: 2,
              why: "Privacy and employment law differ by country. Legal counsel decides what the investigation may collect and read.",
            },
            {
              text: "You need the employee's role, working hours and approved leave to judge whether last night's activity was normal for them.",
              answer: 0,
              why: "HR holds the personnel records that give log entries their context.",
            },
            {
              text: "The evidence may be used in court, and a regulator may have to be told about the breach.",
              answer: 2,
              why: "Legal counsel advises on preserving evidence, legal holds and reporting duties.",
            },
            {
              text: "Payroll shows a salary payment last month to an employee who left in March.",
              answer: 1,
              why: "The accounts department can trace the payment and stop the next one, while security works out who changed the record.",
            },
          ]}
        />
      </section>
    </div>
  );
}
