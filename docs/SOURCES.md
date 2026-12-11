# Sources

All sources below were **opened and read** on the date shown. The machine-readable registry is `content/references/sources.ts`; content may only cite sources marked `verified: true` there (enforced by `npm run validate:content`).

| ID | Source | Accessed | Claims it supports | Objectives |
|---|---|---|---|---|
| `comptia-secplus-v8` | [CompTIA Security+ V8 exam page](https://www.comptia.org/en-us/certifications/security/v8/) | 2026-12-11 | Exam code SY0-801; launch Nov 17, 2026; max 90 questions, MCQ + PBQ; 90 minutes; passing 750 on 100-900; domain weights 16/24/19/27/14; retirement ~3 years after launch; link to objectives PDF | All (blueprint) |
| `comptia-secplus-v8-objectives` | [CompTIA Security+ SY0-801 V8 Exam Objectives v2.0 (PDF)](https://lecbyo.files.cmp.optimizely.com/download/77f3bd3223ac11f180820e495f189928) | 2026-12-11 | All 27 objective titles and sub-topic terms; acronym list and hardware/software list exist. Read through an automated reader (see RESEARCH.md section 4) | All |
| `comptia-secplus-v7` | [CompTIA Security+ V7 exam page](https://www.comptia.org/en/certifications/security/v7/) | 2026-12-11 | SY0-701 retirement (English June 11, 2027); V7 domain weights 12/22/18/28/20; same length, count and passing score | Version decision |
| `comptia-pbq` | [CompTIA: What Is a Performance-Based Question?](https://www.comptia.org/en-us/blog/what-is-a-performance-based-question/) | 2026-12-11 | PBQs are simulations or virtual environments; some offer partial credit; any valid solution earns credit; PBQ count expected to increase | PBQ design |
| `nist-glossary-confidentiality` | [NIST CSRC Glossary: confidentiality](https://csrc.nist.gov/glossary/term/confidentiality) | 2026-12-11 | "Preserving authorized restrictions on information access and disclosure" (44 U.S.C. § 3552 via CNSSI 4009-2022 and others) | 1.1 |
| `nist-glossary-integrity` | [NIST CSRC Glossary: integrity](https://csrc.nist.gov/glossary/term/integrity) | 2026-12-11 | "Guarding against improper information modification or destruction," including non-repudiation and authenticity | 1.1 |
| `nist-glossary-availability` | [NIST CSRC Glossary: availability](https://csrc.nist.gov/glossary/term/availability) | 2026-12-11 | "Ensuring timely and reliable access to and use of information" | 1.1, 3.4 |
| `nist-glossary-nonrepudiation` | [NIST CSRC Glossary: non-repudiation](https://csrc.nist.gov/glossary/term/non_repudiation) | 2026-12-11 | Definitions from FIPS 186-5 (assurance of integrity and origin, verifiable via private-key holder) and SP 800-53 Rev. 5 ("protection against an individual who falsely denies having performed a certain action") | 1.1, 1.3 |
| `nist-sp800-53r5` | [NIST SP 800-53 Rev. 5](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final) | 2026-12-11 | Catalog of security and privacy controls in 20 families, customizable and applied through risk management | 1.1, 5.1 |
| `nist-sp800-207` | [NIST SP 800-207 Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final) | 2026-12-11 | Published August 2020; zero trust moves defenses from network perimeters to users, assets and resources; no implicit trust from network location or ownership; authentication and authorization before a session | 1.1, 3.2 |
| `nist-sp800-61r3` | [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) | 2026-12-11 | Published April 2025; integrates incident response with CSF 2.0 risk management; supersedes Rev. 2 (2012) | 4.7, 4.8 |
| `nist-fips-197` | [NIST FIPS 197-upd1, AES](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.197-upd1.pdf) | 2026-12-11 | AES uses 128-bit blocks; AES-128/192/256 keys with 10/12/14 rounds; published 2001, updated May 2023 | 1.3 |
| `nist-sp800-57pt1r5` | [NIST SP 800-57 Part 1 Rev. 5](https://nvlpubs.nist.gov/nistpubs/specialpublications/nist.sp.800-57pt1r5.pdf) | 2026-12-11 | Definitions of symmetric, public and private keys (May 2020). Its key-size equivalence table could not be read through the tool, so the app does not quote it | 1.3 |
| `nist-fips-180-4` | [NIST FIPS 180-4, Secure Hash Standard](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.180-4.pdf) | 2026-12-11 | SHA-1 (160-bit), SHA-224/256/384/512 and SHA-512/224, SHA-512/256 digest sizes; "secure" = infeasible to find a preimage or a collision; any change gives a different digest with very high probability (Aug 2015) | 1.3 |
| `rfc-8446` | [RFC 8446, TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446) | 2026-12-11 | Handshake flow; (EC)DHE, PSK and PSK+(EC)DHE modes; static RSA and DH removed (forward secrecy); handshake encrypted after ServerHello; authentication, confidentiality, integrity. The RFC Editor marks it obsoleted by RFC 9846, which was not read | 1.3, 3.3 |
| `rfc-5280` | [RFC 5280, X.509 PKI certificate and CRL profile](https://www.rfc-editor.org/rfc/rfc5280) | 2026-12-11 | Certificates bind public keys to subjects; CRLs are signed, time-stamped, issued periodically; certification paths end at a trusted CA key; cA flag in basic constraints; notBefore/notAfter | 1.3 |
| `rfc-6960` | [RFC 6960, OCSP](https://www.rfc-editor.org/rfc/rfc6960) | 2026-12-11 | OCSP gives current certificate status without CRLs; statuses good/revoked/unknown; responses signed; nonce prevents replay | 1.3 |
| `nist-fips-186-5` | [NIST FIPS 186-5, Digital Signature Standard](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.186-5.pdf) | 2026-12-11 | Signatures detect unauthorized modification and authenticate the signatory, supporting non-repudiation; private key signs, public key verifies; signature over a message digest; RSA, ECDSA, EdDSA approved (Feb 2023) | 1.3 |
| `nist-sp800-63b-4` | [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) | 2026-12-11 | Passwords SHALL be salted and hashed with a password hashing scheme using a salt (at least 32 bits) and a cost factor set as high as practical (section 3.1.1.2) | 1.3, 4.6 |
| `cisa-insider-threats` | [CISA: Defining Insider Threats](https://www.cisa.gov/defining-insider-threats) | 2026-12-11 | An insider is any person who has or had authorized access to or knowledge of an organization's resources; types: unintentional (negligence, accidental), intentional, collusive (insider working with an external actor), third-party (contractors, vendors) | 2.2 |
| `nist-glossary-threat-source` | [NIST CSRC Glossary: threat source](https://csrc.nist.gov/glossary/term/threat_source) | 2026-12-11 | "The intent and method targeted at the intentional exploitation of a vulnerability" (FIPS 200, SP 800-30r1, others); NISTIR 8286: "a malicious person with harmful intent or an unintended or unavoidable situation" such as natural disasters, technical failures and human error | 2.2 |
| `nist-sp800-30r1` | [NIST SP 800-30 Rev. 1](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-30r1.pdf) | 2026-12-11 | Threat source types include hostile attacks, human errors, structural failures and disasters (p. 8); adversary intent, capability and targeting are the basis for assessing likelihood of adversarial threats (p. 11). Appendix D tables could not be read through the tool and are not quoted | 2.2, 5.2 |
| `dunlosky-2013` | [Dunlosky et al. (2013), Psychological Science in the Public Interest](https://www.psychologicalscience.org/journals/pspi/1529100612453266/) | 2026-12-11 | Practice testing and distributed practice rated high utility; elaborative interrogation, self-explanation and interleaving moderate; summarization, highlighting, keyword mnemonic, imagery and rereading low | Study design |
| `ts-fsrs` | [ts-fsrs README](https://github.com/open-spaced-repetition/ts-fsrs) (read from the installed package) | 2026-12-11 | FSRS scheduler API: `fsrs()`, `next()`, `repeat()`, `get_retrievability()`, `request_retention` | Flashcards |

## Located but not yet read (do not cite)

These came up in searches and are planned sources for later lessons. They are **not** verified and are not in the registry as verified:

- MITRE ATT&CK (attack.mitre.org), for 2.5, 4.8, 5.5
- OWASP Top 10 and OWASP Top 10 for LLM Applications 2025, for 2.4, 2.5, 2.6, 4.1
- CISA resources, for 2.x and 4.7
- Microsoft Learn identity and Zero Trust documentation, for 3.2 and 4.5
- Cisco networking documentation, for day 3 and 4.1
- Cloud provider shared-responsibility documentation, for 3.1

## Third-party pages read for orientation only

A SecuSpark page summarizing SY0-801 was read to cross-check the domain list. It is a non-CompTIA prep site and is **not** used as a source for any content.
