import { test, expect } from '@playwright/test';
import { expectNoA11yViolations } from './helpers/axe';
import { AUTHOR } from '../../src/data/author';

const PAGES = ['/', '/digital-lab/', '/about/', '/no-such-page/'];

test.describe('homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('has the hero, problems, topics and latest sections in that order', async ({ page }) => {
    const sections = page.locator('[data-home-section]');
    const order = await sections.evaluateAll((els) => els.map((e) => e.getAttribute('data-home-section')));
    expect(order).toEqual(['hero', 'problems', 'topics', 'latest']);
    await expect(page.locator('main h2')).toHaveText([
      'Start with a problem',
      'Explore a technology',
      'Latest insights',
    ]);
  });

  // Nikita, 6 December 2026: the hero is the label, headline and lede only.
  // The data-first stance lives in the articles themselves.
  test('hero has the headline and lede, and no stance line', async ({ page }) => {
    const hero = page.locator('[data-home-section="hero"]');
    await expect(hero.locator('h1')).toHaveCount(1);
    await expect(hero.locator('p')).toHaveCount(2);
    await expect(hero).not.toContainText(/data you can.t trust/i);
  });

  for (const [section, base, count] of [
    ['problems', '/problems/', 7],
    ['topics', '/topics/', 5],
  ] as const) {
    test(`${section} section has ${count} links that all load`, async ({ page }) => {
      const links = page.locator(`[data-home-section="${section}"] a`);
      await expect(links).toHaveCount(count);
      const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
      for (const href of hrefs) {
        expect(href.startsWith(base), href).toBe(true);
        const res = await page.request.get(href);
        expect(res.status(), href).toBe(200);
      }
    });
  }

  test('latest section shows the three newest articles', async ({ page }) => {
    const titles = page.locator('[data-home-section="latest"] [data-card-title]');
    await expect(titles).toHaveCount(3);
    await expect(titles.first()).toHaveText('Fixture alpha on data quality for test runs');
  });
});

// The map of technologies, problems and gains: beside the headline on wide
// screens, left out on phones (the problem and topic grids below cover it).
test.describe('home page map', () => {
  test('sits beside the headline on a wide screen, with an accessible name', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'wide-screen check');
    await page.goto('/');
    const map = page.locator('[data-home-map]');
    await expect(map).toBeVisible();
    const mapBox = (await map.boundingBox())!;
    const h1Box = (await page.locator('h1').boundingBox())!;
    expect(mapBox.x).toBeGreaterThanOrEqual(h1Box.x + h1Box.width);
    await expect(map.locator(':scope > svg')).toHaveAccessibleName(/^How data foundations/);
    await expectNoA11yViolations(page);
    // The size rule is for the map itself; the icon inside it keeps its own size.
    const iconWidth = await map.locator(':scope > svg svg').evaluate((el) => getComputedStyle(el).width);
    expect(iconWidth).not.toBe('100%');
  });

  // Below 68.75rem (1100px) the map would shrink too far beside the headline,
  // so the headline stands alone (ruling, 19 December 2026; spec said 900px).
  test('is hidden below 1100px, where it would be too small to read', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'wide-screen check');
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/');
    await expect(page.locator('[data-home-map]')).toHaveCount(1);
    await expect(page.locator('[data-home-map]')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1024);
  });

  test('is hidden on a phone, with no sideways scroll', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'phone-width check');
    await page.goto('/');
    await expect(page.locator('[data-home-map]')).toHaveCount(1); // in the page, just not shown
    await expect(page.locator('[data-home-map]')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  });
});

test.describe('Digital Lab', () => {
  test('defines the live, simulated and conceptual labels', async ({ page }) => {
    await page.goto('/digital-lab/');
    await expect(page.locator('h1')).toHaveText('Digital Lab');
    await expect(page.locator('dl dt')).toHaveText(['Live', 'Simulated', 'Conceptual']);
    await expect(page.locator('dl dd')).toHaveCount(3);
  });
});

test.describe('About', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/about/');
  });

  test('names the author', async ({ page }) => {
    await expect(page.locator('main')).toContainText('Nikita Pietrow');
  });

  test('says drafts are AI-assisted and edited by the author', async ({ page }) => {
    await expect(page.locator('[data-editorial]')).toContainText(/AI/);
    await expect(page.locator('[data-editorial]')).toContainText(/Nikita/);
  });

  test('points readers to the research and fact-checks behind each guide', async ({ page }) => {
    const editorial = page.locator('[data-editorial]');
    await expect(editorial.locator('li')).toHaveCount(4);
    await expect(
      editorial.locator('a[href^="https://github.com/NPietrow/PracticallyDigital/"]'),
    ).toHaveCount(1);
  });

  test('credits Lucide for the icons, linking its licence', async ({ page }) => {
    const editorial = page.locator('[data-editorial]');
    await expect(editorial).toContainText(
      'Icons are from Lucide (ISC licence); three of them come from Feather (MIT licence).',
    );
    await expect(editorial.locator('a[href="https://lucide.dev/license"]')).toHaveCount(1);
  });

  test('keeps the spaces around links and values in its copy', async ({ page }) => {
    const text = (await page.locator('main').textContent())!.replace(/\s+/g, ' ');
    expect(text).toContain('and it times how fast pages load');
    expect(text).toMatch(/last checked \d{1,2} [A-Z][a-z]+ \d{4}\./);
    expect(text).toMatch(/covered\? (Email|Message)/);
  });

  test('"Ask a question" offers LinkedIn, and email only when one is set', async ({ page }) => {
    const ask = page.locator('[data-ask]');
    await expect(ask.locator('a[href^="mailto:"]')).toHaveCount(AUTHOR.email ? 1 : 0);
    await expect(ask.getByRole('link', { name: /LinkedIn/ })).toHaveCount(1);
  });

  test("has a privacy note: no cookies, linking to Cloudflare's own page", async ({ page }) => {
    const privacy = page.locator('[data-privacy]');
    await expect(privacy.getByRole('heading', { name: 'Privacy' })).toHaveCount(1);
    await expect(privacy).toContainText(/no cookies/i);
    const hrefs = await privacy.locator('a').evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''));
    expect(hrefs.some((h) => /^https:\/\/([a-z0-9-]+\.)*cloudflare\.com\//.test(h)), hrefs.join(', ')).toBe(true);
  });
});

test.describe('404 page', () => {
  test('an unknown URL returns 404 with links home and to Insights', async ({ page }) => {
    const res = await page.goto('/no-such-page/');
    expect(res?.status()).toBe(404);
    await expect(page.locator('h1')).toHaveText('Page not found');
    const main = page.locator('main');
    await expect(main.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    await expect(main.getByRole('link', { name: 'Insights' })).toHaveAttribute('href', '/insights/');
  });
});

for (const path of PAGES) {
  test(`${path} has no axe violations`, async ({ page }) => {
    await page.goto(path);
    await expectNoA11yViolations(page);
  });
}

// Astro drops the space where a line break sits between text and a link, so
// "and it\n<a>times</a>" renders as "ittimes". Catch a link that touches a
// letter or digit on either side.
for (const path of PAGES) {
  test(`${path} has no link glued to the words around it`, async ({ page }) => {
    await page.goto(path);
    const glued = await page.locator('main a').evaluateAll((links) =>
      links
        .filter((a) => {
          // Only running text counts; a neighbouring element (a heading
          // beside a link, say) is laid out apart from it.
          const text = (n: ChildNode | null) => (n?.nodeType === Node.TEXT_NODE ? (n.textContent ?? '') : '');
          const before = text(a.previousSibling);
          const after = text(a.nextSibling);
          return /[\p{L}\p{N}]$/u.test(before) || /^[\p{L}\p{N}]/u.test(after);
        })
        .map((a) => a.textContent?.trim()),
    );
    expect(glued).toEqual([]);
  });
}

test('pages have no horizontal scroll at phone width', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'phone-width check');
  for (const path of PAGES) {
    await page.goto(path);
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth, path).toBeLessThanOrEqual(375);
  }
});
