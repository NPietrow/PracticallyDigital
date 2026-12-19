# Images across the site: design

*Brainstormed with Nikita on 7 December 2026, with mockups in the visual companion. This is the source document for the implementation plan. It adds to the [main design spec](2026-11-09-practically-digital-design.md) and changes none of its decisions, apart from the one amendment listed at the end.*

## Why

On launch day (7 December 2026) Nikita said the site "reads very plain", with "a lot of white space". The article bodies aren't the problem: Data foundations has 4 of our own SVG diagrams and Practical AI for industry has 12. The bare parts are everything around them:

- the home page: a headline, then text-only boxes
- the Insights list: rows of text
- the topic and problem pages
- the top of each article, where tags and the gist come straight after the title

The images should make the site look professional and high quality, and show what it's about at a glance: technologies linked to real problems and their impact. They must not cost money, slow the site down or break the rule that every image is licensed.

## Goals

1. A picture beside the home page headline that shows what the site does.
2. A picture at the top of every article, with no extra work per article.
3. A small picture beside each article in the Insights list and in the topic and problem listings.
4. Icons on the topic and problem boxes (home page and Topics page) and beside the heading of each topic and problem page.
5. One visual style across all of these, guaranteed by the code rather than by care.
6. Clear rules for the occasional outside image: when to use one, which licences, how to credit it.

## Non-goals

- **The interactive map ("Joining the dots") in the Digital Lab.** It's a separate piece of work with its own design and plan, done after this one. It will reuse this design's map file and drawing code. The home page button that opens it comes with that work, not this one.
- **Pictures drawn for a particular article.** We tried two for the AI article (its four kinds of AI as rising steps, and a technology-to-impact chain). Nikita found them too busy. An article can still set its own `heroImage`, which the schema already supports, but nothing in this work plans for it.
- **Photos, as part of this build.** The rules for using them are in scope; no photo is added.
- **A map on phones.** The home page map is desktop-only (see below).

## Anti-goals (failure even if it works)

- Pictures that look like stock clip art, or that look different from each other because they were made separately.
- An image with no licence or source we can name.
- A Lighthouse failure, or a home page that feels heavier on a phone.
- Numbers or claims inside pictures. Benefits on the map are plain wording ("Fewer stoppages"), never figures.

## Constraints

- **£0 hosting.** Everything is static files in the repo, served by Azure Static Web Apps Free (250 MB storage, 100 GB a month, no overage billing; [ADR-0004](../../adr/0004-hosting-on-azure-static-web-apps.md)).
- **Lighthouse gate, unchanged:** mobile preset, performance at least 0.9, accessibility 1.0, best practices at least 0.95, SEO at least 0.9, on the eight pages in `lighthouserc.cjs`, including the home page, both articles and `/topics/`.
- **Accessibility:** WCAG 2.2 AA, checked by axe in the end-to-end tests and on every deployed preview.
- **Works without JavaScript.** Nothing in this design needs JavaScript.
- **Public repo, no secrets.** Not affected.
- **British English**, and no invented facts. The map's wording is Nikita's to approve.

## Approaches considered

| | Approach | Trade-offs |
|---|---|---|
| **Chosen** | **Components drawn at build time.** One drawing module produces the isometric tiles and the rings map as SVG. Pages put that SVG straight into their HTML when the site is built. | Can't fall out of step with the data; the drawing code can be unit-tested; text uses the site's own fonts. Each page carries a few kilobytes of SVG in its HTML instead of a cached file. |
| Rejected | **Generated image files.** A script writes every tile and the map as SVG files into the repo; pages show them with `<img>`. | Simple pages and browser caching, but someone has to remember to re-run the script. An SVG shown through `<img>` can't use the site's web fonts. The Lab map will need SVG inside the page for hover anyway. |
| Rejected | **Hand-drawn SVG files.** | Consistency depends on care, which is the risk Nikita raised, and it goes against drawing the map automatically from its file. |

Nikita chose the first on 7 December 2026.

## Decisions

### One visual system

- **Isometric tiles.** A tile is a raised slab drawn in a 2:1 isometric projection: a top face, a left face and a right face, using the "Stone and signal" colours from `src/styles/tokens.css`. A technology tile is ink with a signal-yellow edge along its two back top edges, and its icon lies on the top face in the stone colour. **Tiles sit on the grid.** Wherever a tile stands on an isometric grid (heroes, thumbnails, topic pages), its footprint covers a whole number of grid cells (for example 3 × 3), and its corners sit exactly on grid points. The drawing module works in grid units, not pixels, so a tile can't be placed off the grid (Nikita, 7 December 2026, after the mockups' tiles didn't line up). Mockup B's raised-disc board is set aside for architecture diagrams in future articles; it isn't used here.
- **Flat icons.** Where an icon appears at small sizes (topic and problem boxes, listing headings), it's drawn flat, in ink, without the tile.
- **One source of truth.** A single list gives every topic and every problem its icon. Every tile, icon and social preview image is drawn from that list and one drawing module. Changing the drawing once changes it everywhere.

### Icons

- **Lucide** ([lucide.dev](https://lucide.dev)) is the icon source. Only the icons we use are copied into the repo as SVG files, with Lucide's licence notice beside them. That's one per topic and problem (12 today) plus the map's centre icon. The map's other items and the benefits have no icons. Nothing is loaded in the browser.
- The licence is ISC (permissive, like MIT). Its condition is that the copyright and permission notice goes with copies. We keep the notice in the repo and add a one-line credit to the About page. **The builder confirms the exact licence text before relying on it.**
- **Where Lucide has nothing suitable** (a digital twin, perhaps), we draw our own icon to Lucide's rules: 24 × 24 grid, 2px stroke, round caps and joins, no fill. Check Lucide's near-misses first.
- The mockup icons were drawn by hand in Lucide's style and aren't carried forward.

### Article hero (every article)

- Every article gets a hero automatically, drawn from its **main topic** (the first in `topics`): the topic's isometric tile on the left, and on the right a small "Topic" label above the topic name. This was mockup A.
- The topic name is real HTML text in IBM Plex, not text inside the SVG. The tile is decorative (`aria-hidden`), because the name next to it says the same thing.
- It sits where the hero sits today: at the top of the article body, after the gist, beside the contents pane on wide screens.
- If an article sets `heroImage`, that is used instead, exactly as now. Nothing in the schema changes.
- On phones the hero must stay short. A tile and name side by side, much shorter than the desktop banner, is fine.

### Insights list and listings

- Every article card (Insights, topic pages, problem pages and the home page's latest articles) shows its main topic's tile as a small thumbnail.
- The thumbnail is decorative (`aria-hidden`), because the card already says the topic in text. It must not break the card's existing behaviour, where the whole card is one link.

### Topic and problem boxes and pages

- Each box in the topic and problem grids (`TermGrid`, on the home page and `/topics/`) gets its flat icon.
- Each topic page and problem page shows its tile (topic) or flat icon (problem) beside its heading.

### Home page map

- **Style C, the rings:** data foundations at the centre, technologies on the first ring, problems on the second and benefits on the outer ring, with a small label on each ring (for example "Technologies", "Problems they tackle", "What you gain"). Ring labels sit where no item does.
- **Items are drawn as in the approved mockup C** (*Claude's call, following the mockup Nikita chose*):
  - the centre is an ink disc with a signal-yellow ring, the database icon and the words "Data foundations"
  - technologies are ink pills with their name
  - problems are white rectangles with their name
  - benefits are signal-yellow dots with a label beside them

  Only the centre carries an icon, so map items need no icons and the map file has no icon field. Icons on every item would make the map busier than the level Nikita approved.
- **Smaller than the full map:** roughly 12 to 15 items, about as busy as the first mockup. Which items appear is set in the map file.
- **Static.** No hover and no links. The problem and technology boxes just below the hero are the way in.
- **Beside the headline on wide screens.** The hero becomes two columns at the site's wide breakpoint (900px, `56.25rem`), with the map on the right.
  *(19 December 2026, Nikita, after comparing screenshots: two columns from 1100px, `68.75rem`, with the map hidden below that. Beside the headline at 900px the map draws at 76%, labels about 10px and the centre's name about 8px. See [ADR-0009](../../adr/0009-images-and-icons.md).)*
- **Not shown on narrower screens.** The headline stands alone, as it does today. Phone readers lose nothing they need, because the problem and technology boxes cover the same ground.
- **Text alternative.** It has an accessible name and description that list what it shows, so a screen reader user gets the same content.
- **Optional highlight.** It may carry one highlighted path in signal yellow, if the map file names one (in the mockup: IoT → Unplanned downtime → Fewer stoppages).

### The map file

- One hand-maintained data file holds the map's content:
  - technologies, which can go beyond the five site topics (for example Edge computing or OT security)
  - problems, which can go beyond the seven site problems
  - the benefits that hang off each problem
  - the links between technologies and problems
  - which items the home version shows
  - optionally, one highlighted path
- Where an item matches a site topic or problem, it names that slug. The Lab map will use this to link to pages.
- **Nikita owns the content.** He asks Claude to change it, and the build re-spaces the rings by itself.
- **The build checks the file.** It fails with a clear message if:
  - a link names an item that doesn't exist
  - a slug isn't a real topic or problem
  - a ring holds more items than it has room for
- **Every link and benefit is sourced** (Nikita, 7 December 2026: "like everything else on the website, it needs to be backed by sources"):
  - Each technology–problem link and each benefit names at least one source, and preferably more than one, that says this technology helps with this problem or brings this benefit.
  - Sources follow the same rules as article sources: credible, public, and opened and checked. That means public bodies, research organisations, standards and industry bodies, not vendor marketing.
  - The sources live in the map file next to the item they support, and the build fails if a link or benefit has none.
  - The research is written up in a research note at `docs/content/map/research.md`, in the style of an article's research brief: what was searched, what was found and what was left out. A separate subagent fact-checks it, as it does for articles.
- The first content is Claude's draft, made from that research rather than from the mockups. Nikita approves the research note and the map content in the PR. Benefit wording stays plain, with no figures. An item the research can't support doesn't go on the map.

### Social previews

- An article without its own `heroImage` uses a preview image for its main topic: a 1200 × 630 PNG in the house style, showing the topic tile and the site name. It doesn't use `og-default.png`.
- These PNGs are made the way `og-default.png` is made today. The existing `npm run og` script is extended to write one per topic, and the files are committed. The build never runs this script.
- A test fails if any topic has no preview PNG, so a new topic can't ship without one.
- Articles with their own `heroImage` keep today's behaviour: a 1200px JPEG made from the hero.

### Outside images (rules for later use)

Agreed with Nikita on 7 December 2026:

- **When:** only where a real photo shows something a drawing can't. Never as a hero or thumbnail. Usually no more than one per article.
- **Accepted licences:** public domain or CC0, the Unsplash and Pexels licences, CC BY, and CC BY-SA. A cropped or annotated CC BY-SA image must be shared under CC BY-SA.
- **Not accepted:**
  - non-commercial (NC): the site has a route to consulting enquiries
  - no-derivatives (ND)
  - "editorial use only"
  - anything without a clear licence
  - AI-generated pictures, in line with the main spec's preference
- **Avoid** identifiable people and prominent brand logos, even when the licence allows them.
- **Credit** goes in the figure caption, for example "Photo: name, CC BY 4.0, via Wikimedia Commons", with links. Credit Unsplash and Pexels photos too, even though they don't require it. Each image's licence and source link also go in the article's research brief.
- These rules go into the content docs (`docs/content/README.md` and the article template), and the review checklist's image item points to them.
- **Not loaded until needed:** an image further down the page loads only when the reader reaches it. Astro already converts photos to WebP at several widths.

### Performance budget

- **Our SVGs:** a tile is about 5 KB, and the home map's SVG is under 30 KB. The builder confirms these numbers and records them in the plan's ledger.
- **Thumbnails:** drawn small, so a page with many cards doesn't grow much.
- **No layout shift:** every picture has a fixed shape before it draws.
- **No new runtime JavaScript and no new runtime dependencies.**

## Docs and housekeeping

- A new ADR records the image approach: components drawn at build time, Lucide, the outside-image rules, and the alternatives considered.
- `docs/architecture/overview.md`:
  - describe the new modules and the map file
  - remove "Images across the site" from the post-launch list
  - add "The interactive map in the Digital Lab ('Joining the dots')" as its own post-launch item
- The `/write-article` skill: say that the hero is automatic, and that the isometric style is available for diagrams inside an article when one suits it.
- The main spec gets the one amendment below.

## Amendment to the main spec

The main spec lists "interactive Digital Lab demos" among the MVP non-goals. On 7 December 2026, Nikita decided that the first Lab demo will be the interactive map ("Joining the dots"). It's labelled **conceptual** under the Lab's live, simulated or conceptual convention, and designed separately after this work. The amendment line goes in the main spec's Non-goals section, in the same style as the earlier amendments.

## Left to the builder

- The exact tile proportions, sizes and the hero's phone layout, within the rules above.
- Which Lucide icon each topic and problem uses. Show Nikita the set in the PR preview.
- The format of the map file (a typed TypeScript data file fits the project, and Nikita doesn't edit it himself), and the ring capacity numbers.
- Component and module names, and file layout.
- Whether the thumbnail is a small version of the hero tile or a simplified one. It must read as the same object.
- Test split, following the project's habits: unit tests for the drawing and the map-file checks; end-to-end checks that the hero, thumbnails and icons appear, that the map shows at desktop width and is hidden at 375px, and that axe passes.

## Mockups

The mockups from the session are in the git-ignored `.superpowers/brainstorm/` folder of the worktree the design was done in. They aren't committed. The ones that matter:

- `home-hero-network.html` shows style C, first version: the home map's busyness level.
- `article-heroes.html` shows hero A, the thumbnails and the icons on the boxes.
