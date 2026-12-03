# Build progress
## Major five-stage expansion (approved plan: major-expansion-plan.md) — verified
- Five disjoint challenge lineups for ages 4–16 across six subjects: 11 games and 26 labs, plus shared Story Creator, Writing Studio, art tools and History reference library.
- Fixed learner switching and separated stage exploration from parent-set starting stages. Verified Chrome profile create/rename/switch/reload, journal and progress isolation, migration, backup and restore.
- Added private journal, Essay Studio, nine-step projects, portfolio and source-gated History. Verified all 47 direct research URLs, and tested the key workspace flows in Chrome.
- Played or completed a representative interaction in every catalog activity (39 including shared tools), checked all stage lineups and responsive activity layouts at 390/820/1440px. Lint, 28 unit tests (2,899 assertions), TypeScript and production build passed.
- Production Chrome verified auto-registration, actual offline reload, gameplay, cached educational art, preserved progress, no cached API, and an update that waits for approval and reloads without data loss.
- Limits: device installation was not tested; online Fern remains blocked by the Runable gateway's paid-plan requirement. No microphone or speech scoring. Browser-local data does not sync across devices.
## Approved expansion — implemented and verified; live AI activation blocked
- Parent-opted-in online AI approved; profiles and progress remain browser-local. Read-aloud and unscored pronunciation practice approved; microphone, dictation, voice navigation and scoring deferred.
- Integrated Story themes, essay scaffolds, sentence expansion, History (10 wonders/16 figures/map/timeline), Arts (drawing/matching/patterns/saved art), shared speech and persistent Fern.
- Added per-child AI consent and provider/spend/privacy disclosures; restore resets imported AI consent off. Child deletion removes art and its local unfinished canvas.
- Gateway uses AI SDK 6 / v3 protocol. Real writing feedback and maths requests return HTTP 402: AI requests from apps require a paid Runable plan. Friendly UI error implemented. Actual safety redirect and false-consent refusal verified; generated answers not verified live.
- Final verification passed: 25 unit tests / 1,940 assertions, 22 original acceptance checks, 13 extended checks, 25 improvement checks and 26 expansion checks. Lint, all-package typecheck and production build pass.
- Expansion journeys cover all wonders/people at all three stages, decoded images, quizzes, timeline/map, writing preservation, consent, drawing/colouring/keyboard tools, saved art/downloads, progress and 1440/820/390px layouts. No runtime errors or microphone calls in tested journeys.
- AI UI responses and speech engine are mocked in browser tests, not evidence of live generation or audible/device quality. Button auto-reading now survives section navigation and does not replace explicit playback. Sidebar and tab targets have minimum 44px height.
- Original Maths/English activities, browser families, notebook, unfinished writing, trails, PIN and backup behaviour preserved. Final delivery is the existing web app on port 4200, not a rebuilt app.
## Approved improvements — in progress
- Research compared published features of Khan Academy Kids, Teach Your Monster, DoodleMaths and Reading Eggs; no logged-in product testing.
- Keep the current storybook design, browser-only storage, profiles and convenience PIN. No new accounts or paid APIs.
- Add balanced, personalised three-stop daily trails without locks; recommendations use recent first-attempt evidence with parent explanations.
- Add interactive ten-frame/number-bond and initial/ending-sound games with stage-scaled challenges and keyboard/touch controls.
- Autosave unfinished writing/story ingredients per child; resume after navigation/reload, clear unfinished state on completed save.
- Validate private backup files before explicit replacement confirmation, retain this browser’s PIN, and offer export first.
- Verify legacy migration, restore safety, new games, drafts, trail and existing journeys before delivery.
## Improvement checkpoint — verified
- Implemented the personalised, stable three-stop trail; all stage-available activities remain accessible.
- Added Ten-Frame Garden and Sound Detective, bringing the library to 13 activities.
- Centralised recent first-attempt recommendations, with explicit small-sample and parent explanations; retries do not distort evidence.
- Implemented per-child unfinished story/writing autosave, resume, confirmed fresh-start and completed-save cleanup.
- Added validated private JSON restore, count preview and explicit replacement confirmation; current PIN retained. Storage-full restore leaves current family unchanged.
- Passed 16 unit tests, all 22 existing acceptance checks, all 13 extended checks and 25 new improvement browser checks.
- Lint and production build passed. Inspected desktop home/mobile bonds screenshots; answer controls at least 44px at 1440/820/390px. All 13 activity layouts tested at tablet/mobile widths without document overflow.
- Browser tests used installed Chrome only; no physical microphone, real-device or other browser-engine tests. No browser runtime errors in tested journeys.
- Fixed a real touch-target overlap found by browser testing: renamed a counter class that collided with Tailwind’s fixed-position utility.
## Newly attached expansion — planning gate
- Read /home/user/Attachments/pasted-1_3wxSm3.txt: broader writing, History/Wonders, Arts, persistent AI companion, speech navigation and pronunciation coaching.
- Existing API is a minimal typed Hono/oRPC skeleton with a provisioned AI gateway; no existing child accounts to migrate. Preserve browser family state.
- AI/voice work not implemented in this checkpoint. Confirm parent-approved external processing and speech/assessment service choices before expanding.
- Approved responsive web, supplied adventure direction, device-local storage and convenience PIN.
- Build original SVG artwork and persistent per-child state. No child data sent to API.
- Activities: number blocks, patterns, decomposition, groups/sharing, fractions, supermarket, phonics, reading, story creator, writing.
- Assessments: five-round topic practice; adaptive progression based on recorded attempts, not automatic mastery.
- Verify build, desktop/mobile browser, profile persistence, activity checks, budgets, writing and parent history.
- Limitations to report: no sync, PIN not security boundary, synthetic voice is word playback not reliable isolated phonemes; foundation not full curriculum.
## Completed verification
- Built 11 functional learning activities, including added Number Line Adventure for addition/subtraction.
- Production build and lint passed; six unit tests passed (adaptive increases/decreases, hinted streaks, child/topic isolation, assessment evidence and pence formatting).
- 22 browser acceptance checks passed, plus 13 extended checks. No browser runtime errors during these journeys.
- Verified two new profiles with separate ages/stages; parent override, PIN setup/rejection, persistent records/writing after reload, per-child parent dashboard.
- Tested every activity: all maths answer checks, both multiplication and division in stages 2/3, early and older word building, reading at each stage, story and writing saves including plans.
- Tested 5-round topic check, wrong-answer hints, stars and adaptive level increase. Unit-tested adaptive decrease.
- Verified all 11 layouts at 820px tablet and 390px mobile widths without document overflow; verified interactive controls in Chromium. Physical devices and other browser engines not tested.
- Verified private JSON export and confirmed per-child deletion (test-only profiles).
- Remaining outside first-version scope: geometry/shapes, measurement/time, ratios/percentages, dedicated phonics sound matching, wider stories, timed/memory games, full spelling/grammar analysis, account-grade security/sync, characters/unlocks and backup import.
- Service running in tmux little-minds-final on assigned web port 4200. Ready for delivery.