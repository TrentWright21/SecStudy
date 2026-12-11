import type { Lesson } from "@/lib/content/schemas";

export const LES_1_3_TLS_TOOLS: Lesson = {
  id: "les-1-3-tls-tools",
  examVersion: "SY0-801",
  objectiveIds: ["1.3"],
  subtopicIds: ["1.3.c", "1.3.f"],
  title: "Crypto in practice: TLS, tools and obfuscation",
  estimatedMinutes: 25,
  status: "authored",
  overview:
    "This day ties the last four together. TLS uses everything you have learned (key exchange, certificates, signatures, hashing and symmetric encryption) in one handshake. " +
    "Then come the hardware and services that protect keys (TPM, HSM, key management, secure enclaves) and the techniques that hide data without classic encryption (tokenization, masking, steganography).",
  foundation: {
    heading: "The plain-English version",
    body:
      "Opening an HTTPS site is like two strangers meeting to swap secrets:\n\n" +
      "1. They agree, out loud, on a secret code using a trick that eavesdroppers can't reverse (key exchange).\n" +
      "2. The server shows an ID card signed by an authority you trust (certificate) and proves it is the person on the card (signature).\n" +
      "3. Both double-check that nobody altered the conversation so far (Finished messages).\n" +
      "4. They talk in the secret code (symmetric encryption).\n\n" +
      "Keys are the crown jewels, so they live in safes: a **TPM** is a small safe built into each computer, an **HSM** is a bank vault for keys, and a **key management system** is the vault's inventory and access log.",
  },
  technical: [
    {
      heading: "TLS 1.3 in one round trip",
      body:
        "RFC 8446 says TLS provides **authentication** (the server always; the client optionally), **confidentiality** and **integrity** between two endpoints. The full handshake:\n\n" +
        "1. **ClientHello** with a **key_share** (the client's ephemeral (EC)DHE value) and supported options.\n" +
        "2. **ServerHello** with the server's key_share. Both sides derive the shared secret.\n" +
        "3. Everything after ServerHello is **encrypted**: EncryptedExtensions, the server **Certificate**, **CertificateVerify** (a signature over the handshake proving possession of the private key) and **Finished** (a MAC over the handshake).\n" +
        "4. The client validates the certificate chain, sends its own Finished, and application data flows.\n\n" +
        "Key changes from TLS 1.2 to know: TLS 1.3 removed **static RSA and static Diffie-Hellman** key exchange, so every full handshake has **forward secrecy**; it supports (EC)DHE, PSK and PSK with (EC)DHE modes; and it dropped many legacy cipher options. " +
        "SSL 2.0/3.0 and TLS 1.0/1.1 are obsolete and should be disabled.",
      deepDive:
        "TLS 1.3 also offers 0-RTT resumption, which saves a round trip for returning clients but allows that early data to be replayed. Applications should only allow it for requests that are safe to repeat. " +
        "Note: the RFC Editor now marks RFC 8446 as obsoleted by RFC 9846; the handshake concepts above are unchanged for exam purposes.",
    },
    {
      heading: "Tools that protect keys",
      body:
        "The SY0-801 objective lists \"Tools\" without naming each one in the text our reader extracted, so this list follows the SY0-701 wording and current practice **[inferred from SY0-701]**:\n\n" +
        "- **Trusted Platform Module (TPM)**: a chip (or firmware equivalent) on a device that stores keys, generates random numbers and records boot measurements. Used for full disk encryption keys that unlock only if the boot chain is unchanged, and for device attestation.\n" +
        "- **Hardware security module (HSM)**: dedicated, tamper-resistant hardware (appliance, card or cloud service) that generates, stores and uses keys at high volume without exposing them. Used for CA keys, payment processing and code signing.\n" +
        "- **Key management system (KMS)**: software or a cloud service that manages the key lifecycle: creation, distribution, rotation, access policy, auditing and destruction. Often backed by HSMs.\n" +
        "- **Secure enclave**: an isolated, protected area of a processor where sensitive code and data (such as biometric templates or keys) run separately from the main operating system.\n\n" +
        "Rule of thumb: TPM = one device; HSM = many keys, high assurance, shared service; KMS = lifecycle management; enclave = isolated processing on a chip.",
    },
    {
      heading: "Obfuscation",
      body:
        "Obfuscation hides data or makes it less useful to an attacker, sometimes without reversible encryption **[term list inferred from SY0-701]**:\n\n" +
        "- **Tokenization**: replaces a sensitive value (such as a card number) with a random token. The token has no mathematical relationship to the original; only a protected token vault maps it back. Systems that only handle tokens are out of scope for much of the risk.\n" +
        "- **Data masking**: hides part or all of a value when it is displayed or copied, for example showing only the last four digits, or replacing real data with realistic fake data in test environments.\n" +
        "- **Steganography**: hides data inside another file or medium (images, audio, network packet fields) so its existence is not obvious. Defenders meet it mostly as an exfiltration or malware-hiding technique.\n\n" +
        "Encoding such as Base64 is **not** obfuscation for security: anyone can decode it.",
    },
  ],
  visuals: [
    {
      component: "TlsHandshake",
      caption: "Step through a TLS 1.3 handshake, then match crypto tools and obfuscation techniques to scenarios",
      teaches: "Connects each TLS message to the security property it provides, and practices choosing between TPM, HSM, KMS, secure enclave, tokenization, masking and steganography.",
    },
  ],
  realWorld: {
    heading: "Example: a fictional online store's crypto stack",
    body:
      "Lakeside Outfitters (fictional):\n\n" +
      "- **Website**: TLS 1.3 only, certificates from a public CA, private keys generated inside the cloud provider's HSM-backed key service so they are never exported.\n" +
      "- **Payments**: card numbers are tokenized by the payment processor; Lakeside's order database stores only tokens.\n" +
      "- **Customer service**: agents see masked emails and phone numbers.\n" +
      "- **Staff laptops**: full disk encryption keys sealed to the TPM, plus a PIN at boot.\n" +
      "- **Key management**: database encryption keys rotate yearly through the KMS, and every key use is logged for audit.\n" +
      "- **Detection**: the DLP tool flags unusually large image uploads to personal cloud storage, a possible sign of steganographic exfiltration.",
  },
  examFocus: [
    "TLS 1.3: forward secrecy always, handshake encrypted after ServerHello, static RSA key exchange removed.",
    "Disable SSL and TLS 1.0/1.1 when asked how to harden a web server.",
    "TPM = per-device key storage and boot integrity; HSM = enterprise-scale, tamper-resistant key protection.",
    "Tokenization replaces data with a meaningless token (vault-mapped); masking hides part of the displayed value; neither is the same as encryption.",
    "Steganography hides the existence of data; expect it in exfiltration scenarios.",
  ],
  confusions: [
    { a: "TPM", b: "HSM", distinction: "A TPM is built into one device to protect that device's keys and boot integrity. An HSM is dedicated hardware that protects many high-value keys for a whole organization." },
    { a: "Tokenization", b: "Encryption", distinction: "Encrypted data can be decrypted with the key. A token has no mathematical link to the original; recovery requires the token vault." },
    { a: "Masking", b: "Tokenization", distinction: "Masking hides part of a value from view (••••6789). Tokenization replaces the whole value with a substitute for storage and processing." },
    { a: "Steganography", b: "Encryption", distinction: "Encryption makes data unreadable but obviously present. Steganography hides the fact that data is there at all." },
  ],
  terminology: [
    { term: "TLS", definition: "Transport Layer Security: protocol providing authentication, confidentiality and integrity between endpoints (TLS 1.3, RFC 8446)." },
    { term: "CertificateVerify", definition: "TLS 1.3 message in which the server signs the handshake with its private key, proving it owns the certificate's key." },
    { term: "TPM", definition: "Trusted Platform Module: a device chip that stores keys, generates random numbers and records boot measurements." },
    { term: "HSM", definition: "Hardware security module: tamper-resistant hardware that generates, stores and uses cryptographic keys." },
    { term: "Key management system (KMS)", definition: "A system that manages the lifecycle of keys: generation, distribution, rotation, access control, auditing and destruction." },
    { term: "Secure enclave", definition: "An isolated area of a processor that protects sensitive code and data from the main operating system." },
    { term: "Tokenization", definition: "Replacing sensitive data with a random token that maps back only through a protected vault." },
    { term: "Data masking", definition: "Hiding all or part of a data value, for example showing only the last four digits." },
    { term: "Steganography", definition: "Hiding data inside another file or medium so its existence is concealed." },
  ],
  memoryAids: [
    "TLS 1.3 order: Hello, Hello, then everything's encrypted: Extensions, Certificate, Verify, Finished.",
    "TPM = This PC's Module. HSM = Hardware Safe for Many keys.",
    "Token = stand-in. Mask = blindfold. Stego = hiding in plain sight.",
  ],
  checks: [
    { questionId: "q-1-3-037" },
    { questionId: "q-1-3-038" },
    { questionId: "q-1-3-039" },
    { questionId: "q-1-3-040" },
    { questionId: "q-1-3-041" },
    { questionId: "q-1-3-042" },
  ],
  summary: [
    "TLS combines ephemeral key exchange, certificates, signatures, MACs and symmetric encryption.",
    "TLS 1.3 encrypts the handshake after ServerHello and always provides forward secrecy.",
    "TPMs protect keys on one device; HSMs protect high-value keys at scale; a KMS manages the key lifecycle; secure enclaves isolate sensitive processing.",
    "Tokenization, masking and steganography hide data in different ways and are not the same as encryption.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "rfc-8446"],
};
