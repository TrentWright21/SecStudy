import type { Pbq, PbqSet } from "@/lib/pbq/schema";
import { PBQS_D1 } from "./pbq-d1";
import { PBQS_D2 } from "./pbq-d2";
import { PBQS_D3 } from "./pbq-d3";
import { PBQS_D4 } from "./pbq-d4";
import { PBQS_D5 } from "./pbq-d5";

/** Every performance-based question, in id order. */
export const PBQS: Pbq[] = [...PBQS_D1, ...PBQS_D2, ...PBQS_D3, ...PBQS_D4, ...PBQS_D5];

/**
 * The PBQ sets that study days run (a block's `ref` names one). The review
 * days that first meet the format use guided practice; from the Day 51
 * workshop on, sets run in exam mode. No PBQ is on two sets, so the exam-mode
 * sets are always first attempts. A set with an empty list is planned but not
 * written, and its day says so.
 */
export const PBQ_SETS: PbqSet[] = [
  { id: "pbq-set-domain-1", title: "Certificate troubleshooting", mode: "guided", pbqIds: ["pbq-1-001", "pbq-1-002"] },
  { id: "pbq-set-domain-2", title: "Log analysis and attack identification", mode: "guided", pbqIds: ["pbq-2-001", "pbq-2-002"] },
  { id: "pbq-set-domain-3", title: "Security control placement", mode: "guided", pbqIds: ["pbq-3-001", "pbq-3-002"] },
  { id: "pbq-set-domain-4", title: "Incident response sequencing", mode: "guided", pbqIds: ["pbq-4-001", "pbq-4-002"] },
  { id: "pbq-set-workshop", title: "Mixed PBQ set", mode: "exam", pbqIds: ["pbq-1-003", "pbq-2-003", "pbq-4-003", "pbq-4-004", "pbq-4-005", "pbq-5-001"] },
  { id: "pbq-set-day-54", title: "Firewall configuration and log analysis", mode: "exam", pbqIds: ["pbq-4-006", "pbq-4-007"] },
  { id: "pbq-set-day-57", title: "Risk assessment and certificate troubleshooting", mode: "exam", pbqIds: ["pbq-5-002", "pbq-1-004"] },
];
