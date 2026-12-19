# ADR-0009: Images and icons

## Status

Accepted, 19 December 2026. It records how the design in [the images spec](../superpowers/specs/2026-12-07-images-across-the-site-design.md) (approved by Nikita, 7 December 2026) was built, and the changes agreed or ruled while building it. The build log, with every ruling, is [the plan's ledger](../superpowers/plans/2026-12-07-images-across-the-site-ledger.md).

## Context

At launch the site read plain: lots of white space and no pictures. Nikita wanted it to look professional and to show at a glance what it's about, technologies linked to real problems and what they bring. The constraints:

- £0 hosting, and the Lighthouse gate stays as it is (ADR-0005).
- WCAG 2.2 AA, and nothing that needs JavaScript.
- Every image licensed, with no AI-generated pictures (the main spec).
- No invented facts, which matters for a map that claims "this technology helps with this problem".

Terms used below:

- **SVG.** A picture described as text (lines, shapes, words), so it stays sharp at any size and can be written by code.
- **Isometric.** A way of drawing 3D objects with no vanishing point, so parallel edges stay parallel. Here a tile is a raised slab seen from above and to one side.
- **Build time.** When Astro turns the source files into the finished pages, before anything is uploaded. Anything drawn then costs the reader nothing to compute.

## Options considered

### How the pictures are made

**Components drawn at build time (chosen, Nikita, 7 December 2026).** One drawing module writes the tiles, the article heroes, the thumbnails and the home map as SVG straight into each page's HTML. The pictures can't fall out of step with the data, the drawing code is unit-tested, and the text uses the site's own fonts. Each page carries a few kilobytes of SVG instead of a cached file.

**Generated image files.** A script writes every picture as an SVG file and pages show them with `<img>`. Pages stay simple and the browser caches the files, but someone has to remember to re-run the script, and an SVG shown through `<img>` can't use the site's web fonts.

**Hand-drawn SVG files.** Consistency depends on care, which was the risk Nikita raised, and the map couldn't be redrawn from its data.

### Icons

**Lucide (chosen).** An open-source icon set drawn on one 24 × 24 grid with a 2px stroke, so icons from it look like one family. Only the icons used are copied into `src/data/icons.ts`, with the licence in `src/data/LICENSE-lucide.txt`; nothing loads in the browser. Lucide is under the ISC licence, and three of the icons used come from Feather, which Lucide grew out of, under the MIT licence. Both only ask that the notice travels with the copies, and the About page credits both. **Drawing our own** would take longer and look less consistent. **An icon font or an icon CDN** would add a download and a third party for twelve icons.

### Outside images

**Rules now, photos only when needed (chosen, Nikita, 7 December 2026).** Our own drawings cover heroes, thumbnails and diagrams. A photo is allowed only where it shows something a drawing can't, with set licences and a credit in the caption ([docs/content/README.md](../content/README.md), "Outside images"). **Stock photos for every article** would make the site look like every vendor site, and licences vary. **AI-generated pictures** go against the main spec.

## Decision

- **One visual system, drawn from one list.** `src/data/visuals.ts` gives every topic and problem its icon. `src/lib/iso.ts` draws isometric tiles in grid units, so a tile's corners always sit on grid points and it can't be placed off the grid (Nikita, 7 December 2026, after the mockups' tiles didn't line up). `src/lib/topic-art.ts` builds the hero and thumbnail art from them.
- **Every article gets a hero** from its main topic, unless it sets `heroImage`. The optional `heroText` replaces the topic name when an article's angle differs from its topic (Nikita, December 2026: the AI article uses "Practical AI for industry").
- **Cards show a thumbnail:** a close 3:2 crop of the topic tile (Nikita chose option G from the mockups). Topic and problem boxes show flat icons, and topic and problem pages show their tile or icon beside the heading.
- **One reading column** in articles: the gist, the hero, the text and ordinary figures share one width; only figures marked `size="wide"` go wider (Nikita, December 2026).
- **Social previews:** `npm run og` also writes one 1200 × 630 PNG per topic into `public/og/`, used by articles without their own hero image. A test fails if a topic has none. Nikita kept the floor-and-grid style after LinkedIn's compression softened it (15 December 2026).
- **The home page map** shows data foundations at the centre, then technologies, the problems they tackle and what you gain, on rings. Its content is `src/data/tech-map.ts`; the drawing is `src/lib/tech-map.ts`. It's static, with an accessible name and a description that lists everything on it.
- **The map's sourcing rule:** every link and benefit names at least one source, preferably two, from public bodies, research organisations, standards or industry bodies, or peer-reviewed reviews, never vendor marketing. The research is written up in [docs/content/map/research.md](../content/map/research.md), fact-checked by a separate subagent ([fact-check.md](../content/map/fact-check.md)) and approved by Nikita. A unit test fails if the map file cites a source that isn't in the research note.

## Consequences

- **The build checks the map file** and stops with a message naming the item when a link names something that doesn't exist, a slug isn't a real topic or problem, a link or benefit has no source, a name is too long for its ring, a ring holds more than it has room for, or two items would touch. Labels have fixed lengths: technologies one line of up to 16 characters, problems and benefits two lines of up to 14, the centre two lines of up to 11. So some site names need a shorter map name ("Industrial IoT" for "IoT and connectivity").
- **The home map holds at most 4 technologies, 4 problems and 7 benefits.** Tests prove every combination up to those numbers fits with the longest labels, and that one more on any ring breaks one. The first map uses 3, 4 and 6, plus one highlighted path.
- **Every line on the map is drawn,** so the map file holds only the research note's strong rows. Moderate rows and the runners-up (Cloud, "Untested changes") wait in the note for a fuller map.
- **The layout keeps lines clear of the items they don't join.** The engine picks the technologies' order; the map file sets the problems' order, and a test fails, naming the line and item, if a change makes a line run under another item.
- **Where the map shows** (a change from the spec's 900px, chosen by Nikita on 19 December 2026 after comparing screenshots at both widths): from 1100px (`68.75rem`) it sits beside the headline, drawn at about 90% of full size or more. Below that it isn't shown, because beside the headline at 900px it draws at 76%, with labels about 10px and the centre's name about 8px, and the headline squeezes into six short lines; the problem and technology boxes below the hero cover the same ground. (A version that put the map under the hero text between 900px and 1100px made the hero about 980px tall at 1024px, so it was dropped after review.)
- **Sizes:** a tile is about 5 KB of SVG, and the home map about 8 KB (the spec's budget is 30 KB).
- **To change the map:** research and fact-check the new row, get Nikita's approval, then add it to `src/data/tech-map.ts`. The Digital Lab's interactive map, designed separately, will reuse the same file and engine.

## Cost impact

£0. Everything is drawn at build time and served as part of the existing static pages. Lucide and Feather are free to use under their licences. The five topic preview PNGs add about 180 KB to the repository and the site, well inside the Free plan's 250 MB.
