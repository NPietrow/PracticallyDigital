import { test, expect, type Page } from '@playwright/test';
import { expectNoA11yViolations } from './helpers/axe';

const ALPHA = '/insights/alpha-data-quality/';
const BETA = '/insights/beta-digital-twins/';

const isMobile = (name: string) => name === 'mobile';

// The visible contents list: the sidebar on desktop, the dropdown on phones.
const tocLinks = (page: Page) => page.locator('[data-toc-list]:visible a');
const openContents = (page: Page) => page.locator('details[data-toc-dropdown] > summary').click();

test.describe('article page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(ALPHA);
  });

  test('h1 is the article title', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Fixture alpha on data quality for test runs');
  });

  test('metadata label shows the topic and reading time', async ({ page }) => {
    await expect(page.locator('[data-article-meta]')).toHaveText(/^Data foundations \/ \d+ min$/);
  });

  test('byline shows published and last reviewed dates', async ({ page }) => {
    await expect(page.locator('time[datetime="2026-10-20"]')).toHaveText('20 October 2026');
    await expect(page.getByText('Last reviewed')).toBeVisible();
    await expect(page.locator('time[datetime="2026-11-01"]')).toHaveText('1 November 2026');
  });

  test('gist box shows the gist', async ({ page }) => {
    await expect(page.locator('[data-gist]')).toContainText(
      'Fixture gist for alpha. Bad data breaks every tool that sits on top of it.',
    );
  });

  test('contents has six numbered items linking to the h2 ids', async ({ page }, testInfo) => {
    if (isMobile(testInfo.project.name)) await openContents(page);
    const links = tocLinks(page);
    await expect(links).toHaveCount(6);
    const ids = await page.locator('[data-prose] h2').evaluateAll((hs) => hs.map((h) => h.id));
    expect(ids).toHaveLength(6);
    for (let i = 0; i < 6; i++) {
      await expect(links.nth(i)).toHaveAttribute('href', `#${ids[i]}`);
      await expect(links.nth(i).locator('[data-toc-number]')).toHaveText(String(i + 1).padStart(2, '0'));
    }
  });

  test('clicking item 03 scrolls to its heading and marks it current', async ({ page }, testInfo) => {
    if (isMobile(testInfo.project.name)) await openContents(page);
    const item = tocLinks(page).nth(2);
    const id = (await item.getAttribute('href'))!.slice(1);
    await item.click();
    await expect(page.locator(`[id="${id}"]`)).toBeInViewport();
    await expect(page.locator(`[data-toc-list] a[href="#${id}"][aria-current="true"]`).first()).toBeAttached();
    if (isMobile(testInfo.project.name)) {
      // The dropdown closes after a jump so the text isn't hidden under the open list.
      await expect(page.locator('details[data-toc-dropdown]')).not.toHaveAttribute('open', /.*/);
    } else {
      await expect(page.locator('[data-toc-list] a[aria-current="true"]:visible')).toHaveCount(1);
    }
  });

  test('topic tag links to the topic page', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'Data foundations', exact: true })).toHaveAttribute(
      'href',
      '/topics/data-foundations/',
    );
    await expect(page.getByRole('link', { name: 'Untrusted or siloed data' })).toHaveAttribute(
      'href',
      '/problems/untrusted-data/',
    );
  });

  test('every topic and problem gets a tag, and the first topic labels the article', async ({
    page,
  }) => {
    const topics = page.getByRole('list', { name: 'Topics' }).getByRole('link');
    await expect(topics).toHaveText(['Data foundations', 'AI and analytics']);
    const problems = page.getByRole('list', { name: 'Problems' }).getByRole('link');
    await expect(problems).toHaveText(['Untrusted or siloed data', 'No visibility of operations']);
    await expect(page.locator('[data-article-meta]')).toHaveText(/^Data foundations \//);
  });

  test('hero image is optimised and has alt text', async ({ page }) => {
    const hero = page.getByAltText('Fixture hero image showing a plain grey rectangle');
    await expect(hero).toBeVisible();
    await expect(hero).toHaveAttribute('src', /\/_astro\/.+\.webp$/);
  });

  test('social image is the hero, as an absolute URL', async ({ page }) => {
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      /^https:\/\/practicallydigital\.co\.uk\/_astro\/.+\.(jpg|jpeg|png)$/,
    );
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
  });

  test('has Article structured data', async ({ page }) => {
    const json = await page.locator('script[type="application/ld+json"]').textContent();
    const data = JSON.parse(json!);
    expect(data['@type']).toBe('Article');
    expect(data.headline).toBe('Fixture alpha on data quality for test runs');
    expect(data.datePublished).toBe('2026-10-20T00:00:00.000Z');
    expect(data.dateModified).toBe('2026-11-01T00:00:00.000Z');
    expect(data.author).toEqual({ '@type': 'Person', name: 'Nikita Pietrow' });
  });

  test('wide table scrolls inside its own keyboard-reachable box', async ({ page }) => {
    const box = page.locator('[data-prose] .table-scroll');
    await expect(box).toHaveAttribute('tabindex', '0');
    await expect(box.locator('table')).toHaveCount(1);
  });

  test('reading progress bar sits under the header', async ({ page }) => {
    await expect(page.locator('[data-reading-progress]')).toBeAttached();
  });

  test('has no axe violations', async ({ page }) => {
    await expectNoA11yViolations(page);
  });
});

test('wide figure is wider than the paragraph column on desktop', async ({ page }, testInfo) => {
  test.skip(isMobile(testInfo.project.name), 'desktop layout');
  await page.goto(ALPHA);
  const figure = await page.locator('[data-prose] figure[data-size="wide"]').boundingBox();
  const para = await page.locator('[data-prose] > p').first().boundingBox();
  expect(figure!.width).toBeGreaterThan(para!.width + 50);
});

// One reading column (Nikita, 15 December 2026): the gist, the hero, the text and
// ordinary figures share one width and left edge; only wide figures are wider.
test.describe('one reading column on desktop', () => {
  const box = async (page: Page, selector: string) =>
    (await page.locator(selector).first().boundingBox())!;

  for (const [name, path, hero] of [
    ['topic hero', BETA, '[data-topic-hero]'],
    ['hero image', ALPHA, 'img.article__hero'],
  ] as const) {
    test(`the gist, the ${name}, the text and an ordinary figure line up`, async ({
      page,
    }, testInfo) => {
      test.skip(isMobile(testInfo.project.name), 'desktop layout');
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(path);
      const para = await box(page, '[data-prose] > p');
      for (const selector of ['[data-gist]', hero, '[data-prose] figure:not([data-size="wide"])']) {
        if ((await page.locator(selector).count()) === 0) continue;
        const b = await box(page, selector);
        expect(Math.round(b.x), `${selector} left edge`).toBe(Math.round(para.x));
        expect(Math.round(b.width), `${selector} width`).toBe(Math.round(para.width));
      }
    });
  }
});

test('contents pane stays in view while reading on desktop', async ({ page }, testInfo) => {
  test.skip(isMobile(testInfo.project.name), 'desktop layout');
  await page.goto(ALPHA);
  await page.getByText('Paragraph text for the fifth section.').scrollIntoViewIfNeeded();
  await expect(page.locator('.toc__pane')).toBeInViewport();
});

test('on phones the contents is a closed dropdown and nothing scrolls sideways', async ({
  page,
}, testInfo) => {
  test.skip(!isMobile(testInfo.project.name), 'phone layout');
  await page.goto(ALPHA);
  const details = page.locator('details[data-toc-dropdown]');
  await expect(details).toBeVisible();
  await expect(details).not.toHaveAttribute('open', /.*/);
  await expect(details.locator('summary')).toHaveText('Contents');
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(375);
});

// Review Focus 4: delta's title is 87 characters with a 29-letter word in it.
test('a long title with a long word wraps on phones without sideways scroll', async ({
  page,
}, testInfo) => {
  test.skip(!isMobile(testInfo.project.name), 'phone layout');
  await page.goto('/insights/delta-old/');
  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).toContainText('Prozessdatenmanagementsysteme');
  const box = await h1.boundingBox();
  expect(box!.x + box!.width).toBeLessThanOrEqual(375);
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(375);
});

test('MDX article renders, with an inline Figure and no review date', async ({ page }) => {
  await page.goto(BETA);
  await expect(page.getByText('MDX expression rendered')).toBeVisible();
  const figure = page.locator('[data-prose] figure[data-size="inline"]');
  await expect(figure.locator('img')).toHaveAttribute('alt', 'Fixture inline diagram, a plain grey square');
  await expect(figure.locator('figcaption')).toHaveText('Fixture inline figure.');
  await expect(page.locator('[data-prose] .table-scroll[tabindex="0"] table')).toHaveCount(1);
  await expect(page.getByText('Last reviewed')).toHaveCount(0);
});

// Real articles keep their diagrams in an images/ folder beside the file.
test('Figure optimises an image stored beside the article', async ({ page }) => {
  await page.goto(BETA);
  const img = page.getByAltText('Fixture wide diagram stored beside the article');
  await expect(img).toHaveAttribute('src', /\/_astro\/.+\.webp$/);
  // width and height let the browser reserve space, so the page doesn't jump.
  await expect(img).toHaveAttribute('width', '1200');
  await expect(img).toHaveAttribute('height', '600');
  // Smaller copies for phones, never upscaled beyond the 1200px original.
  await expect(img).toHaveAttribute('srcset', /640w.*960w.*1200w/);
  await expect(img).not.toHaveAttribute('srcset', /1600w/);
  await expect(page.locator('[data-prose] figure[data-size="wide"]', { has: img }).locator('figcaption')).toHaveText(
    'Fixture wide figure from a local file.',
  );
  // The browser actually loaded it.
  await img.scrollIntoViewIfNeeded();
  expect(await img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
});

// Wide diagrams shrink to unreadable text on a phone, so a figure can carry a
// tall version that phones load instead.
test.describe('Figure with a phone version', () => {
  const currentSrc = (img: import('@playwright/test').Locator) =>
    img.evaluate((el: HTMLImageElement) => el.currentSrc);

  test('phones load the tall version, sized so the page does not jump', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(BETA);
    const img = page.getByAltText('Fixture flow with a phone version');
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => currentSrc(img)).toMatch(/beta-flow-phone[^/]*\.svg$/);
    const source = page.locator('[data-prose] figure picture source');
    await expect(source).toHaveAttribute('media', '(max-width: 40rem)');
    await expect(source).toHaveAttribute('width', '390');
    await expect(source).toHaveAttribute('height', '900');
  });

  test('wider screens load the normal version', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(BETA);
    const img = page.getByAltText('Fixture flow with a phone version');
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => currentSrc(img)).toMatch(/beta-flow\.[^/]*svg$/);
  });
});

test.describe('topic hero', () => {
  const hero = (page: Page) => page.locator('[data-topic-hero]');

  test('an article without its own hero image gets its main topic tile and name', async ({
    page,
  }) => {
    await page.goto(BETA);
    await expect(hero(page)).toBeVisible();
    await expect(hero(page).locator('.topic-hero__name')).toHaveText('Digital twins');
    await expect(hero(page).locator('.label')).toHaveText('Topic');
    // One picture shows at a time (wide banner or compact tile), and it is decorative.
    const pictures = hero(page).locator(':scope > span:visible > svg');
    await expect(pictures).toHaveCount(1);
    await expect(pictures).toHaveAttribute('aria-hidden', 'true');
  });

  test('an article can replace the topic name with its own hero text', async ({ page }) => {
    await page.goto('/insights/delta-old/');
    await expect(hero(page).locator('.topic-hero__name')).toHaveText('Fixture text about infrastructure limits');
    // The topic name moves to the small label, so the hero still says the topic.
    await expect(hero(page).locator('.label')).toHaveText('AI and analytics');
  });

  test('an article without its own image shares its topic’s preview image', async ({ page }) => {
    await page.goto(BETA);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      /^https:\/\/practicallydigital\.co\.uk\/og\/digital-twins\.png$/,
    );
  });

  test('an article with its own image shares that image as a JPEG', async ({ page }) => {
    await page.goto(ALPHA);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\.jpg$/);
  });

  test('sits at the top of the article body, before the text', async ({ page }) => {
    await page.goto(BETA);
    await expect(page.locator('.article__body > :first-child')).toHaveAttribute(
      'data-topic-hero',
      '',
    );
  });

  test('stays short on phones and nothing scrolls sideways', async ({ page }, testInfo) => {
    test.skip(!isMobile(testInfo.project.name), 'phone layout');
    await page.goto(BETA);
    const box = await hero(page).boundingBox();
    expect(box!.height).toBeLessThanOrEqual(160);
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(375);
  });

  // The longest hero text the schema allows, with a long word, on narrow phones:
  // the name must wrap inside the hero, never be cut off, and the hero stays short.
  for (const width of [375, 320]) {
    test(`40-character hero text fits a ${width}px phone`, async ({ page }, testInfo) => {
      test.skip(!isMobile(testInfo.project.name), 'phone layout');
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/insights/delta-old/');
      const box = (await hero(page).boundingBox())!;
      expect(box.height).toBeLessThanOrEqual(160);
      const name = hero(page).locator('.topic-hero__name');
      const nameBox = (await name.boundingBox())!;
      expect(nameBox.x + nameBox.width, 'name ends inside the hero').toBeLessThanOrEqual(box.x + box.width);
      const [scroll, client] = await name.evaluate((el) => [el.scrollWidth, el.clientWidth]);
      expect(scroll, 'name wider than its box').toBeLessThanOrEqual(client);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }

  test('an article with its own hero image keeps it, with no topic hero', async ({ page }) => {
    await page.goto(ALPHA);
    await expect(page.locator('img.article__hero')).toBeVisible();
    await expect(hero(page)).toHaveCount(0);
  });

  test('passes axe', async ({ page }) => {
    await page.goto(BETA);
    await expectNoA11yViolations(page);
  });
});

test('draft article is not built', async ({ page }) => {
  const response = await page.goto('/insights/gamma-draft/');
  expect(response!.status()).toBe(404);
});

test.describe('with JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('contents links are plain anchors and the body is visible', async ({ page }, testInfo) => {
    await page.goto(ALPHA);
    if (isMobile(testInfo.project.name)) await openContents(page);
    const hrefs = await tocLinks(page).evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(hrefs).toHaveLength(6);
    for (const href of hrefs) expect(href).toMatch(/^#[\w-]+$/);
    await expect(page.getByText('Paragraph text for the fifth section.')).toBeVisible();
  });
});

// The highlight components an article can use: stat row, pull quote, callouts
// and bar chart. All render at build time, so they need no browser JavaScript.
test.describe('article highlight components', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BETA);
  });

  test('stat row shows each figure with its label and source', async ({ page }) => {
    const row = page.locator('[data-prose] .stat-row');
    await expect(row.locator('.stat__value')).toHaveText(['12%', '£3,400', '7 in 10']);
    await expect(row.locator('figcaption a')).toHaveAttribute('href', 'https://example.org/stats');
  });

  test('pull quote credits its source with a link', async ({ page }) => {
    const quote = page.locator('[data-prose] .pull-quote');
    await expect(quote.locator('blockquote')).toContainText('Fixture quotation');
    await expect(quote.locator('figcaption a')).toHaveText('Fixture source');
  });

  test('callouts are labelled asides', async ({ page }) => {
    await expect(page.getByRole('complementary', { name: 'Note' })).toContainText('Fixture note');
    await expect(page.getByRole('complementary', { name: 'Important' })).toContainText('Fixture warning');
  });

  test('bar chart reads as text and scales bars to the largest value', async ({ page }) => {
    const chart = page.getByRole('figure', { name: 'Fixture bar chart' });
    await expect(chart.locator('li')).toHaveText([/First\s*50%/, /Second\s*25%/]);
    const widths = await chart.locator('.bar-chart__bar').evaluateAll((bars) =>
      bars.map((b) => (b as HTMLElement).style.width),
    );
    expect(widths).toEqual(['100%', '50%']);
    await expect(chart.locator('li[data-highlight]')).toHaveCount(1);
  });

  test('the components pass axe and fit the screen', async ({ page }) => {
    await expectNoA11yViolations(page);
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const viewport = page.viewportSize()!.width;
    expect(scrollWidth).toBeLessThanOrEqual(viewport);
  });
});
