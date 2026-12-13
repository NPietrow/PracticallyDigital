/*
  The topic pictures (spec: "Article hero" and "Insights list and listings"):
  the topic's tile, 3 × 3 cells, standing on a floor grid. No text inside the
  picture: the topic name beside it is HTML. Both are decorative, so they are
  hidden from screen readers, and carry no width or height: CSS sizes them.

  The geometry is the approved mockup A, in grid units:
  - hero: a 1200 × 340 banner, 10-cell floor, cell 52, tile at (4, 3), 52 high
  - thumbnail: a 6-cell floor, cell 10, tile at (2, 1), 16 high, cropped close
    to a 3:2 frame around the tile (framing G, chosen 13 December 2026), so
    the icon is readable at card size

  Imports carry .ts so scripts/make-og-image.mjs can load this through Node.
*/
import { planeSvg, tileSvg, type Grid } from './iso.ts';
import { ICONS } from '../data/icons.ts';
import { TOPIC_ICONS } from '../data/visuals.ts';
import type { TopicSlug } from '../data/taxonomy.ts';

interface Scene {
  /** The part of the drawing shown: x, y, width, height. */
  viewBox: [number, number, number, number];
  grid: Grid;
  cells: number;
  tile: { i: number; j: number; height: number };
}

export const HERO_SCENE: Scene = {
  viewBox: [0, 0, 1200, 340],
  grid: { originX: -120, originY: 230, cell: 52 },
  cells: 10,
  tile: { i: 4, j: 3, height: 52 },
};

export const THUMB_SCENE: Scene = {
  viewBox: [18, 38, 84, 56],
  grid: { originX: 0, originY: 78, cell: 10 },
  cells: 6,
  tile: { i: 2, j: 1, height: 16 },
};

function sceneSvg(scene: Scene, topic: TopicSlug, aspect: string): string {
  const icon = ICONS[TOPIC_ICONS[topic]];
  const floor = planeSvg(scene.grid, scene.cells);
  const tile = tileSvg(scene.grid, { ...scene.tile, size: 3, kind: 'ink', icon });
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${scene.viewBox.join(' ')}" ` +
    `preserveAspectRatio="${aspect}" aria-hidden="true" focusable="false">${floor}${tile}</svg>`
  );
}

/**
 * The wide banner at the top of an article. The tile sits in the left half;
 * the page puts the topic name over the right-hand part. Sliced from the left,
 * so a box of a different shape crops the right edge, never the tile.
 */
export function heroSceneSvg(topic: TopicSlug): string {
  return sceneSvg(HERO_SCENE, topic, 'xMinYMid slice');
}

/** The small 3:2 picture on article cards, and the phone version of the hero. */
export function thumbSceneSvg(topic: TopicSlug): string {
  return sceneSvg(THUMB_SCENE, topic, 'xMidYMid meet');
}
