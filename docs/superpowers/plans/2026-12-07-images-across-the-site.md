# Images Across the Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task by task, in order, in the main session (per the project's `CLAUDE.md`). Use superpowers:test-driven-development for every piece of logic, and superpowers:requesting-code-review at the two milestones marked below. Subagents are used only for research, fact-checking and code review. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every article gets an automatic isometric topic hero, and every article card gets a matching thumbnail. The topic and problem boxes and pages get Lucide icons, each topic gets its own social-preview PNG, and the home page gets a static, sourced rings map beside its headline on desktop.

**Architecture:**
- One pure TypeScript drawing module, `src/lib/iso.ts`, draws grid-aligned isometric tiles as SVG strings, using colours checked against `tokens.css`.
- Small Astro components put those strings into the page HTML at build time.
- The home map is drawn from a hand-maintained, sourced data file by a second pure module, `src/lib/tech-map.ts`, which checks the file and lays out the rings.
- The existing `npm run og` script reuses the same drawing code, through Node's type stripping, to write one PNG per topic.
- No runtime JavaScript, no new runtime dependencies.

**Tech Stack:** Astro 7 (existing), Vitest, Playwright with axe (existing), sharp (existing devDependency, already used by `npm run og`), Lucide icons (copied in, ISC licence), deep-research and a fact-check subagent for the map's sources.

**Spec:** [docs/superpowers/specs/2026-12-07-images-across-the-site-design.md](../specs/2026-12-07-images-across-the-site-design.md). The main spec, [2026-11-09-practically-digital-design.md](../specs/2026-11-09-practically-digital-design.md), still applies.

**Who does what.** Every step is Claude's unless it's labelled **(Nikita)**. Claude runs git: commits, pushes to working branches, opens PRs, and merges them after Nikita says "merge" in chat. Claude explains each command in a line or two. Nikita's steps are approvals, reading the research note and reviewing previews.

**Ledger.** Keep an execution ledger at `docs/superpowers/plans/2026-12-07-images-across-the-site-ledger.md`, in the same format as plan 3's: shared interfaces, `Ruling:` lines and deferred findings.

## Decisions for Nikita to confirm (Claude's recommendations)

1. **Two pull requests.**
   - **PR A (Tasks 1 to 5):** icons, heroes, thumbnails, box and page icons, and social previews.
   - **PR B (Tasks 6 to 9):** the map engine, the map research, the home map and the docs.

   *Why:* PR A has no research in it and can go live while you read the map's sources. *Alternative:* one PR at the end. *Implication:* two previews to review instead of one.
2. **Icons live in one TypeScript file, not loose SVG files** (a small change from the design note's wording). `src/data/icons.ts` holds each icon's drawing, copied unchanged from Lucide's SVG, with its Lucide name and version beside it. Lucide's licence sits next to it in `src/data/LICENSE-lucide.txt`. *Why:* the site pages, the tests and the `npm run og` script can all read one TypeScript file the same way, with no file-reading code. *Implication:* none for how the icons look.
3. **Getting Lucide means downloading it.** In Task 2, with your yes at the time, Claude runs `npm pack lucide-static@<latest version>` into the scratch folder. That downloads Lucide's published package without installing it, so Claude can copy the 12 or so icons we use. Nothing is added to `package.json`.
4. **The map file is a typed TypeScript data file** (`src/data/tech-map.ts`). You ask Claude to change it; the build and tests check it.
5. **Research gate.** Task 7 ends with the research note and its fact-check report. Map content is only written after you've read and approved them.

## Global Constraints

- Lighthouse, mobile preset, on the pages in `lighthouserc.cjs`: performance ≥ 0.9, accessibility = 1, best practices ≥ 0.95, SEO ≥ 0.9. Lighthouse CI runs on every PR preview.
- WCAG 2.2 AA; every changed page type passes `expectNoA11yViolations` (`tests/e2e/helpers/axe.ts`) at desktop and mobile.
- No runtime JavaScript and no new runtime dependencies. The site still works with JavaScript off.
- No sideways scrolling at 375px on any changed page.
- Colours come only from the "Stone and signal" tokens in `src/styles/tokens.css`, plus the tile shades named in Task 1. Signal yellow is never used for text on a light background.
- Tiles sit on the grid: a tile's footprint covers a whole number of cells, with its corners on grid points (spec, "One visual system").
- Size budgets: a hero or thumbnail scene is under 6 KB of SVG; the home map is under 30 KB.
- British English in all copy. No figures inside pictures. Every map link and benefit is sourced.
- Modules imported by `scripts/make-og-image.mjs` (`iso.ts`, `topic-art.ts`, `icons.ts`, `visuals.ts`, `taxonomy.ts`) must run under Node's type stripping: relative imports carry the `.ts` extension, and type-only imports use `import type`.

## Review Focus

1. **Long topic names on a phone** ("Cloud and infrastructure", "IoT and connectivity") in the hero and beside listing headings: no sideways scroll, and the hero stays short. Pinned by the Task 3 and Task 4 tests on `/topics/cloud-and-infrastructure/` and the beta article at 375px.
2. **An article with its own `heroImage`** keeps it, and its social image stays the 1200px JPEG made from it, not the topic PNG. Pinned by the Task 3 and Task 5 tests on the alpha fixture.
3. **A topic or problem added to the taxonomy later** fails the tests if it has no icon or no social PNG, and the failure names it. Pinned in Tasks 2 and 5.
4. **The card's thumbnail must not break the card's single-link behaviour:** clicking the thumbnail opens the article, and the card still has exactly one link. Pinned in Task 3.
5. **A map file with too many items for a ring, a link to an item that doesn't exist, or a link or benefit with no source** fails the build with a message naming the item. Pinned in Task 6, with the real file checked in Task 8.

---

## PR A: icons, heroes, thumbnails and social previews

Branch: `images-across-the-site` (already holds the design note).

### Task 1: Isometric drawing module

**Files:**
- Create: `src/lib/iso.ts`
- Test: `tests/unit/iso.test.ts`

**Interfaces:**
- Produces:
  - `PALETTE`: `{ stone, stoneLine, paper, ink, inkSoft, muted, signal }` as hex strings, matching the tokens of the same names.
  - `TILE_SHADES`: `{ inkTop: '#2b3036', inkLeft: '#15181b', inkRight: '#0b0d0f', paperLeft: '#d5d5ce', paperRight: '#bdbdb5', plane: '#e4e4dd' }`. These are the mockup values; Nikita sees them on the preview.
  - `interface Pt { x: number; y: number }`
  - `interface Grid { originX: number; originY: number; cell: number }`. Grid point (i, j) sits at `x = originX + (i + j) * cell`, `y = originY + (j - i) * cell / 2`, a 2:1 isometric projection.
  - `gridPoint(grid: Grid, i: number, j: number): Pt`
  - `interface Tile { i: number; j: number; size: number; height: number; kind: 'ink' | 'paper'; icon?: string }`. The footprint covers cells i..i+size and j..j+size. `icon` is the inner markup of a 24 × 24 icon.
  - `tileCorners(grid: Grid, tile: Tile): { left: Pt; top: Pt; right: Pt; bottom: Pt }`: the footprint corners, at grid points (i, j), (i+size, j), (i+size, j+size) and (i, j+size).
  - `tileSvg(grid: Grid, tile: Tile): string`: the left face, right face, top face (the footprint raised by `height`), a signal-yellow edge along the top face's back two edges when the kind is `'ink'`, and the icon lying flat on the top face.
  - `planeSvg(grid: Grid, cells: number): string`: the floor diamond from grid point (0, 0) to (cells, cells), with every grid line drawn.

- [ ] **Step 1: Write the failing tests** in `tests/unit/iso.test.ts`:
  - `PALETTE matches tokens.css`: read `src/styles/tokens.css`, and for each key compare with the custom property of the same name, converting camelCase to kebab-case (`stoneLine` → `--stone-line`), case-insensitively.
  - `gridPoint projects 2:1`: with `{ originX: 0, originY: 100, cell: 10 }`, (0, 0) → (0, 100), (1, 0) → (10, 95) and (0, 1) → (10, 105).
  - `tile corners sit on grid points`: a tile at i 4, j 3, size 3 has corners equal to `gridPoint` at (4, 3), (7, 3), (7, 6) and (4, 6).
  - `tileSvg refuses an off-grid tile`: i 1.5, or size 2.5, throws `Tiles must sit on grid points`.
  - `top face is the footprint raised by height`: the top face's polygon points equal the corners with `y - height`.
  - `only ink tiles get the signal edge`: the output contains `PALETTE.signal` for `'ink'` and not for `'paper'`.
  - `icon lies on the top face`: the output contains the icon markup inside a group whose transform contains `scale(1 0.5) rotate(45)`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/iso.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement `src/lib/iso.ts`** as specified above. It's pure and imports nothing. The icon placement follows the mockup: translate to the top-face centre, then `scale(1 0.5) rotate(45)`, with the icon sized to about 0.58 of the face's side.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat: isometric tile drawing on a grid`.

### Task 2: Icons, the topic and problem icon list, and the Lucide credit

**Files:**
- Create: `src/data/icons.ts`, `src/data/LICENSE-lucide.txt`, `src/data/visuals.ts`, `src/components/Icon.astro`
- Modify: `src/pages/about.astro` (credit line)
- Test: `tests/unit/icons.test.ts`, `tests/e2e/pages.spec.ts` (About)

**Interfaces:**
- Consumes: `TOPIC_SLUGS`, `PROBLEM_SLUGS`, `TopicSlug` and `ProblemSlug` from `src/data/taxonomy.ts`.
- Produces:
  - `ICONS: Record<string, string>`, typed `as const`, plus `type IconName = keyof typeof ICONS`. Each value is the icon's inner SVG markup.
  - `TOPIC_ICONS: Record<TopicSlug, IconName>` and `PROBLEM_ICONS: Record<ProblemSlug, IconName>`.
  - `Icon.astro`, with props `{ name: IconName; size?: number /* px, default 24 */; class?: string }`. It renders a 24 × 24 `viewBox` SVG with `fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"`.

- [ ] **Step 1 (Nikita): Say yes to the download.** Claude runs `npm view lucide-static version` and then `npm pack lucide-static@<that version>` in the scratchpad folder. The second command downloads Lucide's published package as a single file; nothing is installed. Claude unpacks it there.
- [ ] **Step 2: Choose the icons.** Proposed mapping, checked against the unpacked `icons/` folder; where a name doesn't exist, take the nearest Lucide icon and record a `Ruling:`.

  | Topic or problem | Lucide icon |
  |---|---|
  | data-foundations | `database` |
  | ai-and-analytics | `brain-circuit` |
  | digital-twins | none fits yet: check `copy`, `boxes`, `layers-2` |
  | iot-and-connectivity | `radio-tower` |
  | cloud-and-infrastructure | `cloud` |
  | untrusted-data | `circle-help` |
  | unplanned-downtime | `clock-alert` |
  | no-visibility | `eye-off` |
  | quality-and-scrap | `triangle-alert` |
  | energy-and-cost | `zap` |
  | skills-and-adoption | `users` |
  | no-digital-strategy | `map` |

  If none of the candidates suits digital twins, draw `twin` to Lucide's rules: 24 grid, 2px stroke, round caps and joins, no fill. Mark it `// custom, drawn to Lucide's rules`.
- [ ] **Step 3: Write the failing tests** in `tests/unit/icons.test.ts`:
  - every topic slug and every problem slug has an icon, and that icon exists in `ICONS`; the failure message names the slug
  - every icon's markup uses only `path`, `circle`, `rect`, `line`, `polyline`, `polygon` and `ellipse`, with no `fill`, `stroke`, `style` or `<script`
  - `LICENSE-lucide.txt` exists and contains `ISC`
- [ ] **Step 4: Run** `npx vitest run tests/unit/icons.test.ts`. Expected: FAIL.
- [ ] **Step 5: Create the files.**
  - `icons.ts`: a header comment naming the Lucide version, linking lucide.dev, and pointing to `LICENSE-lucide.txt`. Each entry carries a comment with its Lucide name.
  - `LICENSE-lucide.txt`: Lucide's `LICENSE` copied verbatim. Confirm the text is ISC, as the spec asks.
  - `visuals.ts` and `Icon.astro`.
  - `visuals.ts` imports with `.ts` extensions.
- [ ] **Step 6: Run** the unit test. Expected: PASS.
- [ ] **Step 7: Add the credit to the About page.** Add a sentence under "How the guides are written": "Icons are from Lucide (ISC licence)", linking `https://lucide.dev/license`. Add an e2e assertion in the About test that a link to `lucide.dev/license` exists. Run `npx playwright test tests/e2e/pages.spec.ts`. Expected: PASS.
- [ ] **Step 8: Commit** `feat: Lucide icons for every topic and problem`.

### Task 3: Topic hero on articles and thumbnails on cards

**Files:**
- Create: `src/lib/topic-art.ts`, `src/components/TopicHero.astro`, `src/components/TopicThumb.astro`
- Modify: `src/layouts/ArticleLayout.astro`, `src/components/ArticleCard.astro`
- Test: `tests/unit/topic-art.test.ts`, `tests/e2e/article.spec.ts`, `tests/e2e/listings.spec.ts`

**Interfaces:**
- Consumes: `gridPoint`, `tileSvg`, `planeSvg`, `PALETTE` and `TILE_SHADES` (Task 1); `ICONS` and `TOPIC_ICONS` (Task 2).
- Produces:
  - `heroSceneSvg(topic: TopicSlug): string`: a complete `<svg>` with a `viewBox` and no width or height attributes. A 3 × 3 ink tile stands on a plane of about 10 cells, with no text in it.
  - `thumbSceneSvg(topic: TopicSlug): string`: the same tile, 3 × 3, on a 6-cell plane, in a square `viewBox`.
  - `TopicHero.astro`, with props `{ topic: TopicSlug }`. It renders `<div class="topic-hero" data-topic-hero>`, holding the scene (`aria-hidden="true"`), a `<p class="label">Topic</p>` and a `<p class="topic-hero__name">` with the topic name.
  - `TopicThumb.astro`, with props `{ topic: TopicSlug }`. It renders `<span class="topic-thumb" data-topic-thumb aria-hidden="true">` around the scene.

- [ ] **Step 1: Write the failing unit tests** in `tests/unit/topic-art.test.ts`:
  - each topic's scenes contain that topic's icon markup
  - both scenes are under 6,000 characters
  - both scenes contain no `<text`
  - output is the same on every call
- [ ] **Step 2: Write the failing e2e tests:**
  - **Beta fixture, `/insights/beta-digital-twins/`:** `[data-topic-hero]` is visible, and its name reads "Digital twins". At 375px, the hero's height is no more than 160px and the page doesn't scroll sideways.
  - **Alpha fixture, which has its own `heroImage`:** `img.article__hero` is visible, and there's no `[data-topic-hero]`.
  - **Every `[data-article-card]`** on `/insights/` and on `/`:
    - it contains one `[data-topic-thumb]`, with `aria-hidden="true"`
    - it has exactly one link
    - clicking the thumbnail goes to the card's article
  - **Axe:** the article and the Insights page still pass.
- [ ] **Step 3: Run** `npx vitest run tests/unit/topic-art.test.ts` and `npx playwright test tests/e2e/article.spec.ts tests/e2e/listings.spec.ts`. Expected: the new tests FAIL.
- [ ] **Step 4: Implement `topic-art.ts`** and the two components. Then:
  - **`ArticleLayout`:** render `<Image …>` when `data.heroImage` is set, and `<TopicHero topic={data.topics[0]} />` otherwise.
  - **`ArticleCard`:** add `<TopicThumb>`. At 900px and up it sits in the left metadata column, above the label. Below that, it sits beside the title, at about 72 to 96px.
  - **Sizing:** every scene has a fixed aspect ratio set in CSS, so nothing shifts while the page loads.
- [ ] **Step 5: Run** the unit and e2e commands again. Expected: PASS.
- [ ] **Step 6: Commit** `feat: topic hero on articles and thumbnails on cards`.

### Task 4: Icons on the topic and problem boxes and pages

**Files:**
- Modify: `src/components/TermGrid.astro`, `src/layouts/ListingLayout.astro`, `src/pages/topics/[slug].astro`, `src/pages/problems/[slug].astro`, `src/pages/index.astro` and `src/pages/topics/index.astro` (passing `kind`)
- Test: `tests/e2e/listings.spec.ts`, `tests/e2e/pages.spec.ts`

**Interfaces:**
- Consumes: `Icon.astro`, `TOPIC_ICONS` and `PROBLEM_ICONS` (Task 2); `TopicThumb.astro` (Task 3).
- Produces:
  - `TermGrid` gains the prop `kind: 'topic' | 'problem'`.
  - Each `[data-term]` holds a `[data-term-icon]` (the flat icon, `aria-hidden`).
  - `ListingLayout` gains the optional prop `visual?: { kind: 'topic'; slug: TopicSlug } | { kind: 'problem'; slug: ProblemSlug }`, rendered beside the `h1` as `[data-listing-visual]`. A topic page shows its tile; a problem page shows its flat icon. The Insights page passes nothing.

- [ ] **Step 1: Write the failing e2e tests:**
  - **Boxes:** on `/` and on `/topics/`, every `[data-term]` has one `[data-term-icon]` with `aria-hidden="true"`, and still one link.
  - **Topic and problem pages:** `/topics/data-foundations/` and `/problems/unplanned-downtime/` each have one `[data-listing-visual]`, and `/insights/` has none.
  - **Phone width:** at 375px, `/topics/cloud-and-infrastructure/` doesn't scroll sideways.
  - **Axe:** passes on all four pages.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/listings.spec.ts tests/e2e/pages.spec.ts`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement.** The icon sits in a 40px stone circle at the top left of each box, as in the mockup.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat: icons on the topic and problem boxes and pages`.

### Task 5: Social preview image for each topic

**Files:**
- Modify: `scripts/make-og-image.mjs`, `src/layouts/ArticleLayout.astro`
- Create: `public/og/<topic-slug>.png`, one for each of the five topics (generated, then committed)
- Test: `tests/unit/og-images.test.ts`, `tests/e2e/article.spec.ts`

**Interfaces:**
- Consumes: `heroSceneSvg` (Task 3), `TOPICS` (taxonomy), and the script's existing `textLayer` and fonts.
- Produces: the files `public/og/<slug>.png`, each 1200 × 630. An article without `heroImage` uses the social image path `/og/<topics[0]>.png`.

- [ ] **Step 1: Write the failing tests.**
  - **`tests/unit/og-images.test.ts`:** for every slug in `TOPIC_SLUGS`, `public/og/<slug>.png` exists, starts with the PNG signature, and has an IHDR width of 1200 and height of 630. The failure message names the slug and says "run npm run og".
  - **e2e:** on the beta article, `meta[property="og:image"]` ends with `/og/digital-twins.png`. On the alpha article, it ends with `.jpg`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/og-images.test.ts`. Expected: FAIL.
- [ ] **Step 3: Extend the script.**
  - **`scripts/make-og-image.mjs`:** after `og-default.png`, write one image per topic. Each has the same stone background and ink top band, `heroSceneSvg(slug)` rasterised by sharp on the left, the topic name in IBM Plex Sans SemiBold on the right, and the domain line at the bottom, matching `og-default.png`.
  - **Import:** the script imports `../src/lib/topic-art.ts` and `../src/data/taxonomy.ts` through Node's type stripping (Global Constraints).
  - **`ArticleLayout`:** set `socialImage` to the hero JPEG when `heroImage` is set, and to `/og/${data.topics[0]}.png` otherwise.
- [ ] **Step 4: Run** `npm run og`, then check `public/og/` holds five PNGs. Open one in the browser pane and look at it.
- [ ] **Step 5: Run** `npx vitest run tests/unit/og-images.test.ts` and `npx playwright test tests/e2e/article.spec.ts`. Expected: PASS.
- [ ] **Step 6: Commit** `feat: a social preview image for each topic`.

### Milestone A: check, review and open PR A

- [ ] **Step 1: Run the full suite** with `npm test`, `npm run build` and `npm run test:e2e`. All must pass. Record the test counts in the ledger.
- [ ] **Step 2: Check it in the browser.** Run `npm run build` and `npm run preview`, then look at the home page, `/insights/`, `/topics/`, a topic page, a problem page and both real articles at 1280px and 375px. Screenshot them for the PR.
- [ ] **Step 3: Code review** (superpowers:requesting-code-review). A fresh reviewer subagent reads the branch diff against `main`, with the spec and this plan. Fix or log every finding in the ledger.
- [ ] **Step 4: Push and open PR A.** `git push -u origin images-across-the-site` (using gh's credential helper), then `gh pr create`. The PR body gets screenshots, the icon table and the site checks. Per project memory, it has no "say merge" tick box.
- [ ] **Step 5: Check CI.** CI runs the build, the tests, gitleaks, the preview deploy, the deployed checks and Lighthouse. Read the results, including Lighthouse's numbers for the home page and both articles, and fix anything that fails.
- [ ] **Step 6 (Nikita): Review the preview.** Look at the icons in particular, then say "merge". Claude merges with `gh pr merge`.

---

## PR B: the home page map

Branch: `home-map`, cut from `main` after PR A is merged.

### Task 6: Map engine: types, checks, layout and drawing

**Files:**
- Create: `src/lib/tech-map.ts`
- Test: `tests/unit/tech-map.test.ts`, with small test maps written inside the test file

**Interfaces:**
- Consumes: `TopicSlug`, `ProblemSlug`, `TOPIC_SLUGS`, `PROBLEM_SLUGS`, `PALETTE` (Task 1), `ICONS` and `TOPIC_ICONS` (Task 2). The core's icon is its topic's icon. `validateMap` reports a core that has no `topic`.
- Produces:
  - **Types:**
    - `Source { title: string; publisher: string; url: string }`
    - `MapTechnology { id: string; name: string; topic?: TopicSlug }`
    - `MapBenefit { id: string; name: string; sources: Source[] }`
    - `MapProblem { id: string; name: string; problem?: ProblemSlug; benefits: MapBenefit[] }`
    - `MapLink { technology: string; problem: string; sources: Source[] }`
    - `TechMap { core: string; technologies: MapTechnology[]; problems: MapProblem[]; links: MapLink[]; home: { technologies: string[]; problems: string[]; benefits: string[]; highlight?: [string, string, string] } }`. `core` is the id of a technology shown at the centre. `highlight` is `[technologyId, problemId, benefitId]`.
  - **Ring capacity:** `HOME_CAPACITY: { technologies: number; problems: number; benefits: number }`, measured so that labels never collide at the home map's size. Record the values as a `Ruling:`.
  - **Checks:** `validateMap(map: TechMap): string[]` returns one plain-English message per problem, each naming the item.
  - **Layout:** `layoutHomeMap(map: TechMap): { width: number; height: number; nodes: { id: string; kind: 'core' | 'technology' | 'problem' | 'benefit'; x: number; y: number; label: string }[] }`. Items sit on rings at even angles. Ring labels sit on a vertical axis where no item is.
  - **Drawing:** `homeMapSvg(map: TechMap): string` returns a complete `<svg role="img" aria-labelledby="…">` whose `<title>` and `<desc>` list every item shown.
  - Items are drawn as in mockup C:
    - the core is an ink disc with a signal ring, the database icon and its name
    - technologies are ink pills
    - problems are white rectangles
    - benefits are signal dots with a label
  - There's a small mono label on each ring, and the optional highlight is drawn in signal yellow.

- [ ] **Step 1: Write the failing tests:**
  - **A valid test map:** `validateMap` returns `[]`.
  - **Each broken map** returns a message containing the bad item's id:
    - a link to an unknown technology or problem
    - an unknown `topic` or `problem` slug
    - a link with `sources: []`
    - a benefit with `sources: []`
    - a source URL that isn't `https:`
    - a home list naming an unknown id
    - a home benefit whose problem isn't in the home problems
    - a duplicate id
    - a home ring over `HOME_CAPACITY`, with a message saying how many fit
    - a `highlight` that isn't a link plus one of that problem's benefits
  - **`layoutHomeMap`:**
    - places every home item exactly once
    - puts the core at the centre
    - gives every pair of label boxes on the same ring a gap of at least 4px (boxes estimated from the label length and font size)
  - **`homeMapSvg`:**
    - stays under 30,000 characters for a map at full `HOME_CAPACITY`
    - has `role="img"`, a `<title>` and a `<desc>`, with every home item's name in the `<desc>`
    - contains a ring label for each ring
- [ ] **Step 2: Run** `npx vitest run tests/unit/tech-map.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement `src/lib/tech-map.ts`.** Ring radii and angles follow mockup C, version 5. A ring with one item puts it at the top.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat: map engine: checks, ring layout and drawing`.

### Task 7: Research the map's content (research gate)

**Files:**
- Create: `docs/content/map/research.md`, `docs/content/map/fact-check.md`

- [ ] **Step 1: Research.** Use the deep-research skill, with research subagents, to answer: which problems does each technology credibly help with, and what benefits do credible public sources describe?
  - **Technologies:** the five site topics, plus candidates the evidence supports, such as edge computing and OT security.
  - **Problems:** the seven site problems, plus any the evidence raises.
  - **Source types:**
    - UK public bodies (DSIT, ONS, NCSC, Made Smarter, HVM Catapult, NPL)
    - standards and industry bodies (ISO, IEC, Make UK, techUK)
    - research organisations
    - peer-reviewed reviews
  - Not vendor marketing.
- [ ] **Step 2: Write `docs/content/map/research.md`,** in the style of an article's research brief:
  - what was searched
  - a table of each proposed link and benefit against its sources (title, publisher, link, and what it supports, paraphrased; quotes no longer than one sentence)
  - what was left out and why
  - a proposed home subset of about 12 to 15 items within `HOME_CAPACITY`, with an optional highlight path

  Every link and benefit needs at least one source and preferably two. Anything with none is dropped.
- [ ] **Step 3: Fact-check.** A fresh subagent that didn't do the research opens every source and checks that it supports the row citing it. Its report goes in `docs/content/map/fact-check.md`. Resolve every flag, or drop the row.
- [ ] **Step 4: Run** `npm run check:links -- docs/content/map/research.md`. Expected: no broken links.
- [ ] **Step 5: Commit** `docs: research for the map's content`, then push the branch.
- [ ] **Step 6 (Nikita): Read and approve.** Read the research note and fact-check report: open the sources and approve or cut rows, then approve the home subset. **Nothing in Task 8 starts before this.**

### Task 8: The map file and the home page map

**Files:**
- Create: `src/data/tech-map.ts`, `src/components/HomeMap.astro`
- Modify: `src/pages/index.astro`
- Test: `tests/unit/tech-map.test.ts` (the real file), `tests/e2e/pages.spec.ts` (home)

**Interfaces:**
- Consumes: `TechMap`, `validateMap` and `homeMapSvg` (Task 6), and the approved research (Task 7).
- Produces:
  - `TECH_MAP: TechMap` in `src/data/tech-map.ts`.
  - `HomeMap.astro` renders `<div class="home-map" data-home-map>`, which holds `homeMapSvg(TECH_MAP)` via `set:html`.
  - The build stops if `validateMap(TECH_MAP)` returns any message: `HomeMap.astro` throws an `Error` that joins them.

- [ ] **Step 1: Write the failing tests:**
  - **Unit:** `validateMap(TECH_MAP)` returns `[]`; every source URL in `TECH_MAP` appears in `docs/content/map/research.md`.
  - **e2e at 1280px:**
    - `[data-home-map]` is visible, beside the `h1` (its left edge is to the right of the `h1`'s right edge)
    - the SVG has an accessible name
    - axe passes
  - **e2e at 375px:** `[data-home-map]` is hidden, and the page doesn't scroll sideways.
- [ ] **Step 2: Run** `npx vitest run tests/unit/tech-map.test.ts` and `npx playwright test tests/e2e/pages.spec.ts`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement.**
  - Write `TECH_MAP` from the approved research only.
  - Add `HomeMap.astro`.
  - In `index.astro`, at `min-width: 56.25rem` the hero becomes two columns with the map on the right. Below that, `.home-map { display: none; }`.
- [ ] **Step 4: Run** the same commands. Expected: PASS. Record the map SVG's size in the ledger.
- [ ] **Step 5: Commit** `feat: the home page map, drawn from sourced map data`.

### Task 9: Docs

**Files:**
- Create: `docs/adr/0009-images-and-icons.md`
- Modify:
  - `docs/architecture/overview.md`
  - `docs/content/README.md`
  - `docs/content/article-template.md`
  - `docs/content/review-checklist.md`
  - `.claude/skills/write-article/SKILL.md`
  - `docs/superpowers/specs/2026-11-09-practically-digital-design.md`
- Test: `tests/unit/content-kit.test.ts`, if it pins the checklist wording

- [ ] **Step 1: Write ADR-0009** in the template's format. It covers the options considered (components at build time, generated files, hand-drawn), Lucide, the grid rule, the outside-image rules and the map's sourcing rule.
- [ ] **Step 2: Update the content docs.**
  - **`docs/content/README.md`:** add an "Outside images" section with the spec's rules: when to use one, which licences are accepted and which aren't, avoiding people and logos, credit in the caption, and the licence recorded in the brief.
  - **Article template:** add a comment pointing to that section.
  - **Review checklist:** change the image item to "Images licensed: diagrams are our own SVGs; any photo follows 'Outside images' in docs/content/README.md and is credited in its caption".
  - **Test:** if `content-kit.test.ts` pins the checklist text, update it in the same commit.
- [ ] **Step 3: Update the `/write-article` skill.** The hero is automatic, so drafts don't propose one. The isometric style is available for a diagram in the article when one suits it.
- [ ] **Step 4: Update `overview.md`.**
  - the new modules (`iso.ts`, `topic-art.ts`, `tech-map.ts`) and data (`icons.ts`, `visuals.ts`, `tech-map.ts`) in the folder table
  - `npm run og` now writing the topic images
  - remove "Images across the site" from the post-launch list
  - add "The interactive map in the Digital Lab ('Joining the dots'), designed separately; reuses `tech-map.ts`"
  - link ADR-0009
- [ ] **Step 5: Amend the main spec.** Add this line after the main spec's Non-goals: *(7 December 2026, Nikita: the first Digital Lab demo will be the interactive map, labelled conceptual, designed separately after the images work.)*
- [ ] **Step 6: Run** `npm test`. Expected: PASS.
- [ ] **Step 7: Commit** `docs: ADR-0009, image rules and the post-launch list`.

### Milestone B: check, review and open PR B

- [ ] **Step 1: Run the full suite** with `npm test`, `npm run build` and `npm run test:e2e`. All must pass.
- [ ] **Step 2: Check it in the browser.** Look at the home page at 1280px (the map is there and every label reads) and at 375px (no map). Screenshot both for the PR.
- [ ] **Step 3: Code review** (superpowers:requesting-code-review): a fresh reviewer reads the branch diff with the spec and this plan. Fix or log every finding.
- [ ] **Step 4: Push and open PR B.** Include screenshots, the research note link and the site checks.
- [ ] **Step 5: Check CI,** including Lighthouse for `/`.
- [ ] **Step 6 (Nikita): Review the preview,** then say "merge". Claude merges, then completes the ledger.
