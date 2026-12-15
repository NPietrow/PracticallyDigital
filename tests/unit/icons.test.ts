import { existsSync, readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import Icon from '../../src/components/Icon.astro';
import { ICONS } from '../../src/data/icons';
import { PROBLEM_ICONS, TOPIC_ICONS } from '../../src/data/visuals';
import { PROBLEM_SLUGS, TOPIC_SLUGS } from '../../src/data/taxonomy';

const ALLOWED = ['path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse'];

describe('topic and problem icons', () => {
  it.each(TOPIC_SLUGS)('topic %s has an icon that exists', (slug) => {
    const name = (TOPIC_ICONS as Record<string, string>)[slug];
    expect(name, `no icon for topic "${slug}" in TOPIC_ICONS`).toBeDefined();
    expect(ICONS, `topic "${slug}" uses "${name}", which isn't in ICONS`).toHaveProperty([name]);
  });

  it.each(PROBLEM_SLUGS)('problem %s has an icon that exists', (slug) => {
    const name = (PROBLEM_ICONS as Record<string, string>)[slug];
    expect(name, `no icon for problem "${slug}" in PROBLEM_ICONS`).toBeDefined();
    expect(ICONS, `problem "${slug}" uses "${name}", which isn't in ICONS`).toHaveProperty([name]);
  });

  it('maps no slug that is not in the taxonomy', () => {
    expect(Object.keys(TOPIC_ICONS).sort()).toEqual([...TOPIC_SLUGS].sort());
    expect(Object.keys(PROBLEM_ICONS).sort()).toEqual([...PROBLEM_SLUGS].sort());
  });
});

describe('ICONS', () => {
  it.each(Object.entries(ICONS))('%s uses only simple shapes', (_name, markup) => {
    const tags = [...markup.matchAll(/<([a-zA-Z][\w-]*)/g)].map((m) => m[1]);
    expect(tags.length).toBeGreaterThan(0);
    for (const tag of tags) expect(ALLOWED).toContain(tag);
  });

  it.each(Object.entries(ICONS))('%s takes its colour from the wrapper', (_name, markup) => {
    expect(markup).not.toMatch(/<script|style=|\sstroke[\w-]*=/i);
    // A fill may only follow the wrapper's colour (Lucide fills a few tiny dots).
    for (const fill of markup.matchAll(/\sfill="([^"]*)"/g)) expect(fill[1]).toBe('currentColor');
  });
});

describe('Lucide licence', () => {
  it('sits beside the icons and is ISC', () => {
    expect(existsSync('src/data/LICENSE-lucide.txt')).toBe(true);
    expect(readFileSync('src/data/LICENSE-lucide.txt', 'utf8')).toContain('ISC');
  });

  // Three of the icons come from Feather, so they are under Feather's MIT
  // licence too. The licence lists them by their old Lucide names.
  it('includes Feather’s MIT licence, which covers database, circle-help and triangle-alert', () => {
    const licence = readFileSync('src/data/LICENSE-lucide.txt', 'utf8');
    expect(licence).toContain('The MIT License (MIT) (for the icons listed above)');
    const feather = licence.split('derived from the Feather project:')[1].split('The MIT License')[0];
    for (const formerName of ['database', 'help-circle', 'alert-triangle']) {
      expect(feather.split(',').map((s) => s.trim())).toContain(formerName);
    }
  });
});

describe('Icon', () => {
  async function render(props: Record<string, unknown>): Promise<string> {
    const container = await AstroContainer.create();
    return container.renderToString(Icon, { props });
  }

  it('draws the named icon in a 24 × 24 stroke wrapper, hidden from screen readers', async () => {
    const html = await render({ name: 'database' });
    expect(html).toContain('viewBox="0 0 24 24"');
    expect(html).toContain('fill="none"');
    expect(html).toContain('stroke="currentColor"');
    expect(html).toContain('stroke-width="2"');
    expect(html).toContain('stroke-linecap="round"');
    expect(html).toContain('stroke-linejoin="round"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('focusable="false"');
    expect(html).toContain(ICONS.database);
  });

  it('names its icon in data-icon, so pages can be checked for the right one', async () => {
    expect(await render({ name: 'clock-alert' })).toContain('data-icon="clock-alert"');
  });

  it('is 24px by default and takes a size and a class', async () => {
    expect(await render({ name: 'zap' })).toMatch(/width="24" height="24"/);
    const html = await render({ name: 'zap', size: 40, class: 'term-icon' });
    expect(html).toMatch(/width="40" height="40"/);
    expect(html).toMatch(/class="term-icon"/);
  });
});
