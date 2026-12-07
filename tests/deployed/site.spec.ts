import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { expectNoA11yViolations } from '../e2e/helpers/axe';

// What the deployed site must do. Header values come from the SWA config
// itself, so this file never disagrees with what we asked Azure to send.
const swaConfig = JSON.parse(readFileSync('public/staticwebapp.config.json', 'utf8'));
const expectAnalytics = process.env.PD_EXPECT_ANALYTICS === 'true';
const expectIndexing = process.env.PD_EXPECT_INDEXING === 'true';

// The custom domain. Every canonical address and sitemap entry names it, so the
// default azurestaticapps.net hostname is never what a search engine keeps.
const CANONICAL_ORIGIN = 'https://practicallydigital.co.uk';

// Every <loc> in a sitemap file, as written (full addresses).
const locs = (xml: string) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

// These checks load every page twice per deploy. Answer Cloudflare's beacon
// with an empty script so they never show up as visits in Web Analytics. The
// <script> tag itself is still in the page, so the beacon test still works.
test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\/([a-z0-9-]+\.)?cloudflareinsights\.com\//, (route) =>
    route.fulfill({ status: 200, contentType: 'application/javascript', body: '' }),
  );
});

test('every page in the sitemap loads and passes axe', async ({ page, request }) => {
  const sitemap = await request.get('/sitemap-0.xml');
  expect(sitemap.status()).toBe(200);
  // The sitemap lists production addresses, so keep only each path and load it
  // from whichever deployment is under test.
  const paths = locs(await sitemap.text()).map((loc) => new URL(loc).pathname);
  expect(paths.length).toBeGreaterThanOrEqual(10);
  // One test covers every page, and each article adds one, so the time allowed
  // grows with the sitemap (5 s a page on top of the usual 30 s).
  test.setTimeout(30_000 + paths.length * 5_000);

  for (const path of paths) {
    await test.step(path, async () => {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(200);
      await expectNoA11yViolations(page);
    });
  }
});

test('the sitemap lists only canonical addresses', async ({ request }) => {
  const index = await request.get('/sitemap-index.xml');
  expect(index.status()).toBe(200);
  expect(locs(await index.text())).toContain(`${CANONICAL_ORIGIN}/sitemap-0.xml`);

  const sitemap = await request.get('/sitemap-0.xml');
  expect(sitemap.status()).toBe(200);
  const entries = locs(await sitemap.text());
  expect(entries.length).toBeGreaterThan(0);
  for (const loc of entries) {
    expect(loc, loc).toMatch(/^https:\/\/practicallydigital\.co\.uk\/(.*\/)?$/);
  }
});

test('every article in the listing is in the sitemap', async ({ page, request }) => {
  const sitemapPaths = locs(await (await request.get('/sitemap-0.xml')).text()).map(
    (loc) => new URL(loc).pathname,
  );
  await page.goto('/insights/');
  const articlePaths = await page
    .locator('[data-card-title]')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
  expect(articlePaths.length).toBeGreaterThan(0);
  for (const path of articlePaths) {
    expect(path).toMatch(/^\/insights\/[^/]+\/$/);
    expect(sitemapPaths, path).toContain(path);
  }
});

test('every page names the custom domain as canonical', async ({ request }) => {
  const paths = locs(await (await request.get('/sitemap-0.xml')).text()).map(
    (loc) => new URL(loc).pathname,
  );
  for (const path of paths) {
    const html = await (await request.get(path)).text();
    const tags = html.match(/<link\b[^>]*\brel="canonical"[^>]*>/g) ?? [];
    expect(tags, `${path}: one canonical link`).toHaveLength(1);
    const href = tags[0]?.match(/\bhref="([^"]*)"/)?.[1];
    expect(href, path).toBe(`${CANONICAL_ORIGIN}${path}`);
  }
});

test('every contents link points at a heading on the page', async ({ page, request }) => {
  const articles = locs(await (await request.get('/sitemap-0.xml')).text())
    .map((loc) => new URL(loc).pathname)
    .filter((path) => /^\/insights\/[^/]+\/$/.test(path));
  expect(articles.length).toBeGreaterThan(0);

  for (const path of articles) {
    await test.step(path, async () => {
      await page.goto(path);
      const hrefs = await page
        .locator('[data-toc-list] a')
        .evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
      expect(hrefs.length, `${path}: contents links`).toBeGreaterThan(0);
      for (const href of hrefs) {
        expect(href, path).toMatch(/^#./);
        // Compare against the raw id: a heading with non-ASCII characters may
        // be written percent-encoded in the href.
        const id = decodeURIComponent(href.slice(1));
        // Exactly one element carries the id, and it's one of the article's
        // section headings, so a slug that collides with a page id such as
        // "main" can't pass.
        const found = await page.evaluate((target) => {
          const matches = document.querySelectorAll(`[id="${CSS.escape(target)}"]`);
          return matches.length === 1 && matches[0]!.matches('[data-article] h2');
        }, id);
        expect(found, `${path}: ${href} doesn't point at exactly one article heading`).toBe(true);
      }
    });
  }
});

test('an unknown address returns the 404 page with status 404', async ({ page }) => {
  const res = await page.goto('/this-page-does-not-exist/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Page not found');
});

test('a folder address without a trailing slash redirects permanently', async ({ request }) => {
  const res = await request.get('/about', { maxRedirects: 0 });
  expect(res.status()).toBe(301);
  expect(res.headers()['location']).toMatch(/\/about\/$/);
});

test('file addresses are served as they are', async ({ request }) => {
  for (const path of ['/rss.xml', '/robots.txt', '/sitemap-index.xml']) {
    const res = await request.get(path, { maxRedirects: 0 });
    expect(res.status(), path).toBe(200);
  }
});

test('every response carries the security headers', async ({ request }) => {
  const headers = (await request.get('/')).headers();
  for (const [name, value] of Object.entries(swaConfig.globalHeaders)) {
    expect(headers[name.toLowerCase()], name).toBe(value);
  }
});

test('robots.txt and the noindex tag match the indexing switch', async ({ page, request }) => {
  await page.goto('/');
  const robotsTxt = await (await request.get('/robots.txt')).text();
  if (expectIndexing) {
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    expect(robotsTxt).not.toMatch(/^Disallow: \/\s*$/m);
    expect(robotsTxt).toMatch(/^Allow: \/\s*$/m);
    expect(robotsTxt).toContain(`Sitemap: ${CANONICAL_ORIGIN}/sitemap-index.xml`);
  } else {
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    expect(robotsTxt).toMatch(/^Disallow: \/\s*$/m);
  }
});

test('the analytics beacon matches the build', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('script[src*="cloudflareinsights"]')).toHaveCount(expectAnalytics ? 1 : 0);
});

test('the search page loads without console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));

  const res = await page.goto('/search/');
  expect(res?.status()).toBe(200);
  await page.waitForLoadState('networkidle');
  expect(errors).toEqual([]);
});
