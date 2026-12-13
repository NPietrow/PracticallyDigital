import { describe, expect, it } from 'vitest';
import { heroSceneSvg, thumbSceneSvg } from '../../src/lib/topic-art';
import { ICONS } from '../../src/data/icons';
import { TOPIC_ICONS } from '../../src/data/visuals';
import { TOPIC_SLUGS } from '../../src/data/taxonomy';
import { TILE_SHADES } from '../../src/lib/iso';

const scenes = [
  ['hero', heroSceneSvg],
  ['thumbnail', thumbSceneSvg],
] as const;

describe.each(scenes)('%s scene', (_kind, scene) => {
  it.each(TOPIC_SLUGS)('%s shows its topic icon', (slug) => {
    expect(scene(slug)).toContain(ICONS[TOPIC_ICONS[slug]]);
  });

  it.each(TOPIC_SLUGS)('%s stays under 6,000 characters', (slug) => {
    expect(scene(slug).length).toBeLessThan(6000);
  });

  it.each(TOPIC_SLUGS)('%s has no text in the picture', (slug) => {
    expect(scene(slug)).not.toContain('<text');
  });

  it('is the same on every call', () => {
    expect(scene('digital-twins')).toBe(scene('digital-twins'));
  });

  it('is one whole, decorative svg that CSS sizes', () => {
    const svg = scene('data-foundations');
    expect(svg).toMatch(/^<svg [^>]*viewBox="[\d. -]+"/);
    expect(svg).toMatch(/<\/svg>$/);
    const open = svg.match(/^<svg [^>]*>/)![0];
    expect(open).not.toMatch(/\s(width|height)=/);
    expect(open).toContain('aria-hidden="true"');
    expect(open).toContain('focusable="false"');
  });
});

describe('scene shapes', () => {
  const viewBox = (svg: string) => svg.match(/viewBox="([^"]+)"/)![1].split(' ').map(Number);

  it('the hero is a wide banner', () => {
    const [, , w, h] = viewBox(heroSceneSvg('cloud-and-infrastructure'));
    expect(w / h).toBeGreaterThan(3);
  });

  // Framing G, chosen by Nikita on 13 December 2026: a 3:2 close crop.
  it('the thumbnail is a 3:2 landscape', () => {
    const [, , w, h] = viewBox(thumbSceneSvg('cloud-and-infrastructure'));
    expect(w / h).toBeCloseTo(1.5, 5);
  });

  it('the thumbnail is cropped close, so the tile fills most of its width but stays whole', () => {
    const svg = thumbSceneSvg('cloud-and-infrastructure');
    const [x, y, w, h] = viewBox(svg);
    // Every tile face (all polygons after the floor's) sits inside the picture.
    const faces = [...svg.matchAll(/<polygon points="([^"]+)" fill="(#[0-9a-f]+)"/g)]
      .filter((m) => m[2] !== TILE_SHADES.plane)
      .flatMap((m) => m[1].split(' ').map((pt) => pt.split(',').map(Number)));
    const xs = faces.map(([px]) => px);
    const ys = faces.map(([, py]) => py);
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(x);
    expect(Math.max(...xs)).toBeLessThanOrEqual(x + w);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(y);
    expect(Math.max(...ys)).toBeLessThanOrEqual(y + h);
    expect((Math.max(...xs) - Math.min(...xs)) / w).toBeGreaterThanOrEqual(0.7);
  });
});
