"use client";
/** Day 14 lab: triage a fictional inbox across message channels and spot the indicators. All names and domains are fictional. */
import { useState } from "react";
import { FileText, Mail, MessageSquare, QrCode, RotateCcw, Smartphone, Users } from "lucide-react";
import { Button, cn } from "@/components/ui";
import { Feedback } from "./kit";
import { useLabTask } from "@/components/labs/lab-context";

type Channel = "Email" | "SMS" | "RCS" | "Instant message" | "Collaboration tool" | "QR code";

interface Msg {
  channel: Channel;
  from: string;
  subject?: string;
  body: string;
  attachment?: string;
  phish: boolean;
  indicators: string[];
  why: string;
}

const MESSAGES: Msg[] = [
  {
    channel: "Email",
    from: "IT Service Desk <it-support@willowcreek-helpdesk.example>",
    subject: "ACTION REQUIRED: mailbox will be deleted in 2 hours",
    body: "Your mailbox has exceeded its quota. Verify your password at the link below within 2 hours or all mail will be permanently deleted.",
    phish: true,
    indicators: ["Look-alike sender domain (not the company's own domain)", "Urgency and threat of loss", "Asks you to enter your password through a link"],
    why: "Credential phishing: urgency plus a password request from a domain that only resembles the real one.",
  },
  {
    channel: "Email",
    from: "Accounts Payable <ap@willowcreek.example>",
    subject: "Invoice 4471 - updated bank details",
    body: "Please see the attached invoice. Note our bank details have changed; enable editing and content to view the new account number.",
    attachment: "Invoice_4471.docm",
    phish: true,
    indicators: ["Macro-enabled attachment (.docm)", "Asks you to enable content", "Changed bank details (payment fraud pattern)"],
    why: "Attachment-based vector: a document with embedded macros that runs code once content is enabled. Joint CISA/NSA/FBI guidance recommends blocking macros by default.",
  },
  {
    channel: "SMS",
    from: "+1 555 0142",
    body: "PARCEL HELD: your delivery could not be completed. Pay the 1.99 redelivery fee: hxxp://parcel-redeliver.example/pay",
    phish: true,
    indicators: ["Unknown number", "Small payment request to harvest card details", "Link to an unfamiliar domain"],
    why: "Smishing (SMS phishing): a small fee is the hook to capture card details.",
  },
  {
    channel: "Collaboration tool",
    from: "Priya Natarajan (your manager, same workspace)",
    body: "Reminder: the team retro moved to 3 pm in Room 4B. Agenda is in the usual project folder.",
    phish: false,
    indicators: ["Known colleague inside your own workspace", "No link, attachment or request for credentials or money", "Consistent with normal work"],
    why: "Legitimate. Not every message is an attack; nothing here asks you to act unusually.",
  },
  {
    channel: "Instant message",
    from: "\"CEO Daniel Reyes\" (new external contact)",
    body: "Are you at your desk? I need you to buy six gift cards for a client today. Keep this confidential, I'm in meetings. Send me the codes.",
    phish: true,
    indicators: ["Impersonates an executive from an external account", "Gift card request", "Secrecy and urgency"],
    why: "Executive impersonation over instant messaging; gift cards are a classic untraceable payment.",
  },
  {
    channel: "QR code",
    from: "Sticker on a parking pay station",
    body: "\"New! Scan to pay for parking\" sticker placed over the original QR code, leading to a payment page.",
    phish: true,
    indicators: ["Sticker placed over the original code", "Leads to a payment page", "You can't see the URL before scanning"],
    why: "Image-based vector (QR code). The FTC warns of scammers covering legitimate parking-meter codes with their own to steal money and personal information.",
  },
  {
    channel: "Email",
    from: "Payroll <payroll@willowcreek.example>",
    subject: "Your December pay statement is available",
    body: "Your pay statement is available in the HR portal. Sign in as usual through the company intranet. We never ask for your password by email.",
    phish: false,
    indicators: ["Company's own domain", "No link or attachment; tells you to use the usual route", "Expected, routine message"],
    why: "Legitimate. It directs you to a known route rather than a link, the safe pattern to follow.",
  },
  {
    channel: "Email",
    from: "Document Share <noreply@files-secure.example>",
    subject: "Riverbend contract.pdf shared with you",
    body: "Open the attached PDF to view the contract. If it doesn't display, click 'Verify you are human' and follow the steps shown.",
    attachment: "Riverbend_contract.pdf",
    phish: true,
    indicators: ["Unexpected file share from an unknown service", "PDF that sends you to a link", "Fake CAPTCHA ('verify you are human') step"],
    why: "Attachment- and image-based vectors combined: a PDF used as a lure, leading to a fake CAPTCHA page that tricks users into actions that install malware or capture credentials.",
  },
  {
    channel: "RCS",
    from: "Bank Alerts (unverified sender)",
    body: "Unusual sign-in detected. Tap the button to secure your account and confirm your one-time code.",
    phish: true,
    indicators: ["Unverified business sender", "Asks for a one-time code", "Fear of account compromise"],
    why: "Rich Communication Services messages can show branding and buttons, which makes fakes look convincing. Real banks don't ask you to send back a one-time code.",
  },
];

const ICON: Record<Channel, typeof Mail> = {
  Email: Mail,
  SMS: Smartphone,
  RCS: Smartphone,
  "Instant message": MessageSquare,
  "Collaboration tool": Users,
  "QR code": QrCode,
};

export function InboxTriage() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<boolean | null>(null);
  const [right, setRight] = useState(0);
  const report = useLabTask("inbox-triage", () =>
    MESSAGES.map((x) => ({ text: `${x.channel}, from ${x.from}${x.subject ? `: "${x.subject}"` : ""}`, answer: x.phish ? "Phishing" : "Legitimate", why: `${x.why} Indicators: ${x.indicators.join("; ")}.` })),
  );

  if (i >= MESSAGES.length) {
    return (
      <div className="rounded-lg border border-border p-6 text-center" role="status">
        <p className="text-lg font-semibold">{right} / {MESSAGES.length} triaged correctly</p>
        <p className="mt-1 text-sm text-muted">
          {right === MESSAGES.length ? "Every call right." : "Review the indicators for the ones you missed: sender, urgency, the request, and the route it asks you to take."}
        </p>
        <Button className="mt-4" variant="secondary" onClick={() => { setI(0); setPick(null); setRight(0); }}>
          <RotateCcw className="mr-1.5 h-4 w-4" /> Start again
        </Button>
      </div>
    );
  }

  const m = MESSAGES[i];
  const Icon = ICON[m.channel];
  const choose = (phish: boolean) => {
    if (pick !== null) return;
    setPick(phish);
    const after = right + (phish === m.phish ? 1 : 0);
    setRight(after);
    if (i + 1 === MESSAGES.length) report({ right: after, total: MESSAGES.length });
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted">Message {i + 1} of {MESSAGES.length} · {right} correct so far</p>
      <div className="rounded-lg border border-border bg-surface-2 p-4 text-sm">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
          <Icon className="h-4 w-4" aria-hidden /> {m.channel}
        </p>
        <p className="mt-2"><span className="text-muted">From:</span> {m.from}</p>
        {m.subject && <p><span className="text-muted">Subject:</span> <b>{m.subject}</b></p>}
        <p className="mt-2 whitespace-pre-line">{m.body}</p>
        {m.attachment && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded border border-border px-2 py-1 text-xs">
            <FileText className="h-3.5 w-3.5" aria-hidden /> {m.attachment}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Your call">
        {[true, false].map((v) => (
          <button
            key={String(v)}
            type="button"
            role="radio"
            aria-checked={pick === v}
            onClick={() => choose(v)}
            className={cn(
              "rounded-lg border px-4 py-2 text-sm",
              pick === null && "border-border hover:bg-surface-2",
              pick !== null && v === m.phish && "border-success bg-success/10",
              pick === v && v !== m.phish && "border-danger bg-danger/10",
            )}
          >
            {v ? "Report as phishing" : "Looks legitimate"}
          </button>
        ))}
      </div>
      {pick !== null && (
        <div className="space-y-2">
          <Feedback ok={pick === m.phish} title={m.phish ? "Phishing" : "Legitimate"} why={m.why} />
          <ul className="list-disc pl-6 text-sm text-muted">
            {m.indicators.map((x) => <li key={x}>{x}</li>)}
          </ul>
          <Button onClick={() => { setI(i + 1); setPick(null); }}>Next message</Button>
        </div>
      )}
    </div>
  );
}
