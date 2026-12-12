"use client";
/** Day 19 lab: interpret synthetic endpoint and identity logs and flag the indicators of compromise. All data is invented. */
import { LineFlagger, type FlagLine } from "./kit";

const LINES: FlagLine[] = [
  { text: "# Synthetic logs, host FIN-WS-014 and identity provider, Willowcreek Analytics (fictional). Times UTC." },
  { text: "2026-12-08 08:02:11 idp   login ok  user=j.moreno  ip=198.51.100.23  geo=Denver US  mfa=push-approved" },
  { text: "2026-12-08 08:47:30 idp   login ok  user=j.moreno  ip=203.0.113.88   geo=Singapore SG  mfa=push-approved", finding: { title: "Impossible travel", category: "IoC: impossible travel / concurrent sessions", fix: "Two sign-ins 45 minutes apart from Denver and Singapore can't both be the user; the second session is likely an attacker (possibly MFA fatigue). Revoke sessions and reset credentials." } },
  { text: "2026-12-08 08:48:02 host  process start  winword.exe -> powershell.exe -nop -w hidden -enc SQBFAFgA...", finding: { title: "Malicious process chain", category: "IoC: malicious processes", fix: "A word processor launching hidden, encoded PowerShell is a classic macro-to-fileless-malware pattern." } },
  { text: "2026-12-08 08:48:05 host  net connect  powershell.exe -> 192.0.2.45:443 (update-cdn-files.example)", finding: { title: "Connection to a suspicious IP and domain", category: "IoC: IP address / domain", fix: "Block the IP and domain, search other hosts' logs for them, and add them to the threat intel platform." } },
  { text: "2026-12-08 08:48:40 host  file write  C:\\Users\\Public\\svchost.exe  sha256=9f2c...e71a", finding: { title: "Masquerading file in an unusual path, known-bad hash", category: "IoC: file system artifacts / hash", fix: "svchost.exe belongs in System32, not a public folder. Check the hash against threat intelligence and quarantine." } },
  { text: "2026-12-08 08:49:12 host  scheduled task created  name=\"OneDrive Updater\"  action=C:\\Users\\Public\\svchost.exe", finding: { title: "Persistence via scheduled task", category: "IoC: file system artifacts / malicious processes", fix: "A task that runs the masquerading binary keeps the malware running after reboot. Remove it after collecting evidence." } },
  { text: "2026-12-08 09:15:00 host  scheduled task run  name=\"Backup Check\" action=backupcheck.exe  result=0" },
  { text: "2026-12-08 09:30:44 host  file modified  C:\\Users\\Public\\svchost.exe  created=2019-03-14 02:00:00", finding: { title: "Timestamp manipulation (timestomping)", category: "IoC: timestamp", fix: "A file written today showing a 2019 creation time has had its timestamps altered to blend in." } },
  { text: "2026-12-08 09:31:10 host  security log cleared  by=SYSTEM", finding: { title: "Log cleared", category: "IoC: log manipulation", fix: "Clearing logs is indicator removal. Forward logs to a central, tamper-resistant store so local deletion doesn't erase evidence." } },
  { text: "2026-12-08 09:40:00 host  cpu=98%  process=svchost.exe (C:\\Users\\Public)  duration=45m", finding: { title: "Sustained high CPU from the suspicious binary", category: "IoC: excessive resource consumption", fix: "Unexplained sustained CPU often means cryptomining or mass encryption." } },
  { text: "2026-12-08 09:41:15 host  strings in memory  'YOUR FILES ARE ENCRYPTED' 'pay within 72h' 'tor link'", finding: { title: "Ransom note strings", category: "IoC: plaintext strings", fix: "Plaintext strings in binaries or memory reveal intent and help identify the malware family." } },
  { text: "2026-12-08 09:45:02 idp   account locked  user=a.okafor  reason=10 failed attempts from 203.0.113.88", finding: { title: "Account lockout from the attacker's IP", category: "IoC: account lockout", fix: "Lockouts from an IP already linked to the intrusion suggest password guessing against other users." } },
  { text: "2026-12-08 10:00:00 host  defender scan complete  threats=0  (definitions 3 days old)" },
];

export function EndpointLogHunt() {
  return <LineFlagger task="endpoint-hunt" lines={LINES} intro="Flag every log line that is an indicator of compromise, then check." fixLabel="Why" />;
}
