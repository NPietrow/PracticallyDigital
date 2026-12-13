import { describe, expect, it } from 'vitest';
import { heroSceneSvg, thumbSceneSvg } from '../../src/lib/topic-art';
import { ICONS } from '../../src/data/icons';
import { TOPIC_ICONS } from '../../src/data/visuals';
import { TOPIC_SLUGS } from '../../src/data/taxonomy';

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

  it('the thumbnail is square', () => {
    const [, , w, h] = viewBox(thumbSceneSvg('cloud-and-infrastructure'));
    expect(w).toBe(h);
  });
});
