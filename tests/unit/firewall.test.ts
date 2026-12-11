import { describe, expect, it } from "vitest";
import { evaluate, type Rule } from "@/lib/firewall/evaluate";

const allowWeb: Rule = { id: "web", action: "allow", src: "any", dst: "web", port: 443 };
const denyBad: Rule = { id: "bad", action: "deny", src: "bad-ip", dst: "any", port: "any" };

describe("firewall rule evaluation", () => {
  it("drops traffic that matches no rule (implicit deny)", () => {
    expect(evaluate([], { src: "internet", dst: "web", port: 443 })).toEqual({ action: "deny", ruleId: null });
    expect(evaluate([allowWeb], { src: "internet", dst: "web", port: 22 })).toEqual({ action: "deny", ruleId: null });
  });

  it("allows traffic that matches an allow rule", () => {
    expect(evaluate([allowWeb], { src: "internet", dst: "web", port: 443 })).toEqual({ action: "allow", ruleId: "web" });
  });

  it("uses the first matching rule, so order matters", () => {
    const p = { src: "bad-ip", dst: "web", port: 443 };
    expect(evaluate([allowWeb, denyBad], p).action).toBe("allow");
    expect(evaluate([denyBad, allowWeb], p)).toEqual({ action: "deny", ruleId: "bad" });
  });

  it("matches on source, destination and port together", () => {
    const r: Rule = { id: "db", action: "allow", src: "web", dst: "db", port: 5432 };
    expect(evaluate([r], { src: "web", dst: "db", port: 5432 }).action).toBe("allow");
    expect(evaluate([r], { src: "users", dst: "db", port: 5432 }).action).toBe("deny");
    expect(evaluate([r], { src: "web", dst: "db", port: 22 }).action).toBe("deny");
  });
});
