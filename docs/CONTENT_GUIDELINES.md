# Content guidelines

All content is typed data in `content/`, validated by Zod schemas in `lib/content/schemas.ts` and by `npm run validate:content`. Register new files in `lib/content/index.ts`.

## Ground rules

- **Original only.** Never copy exam dumps, leaked questions or commercial question banks. Do not paraphrase a known bank item.
- **Fictional organizations** (e.g. Northwind, Contoso-style names that are clearly invented). Never ask for or use real workplace details.
- **Cite only sources you have read.** Add them to `content/references/sources.ts` with `verified: true` and the access date. Unverified sources fail validation.
- **Map everything** to an `examVersion`, objective id and sub-topic group id (e.g. `1.1.b`).
- **No placeholders presented as complete.** Unwritten content has status `missing` or simply does not exist; the UI says "not built yet".
- Mark judgment calls in docs as **[judgment]**.

## Lessons (`content/lessons/les-D-N-slug.ts`)

Required sections: overview, foundation (for beginners), technical sections (optional deep dives), at least one interactive visual that teaches something specific, a real-world scenario, exam focus, common confusions, terminology, memory aids (must be accurate), knowledge checks (lesson-check questions), summary (3+ points), source ids. Aim for 20-25 minutes of reading and interaction.

## Questions (`content/questions/q-D-N.ts`)

- id `q-D-N-NNN`; pool `practice`, `lesson-check`, `diagnostic` or `mock`. Mock-pool questions are never used in lessons or the practice bank.
- Every choice needs a rationale saying why it is right or wrong.
- Stems are scenario-based where the objective verb is "Given a scenario". Use BEST/FIRST/MOST only when one answer is clearly better and the rationale explains why.
- Multiple-response questions say "Choose TWO" (or the exact number) and have that many keys.
- Difficulty: foundational, intermediate, advanced, exam.

## Flashcards (`content/flashcards/fc-D-N.ts`)

id `fc-D-N-NNN`; kinds term, acronym, concept, scenario, comparison, process, port, formula. One fact per card; backs short enough to recall in a few seconds. Acronym cards feed the Acronyms page.

## Interactive visuals

Add a component in `components/diagrams/`, register it in `registry.tsx` and its name in `names.ts`. It must be keyboard-accessible and teach the thing named in its `teaches` field.

## Review workflow

1. Write content with status `authored`.
2. `npm run validate:content` (0 errors) and `npm test`.
3. After an independent accuracy review against the cited sources, set status `validated`.
