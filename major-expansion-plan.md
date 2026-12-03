# Little Minds — five-stage expansion and PWA plan

**Status: awaiting approval.** This extends `/home/user/little-minds`; it does not replace the working app. The attached 792-line brief is the scope. Existing illustrations, Nunito, ivory/forest colours, activities and browser-local work remain.

## 1. Protect existing work before adding features

- Introduce a versioned family schema and an explicit migration from the existing `little-minds-family-v1` payload. Preserve profile IDs, parent-selected stages, progress, notebook entries, unfinished writing, trails, artwork and separate unfinished art canvases.
- Validate migration before committing it. Retain the original stored payload as a recovery copy; if parsing, validation or storage fails, show recovery/export options and prevent automatic overwrite. Never turn invalid or future-version data into a silently saved empty family.
- Add optional, validated collections for journal entries, essay drafts, activity workspaces, projects and learner interests. New records include stage and skill context; historical records remain historical evidence, not invented stage-specific results.
- Keep adaptive challenge levels separate from stages. New stage-aware recommendations and assessments must not mix advanced and foundation evidence. Keep old trails valid; new trails can suggest practice, investigation and creation across the expanded subjects without locks or compulsory completion.
- Backups include the new collections with explicit private-journal disclosure. Restore remains previewed, validated and confirmed; imported AI and external-research permissions default off. Current convenience PIN remains. Profile deletion explicitly includes new collections.

## 2. Five genuine learning stages

| Stage | Suggested ages | Learning progression |
|---|---|---|
| Curious Beginnings | 4–5 | Concrete counting, sound/word building, richer short read-aloud passages, sequencing and simple inference; observe, sort, sketch and explain orally or with a grown-up. |
| Growing Discoverers | 6–7 | Fluent reading, vocabulary in context, sentence construction and editing; arithmetic, simple fractions, measurement and fair-test foundations. |
| Independent Thinkers | 8–10 | Multi-step arithmetic, decimals, percentages and geometry; paragraphs, figurative language, evidence-supported interpretation, controlled experiments and structured explanations. |
| Critical Explorers | 11–13 | Algebra, equations, ratios, statistics and engineering models; literary analysis, rhetoric, competing historical interpretations, mechanics, chemistry and ecological systems. |
| Visionary Innovators | 14–16 | Functions, trigonometry, rates of change/calculus foundations and conditional probability; defended arguments, research writing, experimental design, reaction models and systems trade-offs. |

- Update every stage dependency: profile ages/validation, suggested assignment, generators, reading banks, writing guidance, History question bounds, Arts recording, Fern API validation, progress, backups and trails.
- Parents set the starting stage; a learner-facing exploration selector permits all five stages and foundation revisits without changing the parent's selection or implying failure.
- Retain all 13 original Maths/English activities. Foundational manipulatives remain useful revisits, explicitly identified for older learners rather than presented as the entirety of Stage 4/5. Expand generators where the interaction supports advanced work.
- Add varied original reading passages at every stage, with nature/science/history/philosophy topics, vocabulary, grammar, inference and evidence selection. Older learners compare assumptions, bias, tone and interpretations rather than merely order three story cards.

## 3. Eighteen new playable activities

Each activity has stage-specific instructions/content, an explanation before practice, a working interaction, meaningful feedback and saved work where appropriate. Open-ended reasoning is not reduced to a correct-answer score.

| Section | Activity | Concrete interaction |
|---|---|---|
| Maths | Mathematical Architect | Adjust dimensions/materials on a structure diagram; calculate area, constraints and costs, progressing to angles/trigonometry and simplified load models with stated assumptions. |
| Maths | Real-World Economics | Allocate a budget and change prices/resources; compare surplus/loss, percentages and advanced cost/revenue models. Explain trade-offs. |
| Maths | Logic & Probability Laboratory | Configure trials, run simulations and compare observed frequencies with predicted probabilities; progress to compound/conditional events and logical deductions. |
| English | Literary Detective | Mark textual evidence and connect it to interpretations; compare character motives, imagery and competing readings. |
| English | Persuasion Lab | Assemble a claim/reasons/evidence/counterargument map, evaluate weak reasoning and revise an argument. |
| English | Editor's Workshop | Edit sentences and reorder paragraphs; compare revisions with explained grammar, clarity and rhetorical checks. |
| Science & Nature | Nature Detective | Classify observations and build habitat/food-chain connections using explanations and evidence. |
| Science & Nature | Experimental Laboratory | Choose a hypothesis, variables and controls; run a labelled simulation, record results and evaluate limitations. Include safe optional off-screen observation/experiments with adult guidance, not hazardous chemistry or improvised electrical work. |
| Science & Nature | Ecosystem Architect | Change populations/resources and environmental conditions; inspect consequences of an explicitly simplified model and revise a design. |
| History & Wonders | Archaeological Detective | Examine artefacts and classify observations versus interpretations; build and revise a supported explanation. |
| History & Wonders | Lost Civilisations | Compare societies' geography, trade, technology and knowledge using a timeline/comparison workspace; avoid presenting disappearance as a single sensational cause. |
| History & Wonders | Historical Evidence Lab | Compare sources, provenance, purpose and uncertainty; attach evidence to claims and distinguish speculation. |
| Arts & Creativity | Invention Workshop | Define a need, sketch an invention, label mechanisms and revise against chosen constraints. |
| Arts & Creativity | Design & Build Studio | Compose shapes/materials into a practical design with dimensions, annotations and a test/revision record. |
| Arts & Creativity | Pattern & Music Studio | Build visual symmetry and a rhythm sequencer with tempo/repetition controls and optional user-triggered browser audio; no paid audio generation required. |
| Personal Discovery | Daily Observation | Capture a detailed observation, sketch, questions and changes over time; optional link to a journal entry. |
| Personal Discovery | Thought Experiments | Explore philosophical scenarios, assumptions and alternative outcomes with no predetermined correct view. |
| Personal Discovery | Reflection & Perspective | Map different viewpoints and possible responses, then revisit an initial judgement without emotional grading. |

## 4. Writing, research, journal and projects

### Three connected writing environments
- Preserve Story Creator and Writing Studio, autosave, unfinished plans and notebook. Expand story craft into character motivation, atmosphere, dialogue, viewpoint, suspense and revision; permit original ingredients instead of only preset selections.
- Writing Studio gains descriptions, narratives, letters, reports, explanations, instructions, non-fiction, reflection, persuasion and opinion, with stage-scaled prompts/checklists.
- Add a dedicated Essay Studio: question, thesis, reasons, evidence, counterarguments, source notes, paragraph plan, draft and revision. Younger stages use simple opinion/reason structures; older stages use qualified arguments and citations. Local feedback checks structure and offers explanations, not ghostwritten essays or claims of comprehensive automated marking.

### History & Wonders
- Preserve all existing wonders, people, images, map and timeline. Expand Egypt, Mesopotamia, Greece/Rome, Indus, China, Mesoamerica, African kingdoms, Indigenous knowledge, engineering, trade and archaeology.
- Every existing and new topic gets **Explore Further**: verified direct URL, relevant organisation/author, usefulness and what to investigate. Prefer museums, universities, archives and topic-specific authorities. Record verification results and distinguish unavailable links rather than inventing substitutes.
- Parent controls: external research off by default; an accompanied-research option or approved-link access. Clearly labelled external links open in a new tab with safe attributes and an exit notice. Advanced references receive accessible introductory context.

### My Journal — Observe, Think, Discover
- Daily, nature, ideas/questions, personal reflection and dreams/imagination categories; free writing, optional prompts, sketches, dates, tags, search, favourites and editable saved entries.
- Private within the active profile: no journal text in parent progress summaries, no stars, grades, streaks or automatic Fern context. No journal AI analysis in this implementation.
- Explain honestly that profile privacy and a local convenience PIN are not encryption: someone with device/browser storage access or a family backup can access entries. Backups explicitly disclose inclusion.

### The World Needs Better Ideas
- Add saved, stage-scaled projects such as rainwater, wildlife habitats, playgrounds, waste, bridges, food and clean-water access.
- A nine-step workspace supports understanding, investigation, missing information, alternatives, design, testing, evaluation, improvement and explanation. Link subject activities and saved artefacts to a project; retain earlier attempts and conclusions.
- Progress/portfolio shows subjects, skills, research, experiments, designs, writing, projects and self-selected interests. Keep original earned achievements but de-emphasise star totals and remove pressure-based streak messaging. Do not grade private reflections or open-ended viewpoints.

## 5. PWA, privacy and design

- Complete the partly added manifest/icon/Workbox setup: generate all referenced icons, register the production service worker, precache built app assets/fonts/images and verify offline launch after an initial online load.
- Parent-only installation controls/instructions and a safe explicit update action. No automatic reload during writing or projects. Installation requires a supported top-level browser on HTTPS; preview-iframe behaviour is not proof of device installation.
- Cache no API calls, AI conversations or journal text in runtime caches. Local data stays in browser storage; clearly explain that clearing browser data or changing device/origin does not transfer work. Offer backups, not promised permanent storage or sync.
- Offline status is unobtrusive; core learning remains local. Fern explains its online requirement without sending/queuing private text offline.
- Retain the existing visual identity. Stages 1–3 stay storybook-friendly; Stages 4–5 use calmer research/lab layouts, diagrams, evidence panels and longer workspaces. Keyboard, screen-reader labels and touch controls remain usable at desktop, tablet and mobile widths.

## 6. Code organisation and delivery sequence

**Packages touched:** `packages/web` plus root documentation/tests/lockfile. No new app scaffold, database tables, cloud storage, accounts or paid services.

1. Storage/stage foundation: extend `lib/learning.ts`; add modular schema/migration and stage/curriculum modules; update `lib/recommendations.ts`, `components/family.tsx` and `backup-restore.tsx`.
2. English/writing: extend `activities.tsx`, `discovery-games.tsx`, `writing-guides.tsx`; add reading-content and dedicated essay components without replacing existing save flows.
3. Subject investigations: add modular Maths/English/Science/History/Arts/Discovery lab components and content modules; extend `history-world.tsx`, `lib/education.ts` and `arts-world.tsx` rather than grow a single giant component.
4. Add journal/project/portfolio components and integrate navigation, learner exploration and progress in `pages/learning-home.tsx`. Extend existing styles and `design.md`.
5. Complete PWA provider, parent controls, icons and `vite.config.ts`/`index.html`. Update existing `api/routes/fern.ts` stage bounds/instructions only; no new API required for core features. Never attach journal text automatically.
6. Verify migrations, all new interactions, five-stage journeys and production offline behaviour, then deliver the updated existing app and an honest completion report.

## 7. Acceptance and limits

- Retain and rerun existing unit/browser suites, adjusting assertions only for deliberately changed content, labels and schema. Add fixtures for legacy data, malformed/future payloads, interrupted/full-storage migration and restore; verify no existing work disappears.
- Test each stage selection and parent override, cross-stage evidence isolation, all 18 activities, advanced content complexity, save/resume/reload/profile isolation, all writing environments, journal search/sketches, project revisions, portfolio and parent controls.
- Verify topic-resource URLs, safe external navigation, decoded assets, keyboard controls and responsive layouts at 1440/820/390px. Check for runtime/navigation errors.
- Run lint, all-package typecheck and production build. Test genuine production service-worker offline reload, cached images/fonts, private local data persistence and explicit waiting-worker update approval.
- Report exact executed checks and untested platforms. Physical-device installation and other browser engines are not claimed unless actually tested.
- Existing live Fern requests return HTTP 402 because a paid Runable plan is required. Keep consent and truthful fallback; core features do not depend on AI. Microphone, dictation, speech scoring and voice navigation remain deferred. Browser read-aloud remains optional.
- This is a substantial curated educational expansion, not a claim of an accredited complete curriculum, scientifically validated ecosystem/engineering simulator, automatic essay examiner or secure encrypted journal.