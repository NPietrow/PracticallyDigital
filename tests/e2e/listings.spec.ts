import { test, expect, type Page } from '@playwright/test';
import { expectNoA11yViolations } from './helpers/axe';
import { PROBLEMS, TOPICS } from '../../src/data/taxonomy';
import { PROBLEM_ICONS, TOPIC_ICONS } from '../../src/data/visuals';

// Fixture dates: alpha 20 Oct 2026, beta 5 Oct 2026, delta 1 Mar 2026; gamma is a draft.
const ALPHA = 'Fixture alpha on data quality for test runs';
const BETA = 'Fixture beta on digital twins for test runs';
const DELTA = 'Fixture delta, the oldest, with a long title and the word Prozessdatenmanagementsysteme';
const GAMMA = 'Fixture gamma, a draft that must never ship';

const cards = (page: Page) => page.locator('[data-article-card]');
const cardTitles = (page: Page) => cards(page).locator('[data-card-title]');
const emptyState = (page: Page) => page.locator('[data-empty-state]');

test.describe('Insights listing', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/insights/');
  });

  test('lists every published article, newest first, without the draft', async ({ page }) => {
    await expect(cardTitles(page)).toHaveText([ALPHA, BETA, DELTA]);
    await expect(page.getByText(GAMMA)).toHaveCount(0);
  });

  test('card titles link to the article pages', async ({ page }) => {
    await expect(page.getByRole('link', { name: ALPHA })).toHaveAttribute(
      'href',
      '/insights/alpha-data-quality/',
    );
  });

  test('a card shows the description, main topic, reading time and date', async ({ page }) => {
    const alpha = cards(page).first();
    await expect(alpha).toContainText(
      'Test fixture article about data quality, used by the automated tests only.',
    );
    await expect(alpha.locator('[data-card-meta]')).toHaveText(/^Data foundations \/ \d+ min$/);
    await expect(alpha.locator('time')).toHaveAttribute('datetime', '2026-10-20');
  });

  test('dates are written as D Month YYYY', async ({ page }) => {
    await expect(cards(page).locator('time')).toHaveText([
      '20 October 2026',
      '5 October 2026',
      '1 March 2026',
    ]);
  });

  test('has filter chips by problem and by technology linking to the static pages', async ({
    page,
  }) => {
    const byProblem = page.getByRole('list', { name: 'By problem' }).getByRole('link');
    const byTech = page.getByRole('list', { name: 'By technology' }).getByRole('link');
    await expect(byProblem).toHaveCount(7);
    await expect(byTech).toHaveCount(5);
    await expect(byProblem.first()).toHaveAttribute('href', '/problems/untrusted-data/');
    await expect(byTech.first()).toHaveAttribute('href', '/topics/data-foundations/');
  });

  test('has no axe violations', async ({ page }) => {
    await expectNoA11yViolations(page);
  });
});

test.describe('topic page', () => {
  test('lists only the articles on that topic', async ({ page }) => {
    await page.goto('/topics/digital-twins/');
    await expect(page.locator('h1')).toHaveText('Digital twins');
    await expect(cardTitles(page)).toHaveText([BETA]);
  });

  test('counts an article under each of its topics, not just the first', async ({ page }) => {
    await page.goto('/topics/ai-and-analytics/');
    await expect(cardTitles(page)).toHaveText([ALPHA, DELTA]);
  });

  test('marks its own chip as current', async ({ page }) => {
    await page.goto('/topics/digital-twins/');
    await expect(
      page.getByRole('list', { name: 'By technology' }).locator('[aria-current="page"]'),
    ).toHaveText('Digital twins');
  });

  test('a topic with no articles still exists and shows the empty state', async ({ page }) => {
    const res = await page.goto('/topics/cloud-and-infrastructure/');
    expect(res?.status()).toBe(200);
    await expect(emptyState(page)).toBeVisible();
  });

  test('has no axe violations', async ({ page }) => {
    await page.goto('/topics/digital-twins/');
    await expectNoA11yViolations(page);
  });
});

test.describe('problem page', () => {
  test('lists only the articles on that problem', async ({ page }) => {
    await page.goto('/problems/no-visibility/');
    await expect(page.locator('h1')).toHaveText('No visibility of operations');
    await expect(cardTitles(page)).toHaveText([ALPHA]);
  });

  test('with no articles, shows the empty state with a link back to Insights', async ({ page }) => {
    const res = await page.goto('/problems/energy-and-cost/');
    expect(res?.status()).toBe(200);
    await expect(cards(page)).toHaveCount(0);
    await expect(emptyState(page)).toBeVisible();
    await expect(emptyState(page).getByRole('link')).toHaveAttribute('href', '/insights/');
  });

  test('has no axe violations', async ({ page }) => {
    await page.goto('/problems/energy-and-cost/');
    await expectNoA11yViolations(page);
  });
});

test.describe('Topics index', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/topics/');
  });

  test('lists the five topics with their descriptions', async ({ page }) => {
    const topics = page.locator('[data-term-list="topics"] [data-term]');
    await expect(topics).toHaveCount(5);
    const first = topics.first();
    await expect(first.getByRole('link')).toHaveText('Data foundations');
    await expect(first.getByRole('link')).toHaveAttribute('href', '/topics/data-foundations/');
    await expect(first).toContainText(
      'Getting data you can trust: collecting it, cleaning it, joining it up and looking after it.',
    );
  });

  test('lists the seven problems too, linking to their pages', async ({ page }) => {
    const problems = page.locator('[data-term-list="problems"] [data-term]');
    await expect(problems).toHaveCount(7);
    await expect(problems.first().getByRole('link')).toHaveAttribute(
      'href',
      '/problems/untrusted-data/',
    );
  });

  test('has no axe violations', async ({ page }) => {
    await expectNoA11yViolations(page);
  });
});

test.describe('card thumbnails', () => {
  for (const path of ['/insights/', '/']) {
    test(`every card on ${path} has one decorative thumbnail and still one link`, async ({
      page,
    }) => {
      await page.goto(path);
      const all = await cards(page).all();
      expect(all.length).toBeGreaterThan(0);
      for (const card of all) {
        const thumb = card.locator('[data-topic-thumb]');
        await expect(thumb).toHaveCount(1);
        await expect(thumb).toBeVisible();
        await expect(thumb).toHaveAttribute('aria-hidden', 'true');
        await expect(card.locator('a')).toHaveCount(1);
      }
    });
  }

  test('clicking a thumbnail opens that card’s article', async ({ page }) => {
    await page.goto('/insights/');
    const card = cards(page).nth(1);
    const href = await card.locator('[data-card-title]').getAttribute('href');
    // Click where the thumbnail is, as a person would: the card's stretched
    // title link lies over it, so that link takes the click.
    const thumb = card.locator('[data-topic-thumb]');
    await thumb.scrollIntoViewIfNeeded();
    const box = (await thumb.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page).toHaveURL(new RegExp(`${href}$`));
  });

  test('a thumbnail shows the card’s main topic', async ({ page }) => {
    await page.goto('/topics/digital-twins/');
    const thumb = cards(page).first().locator('[data-topic-thumb]');
    // Lucide's boxes-linked: the digital twins icon.
    await expect(thumb.locator('path')).not.toHaveCount(0);
    expect(await thumb.innerHTML()).toContain('M14 6h2a2 2 0 0 1 2 2v5');
  });
});

test.describe('icons on topics and problems', () => {
  const expected: Record<string, string> = {
    ...Object.fromEntries(Object.entries(TOPIC_ICONS).map(([s, i]) => [`/topics/${s}/`, i])),
    ...Object.fromEntries(Object.entries(PROBLEM_ICONS).map(([s, i]) => [`/problems/${s}/`, i])),
  };

  for (const path of ['/', '/topics/']) {
    test(`every box on ${path} has its own decorative icon and still one link`, async ({ page }) => {
      await page.goto(path);
      const boxes = await page.locator('[data-term]').all();
      expect(boxes.length).toBe(TOPICS.length + PROBLEMS.length);
      for (const box of boxes) {
        const href = (await box.locator('a').getAttribute('href'))!;
        const icon = box.locator('[data-term-icon]');
        await expect(icon).toHaveCount(1);
        await expect(icon).toBeVisible();
        await expect(icon).toHaveAttribute('aria-hidden', 'true');
        await expect(icon, href).toHaveAttribute('data-term-icon', expected[href]);
        await expect(box.locator('a')).toHaveCount(1);
      }
    });
  }

  test('a topic page shows its tile beside the heading', async ({ page }) => {
    await page.goto('/topics/data-foundations/');
    const visual = page.locator('[data-listing-visual]');
    await expect(visual).toHaveCount(1);
    await expect(visual).toBeVisible();
    await expect(visual).toHaveAttribute('data-listing-visual', 'topic');
    await expect(visual.locator('[data-topic-thumb]')).toHaveCount(1);
    await expect(visual).toHaveAttribute('aria-hidden', 'true');
  });

  test('a problem page shows its icon beside the heading', async ({ page }) => {
    await page.goto('/problems/unplanned-downtime/');
    const visual = page.locator('[data-listing-visual]');
    await expect(visual).toHaveCount(1);
    await expect(visual).toBeVisible();
    await expect(visual).toHaveAttribute('data-listing-visual', 'problem');
    await expect(visual.locator('svg')).toHaveAttribute('data-icon', 'clock-alert');
    await expect(visual).toHaveAttribute('aria-hidden', 'true');
  });

  test('the heading and the picture sit side by side', async ({ page }) => {
    await page.goto('/problems/unplanned-downtime/');
    const pic = (await page.locator('[data-listing-visual]').boundingBox())!;
    const h1 = (await page.getByRole('heading', { level: 1 }).boundingBox())!;
    expect(pic.x + pic.width).toBeLessThanOrEqual(h1.x);
    expect(pic.y).toBeLessThan(h1.y + h1.height);
    expect(pic.y + pic.height).toBeGreaterThan(h1.y);
  });

  test('Insights has no picture beside its heading', async ({ page }) => {
    await page.goto('/insights/');
    await expect(page.locator('[data-listing-visual]')).toHaveCount(0);
  });

  test('the longest topic name fits a phone without sideways scroll', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'phone-width check');
    await page.goto('/topics/cloud-and-infrastructure/');
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(375);
  });

  // 320px is the narrowest width WCAG's reflow rule covers.
  test('every topic and problem heading fits a 320px phone', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'phone-width check');
    await page.setViewportSize({ width: 320, height: 800 });
    for (const path of Object.keys(expected)) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(320);
      const [scroll, client] = await page.locator('h1').evaluate((el) => [el.scrollWidth, el.clientWidth]);
      expect(scroll, `${path} heading wider than its box`).toBeLessThanOrEqual(client);
    }
  });

  for (const path of ['/', '/topics/', '/topics/data-foundations/', '/problems/unplanned-downtime/']) {
    test(`${path} passes axe with the icons`, async ({ page }) => {
      await page.goto(path);
      await expectNoA11yViolations(page);
    });
  }
});

test('listing pages have no horizontal scroll at phone width', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'phone-width check');
  const paths = ['/insights/', '/topics/', '/topics/digital-twins/', '/problems/energy-and-cost/'];
  for (const path of paths) {
    await page.goto(path);
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth, path).toBeLessThanOrEqual(375);
  }
});

// Run only by the `empty` Playwright project: a build with zero articles,
// which is the real state of production until the first article ships.
test.describe('with zero articles', { tag: '@empty' }, () => {
  for (const path of ['/', '/insights/', '/topics/data-foundations/']) {
    test(`${path} loads and shows the empty state`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(emptyState(page)).toBeVisible();
      await expect(cards(page)).toHaveCount(0);
    });
  }

  test('a problem page still exists', async ({ page }) => {
    const res = await page.goto('/problems/untrusted-data/');
    expect(res?.status()).toBe(200);
    await expect(emptyState(page)).toBeVisible();
  });

  test('the Insights empty state has no axe violations', async ({ page }) => {
    await page.goto('/insights/');
    await expectNoA11yViolations(page);
  });
});
