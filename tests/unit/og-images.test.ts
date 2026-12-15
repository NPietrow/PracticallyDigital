import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TOPIC_SLUGS } from '../../src/data/taxonomy';

// Each topic's social preview (spec: "Social previews"). The PNGs are made by
// `npm run og` and committed; the build never makes them, so a new topic with
// no PNG must fail here.
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe('topic social preview images', () => {
  it.each(TOPIC_SLUGS)('%s has a 1200 × 630 PNG', (slug) => {
    const path = `public/og/${slug}.png`;
    expect(existsSync(path), `${path} is missing: run npm run og`).toBe(true);
    const png = readFileSync(path);
    expect(png.subarray(0, 8).equals(PNG_SIGNATURE), `${path} is not a PNG: run npm run og`).toBe(true);
    // The IHDR chunk comes first: width and height are at bytes 16 and 20.
    expect(png.subarray(12, 16).toString('ascii')).toBe('IHDR');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)], `${path} size: run npm run og`).toEqual([1200, 630]);
  });

  it.each(TOPIC_SLUGS)('%s stays small enough to share quickly', (slug) => {
    const path = `public/og/${slug}.png`;
    if (!existsSync(path)) return; // reported by the test above
    expect(readFileSync(path).length).toBeLessThan(300_000);
  });
});
