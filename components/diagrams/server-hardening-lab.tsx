"use client";
/** Day 32 lab: review a fictional server's baseline report and flag what to harden, then match deception tools to scenarios. */
import { LineFlagger, Sorter, type FlagLine } from "./kit";

// The host, accounts and values are invented for this exercise.
const LINES: FlagLine[] = [
  { text: "# Baseline report: app-web-03 (Harborview Dental, fictional)" },
  { text: "os_release: example-linux 2024-lts (vendor supported)" },
  { text: "patches_pending: 37 security updates, oldest 190 days", finding: { title: "Months of missing security patches", category: "Hardening: patch the operating system", fix: "Test and apply the updates, then put the server on a regular patch schedule." } },
  { text: "services_listening:" },
  { text: "  - sshd  22/tcp" },
  { text: "  - httpd 443/tcp" },
  { text: "  - telnetd 23/tcp", finding: { title: "Cleartext remote administration", category: "Hardening: remove unnecessary services and protocols", fix: "Remove Telnet; administer over SSH only." } },
  { text: "  - ftpd 21/tcp  anonymous_login=yes", finding: { title: "Unneeded file transfer service with anonymous access", category: "Hardening: remove unnecessary services and protocols", fix: "Remove the service. If file transfer is needed, use SFTP with named accounts." } },
  { text: "  - time-sync 123/udp (outbound only)" },
  { text: "accounts:" },
  { text: "  - admin     password: vendor default (unchanged)", finding: { title: "Default credentials", category: "Hardening: configure authentication", fix: "Change default passwords before deployment; rename or disable default accounts that aren't needed." } },
  { text: "  - guest     enabled, no password", finding: { title: "Guest account enabled", category: "Hardening: configure authentication", fix: "Remove or disable default accounts that aren't required." } },
  { text: "  - svc-web   shell: nologin, owns /var/www only" },
  { text: "  - j.rivera  enabled (left the company 2025-03)", finding: { title: "Account of a former employee still active", category: "Access controls", fix: "Disable accounts when people leave, and review accounts regularly." } },
  { text: "ssh_permit_root_login: yes", finding: { title: "Direct root login allowed", category: "Access controls: least privilege", fix: "Disable direct root login; admins sign in with their own accounts and elevate when needed." } },
  { text: "ssh_allowed_from: 10.20.30.5 (jump server, management zone)" },
  { text: "account_lockout: 5 failed attempts, 15 minute lock" },
  { text: "host_firewall: disabled", finding: { title: "No host-based firewall", category: "Hardening: additional security controls / segmentation", fix: "Enable the host firewall and allow only 443 from users and 22 from the jump server." } },
  { text: "web_root_permissions: /var/www  mode 777 (world-writable)", finding: { title: "Anyone on the server can modify the website files", category: "Access controls: resource permissions", fix: "Deny unnecessary write access: only the deployment account should be able to modify the web root." } },
  { text: "endpoint_protection_agent: installed, healthy" },
  { text: "logging: local files only, kept 7 days, not forwarded", finding: { title: "Logs aren't sent anywhere or watched", category: "Monitoring/alerting", fix: "Forward logs to the central log platform, alert on key events, and keep them long enough to investigate." } },
  { text: "disk_encryption: enabled" },
  { text: "last_backup: today 02:00, restore tested last month" },
];

export function ServerHardeningLab() {
  return (
    <div className="space-y-8">
      <LineFlagger task="hardening-review" lines={LINES} intro="This server is about to go live. Click every line you would fix before it does, then check." />
      <Sorter task="deception-tools"
        prompt="Which deception tool is being described?"
        buckets={["Honeypot", "Honeynet", "Honeyfile", "Honeytoken", "Canary account"]}
        items={[
          { text: "A decoy server made to look like a database host. It holds no real data and no real user ever needs it.", answer: 0, why: "A honeypot is a single decoy system designed to attract attackers. Any connection to it is suspicious." },
          { text: "A fake network segment with several decoy servers and workstations, used to watch how an intruder moves.", answer: 1, why: "A honeynet is a network of honeypots that imitates a real environment." },
          { text: "A document named 'passwords-2026.xlsx' on a file share that raises an alert when anyone opens it.", answer: 2, why: "A honeyfile is a bait file. Legitimate users have no reason to open it." },
          { text: "A fake cloud access key planted in a code repository. Any attempt to use it triggers an alert.", answer: 3, why: "A honeytoken is a piece of bait data, such as a key, record or link, that is never used legitimately." },
          { text: "A user named 'backup-admin' that nobody uses. Any sign-in attempt pages the security team.", answer: 4, why: "A canary account is a decoy identity. Because it has no legitimate use, any authentication attempt is a strong signal." },
          { text: "A made-up customer record whose unique email address should never receive mail. One day it does.", answer: 3, why: "A honeytoken inside a database: mail to that address shows the record was stolen and used." },
        ]}
      />
    </div>
  );
}
