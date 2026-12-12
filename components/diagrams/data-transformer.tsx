"use client";
/**
 * Day 28: watch one fictional customer record change under masking,
 * tokenization, hashing, encryption and de-identification. Hashing and
 * encryption run for real in the browser with the Web Crypto API.
 */
import { useState } from "react";
import { Button, cn } from "@/components/ui";
import { Sorter } from "./kit";

type Rec = Record<"Name" | "Email" | "Card number" | "Date of birth" | "Postcode" | "Diagnosis", string>;

const ORIGINAL: Rec = {
  Name: "Jordan Avery",
  Email: "jordan.avery@mail.example",
  "Card number": "4000 1234 5678 9010",
  "Date of birth": "1988-04-17",
  Postcode: "RB4 7QT",
  Diagnosis: "Asthma",
};

type Method = "Original" | "Masking" | "Tokenization" | "Hashing" | "Encryption" | "De-identification";

const PROPS: Record<Method, { reversible: string; use: string }> = {
  Original: { reversible: "n/a", use: "The real record. Anyone who sees it sees everything." },
  Masking: { reversible: "No (for the viewer). The original still exists in the source system.", use: "Showing staff or receipts only what they need, e.g. the last 4 digits of a card." },
  Tokenization: { reversible: "Yes, but only by the token vault that holds the mapping.", use: "Keeping card numbers out of most systems; the token is useless if stolen." },
  Hashing: { reversible: "No. One-way. The same input always gives the same hash.", use: "Integrity checks and password storage (with salt). Short, guessable values like card numbers can be brute-forced, so add a secret or salt." },
  Encryption: { reversible: "Yes, with the key.", use: "Protecting data at rest and in transit while keeping it fully recoverable for authorized users." },
  "De-identification": { reversible: "Designed not to be; re-identification risk must still be assessed.", use: "Sharing data for research or analytics without identifying people." },
};

function b64(buf: ArrayBuffer) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}
async function sha256(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("");
}

function randomToken() {
  const a = new Uint32Array(2);
  crypto.getRandomValues(a);
  return `tok_${a[0].toString(36)}${a[1].toString(36)}`;
}

export function DataTransformer() {
  const [method, setMethod] = useState<Method>("Original");
  const [shown, setShown] = useState<Rec>(ORIGINAL);
  const [vault, setVault] = useState<Record<string, string>>({});

  async function apply(m: Method) {
    setMethod(m);
    const o = ORIGINAL;
    if (m === "Original") return setShown(o);
    if (m === "Masking") {
      return setShown({
        Name: "J***** A****",
        Email: "j***********@mail.example",
        "Card number": "**** **** **** " + o["Card number"].slice(-4),
        "Date of birth": "****-**-**",
        Postcode: o.Postcode.slice(0, 3) + " ***",
        Diagnosis: "********",
      });
    }
    if (m === "Tokenization") {
      const v = { ...vault };
      const tok = (val: string) => {
        const existing = Object.entries(v).find(([, orig]) => orig === val);
        if (existing) return existing[0];
        const t = randomToken();
        v[t] = val;
        return t;
      };
      const out: Rec = { ...o, "Card number": tok(o["Card number"]), Email: tok(o.Email) };
      setVault(v);
      return setShown(out);
    }
    if (m === "Hashing") {
      const out = {} as Rec;
      for (const k of Object.keys(o) as (keyof Rec)[]) out[k] = (await sha256(o[k])).slice(0, 24) + "…";
      return setShown(out);
    }
    if (m === "Encryption") {
      const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt"]);
      const out = {} as Rec;
      for (const k of Object.keys(o) as (keyof Rec)[]) {
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(o[k]));
        out[k] = b64(ct).slice(0, 24) + "…";
      }
      return setShown(out);
    }
    // De-identification: remove direct identifiers, generalize quasi-identifiers.
    return setShown({
      Name: "(removed)",
      Email: "(removed)",
      "Card number": "(removed)",
      "Date of birth": "1980-1989",
      Postcode: o.Postcode.slice(0, 2) + " area",
      Diagnosis: o.Diagnosis,
    });
  }

  const methods: Method[] = ["Original", "Masking", "Tokenization", "Hashing", "Encryption", "De-identification"];

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <p className="text-sm text-muted">
          One fictional customer record. Apply each method and watch what changes. Hashing (SHA-256) and encryption (AES-GCM with a fresh
          random key) run for real in your browser; outputs are shortened for display.
        </p>
        <div className="flex flex-wrap gap-2">
          {methods.map((m) => (
            <Button key={m} variant={m === method ? "primary" : "secondary"} aria-pressed={m === method} onClick={() => void apply(m)}>
              {m}
            </Button>
          ))}
        </div>
        <table className="w-full text-sm">
          <tbody>
            {(Object.keys(ORIGINAL) as (keyof Rec)[]).map((k) => (
              <tr key={k} className="border-b border-border">
                <th scope="row" className="w-40 py-1.5 text-left font-medium text-muted">{k}</th>
                <td className={cn("py-1.5 font-mono break-all", shown[k] !== ORIGINAL[k] && "text-accent")}>{shown[k]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="grid gap-1 rounded-md border border-border p-3 text-sm sm:grid-cols-[8rem_1fr]" aria-live="polite">
          <dt className="text-muted">Reversible?</dt>
          <dd>{PROPS[method].reversible}</dd>
          <dt className="text-muted">Typical use</dt>
          <dd>{PROPS[method].use}</dd>
        </dl>
        {method === "Tokenization" && (
          <div className="rounded-md border border-border bg-surface-2 p-3 text-xs">
            <p className="mb-1 font-semibold">Token vault (kept in a separate, tightly secured system)</p>
            <ul className="font-mono">
              {Object.entries(vault).map(([t, v]) => (
                <li key={t}>
                  {t} → {v}
                </li>
              ))}
            </ul>
          </div>
        )}
        {method === "De-identification" && (
          <p className="text-xs text-muted">
            Direct identifiers were removed and date of birth and postcode generalized. Combinations of the remaining fields can still
            single people out in small groups, which is why re-identification risk has to be assessed.
          </p>
        )}
      </section>

      <Sorter task="data-methods"
        prompt="Which method fits each need best?"
        buckets={["Masking", "Tokenization", "Hashing", "Encryption"]}
        items={[
          { text: "Call center staff should see only the last four digits of a card number", answer: 0, why: "Masking hides most of the value from the viewer while the original stays in the source system." },
          { text: "Replace card numbers in the order system with values useless to a thief, recoverable only via a secure vault", answer: 1, why: "Tokenization swaps the value for a random token; only the vault can map it back." },
          { text: "Confirm a downloaded installer hasn't been altered", answer: 2, why: "Compare the file's hash with the published hash: any change gives a different hash." },
          { text: "Protect a laptop's files so authorized users can still read them after login", answer: 3, why: "Encryption is reversible with the key, keeping data usable for authorized users." },
          { text: "Store passwords so the server can verify them but never recover them", answer: 2, why: "Salted, slow password hashing is one-way." },
          { text: "Send a contract securely to a partner who must read it in full", answer: 3, why: "Encrypt so the recipient, with the key, can recover the full content." },
        ]}
      />
    </div>
  );
}
