import type { Lesson } from "@/lib/content/schemas";

export const LES_4_5_ACCESS_CONTROL: Lesson = {
  id: "les-4-5-access-control",
  examVersion: "SY0-801",
  objectiveIds: ["4.5"],
  subtopicIds: ["4.5.c", "4.5.d", "4.5.e", "4.5.f"],
  title: "Multifactor authentication, access control models and passwords",
  estimatedMinutes: 40,
  status: "authored",
  overview:
    "Yesterday's lesson gave people accounts. Today covers how an account's holder proves who they are, and how the system then decides what they may do. " +
    "This is the second half of objective 4.5: multifactor authentication (hard and soft tokens, biometrics, one-time passwords, backup codes), the six access control models the exam names (rule-based, role-based, time-based, mandatory, discretionary, just-in-time), access management (authentication, technical and administrative policies, access reviews), and password concepts from passkeys to policy reports.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Picture the safe-deposit vault of a bank:\n\n" +
      "- To open your box you need your key and your signature. A thief who steals the key still can't sign like you. Two different kinds of proof is **multifactor authentication**.\n" +
      "- The staff handbook says tellers open cash drawers and managers open the vault. Access follows the job, not the person: **role-based** access.\n" +
      "- The vault door is on a time lock and opens for nobody at night: **time-based** access.\n" +
      "- You decide who else is named on your own box: **discretionary** access, at the owner's discretion.\n" +
      "- Head office says no customer ever enters the strongroom, and no employee can make an exception: **mandatory** access, set centrally.\n" +
      "- The alarm company's rule 'open the side door only for a badge from the approved list' applies to everyone alike: **rule-based** access.\n" +
      "- A locksmith is given a pass that works for one door, for one hour: **just-in-time** access.\n\n" +
      "Every model answers the same question, 'may this person do this, now?', by looking at something different.",
  },
  technical: [
    {
      heading: "Multifactor authentication",
      body:
        "There are three kinds of authentication factor (Day 4): something you **know** (a password or PIN), something you **have** (a device or card) and something you **are** (a biometric). **Multifactor authentication (MFA)** requires two or more different kinds. A password plus a security question is two things you know, so it is still one factor.\n\n" +
        "The objective names five terms:\n\n" +
        "- **Hard token**: a physical device that proves possession. Examples are a key fob that displays a changing code, a smart card, and a USB or NFC security key. It is separate from the computer and hard to copy remotely, but it costs money and can be lost.\n" +
        "- **Soft token**: software that does the same job, usually an authenticator app on a phone that shows codes or receives approval prompts. It is cheap and convenient, and it is exactly as secure as the phone it runs on.\n" +
        "- **One-time password (OTP)**: a code that is valid once. The token and the server share a secret key and each compute the code from it. **HOTP** computes it from a counter that advances with each use. **TOTP** computes it from the current time; RFC 6238 recommends a 30-second time step, and says a verifier must not accept the same code twice.\n" +
        "- **Biometrics**: fingerprint, face, iris, voice. Convenient, but not secret and impossible to change if copied (Day 16). NIST SP 800-63B therefore allows a biometric only as part of MFA together with a physical authenticator, and always with a non-biometric alternative. Two error rates matter: false acceptance (an impostor is matched; NIST calls it the false match rate and requires 1 in 10,000 or better) and false rejection (the genuine user is refused).\n" +
        "- **Backup code**: one of a short list of single-use codes issued when MFA is set up, for the day the phone or token is lost. NIST calls these look-up secrets. Each code works once. They bypass the second factor, so they must be stored as carefully as the token itself: printed and locked away, or in a password manager, never in the email account they protect.",
      deepDive:
        "Not all MFA resists phishing. If a user types a password and an OTP into a convincing fake page, the attacker can relay both to the real site within seconds (the real-time phishing proxy from Day 21). SP 800-63B states plainly that passwords, OTPs and out-of-band methods are not phishing-resistant. It defines **phishing resistance** as the ability of the authentication protocol itself to prevent secrets and valid authenticator outputs from being disclosed to an impostor. Cryptographic authenticators achieve it by binding their response to the identity of the site being signed in to, so a response produced for a fake site is useless at the real one. That is how security keys and passkeys work. " +
        "The same document treats codes sent over the telephone network (text message or voice) as a restricted authenticator, because of risks such as SIM swapping and number porting, and does not accept email as a second channel at all.",
    },
    {
      heading: "Access control models",
      body:
        "After authentication comes authorization (Day 4). A model is the logic used to make that decision. The exam expects you to recognize each from a description.\n\n" +
        "- **Role-based access control (RBAC)**: permissions are attached to roles and people are placed in roles. NIST's description: each user is assigned one or more roles, and each role is assigned one or more privileges. Administrators manage a few dozen roles in place of thousands of individual grants, and a job change is a role change. Its weak points are too many roles and one person collecting several.\n" +
        "- **Rule-based access control**: an administrator writes rules, and the same rules are evaluated for every request, whoever makes it. Firewall rule lists and router access control lists are the classic examples: 'permit TCP 443 from this subnet'.\n" +
        "- **Time-based access control**: the decision depends on the time or day. Accounts that work only in business hours, door badges that stop at 18:00, and access that expires on a date are all time-based.\n" +
        "- **Mandatory access control (MAC)**: a central authority sets the policy and nobody below it can change it. Every resource carries a sensitivity **label**, every user holds a **clearance**, and the system compares them. Even the owner of a file cannot share it with someone who lacks clearance. It is used in military and government systems, and in hardened operating systems such as SELinux (Day 33).\n" +
        "- **Discretionary access control (DAC)**: the owner of a resource decides who may access it and can pass rights on. Ordinary file sharing works this way. It is flexible and it drifts: nobody sees the whole picture, and malware running as the user has all the user's rights.\n" +
        "- **Just-in-time (JIT) access**: nobody holds powerful rights permanently. An administrator requests elevation for a task, the request is approved (by a person or by policy), the rights are granted for a short period and then removed automatically. A stolen administrator password is worth far less when the account has no standing privilege.\n\n" +
        "Real systems combine them: role-based access as the base, rules and time limits on top, just-in-time for administrators.",
      deepDive:
        "Two details the exam likes. First, 'RBAC' in exam questions means role-based; rule-based is spelled out. If the scenario mentions job functions, groups or departments, it is role-based. If it mentions a list of conditions applied to everyone, such as addresses, ports or 'if the request comes from outside the country, deny', it is rule-based. " +
        "Second, roles can conflict. Separation of duties means that no one person can complete a sensitive process alone, for example both create and approve a payment. NIST's RBAC model handles this with mutually exclusive roles: the system refuses to assign both to one user. Today's lab shows why that check has to look at the person, not only at each role.",
    },
    {
      heading: "Access management: authentication, policies and reviews",
      body:
        "**Authentication** is the entry point: every access decision depends on knowing who is asking, so weak authentication undermines every model above.\n\n" +
        "**Policies** come in two kinds, and the objective names both:\n\n" +
        "- **Logical (technical) policies** are enforced by systems. Examples: the minimum password length set in the directory, MFA required for remote access, accounts locked after repeated failures, sessions ended after inactivity, sign-in blocked outside working hours.\n" +
        "- **Administrative (business) policies** are written rules that people follow. Examples: a manager must approve each access request; administrators must use a separate privileged account; contractors' access must be sponsored by an employee; accounts are reviewed every quarter.\n\n" +
        "The two depend on each other. An administrative policy with no technical enforcement relies on memory and goodwill. A technical setting with no written policy behind it has no owner and no reason anyone can point to when it is challenged.\n\n" +
        "An **access review** (also called recertification or attestation) is a periodic check that every account and every permission is still needed. The usual method: each manager receives the list of their people's access and must confirm or remove each item, and the owners of sensitive systems do the same from the system's side. NIST SP 800-53 control AC-2 requires accounts to be reviewed for compliance at a frequency the organization defines. Reviews are what catch permission creep, orphaned accounts and forgotten third-party access (Day 38).",
    },
    {
      heading: "Password concepts",
      body:
        "The objective lists the traditional password settings, and you need both what each one does and what current guidance says about it.\n\n" +
        "- **Length**: the number of characters. Length is the main source of strength. NIST SP 800-63B-4 requires at least 15 characters when the password is the only factor, and at least 8 when it is used only as part of MFA, and says systems should accept at least 64.\n" +
        "- **Complexity**: rules requiring upper case, digits and symbols. Long traditional practice, but NIST now says verifiers shall not impose composition rules.\n" +
        "- **Reuse**: two meanings. Password **history** stops a user returning to one of their last several passwords. Reusing one password across different sites is a separate problem: when one site is breached, attackers try the leaked passwords everywhere else, an attack called credential stuffing.\n" +
        "- **Expiration** (maximum age): how long before a password must be changed. NIST now says not to require periodic changes, and to force a change when there is evidence of compromise.\n" +
        "- **Age** (minimum age): how long a user must keep a new password before changing it again. It exists to stop people changing their password several times in a minute to cycle through the history and get the old one back.\n\n" +
        "The rest of the list:\n\n" +
        "- **Password managers** generate and store a long, unique password for every site in an encrypted vault. NIST says verifiers shall allow them. The vault is a single point of failure, so protect it with a strong master password and MFA.\n" +
        "- **Passwordless** means signing in with no password at all, for example with a security key, a smart card, or a device unlocked by a biometric. With no shared secret, there is nothing to phish, reuse or leak from a database.\n" +
        "- **Passkey**: the most common passwordless method. A passkey is a FIDO credential made of a cryptographic key pair. The private key stays on the user's device, the site stores only the public key, and the user approves each sign-in with the same fingerprint, face or PIN that unlocks the device. The biometric never leaves the device. Passkeys are phishing-resistant because each one works only for the site it was created for. A **synced passkey** is copied between the user's devices by a cloud service; a **device-bound passkey** never leaves one device, such as a hardware security key.\n" +
        "- **Compromised credential monitoring**: checking whether passwords in use have appeared in known breaches. NIST requires new passwords to be compared against a blocklist of commonly used, expected and compromised values. Many organizations also watch breach data for their own staff's credentials and force a reset on a match.\n" +
        "- **Account auditing**: regularly examining accounts and their sign-in records for problems: dormant accounts, passwords set never to expire, accounts without MFA, unexpected privilege changes, sign-ins at odd hours or from odd places.\n" +
        "- **Policy report**: a report produced from the directory or identity provider showing the password and sign-in settings in force and which accounts do not comply. It is the evidence auditors ask for, and the input to the lab's last part.",
      deepDive:
        "Why did the advice change? Composition rules and forced rotation both push people toward predictable behaviour: capital letter first, digit and symbol last, and a number that goes up by one at every forced change. Attackers know those patterns. A long passphrase checked against a blocklist, kept in a password manager and backed by MFA is stronger and easier to live with. " +
        "For the exam, read the question's wording. 'Which setting prevents a user from immediately changing back to a previous password?' is asking about minimum password age working with history. 'Which change reflects current best practice?' is asking for length, blocklists and MFA over complexity and rotation. Many organizations still enforce the older rules, often because a compliance standard they follow has not caught up.",
    },
  ],
  visuals: [
    {
      component: "AccessControlLab",
      caption: "Configure role-based permissions and test the access decisions, name the access control model, tell real MFA from one factor used twice, and audit a password policy report",
      teaches: "Shows how role permissions produce allow and deny decisions, how least privilege and separation of duties are checked (including a conflict created by holding two roles), how the six models differ, why two secrets are not two factors, and which legacy password settings current NIST guidance rejects.",
    },
  ],
  realWorld: {
    heading: "Example: the code that was phished",
    body:
      "Northgate Robotics (fictional) requires a password and a six-digit authenticator code for remote access. One Friday an engineer receives a message that looks like the IT portal and signs in. The page is a proxy: it passes her password and code to the real portal in real time and keeps the session it gets back.\n\n" +
      "1. **What the attacker gets.** Her account is a member of the engineering administrators group, a standing privilege she uses perhaps twice a month. The attacker inherits all of it.\n" +
      "2. **Detection and containment.** A SIEM rule (Day 37) flags a sign-in from an unfamiliar country minutes after one from the office. The account's sessions are revoked and its password reset.\n" +
      "3. **Fix the authentication.** OTP codes can be relayed, so administrators and remote staff are moved to passkeys on hardware security keys, which respond only to the genuine portal. Each user stores a set of backup codes in the company password manager.\n" +
      "4. **Fix the authorization.** Standing membership of administrator groups is removed. Administrators now request just-in-time elevation, approved by a colleague and limited to two hours. Roles are rebuilt from job descriptions, and the access system refuses to give one person both the 'release firmware' and 'approve release' roles.\n" +
      "5. **Fix the policy.** The password policy report shows an 8-character minimum, 60-day expiry and no breach check. The new policy sets 15 characters, no routine expiry, a blocklist check and a forced change on any evidence of compromise. The written policy is updated to match the technical settings.\n" +
      "6. **Keep it fixed.** A quarterly access review is introduced: each manager confirms or removes every permission held by their team.\n\n" +
      "Six months later a similar phishing page appears. A user tries to sign in to it, and her security key simply does not respond, because the page is not the site the passkey belongs to.",
  },
  examFocus: [
    "MFA needs two different factor types. Password + PIN, or fingerprint + face, is single-factor.",
    "Hard token = physical device (key fob, smart card, security key). Soft token = authenticator app. Backup codes = single-use recovery codes for a lost token.",
    "TOTP codes change with time (30 seconds by default); HOTP codes change with a counter. Neither is phishing-resistant; passkeys and security keys are.",
    "Job function or group decides access: role-based. A list of conditions applied to everyone: rule-based. Labels and clearances set centrally: mandatory. The owner decides: discretionary.",
    "Access only during certain hours: time-based. Privilege granted on request for a short period: just-in-time.",
    "Technical (logical) policies are enforced by systems; administrative (business) policies are written rules for people.",
    "Permission creep and orphaned accounts are found by access reviews (recertification).",
    "Stop users cycling back to an old password: password history plus minimum password age. Current guidance: length, blocklist and MFA, not complexity rules or routine expiration.",
    "Passkey: private key on the device, public key at the site, unlocked locally by biometric or PIN; nothing reusable to phish.",
  ],
  confusions: [
    { a: "Role-based access control", b: "Rule-based access control", distinction: "Role-based decides by the user's job or group. Rule-based applies the same administrator-written conditions to every request, whoever makes it." },
    { a: "Mandatory access control", b: "Discretionary access control", distinction: "In MAC a central authority sets access through labels and clearances and users cannot change it. In DAC the owner of a resource decides and can share it." },
    { a: "Hard token", b: "Soft token", distinction: "A hard token is a dedicated physical device. A soft token is an app on a general-purpose device such as a phone." },
    { a: "HOTP", b: "TOTP", distinction: "HOTP codes are derived from a counter and stay valid until used. TOTP codes are derived from the clock and expire after a short time step." },
    { a: "Password expiration (maximum age)", b: "Minimum password age", distinction: "Expiration forces a change after a set time. Minimum age prevents another change too soon, so users can't cycle through the history." },
    { a: "Passwordless", b: "Password manager", distinction: "Passwordless removes the password. A password manager keeps passwords but makes them long, unique and stored safely." },
    { a: "Time-based access", b: "Just-in-time access", distinction: "Time-based access follows a fixed schedule, such as business hours. Just-in-time access is requested for a task, granted briefly and then removed." },
    { a: "Access review", b: "Account auditing", distinction: "An access review asks owners and managers to confirm each permission is still needed. Account auditing examines accounts and sign-in records for policy problems and misuse." },
  ],
  terminology: [
    { term: "Multifactor authentication (MFA)", definition: "Authentication that requires two or more different factor types: something you know, have or are." },
    { term: "Hard token", definition: "A dedicated physical authenticator, such as a code-generating fob, smart card or security key." },
    { term: "Soft token", definition: "A software authenticator, usually a phone app that generates one-time passwords or receives approval prompts." },
    { term: "One-time password (OTP)", definition: "A code valid for a single use, computed from a shared secret and a counter (HOTP) or the time (TOTP)." },
    { term: "Backup code", definition: "A single-use recovery code issued in advance for signing in when the usual second factor is unavailable." },
    { term: "Role-based access control", definition: "Access model in which permissions are assigned to roles and users are assigned to roles." },
    { term: "Mandatory access control", definition: "Access model in which a central authority enforces policy through labels and clearances that users cannot override." },
    { term: "Discretionary access control", definition: "Access model in which the owner of a resource decides who may access it." },
    { term: "Just-in-time access", definition: "Granting privileged rights only when requested for a task, for a limited time, then removing them." },
    { term: "Access review", definition: "A periodic check, by managers and system owners, that each account and permission is still required." },
    { term: "Passkey", definition: "A FIDO credential based on a key pair: the private key stays with the user's device and the site holds only the public key." },
    { term: "Compromised credential monitoring", definition: "Checking passwords against known breached values and watching breach data for the organization's credentials." },
  ],
  memoryAids: [
    "Know, have, are: two of the same is not two factors.",
    "ROLE = your job. RULE = the list on the door.",
    "MAC: Management Alone Controls. DAC: Data owner Allows aCcess.",
    "TOTP ticks with Time. HOTP hops with each use.",
    "History stops going back; minimum age stops going round.",
    "Long, listed, locked: long passwords, checked against a blocklist, kept in a manager.",
  ],
  checks: [
    { questionId: "q-4-5-013" },
    { questionId: "q-4-5-014" },
    { questionId: "q-4-5-015" },
    { questionId: "q-4-5-016" },
    { questionId: "q-4-5-017" },
    { questionId: "q-4-5-018" },
  ],
  summary: [
    "MFA combines different factor types; hard tokens, soft tokens, OTPs, biometrics and backup codes are the building blocks, and only cryptographic methods such as passkeys resist phishing.",
    "Six access control models: role-based (job), rule-based (conditions for all), time-based (clock), mandatory (central labels), discretionary (owner decides), just-in-time (temporary privilege).",
    "Technical policies are enforced by systems and administrative policies by people; access reviews keep both honest.",
    "Know what length, complexity, reuse, expiration and age settings do, and that current NIST guidance favours length, blocklists and change-on-compromise over composition rules and routine expiry.",
    "Passkeys, password managers, compromised credential monitoring, account auditing and policy reports are the modern tools for managing credentials.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-63b-4", "rfc-6238", "fido-passkeys", "nist-rbac-project", "nist-glossary-mac", "nist-glossary-dac", "nist-sp800-53r5-oscal-pdf"],
};
