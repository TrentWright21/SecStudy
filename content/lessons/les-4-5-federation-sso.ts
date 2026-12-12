import type { Lesson } from "@/lib/content/schemas";

export const LES_4_5_FEDERATION_SSO: Lesson = {
  id: "les-4-5-federation-sso",
  examVersion: "SY0-801",
  objectiveIds: ["4.5"],
  subtopicIds: ["4.5.a", "4.5.b"],
  title: "Account lifecycle, federation and single sign-on",
  estimatedMinutes: 35,
  status: "authored",
  overview:
    "Identity and access management (IAM) decides who gets an account, what that account can do, and when it is taken away. Objective 4.5 is the largest objective in Domain 4, so it is split over two days. " +
    "Today covers the life of an account (identity proofing, provisioning, permission assignment, deprovisioning), the account types the exam names (user, privileged, service, third-party, emergency access), and how one sign-in can be trusted by many applications through federation and single sign-on with SAML, LDAP and OAuth. " +
    "Tomorrow covers multifactor authentication, access control models and passwords.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think about starting a job in a large office building:\n\n" +
      "- On your first day, reception checks your passport against the hiring paperwork before giving you anything. That is **identity proofing**.\n" +
      "- You are then issued a badge that opens the doors your job needs. Issuing it is **provisioning**; choosing which doors is **permission assignment**.\n" +
      "- You badge in once at the front desk, and the same badge then opens the lift, your floor and the print room without anyone checking your passport again. That is **single sign-on**.\n" +
      "- When you visit a partner company, their reception phones your employer to confirm you work there and lets you in on your employer's word. That is **federation**: one organization trusting another's check.\n" +
      "- A courier is given a pass that opens the loading bay only, for today only. The pass says what the holder may do, not who the holder is. That is the idea behind **OAuth**.\n" +
      "- The day you leave, the badge is switched off. That is **deprovisioning**, and it is the step most often forgotten.",
  },
  technical: [
    {
      heading: "The account lifecycle: proof, provision, change, remove",
      body:
        "An account passes through the same stages whoever it belongs to. People in the trade call them joiner, mover and leaver.\n\n" +
        "- **Identity proofing** comes before any account exists. NIST SP 800-63A describes it as establishing that an applicant is who they claim to be, to a stated level of confidence, in three steps: **resolution** (collect enough attributes to single out one person), **validation** (check that the evidence, such as a passport or driving licence, is genuine and accurate) and **verification** (confirm the person presenting the evidence is the person it belongs to, for example by comparing them with the photo). Proofing can be done in person or remotely, with or without a staff member attending. Only then is the person **enrolled** and given credentials.\n" +
        "- **Provisioning** creates the account and gives it access. Done well, it is triggered by a record in the HR system, not by an email to IT, and it grants a standard set of permissions for the job.\n" +
        "- **Changes** happen when someone moves role. New access is added, and the access that belonged to the old role must be removed at the same time.\n" +
        "- **Deprovisioning** removes access when it is no longer needed: when someone leaves, a contract ends or a system is retired. NIST SP 800-53 control AC-2(3) lists the conditions for disabling an account: it has expired, it is no longer associated with a user, it violates policy, or it has been inactive for a period the organization defines.\n\n" +
        "For a leaver, the usual order is: disable the account and end its active sessions at once, recover devices and tokens, transfer ownership of files and mailboxes, and delete the account later, once the retention policy allows. Disabling first keeps the evidence and the data while closing the door.",
      deepDive:
        "An account that outlives its purpose is called an **orphaned account**: it still works, but nobody is behind it. Orphaned accounts are attractive to attackers because nobody notices their use and nobody changes their passwords. The defences are automation (HR termination disables the account the same day), expiry dates on every temporary and third-party account, and periodic access reviews, which are part of tomorrow's lesson. " +
        "SP 800-63A also describes a **trusted referee**: a person trained to make a risk-based decision when an applicant can't complete the normal proofing steps, so that proofing does not shut out people who lack the usual documents.",
    },
    {
      heading: "Permission assignments and their implications",
      body:
        "A permission is the right to do one thing to one resource: read a folder, approve a payment, restart a server. How permissions are handed out matters as much as which ones.\n\n" +
        "- **Assign to groups, not to individuals.** Put the permission on a group that matches a job (Accounts Payable), then put people in the group. Access then follows the job, a new starter gets the right set on day one, and a review can read a short list of groups in place of thousands of individual grants.\n" +
        "- **Least privilege** (Day 5): grant only what the task needs. A permission that isn't needed is only ever useful to an attacker.\n" +
        "- **Inheritance**: permissions set on a folder or a group usually flow down to everything inside it. One grant at the top can expose far more than was intended, so check what a group or folder contains before granting.\n" +
        "- **Permission creep** (also called privilege creep, which you met on Day 27): people who change roles collect new access and keep the old. After several moves, one account can both raise a payment and approve it, which breaks separation of duties.\n" +
        "- **Explicit deny** normally wins over allow. If a user is in one group that allows access and another that denies it, the result on most systems is deny.\n\n" +
        "The implication to carry into scenario questions: every permission widens what a stolen account can do. When an account is compromised, the attacker inherits everything it was ever given and never lost.",
    },
    {
      heading: "Account types",
      body:
        "The objective names five types. Each needs different handling.\n\n" +
        "- **User**: an everyday account tied to one named person. One person, one account, so that actions can be traced to an individual. Shared user accounts break that link.\n" +
        "- **Privileged**: an account that can administer systems. The objective separates **global** from **local**. A global privileged account has rights across a whole environment, such as an administrator of the entire directory or cloud tenant. A local privileged account has full control of a single machine, such as the built-in administrator on one laptop or root on one server. Administrators should hold a separate privileged account for administration and use an ordinary one for email and browsing, so that a phishing link clicked in the mailbox doesn't run with administrator rights.\n" +
        "- **Service**: an account used by software, not by a person: a backup job, a web application connecting to its database. Service accounts tend to be over-privileged, to have passwords that never change, and to be forgotten. Give each one the minimum permissions, block interactive sign-in, record a named owner, and keep its credential in a secrets vault instead of a script.\n" +
        "- **Third-party**: an account for someone outside the organization, such as a contractor, supplier or auditor. Limit it to the systems in the contract, set an expiry date that matches the contract, require MFA, and review it more often than staff accounts.\n" +
        "- **Emergency access**: a highly privileged account kept for when normal sign-in fails, for example when the identity provider is down or every administrator is locked out. It is often called a break-glass account. It deliberately bypasses normal controls, so compensate: keep very few, store the credential sealed and split between people, alert on every use, and review each use afterwards.",
      deepDive:
        "Local administrator accounts cause a specific problem. If every laptop is built from the same image with the same local administrator password, an attacker who recovers that password from one machine can sign in to all of them and move sideways across the network. The fix is a unique, automatically rotated local administrator password on every machine, or disabling the account where it isn't needed. Privileged access management tools, covered tomorrow under just-in-time access, apply the same idea to global accounts.",
    },
    {
      heading: "Single sign-on and federation",
      body:
        "**Single sign-on (SSO)** means a user authenticates once and then reaches several applications without signing in again. One system, the **identity provider (IdP)**, does the authenticating. The applications trust its answer.\n\n" +
        "**Federation** is that same trust stretched across an organizational boundary. NIST SP 800-63C defines federation as authenticating a subscriber to a **relying party (RP)** without the relying party directly verifying the subscriber's authenticators. The identity provider checks the password and second factor, then sends the relying party an **assertion**: a verifiable statement about the subscriber. The relying party never sees the password.\n\n" +
        "What this buys:\n\n" +
        "- Users have one strong credential to look after, not thirty weak ones.\n" +
        "- MFA and sign-in policy are enforced in one place.\n" +
        "- Disabling one account at the identity provider cuts access to every connected application at once, which makes deprovisioning far more reliable.\n" +
        "- Applications hold no passwords, so a breach of one application leaks none.\n\n" +
        "What it costs:\n\n" +
        "- The identity provider is a single point of failure. If it is down, nobody signs in anywhere. This is the main reason emergency access accounts exist.\n" +
        "- One stolen session or password now opens everything. SSO without MFA concentrates risk; SSO with MFA reduces it.\n" +
        "- The trust has to be configured correctly: each side must check signatures, and an application must only accept assertions meant for it.",
    },
    {
      heading: "SAML, OAuth and LDAP",
      body:
        "The objective lists three technologies under SSO. They do different jobs.\n\n" +
        "**SAML (Security Assertion Markup Language)** is an XML-based framework for exchanging security information between business partners. It is the long-established choice for workforce sign-in to web applications run by other organizations.\n\n" +
        "- Roles: the **identity provider** asserts who the user is; the **service provider (SP)** is the application that relies on it.\n" +
        "- The message is an **assertion**. It can carry authentication statements (who, how, when), attribute statements (department, role) and authorization decision statements.\n" +
        "- In the common flow the user asks the service provider for a page, is redirected to the identity provider, signs in, and the browser posts a digitally signed response back to the service provider. The flow can start at either end: **SP-initiated** or **IdP-initiated**.\n" +
        "- Trust is set up ahead of time by exchanging metadata that includes each side's certificate.\n\n" +
        "**OAuth 2.0** is an authorization framework. RFC 6749 says it enables a third-party application to obtain limited access to an HTTP service. It answers 'what may this application do on my behalf?', not 'who is this user?'.\n\n" +
        "- Roles: the **resource owner** (the user), the **client** (the application wanting access), the **authorization server** (issues tokens) and the **resource server** (the API holding the data).\n" +
        "- The client receives an **access token** limited by **scope** and lifetime. The owner's password is never shared with the client, and access can be revoked without changing it.\n\n" +
        "**LDAP (Lightweight Directory Access Protocol)** is the protocol for querying and updating a **directory**: the central store of users, groups and devices. Applications use it to look up a user and to check a name and password with an operation called a **bind**.\n\n" +
        "- LDAP uses TCP port **389**. LDAP over TLS (LDAPS) uses **636**.\n" +
        "- A simple bind sends the name and password in clear text, so RFC 4513 says it is not suitable without confidentiality protection. Use LDAPS or the StartTLS operation.\n" +
        "- LDAP on its own is not true single sign-on: each application still asks for the password. It gives a single source of accounts, so users have the same credentials everywhere. It is also the directory that sits behind most identity providers.",
      deepDive:
        "Using plain OAuth to sign users in is a known mistake: an access token says what a client may do and was never designed to prove who the user is. **OpenID Connect (OIDC)** fixes this by adding an identity layer on top of OAuth 2.0. The client asks for the scope value openid, and the response includes an **ID token**: a signed JSON Web Token with claims that name the issuer, the subject (the user), the audience (the application it was issued for) and the expiry time. OpenID Connect isn't named in the objective list, but it is what a 'sign in with your existing account' button uses, and it explains the exam's distinction: SAML and OpenID Connect are for authentication, OAuth is for authorization. The roles are renamed again: the identity provider is the OpenID provider and the application is the relying party.",
    },
  ],
  visuals: [
    {
      component: "FederationFlowExplorer",
      caption: "Step through a SAML, an OAuth 2.0 and an OpenID Connect sign-in, match needs to protocols, sort accounts by type and run an account review",
      teaches: "Shows who talks to whom in each flow and what the application ends up holding (a signed assertion, an access token or an ID token), when LDAP is the right answer, how the five account types differ, and which accounts a review should disable.",
    },
  ],
  realWorld: {
    heading: "Example: the account that outlived the contract",
    body:
      "Harborview Dental (fictional) runs twelve clinics. Each of its nine applications has its own user list, and accounts are created and removed by emailing IT.\n\n" +
      "1. **What went wrong.** A review after a suspicious sign-in finds 40 enabled accounts belonging to people who have left, and one for an imaging contractor whose contract ended a year ago. That contractor account had signed in from abroad the previous week.\n" +
      "2. **Contain.** The contractor account is disabled, its sessions are ended, and its recent activity is pulled from the logs for the incident team.\n" +
      "3. **Centralize identity.** Harborview makes its directory the single source of accounts and puts an identity provider in front of it. Seven applications are connected with SAML, so they now accept the identity provider's signed assertions and hold no passwords of their own.\n" +
      "4. **Automate the lifecycle.** A new record in the HR system creates the account and adds it to the group for that job. A leaving date disables it the same day. Because the applications trust the identity provider, disabling one account closes all seven.\n" +
      "5. **Handle the exceptions.** Two older applications can't use SAML and check passwords against the directory over LDAP; that traffic is moved to LDAPS. A scheduling tool that reads staff calendars is given an OAuth token with read-only scope in place of a stored password.\n" +
      "6. **Tidy the special accounts.** Every service account gets a named owner. Third-party accounts get expiry dates. Two emergency access accounts are created, their credentials sealed, with an alert on any use.\n\n" +
      "Three months later the quarterly review finds no enabled accounts for leavers. When the identity provider has an outage one morning, an emergency access account is used to restore it, the alert fires as designed, and the use is recorded and the credential changed.",
  },
  examFocus: [
    "Employee has left and the account still works: deprovisioning failed. Disable the account first; delete later under the retention policy.",
    "User changed roles and still has the old access: permission creep. Fix with access reviews and group-based assignment.",
    "Sign in once, reach many applications: SSO. The same trust between different organizations: federation.",
    "SAML: XML assertions, identity provider and service provider, web SSO. OAuth: access tokens and scopes, delegated authorization. OpenID Connect: authentication layer on OAuth, ID token.",
    "LDAP queries a directory on TCP 389; LDAPS on 636. A simple bind without TLS exposes the password.",
    "An application needs limited access to a user's data without learning the password: OAuth.",
    "Privileged accounts: global (whole environment) versus local (one machine). Keep them separate from everyday accounts.",
    "Service accounts: least privilege, no interactive sign-in, named owner, credential in a vault. Emergency access accounts: few, sealed, alert on use.",
  ],
  confusions: [
    { a: "SSO", b: "Federation", distinction: "SSO is signing in once to reach many applications. Federation is the trust arrangement that lets one organization's identity provider vouch for users to another organization's applications." },
    { a: "SAML", b: "OAuth", distinction: "SAML tells an application who the user is (authentication) with a signed XML assertion. OAuth gives an application limited permission to act (authorization) with an access token." },
    { a: "OAuth", b: "OpenID Connect", distinction: "OAuth issues access tokens for calling APIs. OpenID Connect is built on OAuth and adds an ID token that identifies the user." },
    { a: "Identity provider", b: "Service provider", distinction: "The identity provider holds the account and authenticates the user. The service provider (or relying party) is the application that trusts the result." },
    { a: "Identity proofing", b: "Authentication", distinction: "Proofing happens once, before an account exists, and ties a real person to an identity. Authentication happens at every sign-in and checks the credential." },
    { a: "Disable", b: "Delete", distinction: "Disabling blocks sign-in but keeps the account, its data and its history. Deleting removes it and may be irreversible, so it comes later." },
    { a: "Service account", b: "Privileged account", distinction: "A service account is defined by who uses it (software, not a person). A privileged account is defined by what it can do (administer). A service account can also be privileged, which is why it needs watching." },
  ],
  terminology: [
    { term: "Identity proofing", definition: "Establishing, to a stated level of confidence, that an applicant is who they claim to be before issuing an account." },
    { term: "Provisioning", definition: "Creating an account and granting the access its holder needs." },
    { term: "Deprovisioning", definition: "Disabling or removing an account and its access when they are no longer needed." },
    { term: "Permission creep", definition: "The build-up of access as a person changes roles and old permissions are not removed." },
    { term: "Single sign-on (SSO)", definition: "Authenticating once and then reaching several applications without signing in again." },
    { term: "Federation", definition: "An arrangement in which a relying party accepts an identity provider's assertion about a user in place of verifying the user's credentials itself." },
    { term: "Identity provider (IdP)", definition: "The system that holds accounts, authenticates users and issues assertions or tokens about them." },
    { term: "SAML", definition: "Security Assertion Markup Language: an XML framework for passing signed identity assertions from an identity provider to a service provider." },
    { term: "OAuth 2.0", definition: "An authorization framework that lets an application obtain limited, token-based access to a service on a user's behalf." },
    { term: "LDAP", definition: "Lightweight Directory Access Protocol: the protocol for querying and authenticating against a directory; TCP 389, or 636 with TLS." },
    { term: "Service account", definition: "An account used by an application or automated job, not by a person." },
    { term: "Emergency access account", definition: "A highly privileged break-glass account reserved for when normal sign-in is unavailable." },
  ],
  memoryAids: [
    "SAML says who you are. OAuth says what the app may do.",
    "OAuth = AuthOrization. OpenID = IDentity.",
    "Proof, provision, permit, prune: the four stages of an account.",
    "LDAP 389 in the open, 636 in the envelope.",
    "Break glass: few, sealed, and an alarm when the glass breaks.",
  ],
  checks: [
    { questionId: "q-4-5-001" },
    { questionId: "q-4-5-002" },
    { questionId: "q-4-5-003" },
    { questionId: "q-4-5-004" },
    { questionId: "q-4-5-005" },
    { questionId: "q-4-5-006" },
  ],
  summary: [
    "An account's life runs from identity proofing through provisioning and role changes to deprovisioning; the last stage fails most often, so tie it to the HR leaver process.",
    "Assign permissions to groups by job, apply least privilege, and remove old access when roles change to prevent permission creep.",
    "User, privileged (global or local), service, third-party and emergency access accounts each need their own controls.",
    "SSO lets one sign-in serve many applications; federation extends that trust between organizations through assertions from an identity provider.",
    "SAML and OpenID Connect authenticate users; OAuth authorizes applications; LDAP is the directory protocol behind them (389, or 636 with TLS).",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-63a-4", "nist-sp800-63c-4", "nist-sp800-53r5-ac-2-3", "oasis-saml-overview", "rfc-6749", "oidc-core", "rfc-4513", "iana-ports"],
};
