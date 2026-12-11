import type { Lesson } from "@/lib/content/schemas";

export const LES_1_3_ENCRYPTION: Lesson = {
  id: "les-1-3-encryption",
  examVersion: "SY0-801",
  objectiveIds: ["1.3"],
  subtopicIds: ["1.3.c"],
  title: "Encryption: symmetric, asymmetric and key exchange",
  estimatedMinutes: 25,
  status: "authored",
  overview:
    "Encryption is the main tool for confidentiality. The exam does not ask you to do math; it asks you to choose: symmetric or asymmetric, which key encrypts, " +
    "how two parties agree on a key, how long the key should be, and at what level (whole disk, one file, one database field) to encrypt. " +
    "This lesson builds those decisions, and you will run real AES and RSA in your browser.",
  foundation: {
    heading: "The plain-English version",
    body:
      "- **Symmetric** encryption is a shared house key: the same key locks and unlocks. It is fast, but you have to get a copy of the key to the other person safely.\n" +
      "- **Asymmetric** encryption is a mailbox with a slot: anyone can drop a letter in (the **public key**), but only the owner with the mailbox key can take letters out (the **private key**). " +
      "No secret has to be shared in advance, but it is slow and can only handle small items.\n" +
      "- Real systems use **both**: asymmetric methods to agree on or protect a symmetric key, then symmetric encryption for the actual data. This is called **hybrid** encryption.",
  },
  technical: [
    {
      heading: "Symmetric encryption",
      body:
        "One secret key both encrypts and decrypts. NIST describes a symmetric key as a single key that is kept secret and shared only with the entities that need it.\n\n" +
        "- **AES** is the standard. It encrypts 128-bit blocks with 128-, 192- or 256-bit keys (10, 12 or 14 rounds respectively, per FIPS 197).\n" +
        "- **ChaCha20** is a stream cipher used in TLS and many VPNs, especially on devices without AES hardware support.\n" +
        "- Older ciphers you should recognize as **weak or deprecated**: DES (56-bit key), 3DES, RC4.\n\n" +
        "Strengths: fast, handles bulk data. Weakness: **key distribution**. Every pair of parties needs a shared secret, and anyone holding the key can both read and forge messages, so symmetric encryption alone gives no non-repudiation.\n\n" +
        "Modern modes such as **AES-GCM** are *authenticated encryption*: they add a tag that detects any modification, giving integrity as well as confidentiality.",
      deepDive:
        "A block cipher needs a mode of operation. ECB encrypts identical blocks to identical ciphertext and leaks patterns, so it should not be used for data. " +
        "CBC chains blocks but needs a separate integrity check. GCM uses a counter and produces an authentication tag. All of them need a unique IV or nonce per message; " +
        "reusing a nonce with the same key in GCM is catastrophic.",
    },
    {
      heading: "Asymmetric encryption",
      body:
        "A mathematically linked **key pair**: a **public key** that can be shared with anyone and a **private key** that never leaves its owner (NIST SP 800-57 definitions).\n\n" +
        "- **Encrypt with the recipient's public key**; only the recipient's private key decrypts. This gives confidentiality.\n" +
        "- **Sign with your own private key**; anyone can verify with your public key. This gives integrity, authentication and non-repudiation (covered on Day 8).\n\n" +
        "Common algorithms: **RSA** (key sizes of 2048 bits or more), **elliptic curve cryptography (ECC)** (much smaller keys for comparable strength, so it suits mobile and IoT devices), and **Diffie-Hellman** for key agreement.\n\n" +
        "Asymmetric operations are far slower than symmetric ones and can only process small inputs. In the demo, RSA-2048 with OAEP can encrypt at most 190 bytes. That is why it is used for keys and signatures, not bulk data.",
    },
    {
      heading: "Key exchange and key length",
      body:
        "**Key exchange** solves symmetric encryption's distribution problem:\n\n" +
        "- **Diffie-Hellman (DH)** and its elliptic curve version **ECDH** let two parties compute the same secret over an open network without ever sending it.\n" +
        "- **Ephemeral** variants (DHE, ECDHE) use a fresh key pair per session. If a server's long-term private key is stolen later, past sessions still cannot be decrypted. This property is **forward secrecy**, and TLS 1.3 requires it by removing static RSA and static DH key exchange (RFC 8446).\n" +
        "- **Key encapsulation** (for example encrypting a random AES key with the recipient's RSA public key) is the other approach, used by email encryption such as S/MIME.\n\n" +
        "**Key length** sets how much work a brute-force attack needs. Each extra bit doubles the key space, so AES-256 has 2^128 times more possible keys than AES-128. " +
        "Key lengths are only comparable within an algorithm family: a 256-bit AES key and a 2048-bit RSA key are not measured on the same scale.",
      deepDive:
        "Large quantum computers would break RSA, DH and ECC, and would weaken symmetric keys less (roughly halving their effective strength). " +
        "That is why post-quantum algorithms are being standardized and why AES-256 is preferred for long-lived secrets.",
    },
    {
      heading: "Levels of encryption and data in transit",
      body:
        "The objectives list encryption **levels**. Choose the narrowest level that protects what matters, and know what each one does not cover:\n\n" +
        "- **Full disk**: the entire drive, including the OS (for example BitLocker or FileVault). Protects a lost or stolen device. Once the system is booted and unlocked, files are readable to anyone using it.\n" +
        "- **Partition / volume**: one partition or logical volume, such as a data volume on a server.\n" +
        "- **File**: individual files or folders. Files can stay encrypted when copied elsewhere.\n" +
        "- **Database**: the whole database at rest, such as transparent data encryption. Protects stolen database files and backups, but an application with access sees plaintext.\n" +
        "- **Record** (field or column): specific values such as card numbers. Limits exposure even to people who can query the database.\n\n" +
        "**Transport/communication** encryption protects data in transit: **TLS** (HTTPS, secure email transport), **IPsec** (VPNs), **SSH** (remote administration), **WPA3** (Wi-Fi). " +
        "Data at rest and data in transit need separate controls; HTTPS does nothing for a stolen laptop.",
    },
  ],
  visuals: [
    {
      component: "EncryptionDemo",
      caption: "Encrypt and decrypt with real AES-256-GCM and RSA-2048 in your browser",
      teaches: "Shows that symmetric encryption uses one key and handles any length, that asymmetric encryption separates public and private keys but only handles small inputs, and that authenticated encryption rejects tampered ciphertext.",
    },
  ],
  realWorld: {
    heading: "Example: protecting a fictional clinic's data",
    body:
      "Maple Grove Clinic (fictional) stores patient records and lets doctors work from laptops.\n\n" +
      "- **Laptops**: full disk encryption, so a laptop left in a taxi exposes nothing.\n" +
      "- **Database server**: database-level encryption protects backups; **record-level** encryption on the diagnosis and insurance-number columns means a reporting analyst with query access sees only masked or encrypted values.\n" +
      "- **Patient portal**: TLS 1.3 with ECDHE key exchange for forward secrecy.\n" +
      "- **Lab results emailed to partners**: S/MIME, where a random AES key encrypts the message and each recipient's public key encrypts that AES key.\n" +
      "- **Key length**: AES-256 for data at rest that must stay confidential for years.",
  },
  examFocus: [
    "Bulk data or speed = symmetric (AES). Key exchange, digital signatures or no pre-shared secret = asymmetric.",
    "Encrypt with the RECIPIENT's public key; sign with the SENDER's private key. Swapping these is the classic wrong answer.",
    "Forward secrecy comes from ephemeral key exchange (DHE/ECDHE).",
    "Match the level to the threat: stolen laptop = full disk; one sensitive column = record; stolen DB backups = database.",
    "ECC gives equivalent strength with smaller keys, which suits low-power devices.",
    "Recognize weak choices: DES, 3DES, RC4, ECB mode, short RSA keys.",
  ],
  confusions: [
    { a: "Symmetric", b: "Asymmetric", distinction: "Symmetric uses one shared secret key and is fast. Asymmetric uses a public/private pair, needs no pre-shared secret, and is slow." },
    { a: "Key exchange", b: "Encryption", distinction: "Key exchange (DH/ECDH) produces a shared secret without sending it; encryption transforms data with a key. TLS does both: exchange first, then symmetric encryption." },
    { a: "Full disk encryption", b: "File encryption", distinction: "Full disk protects everything while powered off; once unlocked, files are readable. File encryption protects specific files even while the system is running and when copied." },
    { a: "Data at rest", b: "Data in transit", distinction: "At rest is stored data (disk, database, backup); in transit is moving across a network (TLS, IPsec, SSH). Each needs its own encryption." },
  ],
  terminology: [
    { term: "Symmetric encryption", definition: "Encryption where the same secret key encrypts and decrypts." },
    { term: "Asymmetric encryption", definition: "Encryption using a key pair: the public key encrypts or verifies, the private key decrypts or signs." },
    { term: "AES", definition: "Advanced Encryption Standard: a symmetric block cipher with 128-bit blocks and 128-, 192- or 256-bit keys (FIPS 197)." },
    { term: "RSA", definition: "A widely used asymmetric algorithm for encryption of small values and digital signatures." },
    { term: "ECC", definition: "Elliptic curve cryptography: asymmetric cryptography that achieves comparable strength with smaller keys than RSA." },
    { term: "Diffie-Hellman (DH)", definition: "A key agreement method that lets two parties derive a shared secret over an insecure channel without transmitting it." },
    { term: "Forward secrecy", definition: "Compromise of a long-term private key does not expose past session keys, achieved with ephemeral key exchange." },
    { term: "Hybrid encryption", definition: "Using asymmetric cryptography to establish or protect a symmetric key, then symmetric encryption for the data." },
    { term: "Authenticated encryption", definition: "Encryption modes such as AES-GCM that also detect modification of the ciphertext." },
    { term: "Full disk encryption (FDE)", definition: "Encryption of an entire storage device, including the operating system." },
  ],
  memoryAids: [
    "Symmetric = Same key. Asymmetric = A pair.",
    "Lock it for them with THEIR public key; sign it as you with YOUR private key.",
    "Ephemeral keys, forever secret: DHE/ECDHE = forward secrecy.",
  ],
  checks: [
    { questionId: "q-1-3-001" },
    { questionId: "q-1-3-002" },
    { questionId: "q-1-3-003" },
    { questionId: "q-1-3-004" },
    { questionId: "q-1-3-005" },
    { questionId: "q-1-3-006" },
  ],
  summary: [
    "Symmetric encryption (AES) is fast and handles bulk data but needs a secret shared in advance.",
    "Asymmetric encryption (RSA, ECC) uses a public/private pair; encrypt with the recipient's public key.",
    "Key exchange (DH/ECDH) creates a shared secret; ephemeral exchange gives forward secrecy.",
    "Longer keys within an algorithm resist brute force; compare key lengths only within one algorithm family.",
    "Pick the encryption level for the threat: full disk, partition, volume, file, database or record; protect data in transit separately.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-fips-197", "nist-sp800-57pt1r5", "rfc-8446"],
};
