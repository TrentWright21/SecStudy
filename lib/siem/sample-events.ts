/**
 * Synthetic sign-in events for the Day 37 lab (one hour at a fictional utility).
 * Addresses use private and documentation ranges; names are invented.
 */
import type { AuthEvent } from "./failed-logins";

const every = (from: number, step: number, count: number) => Array.from({ length: count }, (_, i) => from + i * step);

const SPRAY_USERS = ["a.banda", "c.lindqvist", "d.okoro", "e.vargas", "f.haddad", "g.petrov", "h.tanaka", "i.mensah", "j.kowalski", "l.farouk", "n.silva", "t.nakamura"];

export const WORKSTATION_TYPO = "10.20.5.14";
export const WORKSTATION_FORGOT = "10.20.5.31";
export const BACKUP_SERVER = "10.20.9.8";
export const SPRAY_SOURCE = "203.0.113.77";
export const BRUTE_SOURCE = "198.51.100.23";

export const MALICIOUS_SOURCES = [SPRAY_SOURCE, BRUTE_SOURCE];

export const SAMPLE_EVENTS: AuthEvent[] = [
  // A user mistypes a password twice, then gets it right.
  { t: 120, source: WORKSTATION_TYPO, user: "m.ito", ok: false },
  { t: 135, source: WORKSTATION_TYPO, user: "m.ito", ok: false },
  { t: 150, source: WORKSTATION_TYPO, user: "m.ito", ok: true },
  // A user back from leave tries old passwords four times.
  ...[600, 640, 700, 760].map((t) => ({ t, source: WORKSTATION_FORGOT, user: "k.osei", ok: false })),
  { t: 800, source: WORKSTATION_FORGOT, user: "k.osei", ok: true },
  // A backup job retries every 30 seconds with an expired service password.
  ...every(900, 30, 40).map((t) => ({ t, source: BACKUP_SERVER, user: "svc-backup", ok: false })),
  // Password spraying against the VPN portal: one guess for each of twelve accounts, then a hit.
  ...every(1500, 20, 12).map((t, i) => ({ t, source: SPRAY_SOURCE, user: SPRAY_USERS[i], ok: false })),
  { t: 1760, source: SPRAY_SOURCE, user: "t.nakamura", ok: true },
  // Brute force against one account, never successful.
  ...every(2400, 15, 6).map((t) => ({ t, source: BRUTE_SOURCE, user: "admin", ok: false })),
].sort((a, b) => a.t - b.t);
