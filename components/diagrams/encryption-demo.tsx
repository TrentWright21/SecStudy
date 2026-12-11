"use client";
/**
 * Real encryption in the browser with the Web Crypto API: AES-GCM (symmetric)
 * and RSA-OAEP (asymmetric). Keys are generated per page view, held only in
 * memory, and never stored.
 */
import { useEffect, useState } from "react";
import { KeyRound, Lock, Unlock } from "lucide-react";
import { Button, cn } from "@/components/ui";

const enc = new TextEncoder();
const dec = new TextDecoder();
const hex = (b: ArrayBuffer | Uint8Array) => Array.from(b instanceof Uint8Array ? b : new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");

type Keys = { aes: CryptoKey; rsa: CryptoKeyPair; rsaPubHex: string };

export function EncryptionDemo() {
  const [keys, setKeys] = useState<Keys | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"sym" | "asym">("sym");
  const [text, setText] = useState("Transfer $500 to account 1234");
  const [out, setOut] = useState<{ cipher: string; iv?: string; plain?: string; ms: number } | null>(null);
  const [tamper, setTamper] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        if (!globalThis.crypto?.subtle) throw new Error("This browser context has no Web Crypto (it needs https or localhost).");
        const aes = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
        const rsa = await crypto.subtle.generateKey(
          { name: "RSA-OAEP", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
          true,
          ["encrypt", "decrypt"],
        );
        const spki = await crypto.subtle.exportKey("spki", rsa.publicKey);
        if (live) setKeys({ aes, rsa, rsaPubHex: hex(spki) });
      } catch (e) {
        if (live) setError(e instanceof Error ? e.message : "Key generation failed.");
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  const run = async () => {
    if (!keys) return;
    setTamper(null);
    const t0 = performance.now();
    const data = enc.encode(text);
    if (mode === "sym") {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const c = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, keys.aes, data);
      const p = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, keys.aes, c);
      setOut({ cipher: hex(c), iv: hex(iv), plain: dec.decode(p), ms: performance.now() - t0 });
    } else {
      if (data.length > 190) {
        setOut(null);
        setError("RSA-OAEP with a 2048-bit key and SHA-256 can encrypt at most 190 bytes. That limit is why real systems encrypt data with a symmetric key and use RSA only to protect that key.");
        return;
      }
      setError(null);
      const c = await crypto.subtle.encrypt({ name: "RSA-OAEP" }, keys.rsa.publicKey, data);
      const p = await crypto.subtle.decrypt({ name: "RSA-OAEP" }, keys.rsa.privateKey, c);
      setOut({ cipher: hex(c), plain: dec.decode(p), ms: performance.now() - t0 });
    }
  };

  const tamperTest = async () => {
    if (!keys || !out || mode !== "sym" || !out.iv) return;
    const bytes = new Uint8Array(out.cipher.match(/../g)!.map((h) => parseInt(h, 16)));
    bytes[0] ^= 0x01;
    const iv = new Uint8Array(out.iv.match(/../g)!.map((h) => parseInt(h, 16)));
    try {
      await crypto.subtle.decrypt({ name: "AES-GCM", iv }, keys.aes, bytes);
      setTamper("Decryption unexpectedly succeeded.");
    } catch {
      setTamper("Decryption failed: AES-GCM's authentication tag detected the flipped bit, so the tampered message is rejected instead of decrypting to garbage.");
    }
  };

  if (error && !keys) return <p className="text-sm text-warning">{error}</p>;

  return (
    <div className="space-y-4">
      <div className="flex gap-2" role="radiogroup" aria-label="Encryption mode">
        {(
          [
            ["sym", "Symmetric (AES-256-GCM)"],
            ["asym", "Asymmetric (RSA-2048-OAEP)"],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            role="radio"
            aria-checked={mode === m}
            onClick={() => {
              setMode(m);
              setOut(null);
              setTamper(null);
              setError(null);
            }}
            className={cn("rounded-md border px-3 py-1.5 text-sm", mode === m ? "border-accent bg-accent/15" : "border-border text-muted hover:text-text")}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 rounded-lg bg-surface-2 p-3 text-xs sm:grid-cols-2">
        {mode === "sym" ? (
          <p className="flex gap-2 sm:col-span-2">
            <KeyRound className="h-4 w-4 shrink-0 text-accent" aria-hidden />
            One secret 256-bit key both encrypts and decrypts. Anyone who can decrypt could also encrypt, so the key must be shared secretly with every party.
          </p>
        ) : (
          <>
            <p className="flex gap-2">
              <Lock className="h-4 w-4 shrink-0 text-accent" aria-hidden />
              <span>
                <b>Public key</b> encrypts. It can be shared with anyone. ({keys ? `${keys.rsaPubHex.length / 2} bytes, starts ${keys.rsaPubHex.slice(0, 24)}…` : "generating…"})
              </span>
            </p>
            <p className="flex gap-2">
              <Unlock className="h-4 w-4 shrink-0 text-success" aria-hidden />
              <span>
                <b>Private key</b> decrypts. It never leaves its owner.
              </span>
            </p>
          </>
        )}
      </div>

      <label className="block text-sm">
        Plaintext
        <input className="input mt-1 font-mono" value={text} maxLength={400} onChange={(e) => setText(e.target.value)} />
      </label>
      <Button onClick={run} disabled={!keys || !text}>
        {keys ? "Encrypt, then decrypt" : "Generating keys…"}
      </Button>
      {error && keys && <p className="text-sm text-warning">{error}</p>}

      {out && (
        <div className="space-y-2 text-sm">
          {out.iv && (
            <p>
              <span className="text-muted">IV (random, sent with the message):</span> <code className="break-all font-mono text-xs">{out.iv}</code>
            </p>
          )}
          <p>
            <span className="text-muted">Ciphertext ({out.cipher.length / 2} bytes):</span> <code className="break-all font-mono text-xs">{out.cipher}</code>
          </p>
          <p>
            <span className="text-muted">Decrypted:</span> <span className="font-mono">{out.plain}</span>
          </p>
          <p className="text-xs text-muted">
            Took {out.ms.toFixed(1)} ms. Click again: the ciphertext changes every time ({mode === "sym" ? "new random IV" : "OAEP adds random padding"}), so identical messages do not produce identical ciphertext.
            {mode === "asym" && " Notice the ciphertext is always 256 bytes for a 2048-bit key, however short the message."}
          </p>
          {mode === "sym" && (
            <div>
              <Button size="sm" variant="secondary" onClick={tamperTest}>
                Flip one bit of the ciphertext and decrypt
              </Button>
              {tamper && <p className="mt-2 text-sm" role="status">{tamper}</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
