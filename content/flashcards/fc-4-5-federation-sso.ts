import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "4.5",
  lessonId: "les-4-5-federation-sso",
  status: "authored" as const,
};

export const FLASHCARDS_4_5_FEDERATION_SSO: Flashcard[] = [
  { ...base, id: "fc-4-5-001", subtopicId: "4.5.a", kind: "term", front: "Identity proofing", back: "Establishing, to a stated level of confidence, that an applicant is who they claim to be, before an account is issued." },
  { ...base, id: "fc-4-5-002", subtopicId: "4.5.a", kind: "process", front: "Identity proofing steps (SP 800-63A)", back: "Resolution (single out one person), validation (evidence is genuine and accurate), verification (evidence belongs to this applicant), then enrollment." },
  { ...base, id: "fc-4-5-003", subtopicId: "4.5.a", kind: "comparison", front: "Provisioning vs deprovisioning", back: "Provisioning creates an account and grants its access. Deprovisioning disables or removes it when no longer needed. Tie both to HR events." },
  { ...base, id: "fc-4-5-004", subtopicId: "4.5.a", kind: "term", front: "Permission creep", back: "Access building up as a person changes roles and old permissions are never removed. Fix with group-based assignment and access reviews." },
  { ...base, id: "fc-4-5-005", subtopicId: "4.5.a", kind: "concept", front: "When should an account be disabled? (SP 800-53 AC-2(3))", back: "When it has expired, is no longer associated with a user, violates policy, or has been inactive beyond the period the organization defines." },
  { ...base, id: "fc-4-5-006", subtopicId: "4.5.a", kind: "comparison", front: "SSO vs federation", back: "SSO: sign in once, reach many applications. Federation: a relying party trusts another organization's identity provider to authenticate the user." },
  { ...base, id: "fc-4-5-007", subtopicId: "4.5.a", kind: "acronym", front: "SAML", back: "Security Assertion Markup Language: signed XML assertions passed from an identity provider (IdP) to a service provider (SP) for web SSO." },
  { ...base, id: "fc-4-5-008", subtopicId: "4.5.a", kind: "concept", front: "What does OAuth 2.0 do?", back: "Authorization, not authentication: it lets an application get a scoped, revocable access token for a service without learning the user's password." },
  { ...base, id: "fc-4-5-009", subtopicId: "4.5.a", kind: "comparison", front: "SAML vs OAuth", back: "SAML says who the user is (authentication, XML assertion). OAuth says what the application may do (authorization, access token)." },
  { ...base, id: "fc-4-5-010", subtopicId: "4.5.a", kind: "port", front: "LDAP and LDAPS ports", back: "LDAP: TCP 389. LDAPS (LDAP over TLS): 636. A simple bind without TLS sends the password readable." },
  { ...base, id: "fc-4-5-011", subtopicId: "4.5.a", kind: "concept", front: "What does OpenID Connect add to OAuth?", back: "An identity layer: the openid scope and an ID token, a signed JSON Web Token that tells the application who signed in." },
  { ...base, id: "fc-4-5-012", subtopicId: "4.5.b", kind: "comparison", front: "Global vs local privileged account", back: "Global: administrative rights across a whole directory or tenant. Local: full control of one machine only, such as the built-in administrator." },
  { ...base, id: "fc-4-5-013", subtopicId: "4.5.b", kind: "term", front: "Service account", back: "An account used by software, not a person. Minimum permissions, no interactive sign-in, a named owner, credential kept in a vault." },
  { ...base, id: "fc-4-5-014", subtopicId: "4.5.b", kind: "term", front: "Emergency access (break-glass) account", back: "A highly privileged account for when normal sign-in fails. Keep few, seal the credential, alert on every use, review afterwards." },
  { ...base, id: "fc-4-5-015", subtopicId: "4.5.b", kind: "scenario", front: "A contractor needs access for a six-month project. How should the account be set up?", back: "As a third-party account: only the systems in scope, an expiry date matching the contract, MFA, and frequent review." },
];
