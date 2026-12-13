/*
  Isometric drawing on a grid (spec: "One visual system").

  Everything is drawn in grid units, not pixels: a tile's footprint covers a
  whole number of cells and its corners sit on grid points, so a 3 × 3 tile
  lines up with the floor grid under it. The output is SVG markup as a string,
  put into the page at build time; nothing here runs in the browser.

  This module imports nothing, so `scripts/make-og-image.mjs` can load it
  through Node's type stripping.
*/

/** The "Stone and signal" colours the drawings use. Checked against tokens.css by tests. */
export const PALETTE = {
  stone: '#ecece7',
  stoneLine: '#d5d5ce',
  paper: '#ffffff',
  ink: '#1b1f23',
  inkSoft: '#3c413b',
  muted: '#62675f',
  signal: '#f2b705',
} as const;

/** Face shades for the tiles and the floor, from the approved mockup. */
export const TILE_SHADES = {
  inkTop: '#2b3036',
  inkLeft: '#15181b',
  inkRight: '#0b0d0f',
  paperLeft: '#d5d5ce',
  paperRight: '#bdbdb5',
  plane: '#e4e4dd',
} as const;

export interface Pt {
  x: number;
  y: number;
}

/** Where grid point (0, 0) sits, and the width of one cell's step in pixels. */
export interface Grid {
  originX: number;
  originY: number;
  cell: number;
}

/**
 * A box standing on the grid. Its footprint covers cells i..i+size and
 * j..j+size; `height` is in pixels; `icon` is the inner markup of a 24 × 24
 * Lucide-style icon, drawn lying flat on the top face.
 */
export interface Tile {
  i: number;
  j: number;
  size: number;
  height: number;
  kind: 'ink' | 'paper';
  icon?: string;
}

const OFF_GRID = 'Tiles must sit on grid points';

/** Rounds to two decimals, so the markup stays short. */
const r = (n: number): number => Math.round(n * 100) / 100;
const p = (pt: Pt): string => `${r(pt.x)},${r(pt.y)}`;
const raise = (pt: Pt, h: number): Pt => ({ x: pt.x, y: pt.y - h });

/** Grid point (i, j) in a 2:1 isometric projection. */
export function gridPoint(grid: Grid, i: number, j: number): Pt {
  return {
    x: grid.originX + (i + j) * grid.cell,
    y: grid.originY + ((j - i) * grid.cell) / 2,
  };
}

/** The footprint's four corners, each on a grid point. */
export function tileCorners(grid: Grid, tile: Tile): { left: Pt; top: Pt; right: Pt; bottom: Pt } {
  const { i, j, size } = tile;
  return {
    left: gridPoint(grid, i, j),
    top: gridPoint(grid, i + size, j),
    right: gridPoint(grid, i + size, j + size),
    bottom: gridPoint(grid, i, j + size),
  };
}

function assertOnGrid(...values: number[]): void {
  if (!values.every(Number.isInteger)) throw new Error(OFF_GRID);
}

/** One tile: two side faces, the top face, the signal edge on ink tiles, and the icon. */
export function tileSvg(grid: Grid, tile: Tile): string {
  assertOnGrid(tile.i, tile.j, tile.size);
  if (tile.size < 1) throw new Error(OFF_GRID);

  const { left, top, right, bottom } = tileCorners(grid, tile);
  const h = tile.height;
  const ink = tile.kind === 'ink';
  const shade = ink
    ? { top: TILE_SHADES.inkTop, left: TILE_SHADES.inkLeft, right: TILE_SHADES.inkRight }
    : { top: PALETTE.paper, left: TILE_SHADES.paperLeft, right: TILE_SHADES.paperRight };
  const [tl, tt, tr, tb] = [left, top, right, bottom].map((pt) => raise(pt, h));

  let svg = `<polygon points="${p(tl)} ${p(tb)} ${p(bottom)} ${p(left)}" fill="${shade.left}"/>`;
  svg += `<polygon points="${p(tb)} ${p(tr)} ${p(right)} ${p(bottom)}" fill="${shade.right}"/>`;
  svg += `<polygon points="${p(tl)} ${p(tt)} ${p(tr)} ${p(tb)}" fill="${shade.top}"`;
  svg += ink ? '/>' : ` stroke="${PALETTE.ink}" stroke-width="1.2"/>`;

  // Half the top face's width; the face's side, once flattened, is that times √2.
  const half = (right.x - left.x) / 2;
  if (ink) {
    const edge = r(Math.max(2, half / 30));
    svg += `<polyline points="${p(tl)} ${p(tt)} ${p(tr)}" fill="none" stroke="${PALETTE.signal}" stroke-width="${edge}"/>`;
  }

  if (tile.icon) {
    const cx = r((left.x + right.x) / 2);
    const cy = r((top.y + bottom.y) / 2 - h);
    const size = r(half * Math.SQRT2 * 0.58);
    const colour = ink ? PALETTE.stone : PALETTE.ink;
    svg += `<g transform="translate(${cx} ${cy}) scale(1 0.5) rotate(45)">`;
    svg += `<svg x="${r(-size / 2)}" y="${r(-size / 2)}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" color="${colour}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${tile.icon}</svg>`;
    svg += '</g>';
  }
  return svg;
}

/** The floor: a diamond from grid point (0, 0) to (cells, cells), with every grid line. */
export function planeSvg(grid: Grid, cells: number): string {
  assertOnGrid(cells);
  if (cells < 1) throw new Error(OFF_GRID);

  const corners = [
    gridPoint(grid, 0, 0),
    gridPoint(grid, cells, 0),
    gridPoint(grid, cells, cells),
    gridPoint(grid, 0, cells),
  ];
  let svg = `<polygon points="${corners.map(p).join(' ')}" fill="${TILE_SHADES.plane}"/>`;
  svg += `<g stroke="${PALETTE.stoneLine}" stroke-width="1">`;
  for (let k = 0; k <= cells; k++) {
    const a = gridPoint(grid, k, 0);
    const b = gridPoint(grid, k, cells);
    const c = gridPoint(grid, 0, k);
    const d = gridPoint(grid, cells, k);
    svg += `<line x1="${r(a.x)}" y1="${r(a.y)}" x2="${r(b.x)}" y2="${r(b.y)}"/>`;
    svg += `<line x1="${r(c.x)}" y1="${r(c.y)}" x2="${r(d.x)}" y2="${r(d.y)}"/>`;
  }
  return svg + '</g>';
}
