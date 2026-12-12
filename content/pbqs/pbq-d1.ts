import type { Pbq } from "@/lib/pbq/schema";

/** Domain 1 PBQs: controls (1.1), change management (1.2), certificates and cryptography (1.3). All organizations are fictional. */
export const PBQS_D1: Pbq[] = [
  {
    id: "pbq-1-001",
    examVersion: "SY0-801",
    title: "Four certificate warnings at Harborview Dental",
    format: "certificate",
    objectiveIds: ["1.3"],
    difficulty: "intermediate",
    estimatedMinutes: 8,
    scenario:
      "Harborview Dental's help desk has four tickets from staff who get a certificate warning when they open a site. Today is **14 March 2027**. You have pulled the certificate details for each site.\n\n" +
      "Northlight Issuing CA 2 is a public issuing CA. Its root is in the trust store of every browser and device the practice uses.",
    exhibits: [
      {
        title: "Certificate details by ticket",
        text:
          "Ticket 1   URL opened : https://portal.harborview.example\n" +
          "           SAN        : www.harborview.example\n" +
          "           Issuer     : Northlight Issuing CA 2\n" +
          "           Valid      : 2026-09-01 to 2027-09-01\n" +
          "           Status     : OCSP good.  Chain sent: server + intermediate\n" +
          "\n" +
          "Ticket 2   URL opened : https://booking.harborview.example\n" +
          "           SAN        : booking.harborview.example\n" +
          "           Issuer     : Northlight Issuing CA 2\n" +
          "           Valid      : 2026-02-10 to 2027-02-10\n" +
          "           Status     : OCSP good.  Chain sent: server + intermediate\n" +
          "\n" +
          "Ticket 3   URL opened : https://xray.clinic.harborview.example\n" +
          "           Note       : imaging unit, reached only from practice PCs\n" +
          "           SAN        : xray.clinic.harborview.example\n" +
          "           Issuer     : xray.clinic.harborview.example\n" +
          "           Valid      : 2026-06-01 to 2031-06-01\n" +
          "           Status     : no revocation information.  Chain sent: server only\n" +
          "\n" +
          "Ticket 4   URL opened : https://forms.harborview.example\n" +
          "           Note       : fails on the new tablets only; office PCs are fine\n" +
          "           SAN        : forms.harborview.example\n" +
          "           Issuer     : Northlight Issuing CA 2\n" +
          "           Valid      : 2026-11-20 to 2027-11-20\n" +
          "           Status     : OCSP good.  Chain sent: server only",
      },
    ],
    parts: [
      {
        id: "cause",
        kind: "form",
        prompt: "For each ticket, choose the reason the certificate is not accepted.",
        points: 4,
        hint: "Walk through what a client checks: is the hostname in the SAN, is today inside the validity dates, does the chain reach a trusted root, and did the server send every certificate needed to build that chain?",
        explanation:
          "A client checks each certificate in the path: the signature, the dates, revocation, and for the server certificate that the requested hostname is in the SAN. Each ticket fails a different one of those checks, so reading the details against that list finds the cause.",
        fields: [
          {
            id: "t1",
            label: "Ticket 1: portal.harborview.example",
            type: "choice",
            options: [
              { id: "expired", label: "Today is outside the validity dates" },
              { id: "name", label: "The hostname is not in the SAN" },
              { id: "revoked", label: "The certificate has been revoked" },
              { id: "self", label: "Self-signed: the issuer is not trusted" },
              { id: "chain", label: "The server did not send the intermediate" },
            ],
            accept: ["name"],
            why: "The staff opened portal.harborview.example but the certificate only lists www.harborview.example. Dates, issuer and status are all fine.",
          },
          {
            id: "t2",
            label: "Ticket 2: booking.harborview.example",
            type: "choice",
            options: [
              { id: "expired", label: "Today is outside the validity dates" },
              { id: "name", label: "The hostname is not in the SAN" },
              { id: "revoked", label: "The certificate has been revoked" },
              { id: "self", label: "Self-signed: the issuer is not trusted" },
              { id: "chain", label: "The server did not send the intermediate" },
            ],
            accept: ["expired"],
            why: "The certificate was valid until 10 February 2027 and today is 14 March 2027. An expired certificate is rejected even though OCSP still says good.",
          },
          {
            id: "t3",
            label: "Ticket 3: xray.clinic.harborview.example",
            type: "choice",
            options: [
              { id: "expired", label: "Today is outside the validity dates" },
              { id: "name", label: "The hostname is not in the SAN" },
              { id: "revoked", label: "The certificate has been revoked" },
              { id: "self", label: "Self-signed: the issuer is not trusted" },
              { id: "chain", label: "The server did not send the intermediate" },
            ],
            accept: ["self"],
            why: "Issuer and subject are the same name, so the certificate is self-signed. No trusted root vouches for it, and clients warn unless it is explicitly trusted.",
          },
          {
            id: "t4",
            label: "Ticket 4: forms.harborview.example",
            type: "choice",
            options: [
              { id: "expired", label: "Today is outside the validity dates" },
              { id: "name", label: "The hostname is not in the SAN" },
              { id: "revoked", label: "The certificate has been revoked" },
              { id: "self", label: "Self-signed: the issuer is not trusted" },
              { id: "chain", label: "The server did not send the intermediate" },
            ],
            accept: ["chain"],
            why: "Everything on the certificate is right, but the server sends it alone. Devices that have never seen the intermediate cannot build the path to the root, which is why only the new tablets fail.",
          },
        ],
      },
      {
        id: "fix",
        kind: "match",
        prompt: "Give each ticket the fix that removes the warning properly.",
        points: 4,
        hint: "Fix the cause you found, not the symptom. Staff clicking through a warning is never the fix, and a certificate past its dates has to be replaced.",
        explanation:
          "Each fix answers the failed check: put the right name in the SAN, replace a certificate past its dates, issue the internal device a certificate from a CA the practice's devices already trust, and send the intermediate with the server certificate. Telling staff to accept warnings trains them to accept a real attack.",
        reuse: false,
        options: [
          { id: "renew", label: "Request and install a new certificate with a new validity period" },
          { id: "send-chain", label: "Configure the server to send the intermediate certificate with its own" },
          { id: "click", label: "Tell staff to accept the warning and continue" },
          { id: "san", label: "Reissue the certificate with this hostname in the SAN" },
          { id: "revoke", label: "Ask the CA to revoke the certificate" },
          { id: "internal-ca", label: "Issue a certificate from an internal CA whose root is on the practice's devices" },
          { id: "tls", label: "Turn off TLS 1.3 on the server" },
        ],
        slots: [
          { id: "t1", label: "Ticket 1: portal.harborview.example", accept: ["san"], why: "The certificate must list portal.harborview.example. Reissuing it with that name in the SAN makes the hostname check pass." },
          { id: "t2", label: "Ticket 2: booking.harborview.example", accept: ["renew"], why: "An expired certificate cannot be repaired. A new request to the CA produces a certificate with a current validity period." },
          {
            id: "t3",
            label: "Ticket 3: xray.clinic.harborview.example",
            accept: ["internal-ca"],
            why: "The imaging unit is internal, so an internal CA fits: its root is already deployed to managed devices, and every PC trusts the new certificate with no warnings.",
          },
          { id: "t4", label: "Ticket 4: forms.harborview.example", accept: ["send-chain"], why: "Servers should send their intermediate certificates along with their own, so that every client can build the path to the root." },
        ],
      },
      {
        id: "wildcard",
        kind: "select",
        display: "list",
        prompt: "The practice manager suggests buying one wildcard certificate for *.harborview.example. Select every hostname it would cover.",
        points: 2,
        hint: "A wildcard stands for exactly one label, and it does not match the bare domain.",
        explanation:
          "*.harborview.example covers any single label in front of harborview.example. It does not cover the bare domain and it does not cover a name with two labels in front, so the imaging unit would still need its own certificate.",
        items: [
          { id: "portal", text: "portal.harborview.example", correct: true, why: "One label in front of the domain, so the wildcard matches it." },
          { id: "bare", text: "harborview.example", correct: false, why: "A wildcard does not match the bare domain itself." },
          { id: "booking", text: "booking.harborview.example", correct: true, why: "One label in front of the domain, so the wildcard matches it." },
          { id: "xray", text: "xray.clinic.harborview.example", correct: false, why: "Two labels in front of the domain. A wildcard covers a single label only." },
          { id: "forms", text: "forms.harborview.example", correct: true, why: "One label in front of the domain, so the wildcard matches it." },
        ],
      },
    ],
    solution: [
      "Read each certificate against the checks a client makes: hostname in the SAN, today inside the validity dates, a chain that reaches a trusted root, and revocation status.",
      "Ticket 1 fails the hostname check (portal is not in the SAN), so reissue it with that name. Ticket 2 expired on 10 February 2027, so request a new certificate.",
      "Ticket 3 is self-signed (issuer equals subject). For an internal device, issue a certificate from the internal CA whose root is already on the practice's devices.",
      "Ticket 4 has a good certificate but the server sends it without the intermediate, so devices that have not cached the intermediate cannot build the chain. Configure the server to send it.",
      "A wildcard for *.harborview.example would cover portal, booking and forms (one label each) but not the bare domain or xray.clinic.harborview.example.",
    ],
    lessonIds: ["les-1-3-pki-certificates"],
    sourceIds: ["comptia-secplus-v8-objectives", "rfc-5280"],
    status: "authored",
  },
  {
    id: "pbq-1-002",
    examVersion: "SY0-801",
    title: "Certificates for a new store at Lakeside Outfitters",
    format: "certificate",
    objectiveIds: ["1.3"],
    difficulty: "intermediate",
    estimatedMinutes: 7,
    scenario:
      "Lakeside Outfitters is launching a public online store at shop.lakeside.example. Behind it sits an inventory service that only company-managed laptops and servers ever call. A developer also wants a certificate for a test server that will exist for one afternoon.\n\n" +
      "You are asked to get the store's certificate issued and to say which kind of certificate each system should use.",
    parts: [
      {
        id: "issue",
        kind: "order",
        prompt: "Put the steps for getting the store's certificate from a public CA into order, first to last.",
        points: 5,
        hint: "The private key is created first and never leaves the server. The CA can only sign after it has received and checked a request.",
        explanation:
          "The requester generates the key pair, then builds a signing request that carries the public key and the requested names and is signed with the private key to prove possession. The CA validates the request and returns the signed certificate, which is installed together with the intermediate and then tested.",
        items: [
          { id: "csr", text: "Create a certificate signing request with the public key and the name shop.lakeside.example", rank: 2, why: "The request can only be built once the key pair exists, because it contains the public key and is signed with the private key." },
          { id: "test", text: "Open the store from a client and confirm the chain builds and the name matches", rank: 6, why: "Testing comes last, once the certificate and intermediate are in place." },
          { id: "keys", text: "Generate a key pair on the store's server", rank: 1, why: "Everything starts with the key pair. The private key stays on the server and is never sent to the CA." },
          { id: "validate", text: "The CA checks that Lakeside controls the domain", rank: 4, why: "The CA validates the request before it signs anything." },
          { id: "install", text: "Install the signed certificate on the server together with the intermediate certificate", rank: 5, why: "The server needs its certificate and should send the intermediate with it so every client can build the chain." },
          { id: "submit", text: "Submit the signing request to the public CA", rank: 3, why: "The CA can only act on a request it has received." },
        ],
      },
      {
        id: "issuer",
        kind: "match",
        prompt: "Choose who should issue the certificate for each system.",
        points: 3,
        hint: "Ask who has to trust the certificate. Any customer's browser, only devices the company manages, or one developer for one afternoon?",
        explanation:
          "A public CA is trusted by browsers by default, so it suits anything customers reach. An internal CA suits services used only by managed devices, which already hold its root. A self-signed certificate is fine for a short-lived test, where the warning is expected and nobody else relies on it.",
        reuse: true,
        options: [
          { id: "self", label: "Self-signed" },
          { id: "public", label: "Public (third-party) CA" },
          { id: "internal", label: "Internal (private) CA" },
        ],
        slots: [
          { id: "store", label: "The public store, shop.lakeside.example", detail: "Any customer's browser must trust it with no setup.", accept: ["public"], why: "Only a public CA is trusted by every customer's browser by default." },
          { id: "inventory", label: "The inventory service", detail: "Called only by company-managed laptops and servers.", accept: ["internal"], why: "Managed devices already trust the company's own root, so an internal CA fits and no outside party is involved." },
          { id: "testbox", label: "The developer's test server", detail: "Exists for one afternoon; only the developer connects.", accept: ["self"], why: "For a short test, a self-signed certificate is enough. The warning is expected and only the developer sees it." },
        ],
      },
      {
        id: "names",
        kind: "form",
        prompt: "Answer the questions about which names a certificate can cover.",
        points: 3,
        hint: "A SAN certificate lists specific names. A wildcard covers every name with exactly one label in front of the domain.",
        explanation:
          "A SAN (multi-domain) certificate lists several specific names and nothing else. A wildcard covers any single label under the domain, including hosts created later, which is convenient but means one leaked private key exposes every matching host.",
        fields: [
          {
            id: "three",
            label: "One certificate must cover shop, www and pay under lakeside.example, and no other name.",
            type: "choice",
            options: [
              { id: "wildcard", label: "A wildcard certificate" },
              { id: "san", label: "A SAN (multi-domain) certificate" },
              { id: "selfsigned", label: "Three self-signed certificates" },
            ],
            accept: ["san"],
            why: "A SAN certificate lists exactly the names it should cover. A wildcard would also cover every other single-label host.",
          },
          {
            id: "future",
            label: "One certificate must cover every single-label host under lakeside.example, including hosts not created yet.",
            type: "choice",
            options: [
              { id: "wildcard", label: "A wildcard certificate" },
              { id: "san", label: "A SAN (multi-domain) certificate" },
              { id: "selfsigned", label: "Three self-signed certificates" },
            ],
            accept: ["wildcard"],
            why: "*.lakeside.example matches any single label, so it covers hosts that do not exist yet. A SAN certificate covers only the names listed when it was issued.",
          },
          {
            id: "risk",
            label: "What is the main risk of the wildcard choice?",
            type: "choice",
            options: [
              { id: "weaker", label: "It uses weaker encryption than a single-name certificate" },
              { id: "expiry", label: "It cannot be revoked before it expires" },
              { id: "key", label: "If its private key leaks, every matching host is exposed" },
            ],
            accept: ["key"],
            why: "One key protects every matching name, so one leak exposes them all. The encryption is the same, and a wildcard can be revoked like any certificate.",
          },
        ],
      },
    ],
    solution: [
      "Issuance order: generate the key pair, create the signing request, submit it, let the CA validate control of the domain, install the signed certificate with the intermediate, then test from a client.",
      "The private key never leaves the server; the request carries only the public key and the requested names.",
      "Match the issuer to who must trust it: a public CA for the store, the internal CA for the inventory service, and a self-signed certificate for the one-afternoon test server.",
      "Use a SAN certificate to cover a fixed list of names and a wildcard to cover every single-label host, remembering that a wildcard's private key protects all of them at once.",
    ],
    lessonIds: ["les-1-3-pki-certificates"],
    sourceIds: ["comptia-secplus-v8-objectives", "rfc-5280"],
    status: "authored",
  },
  {
    id: "pbq-1-003",
    examVersion: "SY0-801",
    title: "The right cryptographic tool for each job",
    format: "matching",
    objectiveIds: ["1.3"],
    difficulty: "exam",
    estimatedMinutes: 6,
    scenario:
      "Northgate Robotics is writing its cryptography standard. The security lead has listed seven jobs that come up again and again and wants each one tied to the tool that actually does it.\n\n" +
      "Some of the tools on offer are not suitable for any of the jobs.",
    parts: [
      {
        id: "tools",
        kind: "match",
        prompt: "Match each job to the tool that does it.",
        points: 7,
        hint: "Decide what the job needs first: secrecy for a lot of data, proof of origin, an agreed key, slow password guessing, or a simple fingerprint of a file.",
        explanation:
          "Symmetric encryption handles bulk data, a signature proves origin in a way the signer cannot deny, ephemeral Diffie-Hellman agrees a key with forward secrecy, a salted and stretched hash protects stored passwords, a plain digest fingerprints a file, an HMAC detects tampering between parties that share a key, and full disk encryption protects a lost device.",
        reuse: false,
        options: [
          { id: "hmac", label: "HMAC" },
          { id: "fde", label: "Full disk encryption" },
          { id: "rc4", label: "RC4 stream cipher" },
          { id: "aes", label: "AES (symmetric encryption)" },
          { id: "sha", label: "SHA-256 digest" },
          { id: "ecdhe", label: "Ephemeral Diffie-Hellman (ECDHE)" },
          { id: "base64", label: "Base64 encoding" },
          { id: "sig", label: "Digital signature" },
          { id: "pwhash", label: "Salted, stretched password hash (such as Argon2)" },
        ],
        slots: [
          { id: "backup", label: "Encrypt 40 GB of backup data every night, quickly", accept: ["aes"], why: "Symmetric encryption is fast and built for bulk data. AES is the standard." },
          {
            id: "update",
            label: "Prove a software update came from Northgate and was not altered, in a way Northgate cannot later deny",
            accept: ["sig"],
            why: "A digital signature gives integrity, authentication of origin and non-repudiation, because only the signer holds the private key.",
          },
          {
            id: "session",
            label: "Let two servers agree a session key over the internet so that a long-term key stolen later cannot unlock past sessions",
            accept: ["ecdhe"],
            why: "Ephemeral Diffie-Hellman uses a fresh key pair per session, which is what gives forward secrecy.",
          },
          {
            id: "passwords",
            label: "Store user passwords so identical passwords give different stored values and guessing is slow",
            accept: ["pwhash"],
            why: "A unique salt makes identical passwords store differently, and a deliberately slow scheme limits how fast an attacker can guess.",
          },
          { id: "download", label: "Check that a downloaded installer matches the value the publisher posted", accept: ["sha"], why: "A digest is a fingerprint: any change to the file gives a different value. SHA-256 is a current hash." },
          {
            id: "shared",
            label: "Two services that share a secret key need to detect tampering with the messages between them",
            accept: ["hmac"],
            why: "An HMAC combines a hash with a shared secret key, so it proves integrity and that the sender knew the key.",
          },
          { id: "laptop", label: "Protect everything on a laptop, including the operating system, if it is lost", accept: ["fde"], why: "Full disk encryption covers the entire drive and is the control for a lost or stolen device." },
        ],
      },
      {
        id: "keys",
        kind: "form",
        prompt: "An engineer must send Dana a confidential design file and sign it. Choose the key used at each step.",
        points: 3,
        hint: "To keep it secret, use a key only the recipient can undo. To sign, use a key only the sender holds.",
        explanation:
          "Encrypting with the recipient's public key means only the recipient's private key can decrypt. Signing with your own private key lets anyone verify with your public key, which gives integrity, authentication and non-repudiation but no secrecy.",
        fields: [
          {
            id: "encrypt",
            label: "Encrypt the file so only Dana can read it",
            type: "choice",
            options: [
              { id: "eng-private", label: "The engineer's private key" },
              { id: "dana-public", label: "Dana's public key" },
              { id: "eng-public", label: "The engineer's public key" },
              { id: "dana-private", label: "Dana's private key" },
            ],
            accept: ["dana-public"],
            why: "Only Dana's private key can decrypt what her public key encrypted, and only Dana holds it.",
          },
          {
            id: "sign",
            label: "Sign the file so Dana can tell it came from the engineer",
            type: "choice",
            options: [
              { id: "eng-private", label: "The engineer's private key" },
              { id: "dana-public", label: "Dana's public key" },
              { id: "eng-public", label: "The engineer's public key" },
              { id: "dana-private", label: "Dana's private key" },
            ],
            accept: ["eng-private"],
            why: "A signature is made with the signer's own private key, which nobody else holds.",
          },
          {
            id: "verify",
            label: "Dana checks the signature",
            type: "choice",
            options: [
              { id: "eng-private", label: "The engineer's private key" },
              { id: "dana-public", label: "Dana's public key" },
              { id: "eng-public", label: "The engineer's public key" },
              { id: "dana-private", label: "Dana's private key" },
            ],
            accept: ["eng-public"],
            why: "Anyone can verify a signature with the signer's public key. If the file changed or another key signed it, the check fails.",
          },
        ],
      },
    ],
    solution: [
      "Sort the jobs by what they need. Bulk secrecy is symmetric encryption (AES); a whole lost device is full disk encryption.",
      "Proof of origin that cannot be denied is a digital signature. Tamper detection between two parties that share a key is an HMAC. A posted fingerprint of a file is a SHA-256 digest.",
      "Agreeing a session key with forward secrecy is ephemeral Diffie-Hellman. Password storage needs a salt and a slow, stretched hash.",
      "RC4 is a deprecated cipher and Base64 is encoding that anyone can reverse, so neither fits any job.",
      "For Dana's file: encrypt with Dana's public key, sign with the engineer's private key, and verify with the engineer's public key.",
    ],
    lessonIds: ["les-1-3-encryption", "les-1-3-hashing-signatures", "les-1-3-tls-tools"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-fips-197", "nist-fips-186-5", "nist-sp800-63b-4"],
    status: "authored",
  },
  {
    id: "pbq-1-004",
    examVersion: "SY0-801",
    title: "A copied private key at Pinecrest Timber",
    format: "certificate",
    objectiveIds: ["1.3"],
    difficulty: "exam",
    estimatedMinutes: 7,
    scenario:
      "A contractor leaving Pinecrest Timber is found to have copied the private key of the certificate for orders.pinecrest.example to a personal drive. The certificate was issued by a public CA and does not expire for another nine months.\n\n" +
      "You are asked what has to happen to the certificate, how clients will find out, and whether the replacement the web team proposes will work.",
    parts: [
      {
        id: "actions",
        kind: "select",
        display: "list",
        pick: 3,
        prompt: "Select the three actions that deal with the copied key.",
        points: 3,
        hint: "The old key can no longer be trusted, so anything that keeps using it, or waits, leaves the copy useful.",
        explanation:
          "A compromised private key means the certificate must be revoked before it expires, and the replacement must use a new key pair, because a certificate reissued for the same key would be just as exposed. The new certificate is then installed with its intermediate.",
        items: [
          { id: "wait", text: "Leave the certificate in place until it expires in nine months", correct: false, why: "For nine months anyone holding the copied key could impersonate the site." },
          { id: "revoke", text: "Ask the CA to revoke the current certificate", correct: true, why: "Private-key compromise is the standard reason to revoke a certificate before it expires." },
          { id: "same-key", text: "Request a new certificate for the same key pair, to save time", correct: false, why: "The copied private key would match the new certificate too." },
          { id: "new-key", text: "Generate a new key pair and a new signing request", correct: true, why: "Only a new key pair makes the copied key worthless." },
          { id: "delete", text: "Delete the certificate file from the server so the copy stops working", correct: false, why: "Deleting the server's copy does nothing to the contractor's copy, and clients would still accept it." },
          { id: "install", text: "Install the new certificate together with its intermediate certificate", correct: true, why: "The site needs the replacement in service, and the intermediate lets every client build the chain." },
        ],
      },
      {
        id: "status",
        kind: "form",
        prompt: "Choose the revocation mechanism each statement describes.",
        points: 4,
        hint: "One is a list that clients download, one is a question about a single certificate, and one is the server bringing the answer itself.",
        explanation:
          "A CRL is a signed, time-stamped list of revoked serial numbers published on a schedule. OCSP answers for one certificate with good, revoked or unknown. With OCSP stapling the server fetches its own signed status and attaches it to the handshake, which is better for privacy and performance.",
        fields: [
          {
            id: "list",
            label: "A time-stamped list of revoked serial numbers, signed by the CA and published on a schedule",
            type: "choice",
            options: [
              { id: "stapling", label: "OCSP stapling" },
              { id: "crl", label: "Certificate revocation list (CRL)" },
              { id: "ocsp", label: "OCSP" },
              { id: "escrow", label: "Key escrow" },
            ],
            accept: ["crl"],
            why: "That is the definition of a CRL. It can be large and is only as fresh as its last publication.",
          },
          {
            id: "one",
            label: "A client asks about one certificate's current status without downloading a list",
            type: "choice",
            options: [
              { id: "stapling", label: "OCSP stapling" },
              { id: "crl", label: "Certificate revocation list (CRL)" },
              { id: "ocsp", label: "OCSP" },
              { id: "escrow", label: "Key escrow" },
            ],
            accept: ["ocsp"],
            why: "The Online Certificate Status Protocol answers for a single certificate.",
          },
          {
            id: "staple",
            label: "The web server fetches its own signed status and attaches it to the TLS handshake",
            type: "choice",
            options: [
              { id: "stapling", label: "OCSP stapling" },
              { id: "crl", label: "Certificate revocation list (CRL)" },
              { id: "ocsp", label: "OCSP" },
              { id: "escrow", label: "Key escrow" },
            ],
            accept: ["stapling"],
            why: "With stapling the client gets a fresh status without contacting the CA itself.",
          },
          {
            id: "answer",
            label: "An OCSP response for a certificate that its CA has revoked says",
            type: "choice",
            options: [
              { id: "good", label: "good" },
              { id: "unknown", label: "unknown" },
              { id: "revoked", label: "revoked" },
            ],
            accept: ["revoked"],
            why: "OCSP returns good, revoked or unknown. A revoked certificate gets the answer revoked.",
          },
        ],
      },
      {
        id: "replacement",
        kind: "form",
        prompt: "The web team proposes replacing the certificate with one wildcard for *.pinecrest.example and using it on three sites. Will it cover each one?",
        points: 3,
        hint: "Count the labels in front of pinecrest.example. A wildcard stands for exactly one.",
        explanation:
          "A wildcard covers any single label in front of the domain. It does not match the bare domain or a name with two labels in front. It would also put three sites behind one private key, the same kind of key that was just copied.",
        fields: [
          {
            id: "orders",
            label: "orders.pinecrest.example",
            type: "choice",
            options: [
              { id: "yes", label: "Covered" },
              { id: "no", label: "Not covered" },
            ],
            accept: ["yes"],
            why: "One label in front of the domain, so the wildcard matches.",
          },
          {
            id: "bare",
            label: "pinecrest.example",
            type: "choice",
            options: [
              { id: "yes", label: "Covered" },
              { id: "no", label: "Not covered" },
            ],
            accept: ["no"],
            why: "A wildcard does not match the bare domain itself.",
          },
          {
            id: "deep",
            label: "hr.intranet.pinecrest.example",
            type: "choice",
            options: [
              { id: "yes", label: "Covered" },
              { id: "no", label: "Not covered" },
            ],
            accept: ["no"],
            why: "Two labels in front of the domain. A wildcard covers a single label only.",
          },
        ],
      },
    ],
    solution: [
      "Treat the key as compromised: ask the CA to revoke the certificate now, generate a new key pair and signing request, and install the new certificate with its intermediate.",
      "Waiting for expiry, reusing the key pair or deleting the server's file all leave the copied key able to impersonate the site.",
      "Clients learn of the revocation from the CA's CRL, from an OCSP answer of revoked, or from a status the server staples to its handshake.",
      "The proposed wildcard would cover orders.pinecrest.example only. It does not match the bare domain or hr.intranet.pinecrest.example, and it would put every matching site behind one key.",
    ],
    lessonIds: ["les-1-3-pki-certificates"],
    sourceIds: ["comptia-secplus-v8-objectives", "rfc-5280", "rfc-6960"],
    status: "authored",
  },
  {
    id: "pbq-1-005",
    examVersion: "SY0-801",
    title: "Classifying the controls at a new Copperline Freight depot",
    format: "matching",
    objectiveIds: ["1.1"],
    difficulty: "foundational",
    estimatedMinutes: 8,
    scenario:
      "Copperline Freight is opening a depot. The security lead has listed the controls planned for it and wants each one classified before the list goes to the auditors.\n\n" +
      "Drivers will use tablets to open the dispatch system, and the company is moving that system to a Zero Trust design.",
    parts: [
      {
        id: "types",
        kind: "match",
        prompt: "Give each control its type. A type can be used more than once.",
        points: 8,
        hint: "Ask when the control acts and what it does: stops the event, discourages the attempt, notices the event, repairs the damage, stands in for a control that is not feasible, or tells people what to do.",
        explanation:
          "Bollards and MFA stop the event, so they are preventive. Cameras fitted to be seen discourage an attempt without stopping it, which is deterring. Motion sensors and file integrity monitoring notice an event, so they are detective. Rebuilding infected PCs is corrective. A review that stands in for separation of duties is compensating, and a written procedure that tells drivers what to do is directive.",
        reuse: true,
        options: [
          { id: "detective", label: "Detective" },
          { id: "directive", label: "Directive" },
          { id: "preventive", label: "Preventive" },
          { id: "compensating", label: "Compensating" },
          { id: "deterring", label: "Deterring" },
          { id: "corrective", label: "Corrective" },
        ],
        slots: [
          { id: "c1", label: "Bollards in front of the loading bay doors, so that no vehicle can be driven into the building", accept: ["preventive"], why: "A physical barrier stops the event from happening, which is what a preventive control does." },
          { id: "c2", label: "Cameras at the gate, mounted where everyone can see them so that intruders think twice", accept: ["deterring"], why: "The stress is on being seen to discourage an attempt. Nothing is physically stopped, so the type is deterring." },
          { id: "c3", label: "Motion sensors in the warehouse that raise an alarm at night", accept: ["detective"], why: "A motion sensor identifies an event while it is happening. It does not stop it." },
          { id: "c4", label: "After a malware infection, the dispatch PCs are patched and rebuilt from a clean image", accept: ["corrective"], why: "Acting after an event to limit damage and restore normal operation is corrective." },
          { id: "c5", label: "The depot has one finance clerk, so duties cannot be separated; the regional office reviews every payment instead", accept: ["compensating"], why: "The preferred control is not feasible, so an alternative gives similar protection. That is a compensating control." },
          { id: "c6", label: "A written procedure tells drivers to lock the cab whenever they leave it", accept: ["directive"], why: "Policies, standards and procedures tell people what to do or not do. They are directive." },
          { id: "c7", label: "Multifactor authentication on the dispatch system's sign-in", accept: ["preventive"], why: "MFA stops a sign-in with a stolen password before it succeeds, so it is preventive." },
          { id: "c8", label: "File integrity monitoring reports any change to the dispatch server's system files", accept: ["detective"], why: "File integrity monitoring identifies a change after it has been made, which is detective." },
        ],
      },
      {
        id: "categories",
        kind: "form",
        prompt: "Now give four of the controls their category: who or what implements each one.",
        points: 4,
        hint: "If every person were removed, would the control still work? Then it is technical or physical. A decision or document is managerial. Something a person has to do again and again is operational.",
        explanation:
          "Bollards are a tangible protection, so they are physical. MFA is enforced by software, so it is technical. A risk assessment is a decision and a document that governs security, which is managerial. A review that people carry out every week is operational.",
        fields: [
          {
            id: "bollards",
            label: "The bollards at the loading bay",
            type: "choice",
            options: [
              { id: "technical", label: "Technical" },
              { id: "managerial", label: "Managerial" },
              { id: "operational", label: "Operational" },
              { id: "physical", label: "Physical" },
            ],
            accept: ["physical"],
            why: "Locks, fences, bollards and lighting are tangible protections: the physical category.",
          },
          {
            id: "mfa",
            label: "Multifactor authentication on the dispatch system",
            type: "choice",
            options: [
              { id: "technical", label: "Technical" },
              { id: "managerial", label: "Managerial" },
              { id: "operational", label: "Operational" },
              { id: "physical", label: "Physical" },
            ],
            accept: ["technical"],
            why: "It is enforced by software and would keep working with no person involved, so it is technical.",
          },
          {
            id: "assessment",
            label: "The risk assessment for the depot that management approved",
            type: "choice",
            options: [
              { id: "technical", label: "Technical" },
              { id: "managerial", label: "Managerial" },
              { id: "operational", label: "Operational" },
              { id: "physical", label: "Physical" },
            ],
            accept: ["managerial"],
            why: "Risk assessments, policies and security plans are decisions and documents that govern security: managerial.",
          },
          {
            id: "review",
            label: "The weekly payment review that staff at the regional office carry out",
            type: "choice",
            options: [
              { id: "technical", label: "Technical" },
              { id: "managerial", label: "Managerial" },
              { id: "operational", label: "Operational" },
              { id: "physical", label: "Physical" },
            ],
            accept: ["operational"],
            why: "A procedure that people perform again and again, such as a regular review, is operational.",
          },
        ],
      },
      {
        id: "zt",
        kind: "match",
        prompt: "Match each job in the Zero Trust design to the component that does it.",
        points: 3,
        hint: "One component makes the decision, one carries it out, and one sits in front of the resource.",
        explanation:
          "The policy engine makes the decision and the policy administrator carries it out. Together they are the policy decision point. The policy enforcement point sits in front of the resource and opens or closes the connection.",
        reuse: false,
        options: [
          { id: "pep", label: "Policy enforcement point" },
          { id: "perimeter", label: "Perimeter firewall" },
          { id: "pe", label: "Policy engine" },
          { id: "vpn", label: "VPN concentrator" },
          { id: "pa", label: "Policy administrator" },
        ],
        slots: [
          { id: "decide", label: "Decides whether this driver's tablet may open the dispatch system for this session", accept: ["pe"], why: "The policy engine makes the access decision." },
          { id: "carry", label: "Carries out that decision", accept: ["pa"], why: "The policy administrator carries out the policy engine's decision." },
          { id: "front", label: "Sits in front of the dispatch system and opens or closes the connection", accept: ["pep"], why: "The policy enforcement point sits in front of the resource and opens or closes the connection." },
        ],
      },
      {
        id: "principles",
        kind: "form",
        prompt: "Answer two questions about the principles behind the list.",
        points: 2,
        hint: "Zero Trust removes one kind of trust in particular. Layering exists because any single control can fail.",
        explanation:
          "Zero Trust gives no implicit trust based on network location: access is decided per session from identity, device health and other attributes. Defense in depth layers independent controls so that one failure does not lead to compromise.",
        fields: [
          {
            id: "location",
            label: "A driver's tablet is connected to the depot's internal Wi-Fi. Under Zero Trust, what does that grant?",
            type: "choice",
            options: [
              { id: "full", label: "Access to every internal system, as on any trusted network" },
              { id: "dispatch", label: "Access to the dispatch system only, with no further checks" },
              { id: "nothing", label: "Nothing by itself: each session is decided on identity and device" },
              { id: "day", label: "Access for the rest of the day once the tablet has joined" },
            ],
            accept: ["nothing"],
            why: "There is no implicit trust based on network location. Access is granted per session by dynamic policy.",
          },
          {
            id: "layers",
            label: "The mail filter missed a phishing email, but allow-listing stopped the attachment running. Which principle is that?",
            type: "choice",
            options: [
              { id: "did", label: "Defense in depth" },
              { id: "lp", label: "Least privilege" },
              { id: "nr", label: "Non-repudiation" },
              { id: "zt", label: "Zero Trust" },
            ],
            accept: ["did"],
            why: "Independent layers mean that a single control failing does not lead to compromise.",
          },
        ],
      },
    ],
    solution: [
      "For the type, ask what each control does. Bollards and MFA stop the event (preventive). Cameras placed to be seen discourage it (deterring). Motion sensors and file integrity monitoring notice it (detective).",
      "Rebuilding the infected PCs repairs the damage (corrective). The payment review stands in for separation of duties, which the depot cannot have (compensating). The cab-locking procedure tells people what to do (directive).",
      "For the category, ask who or what implements it: bollards are physical, MFA is technical, the approved risk assessment is managerial and the weekly review done by people is operational.",
      "In the Zero Trust design the policy engine decides, the policy administrator carries the decision out and the policy enforcement point sits in front of the dispatch system.",
      "Being on the internal Wi-Fi grants nothing by itself, and a second control catching what the first one missed is defense in depth.",
    ],
    lessonIds: ["les-1-1-controls"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-53r5", "nist-sp800-207"],
    status: "authored",
  },
  {
    id: "pbq-1-006",
    examVersion: "SY0-801",
    title: "A database upgrade at Harborview Dental",
    format: "matching",
    objectiveIds: ["1.2"],
    difficulty: "intermediate",
    estimatedMinutes: 8,
    scenario:
      "Harborview Dental will upgrade its patient records database to a new major version on Saturday night. The practice systems manager has written a change record and asks you to check it before it goes for approval.\n\n" +
      "Once the clinics reopen on Monday and staff enter new records, those records exist only in the new version's format.",
    parts: [
      {
        id: "record",
        kind: "match",
        prompt: "Match each line of the change record to the part of change management it provides. Each one is used at most once.",
        points: 6,
        hint: "Look for who is accountable, who is affected, what could break, the evidence that it works, the way back and the agreed time.",
        explanation:
          "Ownership is the named accountable person. Stakeholders are everyone affected who must be consulted or informed. The impact analysis says what the change touches and how it alters the security posture. Test results are evidence from a non-production copy. The backout plan gives the steps, time limit and trigger for going back, and the maintenance window is the agreed time when disruption is acceptable.",
        reuse: false,
        options: [
          { id: "window", label: "Maintenance window" },
          { id: "tests", label: "Test results" },
          { id: "sop", label: "Standard operating procedure" },
          { id: "owner", label: "Ownership" },
          { id: "impact", label: "Impact analysis" },
          { id: "version", label: "Version control" },
          { id: "backout", label: "Backout plan" },
          { id: "stake", label: "Stakeholders" },
        ],
        slots: [
          { id: "l1", label: "\"The practice systems manager is accountable for the upgrade and its outcome.\"", accept: ["owner"], why: "One named person or team accountable for the change and its outcome is ownership." },
          { id: "l2", label: "\"Reception leads, dentists, the billing team and the X-ray supplier have been told and asked for concerns.\"", accept: ["stake"], why: "Stakeholders are everyone affected by the change, who must be consulted or informed." },
          { id: "l3", label: "\"The upgrade touches the records server and the reporting tool, takes about three hours and adds one service account.\"", accept: ["impact"], why: "What the change touches, how long it takes and how it changes the security posture, such as new accounts, is the impact analysis." },
          { id: "l4", label: "\"Last week's data was upgraded on a spare server, and every clinic screen was tried against it.\"", accept: ["tests"], why: "Evidence from a non-production environment that the change works is the test results." },
          { id: "l5", label: "\"If any check fails before 01:00, restore the snapshot taken at 20:00. This takes 45 minutes.\"", accept: ["backout"], why: "The exact steps, time limit and trigger for returning to the last known good state make up the backout plan." },
          { id: "l6", label: "\"Saturday 20:00 to Sunday 04:00, agreed with every clinic.\"", accept: ["window"], why: "An agreed time when disruption is acceptable is the maintenance window." },
        ],
      },
      {
        id: "implications",
        kind: "match",
        prompt: "The record also lists four technical points. Match each one to the technical implication it describes.",
        points: 4,
        hint: "One is about something that must change at the same time, one about old software, one about a list that must name the new service, and one about what nobody else may do during the work.",
        explanation:
          "A component that must change because another one changed is a dependency. Old software that cannot support the new version is a legacy application. A service that will not start until it is named on the application control list is an allow list matter. A ban on other changes to the same system during the window is a restricted activity.",
        reuse: false,
        options: [
          { id: "restricted", label: "Restricted activity" },
          { id: "legacy", label: "Legacy application" },
          { id: "downtime", label: "Downtime" },
          { id: "allow", label: "Allow list" },
          { id: "restart", label: "Service restart" },
          { id: "dependency", label: "Dependency" },
        ],
        slots: [
          { id: "t1", label: "The reporting tool's database library must be updated at the same time, or its reports stop working", accept: ["dependency"], why: "Changing one component forces a change in another. Missing a dependency is a classic cause of failed changes." },
          { id: "t2", label: "The 12-year-old X-ray viewer cannot be updated and may not work with the new version", accept: ["legacy"], why: "Old software that may not support new protocols or patches is a legacy application. It needs extra testing and perhaps a compensating control." },
          { id: "t3", label: "The new database service must be added to the server's application control list before it will run", accept: ["allow"], why: "A new service may need to be added to an allow list. Forgetting breaks the change, and adding too broadly weakens the control." },
          { id: "t4", label: "Nobody may make any other change to the records server during the work", accept: ["restricted"], why: "Limiting what may be done during a change, such as no other changes to the same system, is a restricted activity." },
        ],
      },
      {
        id: "after",
        kind: "select",
        display: "list",
        pick: 3,
        prompt: "The upgrade is finished and working. Choose the three things that still have to be done.",
        points: 3,
        hint: "Documents must match reality after a change, and there must be a reliable record of who changed what.",
        explanation:
          "After a change, the diagrams and the policies and procedures are updated so that they match reality, and the new configuration goes into version control, which records who changed what and gives a known good version to return to. Out-of-date documents mislead incident responders and auditors.",
        items: [
          { id: "wait", text: "Leave the network diagrams as they are until the next audit asks for them", correct: false, why: "Out-of-date diagrams mislead incident responders and auditors. They are updated as part of the change." },
          { id: "diagrams", text: "Update the network and data flow diagrams to show the new version and its service account", correct: true, why: "Diagrams are updated after a change so that they match reality." },
          { id: "laptop", text: "Keep the only copy of the new configuration files on the manager's laptop", correct: false, why: "A single private copy gives no history and no reliable way back. Configuration belongs in version control." },
          { id: "procedures", text: "Update the procedures that clinic staff and support follow", correct: true, why: "Policies and procedures are updated so that they describe the system as it now is." },
          { id: "delete", text: "Delete the change record, because the change succeeded", correct: false, why: "The record is the history of what was done, by whom and why. It is kept." },
          { id: "commit", text: "Put the new configuration files into version control", correct: true, why: "Version control records who changed what and when, and gives a known good version to roll back to." },
        ],
      },
      {
        id: "cases",
        kind: "form",
        prompt: "Decide what change management calls for in three later situations.",
        points: 3,
        hint: "Going back is not always possible. Urgent changes are lighter on meetings, not on records. Routine low-risk changes need not be reviewed from scratch each time.",
        explanation:
          "When reverting is impossible or riskier than going on, the team fails forward and fixes the problem with a further change. An emergency change may skip the normal board meeting, but it still needs an owner, a record and a review afterwards. A low-risk, repeatable change can be pre-approved as a standard change and carried out by its standard operating procedure.",
        fields: [
          {
            id: "forward",
            label: "On Monday afternoon a fault appears in the new version. Restoring Saturday's snapshot would lose the day's new records. Which approach fits?",
            type: "choice",
            options: [
              { id: "restore", label: "Back out to the snapshot, as the plan first said" },
              { id: "forward", label: "Fail forward: fix the fault with a further change" },
              { id: "leave", label: "Leave the fault in place until the next window" },
              { id: "cancel", label: "Cancel the change record and begin a new upgrade" },
            ],
            accept: ["forward"],
            why: "When reverting is impossible or riskier than pushing ahead, the team fixes the problem with a further change. It should be a planned decision.",
          },
          {
            id: "emergency",
            label: "A flaw in the database is being actively exploited and must be patched today. What may this emergency change skip?",
            type: "choice",
            options: [
              { id: "nothing", label: "Nothing: it waits for the next advisory board meeting" },
              { id: "all", label: "Everything: an emergency change needs no owner and no record at all" },
              { id: "meeting", label: "The normal advisory board meeting, but not the owner, record or later review" },
              { id: "review", label: "The record and the later review, but not the advisory board meeting" },
            ],
            accept: ["meeting"],
            why: "Emergency changes may skip the normal change advisory board meeting, but they still need an owner, a record and a retrospective review.",
          },
          {
            id: "standard",
            label: "Adding a printer at a clinic is low risk and is done the same way every month. How can it be handled?",
            type: "choice",
            options: [
              { id: "std", label: "As a pre-approved standard change that follows its SOP" },
              { id: "emerg", label: "As an emergency change, to avoid waiting for approval" },
              { id: "full", label: "With a full advisory board review on every occasion" },
              { id: "none", label: "With no record, because nothing important can break" },
            ],
            accept: ["std"],
            why: "Low-risk, repeatable changes may be pre-approved as standard changes, and a standard operating procedure makes them consistent.",
          },
        ],
      },
    ],
    solution: [
      "Read each line of the record for what it supplies: an accountable person (ownership), the people affected (stakeholders), what is touched and how the security posture changes (impact analysis), evidence from a test copy (test results), the way back with its trigger and time limit (backout plan) and the agreed time (maintenance window).",
      "Sort the technical points: the reporting tool's library is a dependency, the old X-ray viewer is a legacy application, the application control entry is an allow list matter and the ban on other work is a restricted activity.",
      "A change is not finished when it works. Update the diagrams and the procedures, and put the configuration into version control.",
      "Once new records exist only in the new format, going back costs more than going on, so the team fails forward. An emergency change skips the normal board meeting only, and a routine low-risk change can be a pre-approved standard change.",
    ],
    lessonIds: ["les-1-2-change-management"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-53r5"],
    status: "authored",
  },
  {
    id: "pbq-1-007",
    examVersion: "SY0-801",
    title: "An evening on the access server at Willowcreek Analytics",
    format: "log-analysis",
    objectiveIds: ["1.1"],
    difficulty: "intermediate",
    estimatedMinutes: 8,
    scenario:
      "Willowcreek Analytics sends every sign-in to one central access server, which the VPN gateway, the file server and the data warehouse all ask before they let anyone in. An analyst, M. Hale, disputes a report which says that she exported a client file on Tuesday evening.\n\n" +
      "You have the access server's log for that evening. Each line shows the time, the system that asked, the account and what was recorded.",
    parts: [
      {
        id: "decisions",
        kind: "select",
        display: "lines",
        prompt: "Select every line that records an authorization decision.",
        points: 3,
        hint: "Authorization comes after the identity has been proven. Look for the lines where a rule about a group or a role decides what the account may do.",
        explanation:
          "Three lines record a policy check on an account that was already authenticated: the reports share was permitted, the payroll share was refused, and the service account's role allowed it to write. A refusal is as much an authorization decision as a permission. The identity claim, the checks of a password, token code or API key, and the session and job records belong to the other steps.",
        items: [
          { id: "l01", text: "18:02:11  vpn-gw1  mhale    identity claimed from 203.0.113.40", correct: false, why: "Claiming an identity is identification. Nothing has been proven or permitted yet." },
          { id: "l02", text: "18:02:19  vpn-gw1  mhale    password and token code verified", correct: false, why: "Proving the claim with two factors is authentication." },
          { id: "l03", text: "18:02:20  vpn-gw1  mhale    session 44121 started", correct: false, why: "A session record is accounting: it notes that the session began." },
          { id: "l04", text: "18:05:47  files01  mhale    group analysts: reports share, read permitted", correct: true, why: "The server checked the group's permissions and allowed the read: an authorization decision." },
          { id: "l05", text: "18:09:30  files01  mhale    group analysts: payroll share, read refused", correct: true, why: "A valid sign-in with access refused to one share is an authorization decision too." },
          { id: "l06", text: "18:14:02  vpn-gw1  tokoro   password not verified (attempt 3 of 5)", correct: false, why: "A failed password check is a failed authentication. Authorization was never reached." },
          { id: "l07", text: "18:20:00  dwh01    svc-etl  API key verified", correct: false, why: "Checking the key proves which client is calling: authentication of a service account." },
          { id: "l08", text: "18:20:01  dwh01    svc-etl  role loader: warehouse tables, write permitted", correct: true, why: "The role decided what the authenticated service may do: an authorization decision." },
          { id: "l09", text: "18:31:55  dwh01    svc-etl  job 7731 recorded: 1,204 rows written", correct: false, why: "A record of what was done is accounting." },
          { id: "l10", text: "19:10:26  vpn-gw1  mhale    session 44121 stopped: 68 minutes, 46 MB sent", correct: false, why: "Session length and volume are accounting records." },
        ],
      },
      {
        id: "steps",
        kind: "form",
        prompt: "Answer four questions about what the log shows.",
        points: 4,
        hint: "The order is: claim an identity, prove it, be allowed or refused, and have it all recorded. The same order applies to software that signs in.",
        explanation:
          "Typing a username is identification, the claim that comes before any proof. A password that does not verify is a failed authentication. How long a session lasted and how much it sent are accounting records, which is what a dispute about activity is settled with. A service account is authenticated, authorized and accounted for just as a person is.",
        fields: [
          {
            id: "claim",
            label: "Which step does the line at 18:02:11 record?",
            type: "choice",
            options: [
              { id: "authn", label: "Authentication" },
              { id: "ident", label: "Identification" },
              { id: "authz", label: "Authorization" },
              { id: "acct", label: "Accounting" },
            ],
            accept: ["ident"],
            why: "The account name is a claim of identity. The proof comes eight seconds later, with the password and token code.",
          },
          {
            id: "fail",
            label: "Which step failed for the account tokoro at 18:14:02?",
            type: "choice",
            options: [
              { id: "ident", label: "Identification" },
              { id: "authz", label: "Authorization" },
              { id: "authn", label: "Authentication" },
              { id: "acct", label: "Accounting" },
            ],
            accept: ["authn"],
            why: "The password did not prove the claimed identity, so authentication failed and no permission was ever checked.",
          },
          {
            id: "dispute",
            label: "Hale says she was connected for a few minutes and sent almost nothing. Which records answer that?",
            type: "choice",
            options: [
              { id: "claim", label: "The identity claim at the VPN gateway" },
              { id: "factors", label: "The password and token code check" },
              { id: "shares", label: "The file server's lines about the two shares" },
              { id: "session", label: "The start and stop records of session 44121" },
            ],
            accept: ["session"],
            why: "Accounting records hold the session's length and volume: 68 minutes and 46 MB. They exist so that activity can be reviewed and investigated.",
          },
          {
            id: "service",
            label: "The account svc-etl belongs to a loading job, not to a person. How does AAA treat it?",
            type: "choice",
            options: [
              { id: "same", label: "It is authenticated, authorized and recorded just as a person is" },
              { id: "skip", label: "It skips authentication, because software cannot hold any factor" },
              { id: "acct", label: "It is recorded only, because it was approved when it was set up" },
              { id: "none", label: "AAA covers people only, so its lines are in the log by mistake" },
            ],
            accept: ["same"],
            why: "AAA applies to systems too. The log shows the service's key verified, its role checked and its job recorded.",
          },
        ],
      },
      {
        id: "proof",
        kind: "match",
        prompt: "Four kinds of evidence could be attached to the exported file. Match each one to the most it can prove.",
        points: 4,
        hint: "Ask who could have produced each one: anyone at all, either of two key holders, one key holder alone, or whoever can edit the record.",
        explanation:
          "Anyone can recompute a hash, so it shows that the file is unchanged and nothing about who made it. A code made with a shared key shows that a key holder made it, but two parties hold the key. Only a digital signature ties the file to one party, because only the holder of the private key could have produced it. A log supports accountability, but one that an administrator can edit is weak evidence.",
        reuse: false,
        options: [
          { id: "unread", label: "That nobody else has read the file" },
          { id: "one", label: "That the file is unchanged, and that one named party produced it" },
          { id: "unchanged", label: "That the file is unchanged, and nothing about who made it" },
          { id: "weak", label: "Who acted, but only as far as the record itself can be trusted" },
          { id: "holder", label: "That the file is unchanged, and that one of two key holders made it" },
          { id: "avail", label: "That the file can be opened whenever it is needed" },
        ],
        slots: [
          { id: "hash", label: "A SHA-256 hash of the file, stored beside it", accept: ["unchanged"], why: "A hash alone proves integrity. Anyone can recompute it, so it says nothing about who made the file." },
          { id: "mac", label: "A message authentication code made with a key that Hale and the file server both hold", accept: ["holder"], why: "A shared-key code proves integrity and that someone with the key made it, but either holder could have." },
          { id: "sig", label: "A digital signature that verifies with Hale's public key", accept: ["one"], why: "Only the holder of the private key could have produced it, and any change breaks it: integrity and non-repudiation." },
          { id: "log", label: "The file server's own export log, which its administrators are able to edit", accept: ["weak"], why: "Logs support accountability, but a log that an administrator can edit is weak non-repudiation evidence." },
        ],
      },
    ],
    solution: [
      "Read each line for its step. A claim of identity is identification, a check of a password, token code or key is authentication, a rule that permits or refuses is authorization, and a record of sessions or work is accounting. The three authorization lines are the two share decisions and the service account's write permission.",
      "The dispute about how long Hale was connected is settled by accounting: session 44121 ran for 68 minutes and sent 46 MB. The service account passes through the same steps as a person.",
      "For the exported file, a hash shows only that it is unchanged, a shared-key code narrows the maker to the key holders, and a digital signature ties it to Hale alone. The server's log helps, but an editable log is weak proof.",
    ],
    lessonIds: ["les-1-1-cia-aaa"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-glossary-nonrepudiation"],
    status: "authored",
  },
  {
    id: "pbq-1-008",
    examVersion: "SY0-801",
    title: "A week of switch changes at Northgate Robotics",
    format: "log-analysis",
    objectiveIds: ["1.2"],
    difficulty: "intermediate",
    estimatedMinutes: 9,
    scenario:
      "Every Monday, Northgate Robotics compares the configuration history of its factory core switch with the changes that the change advisory board approved. The switch keeps its configuration in version control, so every change is a commit with a time, an engineer and a change reference.\n\n" +
      "Production runs from 06:00 to 20:00 on weekdays. You have last week's approved changes and the switch's history.",
    exhibits: [
      {
        title: "Approved changes last week",
        text:
          "CHG-2291  Create VLAN 60 for the paint line, ports 31-36\n" +
          "          Window Tue 22:00-23:30   Owner R. Osei\n" +
          "CHG-2294  Install firmware 9.4, one restart of the switch\n" +
          "          Window Thu 21:00-23:00   Owner R. Osei\n" +
          "CHG-2297  Add one rule: MES server to backup server, TCP 8443\n" +
          "          Window Fri 20:30-21:30   Owner L. Brandt",
      },
    ],
    parts: [
      {
        id: "history",
        kind: "select",
        display: "lines",
        prompt: "Select every entry in the switch's history that breaks change management.",
        points: 3,
        hint: "Check each entry against the approvals three ways: does it have an approved change, was it done inside that change's window, and is it the work that was approved?",
        explanation:
          "Three entries fail the comparison. Wednesday's rule has no change behind it at all, so nobody reviewed its risk. Thursday's firmware was approved, but it was installed at 15:20 and restarted the switch during production instead of in its window. Friday's deletion of VLAN 45 was made under CHG-2297, which approved one rule and nothing else. The other entries are the approved work, done in its window.",
        items: [
          { id: "h1", text: "Tue 22:14  rosei    CHG-2291  vlan 60 created                 commit 4f1c", correct: false, why: "The approved work, by its owner, inside the Tuesday window." },
          { id: "h2", text: "Tue 22:41  rosei    CHG-2291  ports 31-36 assigned to vlan 60 commit 4f3a", correct: false, why: "The ports named in CHG-2291, still inside its window." },
          { id: "h3", text: "Wed 16:05  dkimura  (none)    permit eng VLAN to MES, TCP 3389 commit 50d2", correct: true, why: "No approved change: no impact analysis, no approval and no window, on a rule that opens a new path to the MES server." },
          { id: "h4", text: "Thu 15:20  rosei    CHG-2294  firmware 9.4 installed, restart  commit 52ab", correct: true, why: "Approved for Thursday 21:00 to 23:00, but done at 15:20. The restart caused downtime that nobody had agreed to." },
          { id: "h5", text: "Fri 20:42  lbrandt  CHG-2297  permit MES to backup, TCP 8443   commit 5c07", correct: false, why: "The one rule that CHG-2297 approved, inside its window." },
          { id: "h6", text: "Fri 20:55  lbrandt  CHG-2297  vlan 45 deleted                  commit 5c1e", correct: true, why: "Inside the window, but not the approved work. Deleting a VLAN was never analyzed or approved." },
          { id: "h7", text: "Fri 21:10  lbrandt  CHG-2297  rule checked: backup job connects commit 5c20", correct: false, why: "Verifying the approved rule inside the window is part of the change." },
        ],
      },
      {
        id: "roles",
        kind: "form",
        prompt: "Answer four questions about how these changes were controlled.",
        points: 4,
        hint: "Keep apart who approves and who is accountable, and what is predicted before a change from what is shown by trying it.",
        explanation:
          "Version control records who changed what and when, makes review possible and gives a known good version to return to. The board approves a change, and its owner stays accountable for the outcome. Test results are evidence from a non-production environment, which is different from the impact analysis that predicts what a change will touch. A restart can drop sessions, reset temporary settings or fail to come back, so it is planned and then verified.",
        fields: [
          {
            id: "record",
            label: "What made this Monday comparison possible, and would let the switch be returned to a known good state?",
            type: "choice",
            options: [
              { id: "window", label: "The maintenance window calendar" },
              { id: "stake", label: "The list of stakeholders for each change" },
              { id: "vc", label: "Version control of the switch's configuration" },
              { id: "sop", label: "The standard operating procedure for VLAN work" },
            ],
            accept: ["vc"],
            why: "Version control records who changed what and when, makes review possible and gives a reliable way back to a known good version.",
          },
          {
            id: "who",
            label: "For CHG-2294, who approved the change and who is accountable for its outcome?",
            type: "choice",
            options: [
              { id: "both-owner", label: "R. Osei approved it and is accountable for it" },
              { id: "cab-owner", label: "The advisory board approved it, and R. Osei is accountable" },
              { id: "both-cab", label: "The advisory board approved it and is accountable for it" },
              { id: "owner-cab", label: "R. Osei approved it, and the advisory board is accountable" },
            ],
            accept: ["cab-owner"],
            why: "The change advisory board reviews and approves. The owner is the named person accountable for the change and its outcome.",
          },
          {
            id: "tests",
            label: "Before CHG-2294 was approved, what evidence should have shown that firmware 9.4 works with this switch's configuration?",
            type: "choice",
            options: [
              { id: "impact", label: "An impact analysis listing what the upgrade touches" },
              { id: "vendor", label: "The vendor's release notes for firmware 9.4" },
              { id: "window", label: "A maintenance window agreed with production" },
              { id: "lab", label: "Test results from a spare switch outside production" },
            ],
            accept: ["lab"],
            why: "Test results are evidence from a non-production environment that the change works. An impact analysis only predicts what will be affected.",
          },
          {
            id: "restart",
            label: "CHG-2294 includes a restart. What should its plan say about that?",
            type: "choice",
            options: [
              { id: "verify", label: "Check afterwards that the switch, its settings and links came back" },
              { id: "nothing", label: "Nothing, because a restart returns a device to a clean state" },
              { id: "twice", label: "Restart it twice, so that temporary settings are cleared for certain" },
              { id: "skip", label: "Leave the restart for the next change, to shorten this window" },
            ],
            accept: ["verify"],
            why: "Restarts can drop sessions, reset temporary settings or fail to come back up. They are planned and verified.",
          },
        ],
      },
      {
        id: "request",
        kind: "select",
        display: "list",
        pick: 3,
        prompt: "A robot supplier needs remote access to the paint line controller. Choose the three entries that belong in a sound change request for it.",
        points: 3,
        hint: "A good request shows that the change was tried somewhere safe, opens no more than is needed and says how to get back.",
        explanation:
          "A sound request carries test results from a non-production environment, an allow list entry that admits only the supplier's addresses, and a backout plan with its steps, trigger and time limit. Opening the rule to any source weakens the control, and skipping the board, the window or the record removes the review that change management exists to provide.",
        items: [
          { id: "any", text: "A rule that permits any source address, so that the supplier's access works first time", correct: false, why: "Adding to an allow list too broadly weakens the control. Only the supplier's addresses are needed." },
          { id: "tested", text: "Results from trying the rule on the test line's controller", correct: true, why: "Test results from a non-production environment show that the change works and breaks nothing else." },
          { id: "narrow", text: "An allow list entry for the supplier's range, 198.51.100.0/28, and nothing wider", correct: true, why: "The allow list gains exactly what the change needs and no more." },
          { id: "small", text: "A note that the rule is small, so no maintenance window or board review is needed", correct: false, why: "Changes that look small can have security side effects. This one opens a path into the factory network." },
          { id: "later", text: "A promise to write up the change after the supplier's visit", correct: false, why: "The record, the analysis and the approval come before the work, not after it." },
          { id: "backout", text: "The steps for removing the rule, with the trigger and the time limit for doing so", correct: true, why: "A backout plan gives the exact steps, time limit and trigger for returning to the last known good state." },
        ],
      },
    ],
    solution: [
      "Compare each commit with the approvals. It needs an approved change, it must fall inside that change's window, and it must be the work that was approved. Wednesday's rule has no change, Thursday's firmware was installed during production instead of in its evening window, and Friday's VLAN deletion goes beyond the one rule that CHG-2297 allowed.",
      "The comparison works because the configuration is in version control. The board approved each change and the named owner stays accountable. Evidence that the firmware works comes from a test outside production, and a restart is verified afterwards.",
      "For the supplier's access, ask for test results, an allow list entry limited to the supplier's range and a backout plan with a trigger and a time limit.",
    ],
    lessonIds: ["les-1-2-change-management"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-53r5"],
    status: "authored",
  },
];
