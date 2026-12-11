import { describe, expect, it } from "vitest";
import { cvss31, roundup, type Cvss31Base } from "@/lib/cvss/cvss31";

const v = (s: string): Cvss31Base => Object.fromEntries(s.split("/").map((p) => p.split(":"))) as unknown as Cvss31Base;

describe("CVSS v3.1 base score", () => {
  it.each([
    ["AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H", 9.8, "Critical"],
    ["AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H", 10, "Critical"],
    ["AV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N", 6.1, "Medium"],
    ["AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H", 7.8, "High"],
    ["AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:N/A:N", 5.9, "Medium"],
    ["AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:N", 0, "None"],
  ])("%s scores %s", (vec, score, sev) => {
    const r = cvss31(v(vec));
    expect(r.score).toBe(score);
    expect(r.severity).toBe(sev);
    expect(r.vector).toBe(`CVSS:3.1/${vec}`);
  });

  it("rounds up to one decimal using integer arithmetic", () => {
    expect(roundup(4.02)).toBe(4.1);
    expect(roundup(4.0)).toBe(4.0);
    expect(roundup(4.000001)).toBe(4.0);
  });
});
