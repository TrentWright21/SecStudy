"use client";
/** Lesson-specific exercises built on the reusable kit. Content only; logic lives in kit.tsx. */
import { Sequencer, Sorter, Stepper } from "./kit";

export function ChangeSequence() {
  return (
    <div className="space-y-8">
      <Sequencer
        prompt="Order the steps for a production firewall change at a fictional retailer"
        steps={[
          { text: "Submit a change request naming the owner, the business reason and the systems affected", why: "Every change needs a documented request and an accountable owner before anything else." },
          { text: "Run an impact analysis: dependencies, downtime, security effects, who is affected", why: "You cannot judge risk or plan a window until you know what the change touches." },
          { text: "Test the change in staging and record the results", why: "Test results are evidence the approvers rely on." },
          { text: "Write the backout plan and decide what would trigger it", why: "Approvers need to know how you will recover if it goes wrong." },
          { text: "Present to the change advisory board (CAB) for approval", why: "The CAB approves with the impact analysis, test results and backout plan in hand." },
          { text: "Schedule the maintenance window and notify stakeholders", why: "Approved changes go into an agreed window so users and support teams are prepared." },
          { text: "Implement the change following the standard operating procedure", why: "SOPs make the change repeatable and reduce mistakes." },
          { text: "Verify the result, then update diagrams, documentation and version control", why: "Documentation must match reality, or the next change starts from wrong assumptions." },
        ]}
      />
      <Sorter
        prompt="Which change-management element does this describe?"
        buckets={["Impact analysis", "Backout plan", "Maintenance window", "Fail forward", "Dependencies", "Allow list update"]}
        items={[
          { text: "If the new load balancer config breaks checkout, restore the previous config file and restart the service.", answer: 1, why: "A pre-planned way to return to the last known good state." },
          { text: "Changes to the payroll system happen only Sunday 01:00-04:00, when nobody is running payroll.", answer: 2, why: "An agreed time that minimizes business disruption." },
          { text: "The database schema migration can't be reversed, so the team deploys a hotfix to repair the bug instead of rolling back.", answer: 3, why: "Fixing forward with a new change when reverting is impossible or riskier." },
          { text: "Before the TLS library upgrade, the team lists which apps, partners and devices will be affected and whether any will lose connectivity.", answer: 0, why: "Identifying what a change affects, including its security consequences." },
          { text: "Upgrading the authentication service also requires upgrading the client library used by three internal apps.", answer: 4, why: "One component relies on another, so changing one forces work on the other." },
          { text: "A new monitoring agent must be added to the application control policy, or endpoints will block it.", answer: 5, why: "Application allow lists must be updated as part of the change, or the change fails or a control is bypassed." },
        ]}
      />
    </div>
  );
}

export function TlsHandshake() {
  return (
    <div className="space-y-8">
      <Stepper
        steps={[
          { title: "ClientHello", lane: "Client -> Server", body: "The client offers supported TLS versions, cipher suites and signature algorithms, plus a key_share: its ephemeral (EC)DHE public value. Nothing is encrypted yet." },
          { title: "ServerHello", lane: "Server -> Client", body: "The server picks the version and cipher suite and returns its own key_share. Both sides now compute the same shared secret with (EC)DHE; it was never sent over the network." },
          { title: "Handshake keys", lane: "Both sides", body: "Keys derived from the shared secret encrypt everything that follows. In TLS 1.3, all handshake messages after ServerHello are encrypted." },
          { title: "EncryptedExtensions", lane: "Server -> Client (encrypted)", body: "Further negotiated settings, such as the application protocol (for example HTTP/2)." },
          { title: "Certificate", lane: "Server -> Client (encrypted)", body: "The server's certificate chain. The client validates signatures, dates, revocation, hostname and the path to a trusted root (Day 9)." },
          { title: "CertificateVerify", lane: "Server -> Client (encrypted)", body: "The server signs the handshake transcript with its private key. This proves it holds the private key matching the certificate, so it is authenticated, not just presenting someone else's certificate." },
          { title: "Finished", lane: "Both directions (encrypted)", body: "Each side sends a MAC over the whole handshake. If an attacker altered any earlier message, Finished fails and the connection is dropped." },
          { title: "Application data", lane: "Both directions", body: "HTTP requests and responses flow encrypted with symmetric keys (for example AES-GCM or ChaCha20-Poly1305): confidentiality, integrity and server authentication, with forward secrecy from the ephemeral key exchange." },
        ]}
      />
      <Sorter
        prompt="Which tool or obfuscation technique fits?"
        buckets={["TPM", "HSM", "Key management system", "Secure enclave", "Tokenization", "Data masking", "Steganography"]}
        items={[
          { text: "A laptop must release its disk encryption key only if the boot process has not been tampered with.", answer: 0, why: "A TPM is a chip on the device that stores keys and measures boot integrity." },
          { text: "A bank needs tamper-resistant, high-performance hardware to protect the CA signing keys and process thousands of signatures per second.", answer: 1, why: "An HSM is dedicated, tamper-resistant hardware for generating, storing and using keys at scale." },
          { text: "A cloud team needs to create, rotate, audit and retire encryption keys for hundreds of services from one place.", answer: 2, why: "A key management system centralizes the key lifecycle: generation, rotation, access control and auditing." },
          { text: "A phone keeps fingerprint templates in an isolated processor area that even the main OS cannot read.", answer: 3, why: "A secure enclave is an isolated execution area within the processor for sensitive operations." },
          { text: "A payment system replaces card numbers with random values; only a protected vault can map them back.", answer: 4, why: "Tokenization swaps sensitive data for a non-sensitive token with no mathematical link to the original." },
          { text: "Support agents see only ***-**-6789 instead of the full Social Security number.", answer: 5, why: "Masking hides part of a value from people who don't need all of it." },
          { text: "An attacker hides exfiltrated data inside the pixels of ordinary-looking images.", answer: 6, why: "Steganography conceals the existence of data inside another file or medium." },
        ]}
      />
    </div>
  );
}
