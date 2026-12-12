"use client";
/**
 * Day 38 visual: federation and single sign-on.
 * Part 1 steps through a SAML, an OAuth 2.0 and an OpenID Connect sign-in side by side.
 * Part 2 matches needs to SAML, OAuth, OpenID Connect or LDAP.
 * Part 3 sorts accounts by type. Part 4 is an account review driven by lib/iam/account-review.
 * Every organization, site, account and person here is invented for the exercise.
 */
import { useState } from "react";
import { cn } from "@/components/ui";
import { reviewAccount, type Account, type AccountType, type ReviewReason } from "@/lib/iam/account-review";
import { LineFlagger, Sorter, Stepper, type FlagLine, type Step } from "./kit";

interface Flow {
  id: string;
  name: string;
  answers: string;
  scenario: string;
  roles: { role: string; who: string }[];
  steps: Step[];
  result: string;
}

const FLOWS: Flow[] = [
  {
    id: "saml",
    name: "SAML",
    answers: "Who is this user? (workforce sign-in to another organization's web application)",
    scenario: "An employee of Willowcreek Analytics opens the payroll portal, which is run by an outside provider. Willowcreek and the provider set up trust in advance by exchanging metadata that includes each side's signing certificate.",
    roles: [
      { role: "Principal", who: "The employee, using a browser" },
      { role: "Identity provider (IdP)", who: "id.willowcreek.example, which holds the account and checks the password and second factor" },
      { role: "Service provider (SP)", who: "payroll.example, which trusts the IdP and holds no password for this user" },
    ],
    steps: [
      { title: "Request the application", lane: "Browser -> SP", body: "The employee goes to payroll.example. The service provider has no session for this browser, so it doesn't know who is asking." },
      { title: "Redirect with a request", lane: "SP -> Browser -> IdP", body: "The service provider sends the browser to the identity provider, carrying a SAML authentication request. The two servers never need to connect to each other directly: the browser carries the messages." },
      { title: "Authenticate at the IdP", lane: "Browser <-> IdP", body: "The identity provider checks the employee's credentials, or recognizes a session that already exists from earlier in the day. The service provider never sees the password." },
      { title: "Return a signed assertion", lane: "IdP -> Browser -> SP", body: "The identity provider builds an XML assertion saying who the user is, how and when they authenticated, and any attributes such as department. It signs the response and returns it in a web form that the browser posts to the service provider." },
      { title: "Validate and start a session", lane: "SP", body: "The service provider checks the signature against the certificate it already trusts, checks that the assertion is meant for it and is still within its validity time, then creates a local session. The employee is in without a second password." },
    ],
    result: "A signed XML assertion about the user's identity, delivered through the browser.",
  },
  {
    id: "oauth",
    name: "OAuth 2.0",
    answers: "What may this application do on the user's behalf? (delegated authorization)",
    scenario: "A meeting scheduler, meetplanner.example, wants to read an employee's calendar, which is held at calendar.example. The employee should not hand the scheduler their calendar password.",
    roles: [
      { role: "Resource owner", who: "The employee who owns the calendar" },
      { role: "Client", who: "meetplanner.example, the application asking for access" },
      { role: "Authorization server", who: "auth.calendar.example, which authenticates the owner and issues tokens" },
      { role: "Resource server", who: "api.calendar.example, which holds the calendar and accepts access tokens" },
    ],
    steps: [
      { title: "Ask for authorization", lane: "Client -> Browser -> Authorization server", body: "The scheduler sends the browser to the authorization server with its client identifier, the scope it wants (read the calendar) and the address to return to." },
      { title: "Owner signs in and approves", lane: "Browser <-> Authorization server", body: "The authorization server authenticates the employee and asks whether the scheduler may read the calendar. The password is typed only here, never into the scheduler." },
      { title: "Return an authorization code", lane: "Authorization server -> Browser -> Client", body: "The browser is sent back to the scheduler carrying a short-lived authorization code. The code is not the token; on its own it gives no access to the calendar." },
      { title: "Exchange the code for a token", lane: "Client -> Authorization server", body: "The scheduler's server calls the token endpoint directly, proves which client it is, and presents the code. This step doesn't pass through the browser." },
      { title: "Receive the access token", lane: "Authorization server -> Client", body: "The authorization server returns an access token limited to the approved scope and lifetime, and possibly a refresh token for getting new access tokens later. Refresh tokens go only to the authorization server, never to the resource server." },
      { title: "Call the API", lane: "Client -> Resource server", body: "The scheduler presents the access token to the calendar API, which checks it and returns only what the scope allows. Revoking the token cuts the scheduler off without changing the employee's password." },
    ],
    result: "An access token: limited, revocable permission for the application. It says what the client may do, not who the user is.",
  },
  {
    id: "oidc",
    name: "OpenID Connect",
    answers: "Who is this user? (sign-in for web and mobile applications, built on OAuth 2.0)",
    scenario: "A project board, boards.example, offers a button to sign in with a Willowcreek account instead of creating another password.",
    roles: [
      { role: "End user", who: "The employee" },
      { role: "Relying party (RP)", who: "boards.example, the OAuth client that wants to know who signed in" },
      { role: "OpenID provider (OP)", who: "id.willowcreek.example, an OAuth authorization server that can also authenticate users and say so" },
    ],
    steps: [
      { title: "Send an authentication request", lane: "RP -> Browser -> OP", body: "The same redirect as OAuth, with one addition: the requested scope includes the value openid. That value is what turns an OAuth request into an OpenID Connect request." },
      { title: "Authenticate and consent", lane: "Browser <-> OP", body: "The OpenID provider authenticates the employee and obtains their agreement to share identity information with the project board." },
      { title: "Return an authorization code", lane: "OP -> Browser -> RP", body: "The browser returns to the project board with an authorization code, exactly as in OAuth." },
      { title: "Exchange the code", lane: "RP -> OP", body: "The project board's server presents the code at the token endpoint." },
      { title: "Receive an ID token", lane: "OP -> RP", body: "The response contains an access token and an ID token. The ID token is a signed JSON Web Token with claims including the issuer (iss), the user's identifier at that issuer (sub), the intended audience (aud), and when it was issued and expires (iat, exp)." },
      { title: "Validate and sign the user in", lane: "RP", body: "The project board checks the signature, that the issuer is the provider it expects, that it is the audience, and that the token hasn't expired. Then it signs the employee in under the subject identifier." },
    ],
    result: "An ID token: a signed JSON Web Token that tells the application who signed in. OAuth alone has no such token.",
  },
];

function FlowExplorer() {
  const [id, setId] = useState(FLOWS[0].id);
  const flow = FLOWS.find((f) => f.id === id) ?? FLOWS[0];
  return (
    <section className="space-y-4" aria-label="Compare sign-in flows">
      <h4 className="text-sm font-semibold">Part 1: three flows, step by step</h4>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Protocol">
        {FLOWS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            id={`flow-tab-${f.id}`}
            aria-selected={f.id === id}
            aria-controls="flow-panel"
            onClick={() => setId(f.id)}
            className={cn("rounded-md border px-3 py-1.5 text-sm", f.id === id ? "border-accent bg-accent/10" : "border-border hover:bg-surface-2")}
          >
            {f.name}
          </button>
        ))}
      </div>
      <div id="flow-panel" role="tabpanel" aria-labelledby={`flow-tab-${flow.id}`} className="space-y-4">
        <p className="text-sm">
          <b>Question it answers:</b> {flow.answers}
        </p>
        <p className="text-sm text-muted">{flow.scenario}</p>
        <dl className="grid gap-2 sm:grid-cols-2">
          {flow.roles.map((r) => (
            <div key={r.role} className="rounded-lg border border-border p-3">
              <dt className="text-xs font-semibold">{r.role}</dt>
              <dd className="mt-0.5 text-xs text-muted">{r.who}</dd>
            </div>
          ))}
        </dl>
        {/* The key resets the stepper to step 1 when the protocol changes. */}
        <Stepper key={flow.id} steps={flow.steps} />
        <p className="rounded-lg bg-surface-2 p-3 text-sm" data-testid="flow-result">
          <b>What the application ends up with:</b> {flow.result}
        </p>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ account review

const ACCOUNTS: Account[] = [
  { name: "a.ferrari", type: "user", holder: "current", lastSignInDays: 1, enabled: true },
  { name: "j.rivera", type: "user", holder: "left", lastSignInDays: 2, enabled: true },
  { name: "m.duarte", type: "user", holder: "left", lastSignInDays: 45, enabled: false },
  { name: "b.chen-admin", type: "privileged", holder: "current", lastSignInDays: 3, enabled: true },
  { name: "p.novak", type: "user", holder: "current", lastSignInDays: 204, enabled: true },
  { name: "svc-reports", type: "service", holder: "current", lastSignInDays: 0, enabled: true },
  { name: "svc-legacy-ftp", type: "service", holder: "no-owner", lastSignInDays: 12, enabled: true },
  { name: "hvac-vendor", type: "third-party", holder: "contract-ended", lastSignInDays: 400, enabled: true },
  { name: "audit-partner", type: "third-party", holder: "current", lastSignInDays: 20, enabled: true },
  { name: "breakglass-01", type: "emergency", holder: "current", lastSignInDays: 6, enabled: true },
];

const TYPE_LABEL: Record<AccountType, string> = {
  user: "User account",
  privileged: "Privileged account",
  service: "Service account",
  "third-party": "Third-party account",
  emergency: "Emergency access account",
};

function holderLabel(a: Account): string {
  if (a.holder === "left") return "holder left the company";
  if (a.holder === "contract-ended") return "contract ended";
  if (a.holder === "no-owner") return "no owner recorded";
  if (a.type === "service" || a.type === "emergency") return "owner recorded";
  if (a.type === "third-party") return "contract active";
  return "current employee";
}

const REASON: Record<ReviewReason, { title: string; fix: (a: Account) => string }> = {
  "holder-left": {
    title: "Holder has left, account still enabled",
    fix: (a) =>
      `Disable it now. It was used ${a.lastSignInDays} days ago, after the person left, so someone still holds working credentials: review what the account did and treat it as a possible incident. Deprovisioning should be triggered by the HR leaver process, the same day.`,
  },
  "contract-ended": {
    title: "Contract ended, access still open",
    fix: () => "Disable it. Third-party access should carry an end date that matches the contract, so it closes without anyone having to remember.",
  },
  "no-owner": {
    title: "No accountable owner",
    fix: () => "Find out what uses it and assign a named owner, or disable it. With no owner, nobody rotates its credential, reviews its permissions or notices misuse.",
  },
  inactive: {
    title: "Inactive beyond the 90-day limit",
    fix: (a) =>
      a.holder === "current"
        ? "Confirm with the person's manager, then disable it. An unused account is a way in that nobody is watching, and its owner won't notice someone else using it."
        : "It has also gone unused well past the limit, which nobody noticed. A regular access review would have caught it.",
  },
  "emergency-used": {
    title: "Emergency account used recently",
    fix: (a) =>
      `Used ${a.lastSignInDays} days ago. Every use of an emergency access account should match a recorded emergency. If one exists, change the credential and seal it again; if none does, investigate.`,
  },
};

function accountLine(a: Account): FlagLine {
  const used = a.lastSignInDays === null ? "never" : a.lastSignInDays === 0 ? "today" : `${a.lastSignInDays}d ago`;
  const text = `${a.name.padEnd(15)} ${a.type.padEnd(12)} ${holderLabel(a).padEnd(24)} last sign-in ${used.padEnd(9)} ${a.enabled ? "enabled" : "disabled"}`;
  const reasons = reviewAccount(a);
  if (reasons.length === 0) return { text };
  return {
    text,
    finding: {
      title: reasons.map((r) => REASON[r].title).join("; "),
      category: TYPE_LABEL[a.type],
      fix: reasons.map((r) => REASON[r].fix(a)).join(" "),
    },
  };
}

const ACCOUNT_LINES = ACCOUNTS.map(accountLine);

// ------------------------------------------------------------------ component

export function FederationFlowExplorer() {
  return (
    <div className="space-y-8">
      <FlowExplorer />
      <section className="space-y-4" aria-label="Choose the protocol or service">
        <h4 className="text-sm font-semibold">Part 2: which one fits?</h4>
        <Sorter task="protocol-fit"
          prompt="Which protocol or service fits best?"
          buckets={["SAML", "OAuth", "OpenID Connect", "LDAP"]}
          items={[
            {
              text: "A photo-printing site needs permission to read one album from a user's cloud storage. The user must not give the site their storage password.",
              answer: 1,
              why: "This is delegated authorization: a third-party application gets limited access to a resource, through an access token, without ever holding the owner's credentials.",
            },
            {
              text: "Staff should reach a supplier's web portal using their company sign-in. The supplier's portal accepts signed XML assertions from the company's identity provider.",
              answer: 0,
              why: "Signed XML assertions passed from an identity provider to a service provider through the browser are SAML web single sign-on.",
            },
            {
              text: "An internal application needs to look up a user's entry and group memberships in the company directory, and to check a name and password against it.",
              answer: 3,
              why: "LDAP is the protocol for querying a directory and for binding (authenticating) to it. Protect it with TLS, or the name and password cross the network readable.",
            },
            {
              text: "A new mobile app wants a 'sign in with your company account' button and expects a signed JSON token that identifies the user.",
              answer: 2,
              why: "OpenID Connect adds an identity layer to OAuth 2.0. The ID token is a signed JSON Web Token that tells the application who the user is.",
            },
            {
              text: "A reporting tool should be allowed to call a payroll API with read-only scope, and the access must be revocable without changing anyone's password.",
              answer: 1,
              why: "Scoped, revocable access tokens for calling an API are OAuth. Nothing here asks who the user is, only what the application may do.",
            },
            {
              text: "On the corporate network, switches and a wireless controller must check administrators' names and group memberships against one central store of accounts.",
              answer: 3,
              why: "A central store of accounts and groups is a directory, and LDAP is how other systems query it. The browser-based protocols don't apply to this kind of lookup.",
            },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Sort accounts by type">
        <h4 className="text-sm font-semibold">Part 3: what type of account is it?</h4>
        <Sorter task="account-types"
          prompt="Which account type is this?"
          buckets={["User", "Privileged", "Service", "Third-party", "Emergency access"]}
          items={[
            {
              text: "A nightly job signs in to the database to build reports. No person ever types its password.",
              answer: 2,
              why: "An account used by software, not a person. Give it only the permissions the job needs, block interactive sign-in, record an owner, and store its credential in a vault.",
            },
            {
              text: "An account that can create and delete users across the whole directory, held by one named administrator and used only for administration.",
              answer: 1,
              why: "A privileged account, and a global one: its rights span the whole environment. Keep it separate from the administrator's everyday account and require MFA.",
            },
            {
              text: "A sealed credential kept in the safe, for use if the identity provider is down and no administrator can sign in the normal way.",
              answer: 4,
              why: "An emergency access (break-glass) account. It bypasses normal controls on purpose, so there should be very few, stored securely, and every use should raise an alert and be reviewed.",
            },
            {
              text: "The account a sales representative uses for email, the customer system and shared files.",
              answer: 0,
              why: "A standard user account tied to one person, with only the permissions the role needs.",
            },
            {
              text: "A maintenance contractor signs in remotely to service the building's air-handling controllers.",
              answer: 3,
              why: "A third-party account for someone outside the organization. Limit it to the systems in the contract, give it an expiry date, and review it more often than staff accounts.",
            },
            {
              text: "The built-in administrator account on a single laptop, able to install software and change settings on that laptop only.",
              answer: 1,
              why: "Privileged, but local: full control of one machine. If every laptop shares the same local administrator password, one stolen password unlocks them all.",
            },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Review the account list">
        <h4 className="text-sm font-semibold">Part 4: quarterly account review</h4>
        <LineFlagger task="account-review"
          lines={ACCOUNT_LINES}
          fixLabel="Action"
          intro="This is the account list at Willowcreek Analytics (fictional). Each row shows the account, its type, who stands behind it, its last sign-in and its status. Policy: disable accounts unused for more than 90 days, accounts whose holder has gone, and accounts with no owner; explain every use of an emergency account. Select every account that needs action."
        />
      </section>
    </div>
  );
}
