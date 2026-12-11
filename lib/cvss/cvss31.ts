/**
 * CVSS v3.1 base score, implemented from the FIRST specification
 * (https://www.first.org/cvss/v3.1/specification-document, sections 5, 7.1, 7.4 and Appendix A).
 * Used by the Day 13 interactive exercise. CVSS v4.0 scores use MacroVector lookup tables
 * and are not computed here.
 */

export type AV = "N" | "A" | "L" | "P";
export type AC = "L" | "H";
export type PR = "N" | "L" | "H";
export type UI = "N" | "R";
export type S = "U" | "C";
export type CIA = "H" | "L" | "N";

export interface Cvss31Base {
  AV: AV;
  AC: AC;
  PR: PR;
  UI: UI;
  S: S;
  C: CIA;
  I: CIA;
  A: CIA;
}

const AV_W: Record<AV, number> = { N: 0.85, A: 0.62, L: 0.55, P: 0.2 };
const AC_W: Record<AC, number> = { L: 0.77, H: 0.44 };
const PR_U: Record<PR, number> = { N: 0.85, L: 0.62, H: 0.27 };
const PR_C: Record<PR, number> = { N: 0.85, L: 0.68, H: 0.5 };
const UI_W: Record<UI, number> = { N: 0.85, R: 0.62 };
const CIA_W: Record<CIA, number> = { H: 0.56, L: 0.22, N: 0 };

/** Appendix A Roundup: smallest one-decimal number >= input, using integer arithmetic. */
export function roundup(input: number): number {
  const int = Math.round(input * 100000);
  if (int % 10000 === 0) return int / 100000;
  return (Math.floor(int / 10000) + 1) / 10;
}

export interface Cvss31Result {
  iss: number;
  impact: number;
  exploitability: number;
  score: number;
  severity: "None" | "Low" | "Medium" | "High" | "Critical";
  vector: string;
}

export function severity(score: number): Cvss31Result["severity"] {
  if (score === 0) return "None";
  if (score < 4) return "Low";
  if (score < 7) return "Medium";
  if (score < 9) return "High";
  return "Critical";
}

export function cvss31(m: Cvss31Base): Cvss31Result {
  const changed = m.S === "C";
  const iss = 1 - (1 - CIA_W[m.C]) * (1 - CIA_W[m.I]) * (1 - CIA_W[m.A]);
  const impact = changed ? 7.52 * (iss - 0.029) - 3.25 * Math.pow(iss - 0.02, 15) : 6.42 * iss;
  const exploitability = 8.22 * AV_W[m.AV] * AC_W[m.AC] * (changed ? PR_C : PR_U)[m.PR] * UI_W[m.UI];
  let score: number;
  if (impact <= 0) score = 0;
  else if (changed) score = roundup(Math.min(1.08 * (impact + exploitability), 10));
  else score = roundup(Math.min(impact + exploitability, 10));
  const vector = `CVSS:3.1/AV:${m.AV}/AC:${m.AC}/PR:${m.PR}/UI:${m.UI}/S:${m.S}/C:${m.C}/I:${m.I}/A:${m.A}`;
  return { iss, impact, exploitability, score, severity: severity(score), vector };
}
