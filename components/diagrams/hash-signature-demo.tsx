"use client";
/**
 * Real hashing (SHA family) and ECDSA signatures with Web Crypto.
 * Keys live only in memory for this page view.
 */
import { useEffect, useState } from "react";
import { Button, cn } from "@/components/ui";

const enc = new TextEncoder();
const toHex = (b: ArrayBuffer) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
type Algo = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";

async function digest(algo: Algo, s: string) {
  return toHex(await crypto.subtle.digest(algo, enc.encode(s)));
}
function bitDiff(a: string, b: string) {
  let n = 0;
  for (let i = 0; i < a.length; i += 2) {
    let x = parseInt(a.slice(i, i + 2), 16) ^ parseInt(b.slice(i, i + 2), 16);
    while (x) {
      n += x & 1;
      x >>= 1;
    }
  }
  return n;
}

export function HashSignatureDemo() {
  const [tab, setTab] = useState<"hash" | "salt" | "sign">("hash");
  const ok = typeof globalThis.crypto !== "undefined" && !!globalThis.crypto.subtle;
  if (!ok) return <p className="text-sm text-warning">This browser context has no Web Crypto (it needs https or localhost).</p>;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Demo">
        {(
          [
            ["hash", "1. Avalanche effect"],
            ["salt", "2. Salting passwords"],
            ["sign", "3. Digital signature"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={cn("rounded-md border px-3 py-1.5 text-sm", tab === k ? "border-accent bg-accent/15" : "border-border text-muted hover:text-text")}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "hash" && <Avalanche />}
      {tab === "salt" && <Salting />}
      {tab === "sign" && <Signing />}
    </div>
  );
}

function Avalanche() {
  const [algo, setAlgo] = useState<Algo>("SHA-256");
  const [a, setA] = useState("Pay Northwind $100");
  const [b, setB] = useState("Pay Northwind $900");
  const [ha, setHa] = useState("");
  const [hb, setHb] = useState("");
  useEffect(() => {
    let live = true;
    void Promise.all([digest(algo, a), digest(algo, b)]).then(([x, y]) => {
      if (live) {
        setHa(x);
        setHb(y);
      }
    });
    return () => {
      live = false;
    };
  }, [algo, a, b]);
  const bits = ha.length * 4;
  const diff = ha && hb ? bitDiff(ha, hb) : 0;
  return (
    <div className="space-y-3 text-sm">
      <label className="block">
        Algorithm
        <select className="input mt-1 w-auto" value={algo} onChange={(e) => setAlgo(e.target.value as Algo)}>
          <option>SHA-1</option>
          <option>SHA-256</option>
          <option>SHA-384</option>
          <option>SHA-512</option>
        </select>
      </label>
      {algo === "SHA-1" && <p className="text-xs text-warning">SHA-1 is shown for comparison only: practical collisions have been demonstrated, so it must not be used for signatures.</p>}
      <label className="block">
        Message A
        <input className="input mt-1 font-mono" value={a} onChange={(e) => setA(e.target.value)} />
      </label>
      <code className="block break-all font-mono text-xs text-muted">{ha}</code>
      <label className="block">
        Message B (change one character)
        <input className="input mt-1 font-mono" value={b} onChange={(e) => setB(e.target.value)} />
      </label>
      <code className="block break-all font-mono text-xs text-muted">{hb}</code>
      <p role="status" className="rounded-lg bg-surface-2 p-3">
        Digest size is always {bits} bits, whatever the input length. {a === b ? "The messages are identical, so the digests match exactly." : `${diff} of ${bits} bits differ (${Math.round((diff / bits) * 100)}%). A tiny change produces an unrelated-looking digest: the avalanche effect.`}
      </p>
    </div>
  );
}

function Salting() {
  const [pw, setPw] = useState("Summer2026!");
  const [salted, setSalted] = useState(false);
  const [salts] = useState(() => [crypto.getRandomValues(new Uint8Array(16)), crypto.getRandomValues(new Uint8Array(16))].map((s) => toHex(s.buffer)));
  const [rows, setRows] = useState<string[]>([]);
  useEffect(() => {
    let live = true;
    void Promise.all(["alice", "bob"].map((_, i) => digest("SHA-256", (salted ? salts[i] : "") + pw))).then((r) => live && setRows(r));
    return () => {
      live = false;
    };
  }, [pw, salted, salts]);
  return (
    <div className="space-y-3 text-sm">
      <p className="text-muted">Two users, alice and bob, both chose the same password.</p>
      <label className="block">
        Shared password
        <input className="input mt-1 font-mono" value={pw} onChange={(e) => setPw(e.target.value)} />
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={salted} onChange={(e) => setSalted(e.target.checked)} /> Add a random per-user salt before hashing
      </label>
      <table className="w-full text-left text-xs">
        <thead className="text-muted">
          <tr>
            <th className="py-1">User</th>
            {salted && <th>Salt (stored in clear)</th>}
            <th>Stored hash</th>
          </tr>
        </thead>
        <tbody className="font-mono">
          {["alice", "bob"].map((u, i) => (
            <tr key={u} className="align-top">
              <td className="py-1 pr-2 font-sans">{u}</td>
              {salted && <td className="break-all pr-2">{salts[i]}</td>}
              <td className="break-all">{rows[i]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p role="status" className="rounded-lg bg-surface-2 p-3">
        {salted
          ? "Different salts give different hashes for the same password, so an attacker cannot spot shared passwords or use one precomputed (rainbow) table for everyone."
          : "Without a salt, identical passwords produce identical hashes. An attacker who cracks one cracks both, and precomputed tables work directly."}{" "}
        Real systems also use a deliberately slow password-hashing function (for example PBKDF2, bcrypt or Argon2) rather than one fast SHA-256 call.
      </p>
    </div>
  );
}

function Signing() {
  const [keys, setKeys] = useState<CryptoKeyPair | null>(null);
  const [msg, setMsg] = useState("Approve purchase order #4471 for $12,000");
  const [sig, setSig] = useState<ArrayBuffer | null>(null);
  const [signedMsg, setSignedMsg] = useState("");
  const [result, setResult] = useState<string | null>(null);
  useEffect(() => {
    void crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, ["sign", "verify"]).then((k) => setKeys(k as CryptoKeyPair));
  }, []);
  const sign = async () => {
    if (!keys) return;
    setSig(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, keys.privateKey, enc.encode(msg)));
    setSignedMsg(msg);
    setResult(null);
  };
  const verify = async () => {
    if (!keys || !sig) return;
    const good = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, keys.publicKey, sig, enc.encode(msg));
    setResult(
      good
        ? "Valid. The message is unchanged (integrity) and was signed by the holder of the private key (authentication and non-repudiation)."
        : "INVALID. The message no longer matches the signature, so it was altered after signing or signed by someone else.",
    );
  };
  return (
    <div className="space-y-3 text-sm">
      <p className="text-muted">The sender hashes the message and signs the hash with their private key (ECDSA P-256 with SHA-256). Anyone with the public key can verify.</p>
      <label className="block">
        Message
        <input className="input mt-1 font-mono" value={msg} onChange={(e) => { setMsg(e.target.value); setResult(null); }} />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button onClick={sign} disabled={!keys}>{keys ? "Sign with private key" : "Generating key pair…"}</Button>
        <Button variant="secondary" onClick={verify} disabled={!sig}>Verify with public key</Button>
      </div>
      {sig && (
        <p>
          <span className="text-muted">Signature over &quot;{signedMsg}&quot;:</span> <code className="break-all font-mono text-xs">{toHex(sig)}</code>
        </p>
      )}
      {sig && <p className="text-xs text-muted">Now edit the message (for example change $12,000 to $92,000) and verify again.</p>}
      {result && (
        <p role="status" className={cn("rounded-lg p-3", result.startsWith("Valid") ? "bg-success/10 text-success" : "bg-danger/10 text-danger")}>
          {result}
        </p>
      )}
    </div>
  );
}
