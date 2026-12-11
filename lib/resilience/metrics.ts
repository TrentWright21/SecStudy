/**
 * Recovery and reliability metrics for objective 3.4.
 * MTBF = operating (up) time / number of failures.
 * MTTR = total repair time / number of failures.
 * Availability = MTBF / (MTBF + MTTR).
 */
export interface ReliabilityInput {
  /** Total period observed, in hours. */
  periodHours: number;
  /** Number of failures in the period. */
  failures: number;
  /** Total hours spent down for repair in the period. */
  repairHours: number;
}

export interface ReliabilityResult {
  mtbfHours: number | null;
  mttrHours: number | null;
  /** Fraction between 0 and 1. */
  availability: number;
}

export function reliability({ periodHours, failures, repairHours }: ReliabilityInput): ReliabilityResult {
  if (!(periodHours > 0) || failures < 0 || repairHours < 0 || repairHours > periodHours) {
    throw new RangeError("Invalid reliability input");
  }
  if (failures === 0) return { mtbfHours: null, mttrHours: null, availability: 1 };
  const up = periodHours - repairHours;
  const mtbfHours = up / failures;
  const mttrHours = repairHours / failures;
  return { mtbfHours, mttrHours, availability: up / periodHours };
}

export interface RecoveryCheck {
  /** Worst-case data loss in hours: the gap between backups. */
  worstDataLossHours: number;
  meetsRpo: boolean;
  meetsRto: boolean;
}

/** Worst case: the failure happens just before the next backup would have run. */
export function recoveryCheck(backupIntervalHours: number, recoveryHours: number, rpoHours: number, rtoHours: number): RecoveryCheck {
  return {
    worstDataLossHours: backupIntervalHours,
    meetsRpo: backupIntervalHours <= rpoHours,
    meetsRto: recoveryHours <= rtoHours,
  };
}
