# Little Minds — final expansion status

## Delivered scope
The existing Little Minds web app has been expanded, not rebuilt. Its storybook design, 13 Maths/English activities, browser-local child profiles and progress, notebook, daily trails, unfinished writing, parent convenience PIN and validated backups remain in place.

- **Writing Studio:** seven story themes, story ingredients, essay introduction/body/conclusion scaffolds, sentence expansion, local grammar/vocabulary practice and contextual Fern requests. Existing writing is preserved; replacing a plan requires confirmation.
- **History & Wonders:** 10 wonders and 16 people with sourced imagery, stage-scaled stories and quizzes, an accessible approximate map and two timeline games. Historical uncertainty and affected communities are acknowledged.
- **Arts & Creativity:** pointer drawing, keyboard shape tools, undo, colour palette, colouring/picture-completion challenge, per-child unfinished canvas, saved artwork and SVG download. Four artworks support artist/style matching; pattern and paint-mixing games record progress.
- **Fern:** a persistent contextual panel, typed local navigation, parent-controlled online help and unscored word practice. Conversation UI clears when closed or when changing learner.
- **Read-aloud:** browser speech with British-English preference, adjustable speed, pause/resume, repeat, stop and optional button reading. Unsupported browsers show an explicit fallback.
- **Progress and parent controls:** History/Arts records, two new badges, individual AI opt-in, source/licence credits and saved-art backup support. Imported online-AI consent resets off.

## Live AI blocker
The server-side AI integration is implemented, but the provisioned Runable gateway refuses live requests with **HTTP 402: “AI requests from apps require a paid Runable plan.”** Online Fern therefore needs a paid Runable app plan and parent opt-in. The app displays this requirement without losing writing or blocking the local activities.

Live writing feedback and maths hints have **not** been successfully generated. Browser tests use mocked replies to verify UI, contextual payloads, read-reply behaviour and failure recovery. Real endpoint tests verified the paid-plan refusal, a safety redirect and rejection of false consent. No alternate provider or fabricated answer is substituted.

## Approved deferrals
Microphone capture, dictation, speech recognition, spoken navigation and automated pronunciation scoring are intentionally deferred. Word practice uses listen-and-practise encouragement, not recording, comparison or scoring. No physical-device or audible speech-quality assessment has been performed.

## Privacy and limits
Profiles and learning records remain in this browser, with no cloud sync or child accounts. Online requests send stage, section, question and a limited contextual excerpt; provider processing and retention may apply. The app does not persist child conversations server-side, but this is not a provider-side zero-retention guarantee.

The parent PIN is a convenience gate, not account-grade security. Basic safety rules and in-memory request limits are not a complete moderation system or billing cap. Template analytics remain enabled. Finished art is included in family backups; unfinished art canvases are local to this browser and omitted from those backups.

## Verification
- **25 unit tests passed**, including 1,940 assertions.
- **86 browser checks passed:** 22 original acceptance, 13 extended, 25 improvement and 26 expansion checks.
- Lint, all-package typecheck and production build passed. Build reports non-blocking template/deprecation and bundle-size warnings.
- All history cards and all four artwork images decoded during stage journeys. Wrong/right retries, keyboard controls, real pointer drawing, SVG download, autosave/reload and child isolation were exercised.
- Responsive checks passed at 1440, 820 and 390px without horizontal document overflow. Sidebar navigation and tabs have a minimum 44px height.
- No browser runtime errors or microphone requests in tested journeys. Tests use installed Chrome; other engines and physical devices were not tested. Speech is mocked, so these checks validate controls rather than audible quality.

The app runs at its assigned web port **4200**. Publishing and domain settings are handled through the Runable platform UI.