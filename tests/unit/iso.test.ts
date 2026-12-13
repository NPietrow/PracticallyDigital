import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  PALETTE,
  TILE_SHADES,
  gridPoint,
  planeSvg,
  tileCorners,
  tileSvg,
  type Grid,
  type Tile,
} from '../../src/lib/iso';

const grid: Grid = { originX: 0, originY: 100, cell: 10 };
const ICON = '<path d="M3 3h18v18H3z"/>';

function tile(over: Partial<Tile> = {}): Tile {
  return { i: 4, j: 3, size: 3, height: 8, kind: 'ink', ...over };
}

/** The `points` of the polygon filled with the given colour. */
function polygonPoints(svg: string, fill: string): string {
  const match = svg.match(new RegExp(`<polygon points="([^"]+)" fill="${fill}"`));
  if (!match) throw new Error(`no polygon filled ${fill}`);
  return match[1];
}

const pts = (...ps: { x: number; y: number }[]) => ps.map((p) => `${p.x},${p.y}`).join(' ');

describe('PALETTE', () => {
  it('matches tokens.css', () => {
    const css = readFileSync('src/styles/tokens.css', 'utf8');
    for (const [key, value] of Object.entries(PALETTE)) {
      const name = `--${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
      const token = css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{3,8})\\s*;`));
      expect(token, `${name} in tokens.css`).not.toBeNull();
      expect(value.toLowerCase(), name).toBe(token![1].toLowerCase());
    }
  });

  it('holds the seven tokens the drawings use', () => {
    expect(Object.keys(PALETTE).sort()).toEqual(
      ['ink', 'inkSoft', 'muted', 'paper', 'signal', 'stone', 'stoneLine'].sort(),
    );
  });

  it('names the tile shades from the mockup', () => {
    expect(TILE_SHADES).toEqual({
      inkTop: '#2b3036',
      inkLeft: '#15181b',
      inkRight: '#0b0d0f',
      paperLeft: '#d5d5ce',
      paperRight: '#bdbdb5',
      plane: '#e4e4dd',
    });
  });
});

describe('gridPoint', () => {
  it('projects 2:1', () => {
    expect(gridPoint(grid, 0, 0)).toEqual({ x: 0, y: 100 });
    expect(gridPoint(grid, 1, 0)).toEqual({ x: 10, y: 95 });
    expect(gridPoint(grid, 0, 1)).toEqual({ x: 10, y: 105 });
  });
});

describe('tileCorners', () => {
  it('puts the corners on grid points', () => {
    expect(tileCorners(grid, tile())).toEqual({
      left: gridPoint(grid, 4, 3),
      top: gridPoint(grid, 7, 3),
      right: gridPoint(grid, 7, 6),
      bottom: gridPoint(grid, 4, 6),
    });
  });
});

describe('tileSvg', () => {
  it('refuses an off-grid tile', () => {
    expect(() => tileSvg(grid, tile({ i: 1.5 }))).toThrow('Tiles must sit on grid points');
    expect(() => tileSvg(grid, tile({ j: 0.5 }))).toThrow('Tiles must sit on grid points');
    expect(() => tileSvg(grid, tile({ size: 2.5 }))).toThrow('Tiles must sit on grid points');
    expect(() => tileSvg(grid, tile({ size: 0 }))).toThrow('Tiles must sit on grid points');
  });

  it('raises the footprint by its height for the top face', () => {
    const t = tile();
    const c = tileCorners(grid, t);
    const up = (p: { x: number; y: number }) => ({ x: p.x, y: p.y - t.height });
    expect(polygonPoints(tileSvg(grid, t), TILE_SHADES.inkTop)).toBe(
      pts(up(c.left), up(c.top), up(c.right), up(c.bottom)),
    );
  });

  it('draws the two side faces down to the footprint', () => {
    const t = tile();
    const c = tileCorners(grid, t);
    const up = (p: { x: number; y: number }) => ({ x: p.x, y: p.y - t.height });
    const svg = tileSvg(grid, t);
    expect(polygonPoints(svg, TILE_SHADES.inkLeft)).toBe(
      pts(up(c.left), up(c.bottom), c.bottom, c.left),
    );
    expect(polygonPoints(svg, TILE_SHADES.inkRight)).toBe(
      pts(up(c.bottom), up(c.right), c.right, c.bottom),
    );
  });

  it('gives a paper tile a white top and stone sides', () => {
    const svg = tileSvg(grid, tile({ kind: 'paper' }));
    expect(svg).toContain(`fill="${PALETTE.paper}"`);
    expect(svg).toContain(`fill="${TILE_SHADES.paperLeft}"`);
    expect(svg).toContain(`fill="${TILE_SHADES.paperRight}"`);
  });

  it('gives only ink tiles the signal edge', () => {
    expect(tileSvg(grid, tile({ kind: 'ink' }))).toContain(PALETTE.signal);
    expect(tileSvg(grid, tile({ kind: 'paper' }))).not.toContain(PALETTE.signal);
  });

  it('lays the icon flat on the top face', () => {
    const svg = tileSvg(grid, tile({ icon: ICON }));
    const group = svg.match(/<g transform="([^"]*)"[^>]*>(.*?)<\/g>/);
    expect(group).not.toBeNull();
    expect(group![1]).toContain('scale(1 0.5) rotate(45)');
    expect(group![2]).toContain(ICON);
  });

  it('centres the icon on the top face', () => {
    const t = tile({ icon: ICON });
    const c = tileCorners(grid, t);
    const cx = (c.left.x + c.right.x) / 2;
    const cy = (c.top.y + c.bottom.y) / 2 - t.height;
    expect(tileSvg(grid, t)).toContain(`translate(${cx} ${cy}) scale(1 0.5) rotate(45)`);
  });

  it('colours the icon through currentColor, so filled dots match the stroke', () => {
    const ink = tileSvg(grid, tile({ icon: ICON }));
    expect(ink).toContain(`color="${PALETTE.stone}" stroke="currentColor"`);
    const paper = tileSvg(grid, tile({ kind: 'paper', icon: ICON }));
    expect(paper).toContain(`color="${PALETTE.ink}" stroke="currentColor"`);
  });

  it('draws no icon group when there is no icon', () => {
    expect(tileSvg(grid, tile())).not.toContain('rotate(45)');
  });
});

describe('planeSvg', () => {
  it('draws the floor diamond from (0, 0) to (cells, cells)', () => {
    const svg = planeSvg(grid, 4);
    expect(polygonPoints(svg, TILE_SHADES.plane)).toBe(
      pts(gridPoint(grid, 0, 0), gridPoint(grid, 4, 0), gridPoint(grid, 4, 4), gridPoint(grid, 0, 4)),
    );
  });

  it('draws every grid line', () => {
    const lines = planeSvg(grid, 4).match(/<line /g) ?? [];
    expect(lines).toHaveLength(2 * (4 + 1));
  });

  it('refuses a plane that is not a whole number of cells', () => {
    expect(() => planeSvg(grid, 2.5)).toThrow('Tiles must sit on grid points');
  });
});
