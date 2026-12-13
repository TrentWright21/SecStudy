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

### Prerequisite lessons (`content/objectives/prerequisites.ts`)

A lesson on something the exam assumes but does not list (Day 3, networking foundations) is filed under a prerequisite topic, not an exam objective. The topic has an id under `0.` (`0.1`), a title, a `why` that names the exam objectives relying on it, and sub-topics (`0.1.a` ...). Rules, all enforced by the validator:

- A lesson is under prerequisite topics or exam objectives, never both. Its questions (`domain: "0"`, `objectiveId: "0.1"`) and flashcards use the same topic id and link to that lesson; pools `practice` and `lesson-check` only, never `diagnostic` or `mock`.
- A curriculum day, PBQ, lab or exam form cannot name a prerequisite topic. The day that teaches the lesson lists it in `lessonIds` and keeps `objectiveIds` empty.
- Say on the page what the exam objectives that depend on it are (the topic's `why` is shown on the lesson), and do not call the topic an objective or give it an objective number in any text.
- Everything else is as for any lesson: same sections, 12 questions, about 15 flashcards, sources actually read. This is still Security+ preparation: teach only what the Security+ objectives rely on, not a Network+ syllabus.

## Questions (`content/questions/q-D-N.ts`)

- id `q-D-N-NNN`; pool `practice`, `lesson-check`, `diagnostic` or `mock`. Mock-pool questions are never used in lessons or the practice bank.
- Every choice needs a rationale saying why it is right or wrong.
- Stems are scenario-based where the objective verb is "Given a scenario". Use BEST/FIRST/MOST only when one answer is clearly better and the rationale explains why.
- Multiple-response questions say "Choose TWO" (or the exact number) and have that many keys.
- Difficulty: foundational, intermediate, advanced, exam.
- Keep a question's choices about the same length, and make every wrong answer something a half-prepared learner could believe. The validator reports how often the correct choice is the longest one in each pool and warns at 40% (see the mock exam rule below).

## Mock exam questions (`content/exams/mock-N-dD.ts`)

- Pool `mock`, id `q-D-O-NNN` with the hundreds digit equal to the form number (`q-3-2-104` is on mock exam 1; mock exam 2 uses 201 and up, mock exam 3 uses 301 and up, mock exam 4 uses 401 and up, mock exam 5 uses 501 and up). Register each file in `content/exams/forms.ts`.
- A form needs exactly 90 questions split 14/22/17/24/13 across domains 1 to 5, with every objective represented. `npm run validate:content` reports a short form as a warning and anything else wrong with a form as an error.
- Every question is new. Before writing, list the existing questions for the objective and pick an angle none of them uses; the validator rejects a stem that shares 70% or more of its longer words with any other question. Never copy a practice question and change the names.
- Check each fact against the lesson for that objective, and cite only sources that lesson already cites and that were read. If the lesson does not teach a fact, do not test it.
- Vary the position of the key in the file, and include multiple-response and exhibit questions.
- Keep the choices of a question about the same length. Writers tend to qualify the right answer and leave the wrong ones short, and then "pick the longest" scores points without any knowledge. `npm run validate:content` prints, for each written form, how often the correct choice is strictly the longest among single-answer questions, and warns at 40% or more (chance is about 25% with four choices). Fix it by trimming the right answer or by giving a wrong answer an equally specific qualifier, never by padding with filler. The same measurement and warning apply to the practice, lesson-check and diagnostic pools.
- A reserved question is never referenced from a lesson, a quiz, a flashcard or a lab.

### Choosing a form's PBQs (`pbqIds` in `content/exams/forms.ts`)

- A form opens with exactly three PBQs. Each must exist, be on no study-day set and on no other form, and the three must come from three different domains (the domain of a PBQ's first objective). The validator enforces all of this and warns if their estimated minutes pass a third of the exam time; keep them near 25 minutes in all.
- Before placing a PBQ on a form, print that form's questions on the PBQ's objectives and read them against the PBQ. Reject the placement if a question states or asks the same fact as a PBQ part (either one would give the other away), or uses the same scenario. Prefer three different formats on a form.
- A PBQ placed on a form leaves the PBQ page, the objectives page and the Day 56 picker until that exam has been sat. Check what that removes: every objective must keep at least one PBQ that is on no form (a unit test in `tests/unit/pbq-content.test.ts` fails otherwise), so if the PBQ was the only one for an objective, write a practice PBQ for that objective first. Give the practice PBQ a different scenario and a different kind of task from the exam PBQ, and do not ask the exam PBQ's questions again in other words: read the exam PBQ's parts before writing.
- Do not move a PBQ between forms, or off a form, once learners may have sat it: their saved sittings name the PBQ by id.

## Performance-based questions (`content/pbqs/pbq-dD.ts`)

- id `pbq-D-NNN`, where D is the domain of the first objective. Status `authored`. Add the PBQ to its domain file; `content/pbqs/index.ts` builds the full list. To have a study day run it, add it to one set in `PBQ_SETS` (a PBQ can be on one set only, so exam-mode sets are always first attempts). A PBQ that opens a mock exam is on no set (see "Choosing a form's PBQs").
- One to four parts, each `match`, `order`, `select`, `form` or `firewall` (see `lib/pbq/schema.ts`). Every part needs a prompt, points, a hint and an explanation, and every slot, step, item, field and requirement needs its own `why`.
- Original scenarios only, with the fictional organizations, `.example` names, private 10.x addresses and the documentation ranges (203.0.113.x, 198.51.100.x, 192.0.2.x). Do not reuse the scenario or data of a lab or a practice question.
- Every fact must be taught by one of the lessons in `lessonIds`, and `sourceIds` may name only verified sources that those lessons cite. The lessons must come on or before the day that runs the PBQ's set; the validator checks this.
- **All parts are on screen at once.** A later part's prompt, labels and options must not state an earlier part's answer (no "lines 3 and 4 are which attack?" after a part that asks which lines are attacks). Keep worked figures and line numbers for the `why`, the explanation and the solution, which appear only after submission.
- Accept every valid end state: list each acceptable option in `accept`, give steps that may come in either order the same rank, and grade a firewall by its requirements, never by one rule table.
- Vary where the right option sits in a list of choices (a unit test fails if it is first in 40% or more of choice fields), and keep the options about the same length.
- Log lines: no line numbers in the text (the screen adds them) and at most about 84 characters, so they do not wrap.
- Exhibit lines: at most 84 characters as well, so the exhibit needs no sideways scrolling on a laptop.
- Most lessons already have a matching or sorting exercise on the same terms (see the lesson's visual in `components/diagrams/`). Read its data first, and give the PBQ a different activity: an exhibit to read, figures to work out, a configuration to evaluate, or a decision between the terms, not the same statements matched again.
- When two options could both be defended for a slot (an agent and a credentialed scan both read the real patch list), add the detail to the slot that rules one out, or accept both.
- `estimatedMinutes` should be honest; the validator warns when a set runs well over its block.
- Run `npm run validate:content` and `npx vitest run tests/unit/pbq-content.test.ts`. The tests enter each answer key and require full marks, and require an untouched attempt to score zero.

## Labs (`content/labs/lab-dD.ts`)

A lab is a simulation from `components/diagrams/` with a graded write-up around it. The simulation does the grading; the lab says what the tasks are.

- id `lab-D-NNN`, where D is the domain of the first objective. Status `authored`. Add the lab to its domain file; `content/labs/index.ts` builds the list. One lab per simulation, and one simulation per lab.
- `lessonId` is the lesson whose `visuals` show the simulation. `objectiveIds` must be among that lesson's objectives and `sourceIds` among its verified sources; the validator checks all three.
- **Task ids are the contract with the simulation.** Each task's `id` must be reported by the simulation: a `task="..."` prop on a `Sorter`, `Sequencer` or `LineFlagger`, or a call to `useLabTask`, `useFirstTries` or `useFirstResults` (see `components/labs/lab-context.tsx`). Every id a simulation reports must be a task of its lab, used once, and unique across all labs. `tests/unit/lab-content.test.ts` reads the source files and fails otherwise.
- A graded part should report once, at a moment the learner chooses (a Check or Submit button, or the last item answered), and should register its answer key so that the lab can list it under the solution. If a part is not on screen from the start, register its key with `useLabKey`.
- Before writing the criterion, hint and solution, print the simulation's data and read it. Every item, figure and count the write-up mentions must match what the simulation shows and grades; this is where the first drafts went wrong (examples that were not in the sorter, a per-window count that was really a per-hour count).
- `criterion` says what to do and what counts ("the first check is the one that counts"). The pass mark is added on screen: 80% unless the task sets `passPct`. Use 100 for a task with a single right end state (a rule set that must pass every test), and a lower mark only for a short task where one slip would otherwise fail it.
- `hint` points to the method and never states an answer. `solution` explains the reasoning in prose; do not paste the answer key, because the lab lists the simulation's own key beneath it.
- `scenario`: a fictional organization and what the learner has been asked to do, in plain prose. Fictional names, `.example` domains, private 10.x and documentation address ranges only. Nothing may ask the learner to touch a real system.
- A simulation with nothing to grade (a demo that only shows something) gets no lab. `npm run validate:content` lists the simulations without a lab.
- Lab results must stay out of mastery and readiness: a lab gives feedback as the learner works.
- Run `npm run validate:content` and `npx vitest run tests/unit/lab-content.test.ts`, then open the lab on `/labs`, complete each task once and open each solution to see that every task grades and shows its key.

## Flashcards (`content/flashcards/fc-D-N.ts`)

id `fc-D-N-NNN`; kinds term, acronym, concept, scenario, comparison, process, port, formula. One fact per card; backs short enough to recall in a few seconds. Acronym cards feed the Acronyms page.

## Reference library (`content/references/library.ts`)

A section of the Reference Library writes no fact of its own. It is a title, a one-line summary that states no exam fact, and a list of pointers into lessons and flashcards:

- `picks`: for each lesson, the terms and often-confused pairs to show. Name a term exactly as the lesson's `terminology` does, and a pair as `"A ~ B"` with the two sides as the lesson's `confusions` writes them. Leave `terms` or `comparisons` out to take all of the lesson's; give `[]` to take none.
- `facts`: flashcard ids shown as a table, for things best read as a row (port numbers, formulas, ordered steps). Choose cards whose front reads as a label, not as a quiz prompt.
- A term or pair may appear in several sections but only once in one section. If two lessons define the same term, pick it from one.
- Every lesson must belong to at least one section, because a lesson's Reference button opens on its first section. A new lesson needs a pick in an existing section or a new section.
- To correct what the library says, correct the lesson or the card. Run `npm run validate:content` after any change: it fails on a name that no longer matches.

## The 60-day plan (`content/curriculum/plan.ts`)

- A day's `reviewObjectiveIds` are the earlier objectives it comes back to. On a teaching day the first one that can be served gets two questions in the review block (`lib/scheduling/daily-review.ts`); on a review day they are the scope of the cumulative quiz and the remediation. List only objectives first taught on an earlier day: `npm run validate:content` fails otherwise.
- The review block draws on the practice and lesson-check questions of lessons already taught, so a new lesson needs no extra content for it. An objective with fewer than six check questions stays "Developing" after a perfect lesson check until the review has served it more; keep at least three practice questions outside the lesson check so it can.

## Interactive visuals

Add a component in `components/diagrams/`, register it in `registry.tsx` and its name in `names.ts`. It must be keyboard-accessible and teach the thing named in its `teaches` field. If it grades anything, give each graded part a task id and write its lab (see Labs above); a lesson's exercise and its lab are the same simulation. A prerequisite lesson's exercise has no lab, because a lab must name an exam objective: keep it ungraded and add its name to `DEMOS` in `tests/unit/lab-content.test.ts`.

## Review workflow

1. Write content with status `authored`.
2. `npm run validate:content` (0 errors) and `npm test`.
3. After an independent accuracy review against the cited sources, set status `validated`.
