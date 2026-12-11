import type { Lesson } from "@/lib/content/schemas";

export const LES_2_4_SYSTEM_CODE_VULNS: Lesson = {
  id: "les-2-4-system-code-vulns",
  examVersion: "SY0-801",
  objectiveIds: ["2.4"],
  subtopicIds: ["2.4.a", "2.4.b", "2.4.c", "2.4.f"],
  title: "Vulnerabilities in systems, code and configuration",
  estimatedMinutes: 30,
  status: "authored",
  overview:
    "Threat vectors are the paths in; vulnerabilities are the weaknesses that let an attacker succeed once on the path. Objective 2.4 groups them by where they live: " +
    "the lifecycle of systems (unsupported, unpatched, unmanaged), applications and code (race conditions, malicious updates, hardcoded secrets, unsafe exception handling), " +
    "the platform (operating systems, virtualization, zero-days, cryptography) and configuration (misconfiguration, public repositories and object storage). Tomorrow covers identity sprawl and the wireless, mobile and AI surfaces.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think of a house again:\n\n" +
      "- **Lifecycle**: a boiler the manufacturer no longer makes parts for (unsupported), a recall notice you never acted on (unpatched), a shed nobody remembers owning (unmanaged), a back gate left open (ports and services).\n" +
      "- **Code**: a lock that checks your key, then pauses before opening, so someone can swap in behind you (race condition); a spare key taped under the doormat (hardcoded secret).\n" +
      "- **Platform**: a design flaw in every house of this model, which the builder doesn't know about yet (zero-day).\n" +
      "- **Configuration**: everything works, but you left the garage door open and the house plans pinned to the community noticeboard (misconfiguration, public storage).",
  },
  technical: [
    {
      heading: "System lifecycle and management",
      body:
        "- **Unsupported products**: the vendor no longer issues security fixes (end of support). New vulnerabilities will never be patched.\n" +
        "- **Obsolete systems**: old technology still in use, often because a business process depends on it; frequently also unsupported and incompatible with modern controls.\n" +
        "- **Unpatched systems**: fixes exist but have not been applied. NIST SP 800-40 Rev. 4 calls patching \"a critical component of preventive maintenance\" and \"a cost of doing business\".\n" +
        "- **Unmanaged systems**: devices or servers outside inventory and management tooling, so nobody patches or monitors them.\n" +
        "- **Ports and services**: every listening service is attack surface. Disable what isn't needed and restrict the rest to the networks that require it.\n\n" +
        "When an unsupported or obsolete system cannot be replaced yet, isolate it and add compensating controls (segmentation, strict access, extra monitoring).",
    },
    {
      heading: "Applications and code",
      body:
        "- **Race conditions (TOC/TOU)**: CWE-367 describes a product that \"checks the state of a resource before using that resource\", where the state can change between the check and the use. Example: a program checks a file is safe, then an attacker swaps it for a link to a sensitive file before the program opens it. Fix with atomic operations and locking.\n" +
        "- **Malicious update**: an attacker compromises a vendor's update or build process, so a legitimate-looking update delivers malware. Signed updates help, but the signing process itself must be protected; pin dependencies to reviewed versions and verify integrity.\n" +
        "- **Hardcoded secrets**: CWE-798 covers \"hard-coded credentials, such as a password or cryptographic key\". Once found in code or a public repository, anyone can use them, and every installation shares the same secret. Use a secrets manager or CI secret store and rotate anything exposed.\n" +
        "- **Unsafe exception handling**: errors that crash into an insecure state, or reveal too much. CWE-209 describes error messages that include \"sensitive information about its environment, users, or associated data\" (stack traces, SQL queries, file paths). Fail securely, show generic errors, and log details server-side.",
    },
    {
      heading: "Platform vulnerabilities",
      body:
        "- **OS-based**: flaws in the operating system kernel, drivers or services (privilege escalation, remote code execution). Patching and hardening baselines address them.\n" +
        "- **Virtualization**: VM escape (code in a guest reaching the hypervisor or other guests) and resource reuse (memory or storage not cleared between tenants). Patch hypervisors and isolate management.\n" +
        "- **Zero-day**: a vulnerability unknown to the vendor or with no patch available. Signature tools can't detect exploits for it; defense in depth, segmentation, least privilege and behavior-based monitoring limit the damage.\n" +
        "- **Cryptographic vulnerabilities**: weak or deprecated algorithms (MD5, SHA-1 for signatures, DES), outdated protocol versions (SSL, early TLS), short keys, poor random number generation, and mismanaged keys. See Days 7-10.",
    },
    {
      heading: "Exposure through configuration",
      body:
        "- **Misconfiguration**: default credentials, unnecessary features enabled, overly permissive firewall rules or access policies, verbose errors in production. Often the cheapest vulnerability to exploit and the cheapest to fix. Use secure baselines and configuration scanning.\n" +
        "- **Public repositories**: source code pushed to a public repository, or a private one made public, can expose secrets, internal hostnames and logic. Commit history keeps secrets even after they are deleted from the latest version, so rotate them. Secret scanning catches them before or after pushing.\n" +
        "- **Public object storage**: cloud storage buckets set to public read (or public write) expose data to anyone who finds the URL. Block public access by default and audit bucket policies.",
    },
  ],
  visuals: [
    {
      component: "PipelineReview",
      caption: "Lab: review a fictional CI pipeline config for leaked secrets and other weaknesses",
      teaches: "Practises spotting hardcoded secrets, unpinned third-party components, verbose errors, exposed ports, weak TLS, public storage and end-of-life images in a realistic file.",
    },
  ],
  realWorld: {
    heading: "Example: how one config file became a breach",
    body:
      "A developer at Willowcreek Analytics (fictional) copies the CI pipeline file into a personal public repository to ask for help on a forum. The file contains a cloud access key.\n\n" +
      "Within hours, automated scanners find the key, list the company's storage, and discover a bucket of build artifacts set to public-read, including a database backup. " +
      "Deleting the file from the repository doesn't help: the key is still in the commit history.\n\n" +
      "Response: revoke and rotate the key, make the bucket private, review access logs for what was taken, move all secrets into a secrets manager with short-lived credentials, enable secret scanning on every repository, and block public buckets by policy.",
  },
  examFocus: [
    "Unsupported/end-of-life systems get no patches; if you can't replace them, isolate them and add compensating controls.",
    "TOC/TOU is a race between checking a resource and using it.",
    "Hardcoded secrets in code or public repositories must be rotated, not just deleted.",
    "Verbose error messages leak environment details; fail securely and log server-side.",
    "Zero-days have no patch; rely on defense in depth and behavior-based detection.",
    "Public object storage and misconfiguration are leading causes of cloud data exposure.",
  ],
  confusions: [
    {
      a: "Unpatched",
      b: "Unsupported",
      distinction: "Unpatched: a fix exists but hasn't been applied. Unsupported: the vendor no longer makes fixes, so patching isn't possible.",
    },
    {
      a: "Zero-day",
      b: "Unpatched known vulnerability",
      distinction: "A zero-day has no available fix (often unknown to the vendor). A known vulnerability may already have a patch that simply hasn't been applied.",
    },
    {
      a: "Malicious update",
      b: "Unpatched system",
      distinction: "A malicious update is a compromised fix that delivers malware. An unpatched system is missing a legitimate fix.",
    },
    {
      a: "Misconfiguration",
      b: "Software vulnerability",
      distinction: "Misconfiguration is an unsafe setting chosen by people; a software vulnerability is a flaw in the code itself.",
    },
  ],
  terminology: [
    { term: "End of life / end of support", definition: "The point after which a vendor stops providing security updates for a product." },
    { term: "TOCTOU", definition: "Time-of-check to time-of-use: a race condition where a resource changes between being checked and being used." },
    { term: "Hardcoded secret", definition: "A password, key or token written directly into code or configuration files." },
    { term: "Malicious update", definition: "A compromised software update that delivers malicious code under a trusted name." },
    { term: "VM escape", definition: "An exploit that lets code in a virtual machine affect the hypervisor or other virtual machines." },
    { term: "Zero-day", definition: "A vulnerability with no available patch, often unknown to the vendor until exploited." },
    { term: "Secret scanning", definition: "Automated searching of code and commit history for exposed credentials and keys." },
    { term: "Secure baseline", definition: "A documented, hardened standard configuration applied to systems of a given type." },
  ],
  memoryAids: [
    "Unsupported means unfixable: isolate it.",
    "Check, then change, then use: that gap is TOCTOU.",
    "Deleted is not rotated: git remembers.",
  ],
  checks: [
    { questionId: "q-2-4-001" },
    { questionId: "q-2-4-002" },
    { questionId: "q-2-4-003" },
    { questionId: "q-2-4-004" },
    { questionId: "q-2-4-005" },
    { questionId: "q-2-4-006" },
  ],
  summary: [
    "Lifecycle weaknesses: unsupported, obsolete, unpatched and unmanaged systems, and unnecessary ports and services.",
    "Code weaknesses: TOC/TOU race conditions, malicious updates, hardcoded secrets and unsafe exception handling.",
    "Platform weaknesses: OS flaws, virtualization (VM escape), zero-days and weak cryptography.",
    "Configuration exposure: misconfiguration, public repositories and public object storage.",
    "Fixes: patch, replace or isolate; use secrets managers and rotate; fail securely; secure baselines; block public storage by default.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-40r4", "cwe-367", "cwe-798", "cwe-209"],
};
