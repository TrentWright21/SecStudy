import type { Lesson } from "@/lib/content/schemas";

export const LES_1_3_PKI_CERTIFICATES: Lesson = {
  id: "les-1-3-pki-certificates",
  examVersion: "SY0-801",
  objectiveIds: ["1.3"],
  subtopicIds: ["1.3.a", "1.3.b"],
  title: "PKI and certificates",
  estimatedMinutes: 25,
  status: "authored",
  overview:
    "Public keys only help if you know whose key you have. Public key infrastructure (PKI) solves that with certificates: documents, signed by a trusted certificate authority, " +
    "that bind a public key to a name. This lesson covers how a chain of trust is built and checked, how certificates are requested, revoked and scoped, and how to diagnose the certificate errors you will meet at work and on the exam.",
  foundation: {
    heading: "The plain-English version",
    body:
      "A passport is a certificate. It ties your photo and name (your identity) to a document that a government (the authority) vouches for. Border officers trust the passport because they trust the government that issued it.\n\n" +
      "- The **certificate authority (CA)** is the government.\n" +
      "- The **certificate** is the passport: a name, a public key, a validity period and the CA's signature.\n" +
      "- The **root of trust** is the short list of governments your border officer already trusts.\n" +
      "- **Revocation** is the government announcing that a passport was reported stolen, even though it has not expired.",
  },
  technical: [
    {
      heading: "PKI building blocks",
      body:
        "RFC 5280 describes certificates as data structures that **bind public key values to subjects**, signed by a CA to assert that binding.\n\n" +
        "- **Public key**: in the certificate, shared with everyone.\n" +
        "- **Private key**: generated and kept by the subject, never sent to the CA.\n" +
        "- **Key escrow**: a copy of a private key (or a way to recover it) held by a trusted third party or internal service, so encrypted data can be recovered if the key is lost or an employee leaves. It helps availability but is a high-value target, so it needs strong controls such as split knowledge.\n\n" +
        "A **certificate authority** issues and signs certificates. **Root CAs** sign their own certificates and are usually kept offline; they sign **intermediate (issuing) CAs**, which sign end-entity certificates. " +
        "If an intermediate is compromised, it can be revoked without replacing the root. A **registration authority (RA)** may verify identities on the CA's behalf.",
    },
    {
      heading: "Chain of trust and root of trust",
      body:
        "To validate a server certificate, a client builds a **certification path**: server certificate, issued by an intermediate, issued by a root that is already in the client's **trust store**. RFC 5280 notes that a user starts with only a limited number of trusted CA public keys: that store is the **root of trust**.\n\n" +
        "For each certificate in the path the client checks:\n\n" +
        "1. The **signature** verifies with the issuer's public key.\n" +
        "2. The current date is between **notBefore** and **notAfter**.\n" +
        "3. The certificate is **not revoked**.\n" +
        "4. CA certificates are marked as CAs (the **cA** flag in basic constraints) and allowed to sign certificates.\n" +
        "5. For the server certificate, the requested hostname appears in the **subject alternative name (SAN)**.\n\n" +
        "Servers should send their intermediate certificates along with their own; a missing intermediate is a common cause of errors on some clients.",
    },
    {
      heading: "Requesting and choosing certificates",
      body:
        "**CSR generation**: the requester generates a key pair, then creates a certificate signing request containing the public key and the requested names, signed with the private key to prove possession. The private key never leaves the requester. The CA validates the request and returns a signed certificate.\n\n" +
        "Types to know:\n\n" +
        "- **Third-party (public) CA**: trusted by browsers and operating systems by default. Use for public-facing sites.\n" +
        "- **Self-signed**: issuer and subject are the same. Fine for testing or tightly controlled internal use, but clients show warnings unless the certificate is explicitly trusted.\n" +
        "- **Internal (private) CA**: an organization's own CA whose root is deployed to managed devices; good for internal services, VPNs and device certificates.\n" +
        "- **Wildcard**: `*.example.com` covers any single label such as `www` or `mail`, but not `example.com` itself or `a.b.example.com`. Convenient, but if its private key leaks, every matching host is exposed.\n" +
        "- **SAN (multi-domain)**: lists several specific names in one certificate.",
      deepDive:
        "Validation levels for public certificates: domain validation (DV) proves control of the domain; organization validation (OV) and extended validation (EV) also check the legal organization. " +
        "All three give the same encryption; they differ in how much identity checking the CA did.",
    },
    {
      heading: "Revocation: CRL and OCSP",
      body:
        "A certificate may need to be revoked before it expires, for example after private-key compromise or when a host is decommissioned.\n\n" +
        "- **Certificate revocation list (CRL)**: per RFC 5280, a time-stamped list of revoked certificate serial numbers, signed by the CA and issued on a regular schedule. Clients download it; it can be large and is only as fresh as the last publication.\n" +
        "- **Online Certificate Status Protocol (OCSP)**: per RFC 6960, lets a client ask about one certificate's current status without downloading CRLs. Responses are signed and return **good**, **revoked** or **unknown**; a nonce can prevent replay.\n" +
        "- **OCSP stapling**: the server fetches its own OCSP response and attaches it to the TLS handshake, so clients get fresh status without contacting the CA (better privacy and performance).",
    },
  ],
  visuals: [
    {
      component: "CertChain",
      caption: "Inspect six certificate chains and diagnose what is wrong",
      teaches: "Practices validating a chain the way a browser does: dates, names, revocation, trust store and missing intermediates, plus recognizing a valid wildcard.",
    },
  ],
  realWorld: {
    heading: "Example: one company, three kinds of certificates",
    body:
      "Harbor Point Credit Union (fictional):\n\n" +
      "- **Public website and mobile banking API**: certificates from a third-party CA so every customer device trusts them, with OCSP stapling enabled and automated renewal 30 days before expiry.\n" +
      "- **Internal apps and staff VPN**: an internal two-tier PKI. The root CA is offline in a safe; an online issuing CA signs device and server certificates. The root certificate is pushed to all managed laptops.\n" +
      "- **Encrypted file shares**: data-recovery keys are held in escrow by the security team, protected by split knowledge, so files can be recovered if an employee leaves.\n" +
      "- **Incident**: a web server is breached. The team revokes its certificate (published in the CRL and OCSP), generates a new key pair and CSR, and installs a new certificate.",
  },
  examFocus: [
    "Browser warning on an internal site with a self-signed certificate = the root isn't trusted; fix with an internal CA deployed to clients or a public certificate.",
    "Compromised private key = revoke the certificate, then reissue with a NEW key pair.",
    "OCSP = real-time status of one certificate; CRL = periodic list; stapling = server provides the OCSP response.",
    "A CSR contains the public key, never the private key.",
    "A wildcard covers one level of subdomain only.",
    "Key escrow exists for recovery, and it must be tightly controlled.",
  ],
  confusions: [
    { a: "CRL", b: "OCSP", distinction: "A CRL is a periodically published list of revoked serial numbers. OCSP queries the status of one certificate in real time." },
    { a: "Self-signed", b: "Root CA certificate", distinction: "Both are signed by their own key. A root CA certificate is trusted because it is in the trust store and signs other certificates; an ordinary self-signed server certificate is trusted by no one by default." },
    { a: "Wildcard", b: "SAN certificate", distinction: "A wildcard covers any single-label subdomain of one domain. A SAN certificate lists specific names, which can span different domains." },
    { a: "Expired", b: "Revoked", distinction: "Expired means past its notAfter date. Revoked means the CA withdrew trust early, for example after key compromise." },
    { a: "Key escrow", b: "Key backup", distinction: "Both allow recovery. Escrow specifically means a trusted third party or separate authority holds the key under controlled release conditions." },
  ],
  terminology: [
    { term: "PKI", definition: "Public key infrastructure: the CAs, policies, procedures and certificates used to bind public keys to identities." },
    { term: "Certificate authority (CA)", definition: "An entity that issues and signs digital certificates." },
    { term: "Digital certificate", definition: "A signed data structure that binds a public key to a subject, with a validity period (X.509, RFC 5280)." },
    { term: "Root of trust", definition: "The trusted CA certificates in a trust store from which certificate chains are validated." },
    { term: "Intermediate CA", definition: "A CA certified by a root CA that issues end-entity certificates, protecting the root from routine use." },
    { term: "CSR", definition: "Certificate signing request: contains the public key and requested identity, signed with the private key, sent to a CA." },
    { term: "CRL", definition: "Certificate revocation list: a signed, time-stamped list of revoked certificate serial numbers issued periodically by a CA." },
    { term: "OCSP", definition: "Online Certificate Status Protocol: returns a signed good, revoked or unknown status for a specific certificate (RFC 6960)." },
    { term: "OCSP stapling", definition: "The server attaches a recent OCSP response to its TLS handshake." },
    { term: "Wildcard certificate", definition: "A certificate for *.domain that matches any single-label subdomain." },
    { term: "Self-signed certificate", definition: "A certificate signed with its own private key rather than by a separate CA." },
    { term: "Key escrow", definition: "Holding a copy of a private key with a trusted party so data can be recovered." },
  ],
  memoryAids: [
    "Five questions for every chain: Signed by its issuer? In date? Not revoked? Right name? Ends at a trusted root?",
    "CRL = Catalog of Revoked; OCSP = Online, one Cert at a time.",
    "CSR carries the public half only. The private key never leaves home.",
  ],
  checks: [
    { questionId: "q-1-3-025" },
    { questionId: "q-1-3-026" },
    { questionId: "q-1-3-027" },
    { questionId: "q-1-3-028" },
    { questionId: "q-1-3-029" },
    { questionId: "q-1-3-030" },
  ],
  summary: [
    "A certificate binds a public key to a subject and is signed by a CA.",
    "Clients validate a chain from the server certificate through intermediates to a root in their trust store.",
    "Each certificate must have a valid signature, be in date, not be revoked, and (for servers) match the hostname.",
    "Revocation is published by CRL (periodic list) or checked by OCSP (real time), and OCSP stapling lets the server deliver it.",
    "Use public CAs for public services, internal CAs for managed devices, and avoid self-signed certificates outside testing.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "rfc-5280", "rfc-6960"],
};
