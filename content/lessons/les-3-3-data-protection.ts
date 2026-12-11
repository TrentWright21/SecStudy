import type { Lesson } from "@/lib/content/schemas";

export const LES_3_3_DATA_PROTECTION: Lesson = {
  id: "les-3-3-data-protection",
  examVersion: "SY0-801",
  objectiveIds: ["3.3"],
  subtopicIds: ["3.3.c", "3.3.d", "3.3.e", "3.3.f"],
  title: "Protecting data: methods, roles and compliance",
  estimatedMinutes: 35,
  status: "authored",
  overview:
    "Yesterday you labeled data and named its state. Today you protect it. Objective 3.3 lists eight methods (masking, hashing, filtering, tokenization, encryption, data transpose, de-identification, obfuscation), six roles (owner, custodian, steward, operator, controller, subprocessor), " +
    "handling rules across the data life cycle, and the categories of regulated data. The exam's favorite question here: 'which method fits this need?' The visual lets you watch one record change under each method.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Imagine you need to share a customer's file:\n\n" +
      "- **Masking**: black out most of it with a marker before showing it.\n" +
      "- **Tokenization**: swap the card number for a cloakroom ticket; only the cloakroom can swap it back.\n" +
      "- **Hashing**: take a fingerprint. You can check whether two things match, but you can't rebuild the person from the fingerprint.\n" +
      "- **Encryption**: lock it in a box; anyone with the key can open it.\n" +
      "- **De-identification**: tear off the name and address so the rest can be used for research.\n\n" +
      "And for roles: the **owner** decides the rules, the **custodian** looks after the box day to day, and the **steward** makes sure what's inside is accurate and used properly.",
  },
  technical: [
    {
      heading: "Methods used to secure data",
      body:
        "- **Encryption**: reversible with the key. Protects data at rest and in transit while keeping it fully usable for authorized users. The key is the thing to protect.\n" +
        "- **Hashing**: one-way; the same input always gives the same output. Used for integrity checks and password storage (with salts). Short or predictable values (card numbers, phone numbers) can be brute-forced, so a plain hash isn't enough to hide them.\n" +
        "- **Tokenization**: replaces a sensitive value with a random token that has no mathematical relationship to it. Only a secured **token vault** can map it back. Used to keep card numbers out of most systems, shrinking the scope of compliance.\n" +
        "- **Masking**: hides part of a value from the viewer (`**** **** **** 9010`). The original still exists in the source. Used on screens, receipts and in test data copies.\n" +
        "- **Filtering**: removing or blocking sensitive data from output or traffic, for example stripping card numbers from logs, or a data loss prevention rule blocking an email that contains them.\n" +
        "- **Data transpose**: rearranging data, such as swapping the positions of characters or the order of fields, so it isn't readable in its original form. A weak, reversible obscuring technique, not a substitute for encryption.\n" +
        "- **De-identification**: NIST SP 800-188 defines it as any process that removes the association between identifying data and the data subject. Techniques include suppression (removing fields), aggregation, adding noise and synthetic data. **Pseudonymization** removes the association and adds a pseudonym; GDPR requires the extra information that would re-link it to be kept separately and protected. Re-identification risk must still be assessed: combinations like birth date plus postcode can single people out.\n" +
        "- **Obfuscation**: the umbrella term for making data or code hard to understand. Masking, tokenization and transposition are all forms of obfuscation; strength varies widely.",
    },
    {
      heading: "Data protection roles",
      body:
        "- **Data owner**: a senior business person accountable for the data. Sets its classification and who may access it.\n" +
        "- **Data custodian**: implements and operates the controls day to day (often IT): backups, encryption, access settings.\n" +
        "- **Data steward**: looks after data quality, meaning and correct use, often for a business domain such as customer data.\n" +
        "- **Data operator**: works with the data in a system as part of their job, following the rules set for it.\n" +
        "- **Data controller** (GDPR Article 4): determines the **purposes and means** of processing personal data. Accountable to regulators.\n" +
        "- **Data processor**: processes personal data **on behalf of** the controller (for example a payroll provider).\n" +
        "- **Data subprocessor**: a processor engaged by another processor. Under GDPR Article 28, a processor needs the controller's prior authorization to engage one, must pass down the same obligations, and stays fully liable to the controller.",
      deepDive:
        "Exam pattern: 'who decides why and how personal data is processed?' is the controller. 'Who classifies the data?' is the owner. 'Who performs the backups?' is the custodian.",
    },
    {
      heading: "Data handling and life cycle",
      body:
        "**Handling**:\n\n" +
        "- **Endpoints**: laptops, phones and removable media are where data leaks most; encrypt them, control USB use and apply data loss prevention.\n" +
        "- **Marking and labeling**: visible markings (headers, footers, watermarks) tell people the classification; machine-readable labels (metadata) let tools enforce it.\n" +
        "- **Geofencing**: allowing or blocking access based on the device's physical location, for example blocking downloads of restricted files outside the country.\n" +
        "- **Data location** and **data placement**: where data is physically stored and processed (which country, region, data center) and deliberately choosing where each data set lives, to meet sovereignty, latency and risk requirements.\n\n" +
        "**Life cycle**:\n\n" +
        "1. **Creation**: classify and label at the start.\n" +
        "2. **Management**: store with controls that match the label; maintain access and quality.\n" +
        "3. **Distribution**: share only with authorized parties over protected channels.\n" +
        "4. **Retention**: keep data as long as law, contracts and business need require, and no longer. Over-retention increases breach impact.\n" +
        "5. **Disposal**: sanitize so data can't be recovered. NIST SP 800-88 Rev. 2 (2025) describes **clear** (overwrite; one pass is enough), **purge** (e.g. degaussing legacy magnetic media, or cryptographic erase under strict conditions) and **destroy** (e.g. incineration for SSDs). In the cloud, where you don't own the media, cryptographic erase is often the only practical purge method.",
    },
    {
      heading: "Data compliance categories",
      body:
        "Objective 3.3 lists regulated or specially protected data types. Expect to recognize each and know that stronger handling applies:\n\n" +
        "- **Standards**: industry or regulatory rules that set required controls (for example the payment card industry's data security standard for card data).\n" +
        "- **Health data**: GDPR defines it as personal data about physical or mental health, including health care received, that reveals health status. Most jurisdictions regulate it strictly.\n" +
        "- **Personal information**: any information about an identified or identifiable person (GDPR's 'personal data'), such as names, identification numbers and online identifiers.\n" +
        "- **Financial**: account and card numbers, transactions, credit information.\n" +
        "- **Child/minor data**: data about children typically needs extra protections and often parental consent.\n" +
        "- **Intellectual property**: trade secrets, designs, source code; protected for competitive and legal reasons.\n" +
        "- **Legal data**: contracts, case files and data under legal hold, which must be preserved and not deleted while the hold applies.\n\n" +
        "Laws differ by country and sector; for the exam, focus on recognizing the category and applying stronger classification, access control, retention and disposal rules.",
    },
  ],
  visuals: [
    {
      component: "DataTransformer",
      caption: "Watch one record change under masking, tokenization, hashing, encryption and de-identification",
      teaches: "Shows what each 3.3 method does to the same data, whether it can be reversed and by whom, then asks which method fits each need.",
    },
  ],
  realWorld: {
    heading: "Example: shrinking where card data lives",
    body:
      "Lakeside Outfitters (fictional) stored full card numbers in its order database, its analytics warehouse and its support tool. Every one of those systems fell under card-data compliance rules.\n\n" +
      "The redesign:\n\n" +
      "1. **Tokenization** at checkout: only the payment provider's vault holds card numbers; Lakeside's systems keep tokens.\n" +
      "2. **Masking** in the support tool: agents see the last four digits only.\n" +
      "3. **Filtering** in the logging pipeline strips anything that looks like a card number.\n" +
      "4. **De-identified** sales data (no names, generalized postcodes) goes to the analytics team.\n" +
      "5. Lakeside is the **controller** for customer personal data; the payment provider is a **processor**, and its fraud-screening partner a **subprocessor**, approved in the contract.\n" +
      "6. Old order records are deleted after the retention period, and decommissioned drives are sanitized.",
  },
  examFocus: [
    "Encryption is reversible with a key; hashing is one-way; tokenization is reversible only through the vault; masking hides from the viewer.",
    "De-identification removes the link to the person; pseudonymization replaces it with a pseudonym kept separate from the re-linking data.",
    "Owner sets classification and access; custodian operates controls; steward manages quality and correct use.",
    "Controller decides purposes and means; processor acts on its behalf; subprocessor is engaged by a processor with the controller's authorization.",
    "Life cycle: creation, management, distribution, retention, disposal. Keep data only as long as required.",
    "Sanitization: clear, purge, destroy. Cryptographic erase is often the only purge option in the cloud.",
  ],
  confusions: [
    {
      a: "Tokenization",
      b: "Encryption",
      distinction: "Encrypted data can be decrypted by anyone with the key; a token has no mathematical link to the original and can only be mapped back by the token vault.",
    },
    {
      a: "Hashing",
      b: "Encryption",
      distinction: "Hashing is one-way and used to verify; encryption is two-way and used to keep data confidential but recoverable.",
    },
    {
      a: "Masking",
      b: "Tokenization",
      distinction: "Masking hides characters from a viewer while the original stays in the system; tokenization replaces the stored value itself with a token.",
    },
    {
      a: "Data owner",
      b: "Data custodian",
      distinction: "The owner is accountable and decides classification and access; the custodian implements and runs the controls.",
    },
    {
      a: "Data controller",
      b: "Data processor",
      distinction: "The controller determines why and how personal data is processed; the processor processes it on the controller's behalf.",
    },
  ],
  terminology: [
    { term: "Masking", definition: "Hiding part or all of a value from view, such as showing only the last four digits." },
    { term: "Tokenization", definition: "Replacing a sensitive value with a random token, mapped back only by a secured token vault." },
    { term: "Filtering (data)", definition: "Removing or blocking sensitive data from output, logs or traffic." },
    { term: "Data transpose", definition: "Rearranging the order of characters or fields to obscure data." },
    { term: "De-identification", definition: "Removing the association between identifying data and the person it describes." },
    { term: "Pseudonymization", definition: "Replacing identifiers with pseudonyms, with re-linking information kept separately." },
    { term: "Obfuscation", definition: "Making data or code difficult to understand; an umbrella for masking, tokenization and similar techniques." },
    { term: "Data steward", definition: "The role responsible for data quality, meaning and correct use." },
    { term: "Data subprocessor", definition: "A processor engaged by another processor to process personal data for a controller." },
    { term: "Geofencing", definition: "Allowing or blocking access based on a device's physical location." },
    { term: "Cryptographic erase", definition: "Sanitizing encrypted data by permanently destroying its encryption keys." },
  ],
  memoryAids: [
    "Mask hides, Token swaps, Hash fingerprints, Encrypt locks.",
    "Owner decides, Custodian does, Steward keeps it right.",
    "Controller = why and how; Processor = on behalf of.",
    "Life cycle CMDRD: Create, Manage, Distribute, Retain, Dispose.",
  ],
  checks: [
    { questionId: "q-3-3-009" },
    { questionId: "q-3-3-010" },
    { questionId: "q-3-3-011" },
    { questionId: "q-3-3-012" },
    { questionId: "q-3-3-013" },
    { questionId: "q-3-3-014" },
  ],
  summary: [
    "Choose the method by need: encryption to keep data recoverable, hashing to verify, tokenization to remove real values from systems, masking to limit what viewers see.",
    "De-identification and pseudonymization enable analytics and research, but re-identification risk must be assessed.",
    "Owners decide, custodians operate, stewards maintain quality; controllers decide purposes and means, processors and subprocessors act on their behalf.",
    "Handle data by label across endpoints, marking, geofencing and placement, and through the whole life cycle to secure disposal.",
    "Health, personal, financial, child, intellectual property and legal data need stronger handling under laws and standards.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-188", "gdpr-art-4", "gdpr-art-28", "nist-sp800-88r2", "nist-sp800-88r2-faq"],
};
