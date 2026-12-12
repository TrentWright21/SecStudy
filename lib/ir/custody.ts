/**
 * Chain of custody checks for the Day 41 lab. Pure function.
 * A custody log should let you say who held an item at every moment, how it changed hands,
 * and that it is still the same data (RFC 3227 section 4.1; NIST SP 800-86 section 3.1.2).
 */
export interface CustodyEntry {
  /** Minutes since the start of the day; the log should run forwards. */
  at: number;
  /** Who takes custody in this entry. Empty means nobody signed. */
  holder: string;
  /** Who they received it from; null for the original collection. */
  receivedFrom: string | null;
  action: "collected" | "transferred" | "stored" | "examined";
  /** Hash of the evidence recorded at this step, if one was taken. */
  hash?: string;
}

export type CustodyIssue = "no-hash-at-collection" | "unsigned" | "broken-handover" | "out-of-order" | "hash-mismatch";

export interface CustodyFinding {
  index: number;
  issue: CustodyIssue;
}

export function custodyIssues(log: readonly CustodyEntry[]): CustodyFinding[] {
  const out: CustodyFinding[] = [];
  const reference = log.find((e) => e.hash !== undefined)?.hash;
  log.forEach((e, index) => {
    const prev = index > 0 ? log[index - 1] : undefined;
    if (index === 0 && e.hash === undefined) out.push({ index, issue: "no-hash-at-collection" });
    if (e.holder.trim() === "") out.push({ index, issue: "unsigned" });
    // The person handing over must be the person the log says held it.
    if (prev && e.receivedFrom !== prev.holder) out.push({ index, issue: "broken-handover" });
    if (prev && e.at < prev.at) out.push({ index, issue: "out-of-order" });
    if (e.hash !== undefined && reference !== undefined && e.hash !== reference) out.push({ index, issue: "hash-mismatch" });
  });
  return out;
}
