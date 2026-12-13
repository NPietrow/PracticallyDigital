# Images across the site: execution ledger

The working record kept while [the images-across-the-site plan](2026-12-07-images-across-the-site.md) is built. Each `Ruling:` line is a decision taken during the build, with its reason and what it would cost if wrong; the `minor (deferred)` lines are review findings left for later.

---

Spec: docs/superpowers/specs/2026-12-07-images-across-the-site-design.md (reachable). Executor: executing-plans, inline. Branch for PR A (Tasks 1-5): images-across-the-site, plan committed at 05ddd10. Nikita approved the plan and asked for Task 1 on 13 December 2026.

## Pre-flight (shared interfaces)
- T1 → T3: `Grid`, `Tile`, `tileSvg`, `planeSvg`, `TILE_SHADES` consumed by `topic-art.ts` (hero and thumbnail scenes). Consistent: scenes build tiles in grid units. No conflict.
- T1 → T5: `iso.ts` imported by `scripts/make-og-image.mjs` under Node type stripping, so it must import nothing and use no TypeScript-only runtime syntax (enums, parameter properties). Task 1 says it imports nothing. No conflict.
- T1 → T6: `homeMapSvg` uses `PALETTE` (and the core's icon, from T2's `ICONS`). No conflict.
- T2 → T3/T4/T5/T8: `ICONS`, `TOPIC_ICONS`, `PROBLEM_ICONS`, `Icon.astro` consumed by scenes, term grids, listing pages, the og script and the map core. No conflict.
- T3 → T5: `topic-art.ts` reused for the social PNG. No conflict.

## Rulings and progress
- Task 1: Ruling: a paper tile's top face is `PALETTE.paper` with a thin ink outline (1.2px), and the icon is ink on paper tiles, stone on ink tiles — the brief names no paper top or icon colour; these are the mockup's values — cost if wrong: a colour change in one place.
- Task 1: Ruling: `tileSvg` also refuses size 0, and `planeSvg` refuses a non-whole or zero cell count, with the same "Tiles must sit on grid points" message — the brief only names off-grid i and size, but a zero or fractional floor breaks the same rule — cost if wrong: none.
- Task 1: Ruling: the icon is a nested `<svg viewBox="0 0 24 24">` carrying Lucide's stroke settings (no fill, stroke 2, round caps and joins), sized to 0.58 of the top face's side; `planeSvg` draws all cells + 1 lines each way, borders included — the brief leaves the markup to the builder — cost if wrong: none (look only; checked on the Task 3 preview).
- Task 1: extra tests beyond the brief's list: the palette's key set, the tile shades, the side faces' points, paper colours, the icon's centre, no icon group without an icon, the floor diamond and its line count. Mutation check: removing the grid check, or giving paper tiles the signal edge, each turns exactly its own test red. `node` imports `src/lib/iso.ts` directly (type stripping, for Task 5).
Task 1: complete (tests: npm test → 22 files, 234 tests passed)
