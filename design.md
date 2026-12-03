# Little Minds Learning — Design
## Five-stage expansion — approved
Preserve the ivory, forest, mint, ochre, Nunito and original artwork. Add private journal, research, project and investigation workspaces with generous readable text, dimensioned diagrams and clear evidence panels. Stages 4–5 use calmer laboratory layouts and fewer decorative illustrations; earlier stages keep storybook warmth. Exploration stage is a choice, not a performance label. Journal and open-ended reasoning have no stars or streak pressure.

## PWA extension
Keep the current web design and local family data. Add a forest-green book app icon, standalone installation metadata, complete static learning precache, a quiet offline banner and grown-up-only install/update controls. Updates require an explicit reload; never interrupt writing or drawing. Do not cache API requests or AI conversations. Service workers run in production only so development previews do not become stale.

## Improvement direction
Preserve Nunito, original SVGs, ivory/forest/mint palette and current navigation. Add a three-stop trail with open, 48px actions, simple numbered instructions, ten-frame counters and sound-choice buttons. Resume cards distinguish unfinished work from notebook saves. Parent recommendations explain recent first attempts, not mastery. Backup restore previews counts and explicitly confirms replacement while keeping the current PIN.
## Approved expansion
Extend the same web app with a Creative Writing hub, ochre History/Wonders explorer, lilac Arts studio and persistent forest-green Fern button. Keep the two existing world cards; add four complementary home destinations. Real licensed photography/art, original drawing tools, generous touch targets and quiet animations. A shared read-aloud control reads selected sections and supports British English, speed, pause/repeat/stop. Online AI is parent-opted-in per profile with previewed/minimised context; no microphone processing, pronunciation scoring or voice navigation in this phase.

Responsive family web app. Original storybook SVG illustrations; no paid services or live AI. Device-local profiles and progress with a convenience parent PIN, not account authentication.

Warm ivory canvas, forest-green navigation, mint adventure banner, orange Maths and lilac English worlds. Rounded Nunito typography with readable system fallback. Spacious 244px sidebar and editorial home; mobile compact horizontal navigation. Large 48px controls, 24px card radii, restrained shadows, accessible focus and reduced motion. Friendly fox guide and original landscape SVGs.

## Brand & Colors

One token set, consumed per platform:

- **Web & desktop**: CSS variables in `packages/web/src/web/styles.css` (desktop loads the web UI).
- **Mobile**: `Colors.light` / `Colors.dark` in `packages/mobile/constants/theme.ts`, read via `useColors()`; `userInterfaceStyle: "automatic"` follows the system light/dark setting.

| Token | Light | Dark | Use |
|-------|-------|------|-----|
| primary | #244d3d | #244d3d | Buttons, active tab, accents |
| background | #faf9f4 | #faf9f4 | Page/screen background |
| card | #FFFFFF | #1A1A1A | Cards, surfaces |
| foreground | #171717 | #FAFAFA | Primary text |
| mutedForeground | #737373 | #A3A3A3 | Secondary text |
| border | #E5E5E5 | #262626 | Hairlines |
| destructive | #DC2626 | #EF4444 | Delete / errors |

## Typography

Nunito extra-bold display and Nunito regular body, self-hosted. Friendly letter shapes, generous line height.

## Pages & Screens

Single responsive web workspace: home, maths, English, games, adventures, achievements, progress and PIN-gated parent area. Functional activities replace home canvas and use a visible back control.

- **Web — Home** (`packages/web/src/web/pages/index.tsx`) — what the user sees first.
- **Mobile — Home** (`packages/mobile/app/(tabs)/index.tsx`) — main tab.
- Add web pages under `src/web/pages/` (+ route in `app.tsx`); mobile tabs under `app/(tabs)/`, stack/modal screens under `app/`.

## Key User Flows

1. Describe the primary flow end to end (open → action → result).
2. ...

## Architecture

- **API**: typed oRPC client (`lib/api.ts` in each package) → the backend in `@template/web`. Query/mutation hooks live in `queries/` (one file per feature); pages/screens call them with `@tanstack/react-query`.
- **State/sync**: TanStack Query with optimistic updates for instant-feel interactions.
- **Auth / payments / uploads**: see `skills/app/references/` when those features are needed.
