# Deployment

How a change gets from a branch to the live site, what checks it on the way, and what to do when something goes wrong. The reasons behind the design are in [ADR-0004](adr/0004-hosting-on-azure-static-web-apps.md) (hosting), [ADR-0005](adr/0005-ci-and-deployment-pipeline.md) (pipeline), [ADR-0006](adr/0006-dns-redirects-and-analytics-on-cloudflare.md) (DNS and analytics) and [ADR-0007](adr/0007-repository-secret-hygiene.md) (secrets). The manual set-up steps are in the [runbooks](runbooks/README.md).

## The pipeline

```mermaid
flowchart TD
  PR["Pull request opened or updated"] --> B["build<br/>unit tests, build, browser tests"]
  PR --> G["gitleaks<br/>secret scan"]
  B -- "site artifact" --> A["accessibility<br/>deploy preview, then axe,<br/>routing and Lighthouse checks"]
  A --> URL["Preview URL<br/>commented on the PR"]
  B & G & A --> M{"All three green?<br/>Merge"}
  M --> D["deploy-production<br/>unit tests, build, deploy"]
  D --> S["Smoke test<br/>against the live site"]
  CL["Pull request closed"] --> C["close-preview<br/>deletes the preview"]
```

Two workflows do all of this:

| Workflow | When it runs | Jobs |
|---|---|---|
| [`ci.yml`](../.github/workflows/ci.yml) | A pull request is opened, updated, reopened or closed | `build`, `gitleaks`, `accessibility`, `close-preview` |
| [`deploy.yml`](../.github/workflows/deploy.yml) | Something lands on `main` (a merged PR), or **Run workflow** is clicked | `deploy-production` |

### On a pull request

- **`build`** runs the unit tests, builds the site with drafts off, indexing off and no analytics, and runs the browser tests. It saves the built site as an artifact called `site`.
- **`gitleaks`** scans the PR's commits for anything that looks like a secret.
- **`accessibility`** waits for `build`, deploys that same `site` to a preview environment, then runs [the deployed-site checks](../tests/deployed/site.spec.ts) and Lighthouse against it. Testing the preview is the only way to check what Azure itself does: the 404 status, the trailing-slash redirects and the security headers.
- **`close-preview`** runs when the PR is closed or merged, and deletes its preview.

The ruleset on `main` ([runbook 06](runbooks/06-branch-protection.md)) requires `build`, `gitleaks` and `accessibility` to pass before the PR can be merged.

### On merge

**`deploy-production`** runs the unit tests and builds the site again from `main`, this time with indexing on and the analytics variable, deploys it, and runs the deployed-site checks against the live site. Production deploys queue rather than overlap. If two merges land close together, the second waits for the first to finish. GitHub keeps only one waiting run per concurrency group, so if a third merge arrives while the second is still waiting, the second is cancelled and the third takes its place ([concurrency](https://docs.github.com/en/actions/using-jobs/using-concurrency)). A cancelled Deploy run in that situation is expected: the newest `main` still deploys.

## Previews

- **Public.** "Anyone can access the staged versions of your application via their URL" ([Microsoft](https://learn.microsoft.com/en-us/azure/static-web-apps/review-publish-pull-requests), checked 14 November 2026). Never put anything in a PR that shouldn't be seen. They're always `noindex`, though the live site is open to search engines.
- **Three at a time.** The Free plan allows 3 preview environments per app ([quotas](https://learn.microsoft.com/en-us/azure/static-web-apps/quotas)). Microsoft doesn't say what happens when a fourth PR asks for one. We expect the deploy step in `accessibility` to fail; the Lighthouse step is then skipped, so the deploy's own error is the one shown. If it does, close or merge an older PR (which frees its slot), then re-run the failed job.
- **Deleted on close.** Closing or merging a PR deletes its preview: `close-preview` does it, and Microsoft says: "Once the pull request is closed, the pre-production environment is automatically deleted" ([review pull requests](https://learn.microsoft.com/en-us/azure/static-web-apps/review-publish-pull-requests)). If a preview is ever left behind (it still appears after its PR closed), delete it by hand: Azure portal → the Static Web App → **Environments** → select it → **Delete**.
- **None for Dependabot or fork PRs.** Those runs get no secrets, so `accessibility` and `close-preview` are skipped. `build` and `gitleaks` still run, and GitHub counts a skipped required check as passing: a skipped job "will report its status as 'Success'" ([GitHub](https://docs.github.com/en/actions/using-jobs/using-conditions-to-control-job-execution)).

## When a check fails

1. Open the PR, scroll to the checks, and click **Details** next to the red one. The log opens at the failing step.
2. Most failures leave reports behind. On the run's summary page (**Actions →** the run), under **Artifacts**:
   - `playwright-report-build`: the browser-test report from `build`, when it fails
   - `preview-reports`: the Lighthouse reports and the deployed-site test report from `accessibility`, kept whether it passes or fails
   - `playwright-report-production`: the smoke-test report from a failed production deploy

   Download the zip, unzip it, and open `index.html` (Playwright) or any `.report.html` (Lighthouse) in a browser.
3. Tell Claude which check failed. Don't re-run a red check hoping it goes green. If it was a flaky network blip, the retry in the test config has already had a go.

| Check | Usual causes |
|---|---|
| `build` | a failing test, a type error, an article whose front matter doesn't validate |
| `gitleaks` | something that looks like a secret in the diff. If it's real, follow [secret-leaked.md](runbooks/secret-leaked.md) first |
| `accessibility` | an axe violation, a Lighthouse score under its threshold, a fourth preview, or an expired deployment token |

## Rolling back

If a merge breaks the live site:

1. Open the merged PR on GitHub and click **Revert**. GitHub opens a new PR that undoes it.
2. Let its checks run, then merge it. That deploys the previous version.

A failing build or unit test on `main` deploys nothing: those steps run before the deploy step, so the live site stays as it was. If the smoke test fails after a deploy, the run goes red, and the site may be broken until the revert lands.

## Redeploying by hand

**Actions → Deploy → Run workflow**, branch `main`. Picking any other branch runs nothing: the job only deploys from `main`. Use this after changing the analytics variable ([runbook 08](runbooks/08-web-analytics.md)) or after rotating the deployment token.

## Quotas to watch

| What | Free limit | Where to check |
|---|---|---|
| Bandwidth | 100 GB a month, then the site stops being served | Azure portal → the Static Web App → **Metrics** (data sent) |
| Storage | 250 MB per environment, 500 MB in total | the size of `dist/` (a few MB today) |
| Files | 15,000 | the number of files in `dist/` |
| Previews | 3 at a time | open PRs |
| Custom domains | 2 | **Custom domains** (one used) |

Figures from Microsoft's [quotas page](https://learn.microsoft.com/en-us/azure/static-web-apps/quotas) and [pricing page](https://azure.microsoft.com/en-gb/pricing/details/app-service/static/), checked 14 November 2026. The monthly cost check is in [runbook 02](runbooks/02-cost-guardrails.md).

## The deployment token

The workflows deploy with one secret, `AZURE_STATIC_WEB_APPS_API_TOKEN`. To rotate it (if it leaks, or as routine), follow [secret-leaked.md](runbooks/secret-leaked.md), steps 1 to 3.

## Verification record

Plan 2's checks against the spec's [Verification](superpowers/specs/2026-11-09-practically-digital-design.md#verification) list, done 14 to 15 November 2026.

| Check | Result | Evidence |
|---|---|---|
| A pull request produces a preview URL | Passed | [PR #4](https://github.com/NPietrow/PracticallyDigital/pull/4): the SWA action commented the preview URL, and `accessibility` ran against it |
| Merging deploys to production | Passed | PR #4 merged 15 November 2026 (`eca8a2f`); the Deploy run went green and its smoke test passed 16 of 16 checks |
| gitleaks catches a planted fake secret | Passed | A fake `ghp_` token in `scratch-leak.txt` was blocked by the pre-commit hook in GitHub Desktop, then discarded (15 November 2026). In CI, gitleaks 8.30.1 scanned PR #4's commits and found nothing |
| axe and Lighthouse pass in CI against the preview | Passed | PR #4 `accessibility`: 16 of 16 deployed-site checks, including axe on all 17 sitemap pages at desktop and phone widths. Lighthouse medians below |
| Real 404 status and redirects on SWA | Passed | On the preview and on `practicallydigital.co.uk`: unknown pages return 404 with the site's 404 page, `/about` returns 301 to `/about/`, and `/rss.xml` is served as is. These are the two rules that `astro preview` can't test locally |
| Custom domain and redirects | Passed | `https://practicallydigital.co.uk` serves the site with an Azure-issued certificate. `www.practicallydigital.co.uk`, `practicallydigital.uk` and `www.practicallydigital.uk` all redirect with 301 to the same path, keeping the query string |
| Cloudflare Web Analytics | Passed | The beacon is in the live pages, and the Deploy run with `PD_EXPECT_ANALYTICS: true` was green. The deployed-site suite run against the live domain passed 16 of 16 |
| DNSSEC | Passed | Both domains have DS records published, and Cloudflare's resolver validates their answers (`AD=true`) |
| Dependabot or fork PRs skip the preview without failing on secrets | Passed | Dependabot's [PR #5](https://github.com/NPietrow/PracticallyDigital/pull/5) ran `build` and `gitleaks`, and `accessibility` showed "skipped". `build` failed for a real reason: TypeScript 7 isn't supported by `@astrojs/check`. So the PR was closed, and TypeScript majors are now held back ([PR #6](https://github.com/NPietrow/PracticallyDigital/pull/6)) |
| Branch protection | Passed | `protect-main` is active with the three required checks and no bypass. A direct push to `main` was rejected ("Changes must be made through a pull request"), and this record's own PR had to pass all three checks before it could merge |
| Azure cost check | Passed | Nikita, 15 November 2026: **All resources** lists only `practically-digital` (Static Web App, Free), Cost analysis shows £0.00, and `budget-practically-digital` (£1 a month, three alerts) and the anomaly alert both exist |

### Lighthouse on the PR #4 preview

Median of three runs, mobile preset, 15 November 2026:

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 |
| `/insights/` | 99 | 100 | 100 | 100 |
| `/topics/` | 100 | 100 | 100 | 100 |
| `/digital-lab/` | 100 | 100 | 100 | 100 |
| `/about/` | 100 | 100 | 100 | 100 |
| `/search/` | 100 | 100 | 100 | 100 |

One of the three home-page runs scored 91 for performance, just above the 90 threshold, while the other two scored 100. That spread is runner noise of the kind [ADR-0005](adr/0005-ci-and-deployment-pipeline.md) expected, and it's why Lighthouse CI asserts on the median. SEO scores exclude the "blocked from indexing" audit, because previews are always `noindex`.

### Noticed along the way

- PR previews are served from `eastus2` (`…-4.eastus2.5.azurestaticapps.net`), although no region was chosen when the app was created. That doesn't affect the site.
- Cloudflare offered only automatic setup for Web Analytics, because the domain is a zone in the same account. The token was taken from the site's settings instead (runbook 08 now says so).
- Cloudflare warns that the redirect rules "may not apply" and that records should be proxied. Both warnings are expected for this setup (ADR-0006), and the redirects were tested working.

## Plan 3: launch verification record

Plan 3's checks, done 16 November to 7 December 2026. The site was opened to search engines on 7 December 2026. The launch checklist is [runbook 10](runbooks/10-launch-checklist.md); the dated detail of every step is in the [plan 3 ledger](superpowers/plans/2026-11-15-content-and-launch-ledger.md).

| Check | Result | Evidence |
|---|---|---|
| Both articles went through every workflow step | Passed | Data foundations: [issue #9](https://github.com/NPietrow/PracticallyDigital/issues/9), [PR #11](https://github.com/NPietrow/PracticallyDigital/pull/11), merged 25 November 2026, with its [brief](content/articles/data-foundations/brief.md) and [fact-check report](content/articles/data-foundations/fact-check.md). Practical AI for industry: [issue #14](https://github.com/NPietrow/PracticallyDigital/issues/14), [PR #15](https://github.com/NPietrow/PracticallyDigital/pull/15), merged 5 December 2026, with its [brief](content/articles/industrial-ai/brief.md) and [fact-check report](content/articles/industrial-ai/fact-check.md). On 6 December every box in both PRs' review checklists was ticked (13 of 13 and 15 of 15) |
| The article linter runs on every article | Passed | `npm test` lints every file in `src/content/articles/` on every PR and every deploy. 218 tests passed at launch |
| The link checker finds no broken links | Passed | `npm run check:links` on both articles, 6 December 2026: 220 links, 208 ok, 12 "check" and 0 broken. All 12 are publishers that refuse automated requests (403), and Nikita opened each by hand during the article reviews |
| About details are live | Passed | [PR #18](https://github.com/NPietrow/PracticallyDigital/pull/18), merged 5 December 2026: Nikita's bio, LinkedIn link and the privacy note, with no public email until domain email exists. Nikita read the live page on 6 December; three missing spaces and the research link were fixed in [PR #20](https://github.com/NPietrow/PracticallyDigital/pull/20) |
| A build with drafts and indexing both on fails | Passed | Unit tests for every combination of the two switches, and a real build with both on, which stopped with "PUBLIC_SHOW_DRAFTS and PUBLIC_ALLOW_INDEXING are both on: a public build must never show drafts." ([PR #19](https://github.com/NPietrow/PracticallyDigital/pull/19)) |
| Canonical addresses, sitemap and contents links | Passed | Four deployed-site checks added in PR #19 run after every deploy. Each one failed on a local build broken on purpose, so it's known to catch its fault |
| Lighthouse on both articles | Passed | PR #19's `accessibility` job: Lighthouse assertions passed on eight pages, three runs each, including `/insights/data-foundations/` and `/insights/industrial-ai/` |
| The launch deploy, with indexing expected | Passed | [PR #23](https://github.com/NPietrow/PracticallyDigital/pull/23), merged 7 December 2026 (`c44f26b`). The Deploy run went green with `PD_EXPECT_INDEXING: true`, so its checks required the live site to be indexable. The PR's own preview still served `noindex` and `Disallow: /` |
| `robots.txt`, robots tags and sitemap on the live site | Passed | Checked 7 December 2026 after the deploy. `robots.txt` has `Allow: /` and `Sitemap: https://practicallydigital.co.uk/sitemap-index.xml`. The home page and both articles have no robots tag. `sitemap-index.xml` and `sitemap-0.xml` return 200, and `sitemap-0.xml` lists 19 pages, both articles included |
| Search Console | Passed | Nikita verified the `practicallydigital.co.uk` Domain property with a DNS TXT record on 6 December 2026 ([runbook 09](runbooks/09-search-console.md) part 1). On 7 December he submitted the sitemap, which Search Console read the same day: status **Success**, 19 pages discovered. He also requested indexing for the home page and both articles. Bing Webmaster Tools imported the property, and the same three pages were submitted there |
| Social previews | Passed | Before launch, the `og:` tags on the home page and both articles were checked live. After launch, LinkedIn's Post Inspector showed the preview image (Nikita, 7 December 2026) |
| RSS, DNSSEC and Azure cost | Passed | 6 December 2026: `rss.xml` lists both articles. Cloudflare's resolver validates both domains (DNSSEC). Nikita's cost check showed £0.00, one resource, Free plan |

### Noticed along the way

- Astro 7's compiler removes the space where a line break sits between text and a link or a `{value}`, so "and it" + a link on the next line rendered as "ittimes". Keep the text and the link on the same line. A browser test now checks the site's main pages for links glued to the words around them.
- LinkedIn's Post Inspector obeys `robots.txt`, so a site that blocks crawlers can't be previewed there before launch.
- Search Console offered Cloudflare's one-click verification. The manual TXT route was used instead, so Google never needed a login to the Cloudflare account.
