# Runbook 10: Launch checklist

**Who:** Nikita and Claude, as marked on each step. **When:** after the launch-prep PR is merged (plan 3, Task 8), before the launch PR (Task 10). **Takes:** about an hour, most of it the browser check.

**What this is.** Launch means one change: the production build stops telling search engines to stay away (`PUBLIC_ALLOW_INDEXING` on in `deploy.yml`). Once Google has crawled a page, taking it back out takes weeks, so everything a stranger might find should be right before that switch. This list goes through it in order. Claude runs the checks it can do from the terminal and records each result, with the date, in the plan's ledger. The rest need your eyes or your logins.

Work top to bottom. If a step fails, it gets fixed in its own PR, and the list restarts from that step. Say "launch" when steps 1 to 11 are done. Step 12 is a note to read, with nothing to tick.

If any screen doesn't match what's written here, stop and tell Claude rather than guessing.

## Content

1. **Both articles merged and reviewed.** *Who:* Claude checks, Nikita confirms.
   Claude opens PR #11 ("A Data-First Approach to Digital Transformation") and PR #15 ("Practical AI for Industry: What It Is and Where It Adds Value") on GitHub and checks every box in the review checklist is ticked.
   *What it does:* the checklist ([review checklist](../content/review-checklist.md)) is where you confirmed sources, numbers and tone. A blank box is a check nobody did.
   **Expect:** both PRs merged, every box ticked. If one isn't, you decide whether to tick it now (after doing the check) or fix the article first.

2. **About page details.** *Who:* Nikita.
   Open <https://practicallydigital.co.uk/about/> and read it as a stranger would.
   *What it does:* the About page is where readers decide whether to trust the site. It's also the page most likely to carry a stale detail.
   **Expect:** your bio as you wrote it, the LinkedIn link opening your profile, no email address (decided 5 December 2026, until domain email exists), and the privacy section describing Cloudflare Web Analytics.

3. **Links in both articles.** *Who:* Claude.
   Claude runs `npm run check:links` on both article files.
   *What it does:* fetches every external link and reports any that are broken. Publishers that block automated requests are reported as `check` lines rather than failures.
   **Expect:** no `broken` lines. `check` lines that match the ones you opened by hand during each article's review are fine; Claude lists any new ones for you to open.

## The site

4. **Last production deploy green.** *Who:* Claude.
   Claude runs `gh run list --workflow=deploy.yml --limit 1`.
   *What it does:* confirms that what's live is what's on `main`, and that the production smoke test passed against it.
   **Expect:** the latest **Deploy** run on `main` shows **success**.

5. **Lighthouse on both articles.** *Who:* Claude.
   Claude reads the `accessibility` job of the launch-prep PR (or whichever PR merged last) and its `preview-reports` artifact.
   *What it does:* Lighthouse scores pages for accessibility, best practice, performance and search-engine basics. Since launch-prep it scores both article pages as well as the six main pages.
   **Expect:** the job green, with `/insights/data-foundations/` and `/insights/industrial-ai/` among the scored pages. GitHub keeps `preview-reports` for 7 days (set in `ci.yml`). If it has gone, Claude re-runs the `accessibility` job on that PR to get a fresh one.

6. **Browser check.** *Who:* Nikita, in your own browser, on <https://practicallydigital.co.uk>.
   - the home page
   - the Insights listing, with each filter tried at least once
   - both articles: the contents pane follows you as you scroll, the reading progress bar moves, each contents link jumps to its section, and full-width figures span the page
   - search: try a word from each article
   - all of the above again at phone width (375 pixels: your phone, or your browser's device view)

   *What it does:* the automated tests check structure, not whether it looks right or reads well. This is the manual check from the design spec's verification list.
   **Expect:** nothing broken, clipped or overlapping. Note anything that looks off, however small, and tell Claude.

7. **RSS feed.** *Who:* Claude.
   Claude fetches <https://practicallydigital.co.uk/rss.xml>.
   *What it does:* RSS readers and some aggregators pick up new articles from this feed.
   **Expect:** both articles listed, each with its title, description and `https://practicallydigital.co.uk/insights/…/` link.

8. **Social preview tags.** *Who:* Claude.
   Claude reads the `og:` tags on the live home page and both articles, and checks the preview image loads.
   *What it does:* LinkedIn builds a shared link's preview from these tags and wants an image at least 1200 × 627 pixels ([Make your website shareable on LinkedIn](https://www.linkedin.com/help/linkedin/answer/a521928), checked 5 December 2026). The site's image is 1200 × 630. LinkedIn's own check has to wait until after launch (step 15), because before launch `robots.txt` blocks it.
   **Expect:** each page has its own `og:title`, `og:description` and `https://practicallydigital.co.uk/…` `og:url`, and `og-default.png` loads.

## Accounts and settings

9. **DNSSEC still active.** *Who:* Claude.
   Claude asks Cloudflare's public resolver (1.1.1.1) for each domain and checks the answer is marked as validated.
   *What it does:* DNSSEC (runbook 07) signs the DNS answers so nobody can forge them. A lapse would be quiet, so it's worth one look before more people start visiting.
   **Expect:** both `practicallydigital.co.uk` and `practicallydigital.uk` validated. (Claude checked on 5 December 2026: both were.) If either isn't, open the zone in Cloudflare, go to **DNS → Settings**, and check DNSSEC shows **Active**.

10. **Azure costs.** *Who:* Nikita.
    Follow [runbook 02](02-cost-guardrails.md) steps 5 to 7.
    *What it does:* confirms the Azure subscription still costs nothing and has only the one Free Static Web App, before traffic grows.
    **Expect:** £0.00, one resource, **Hosting plan: Free**.

11. **Search Console property verified (can be done early).** *Who:* Nikita.
    Follow [runbook 09](09-search-console.md) part 1. Verification doesn't depend on the site being indexable, and DNS can take a day or two, so it's worth doing now rather than on launch day.
    **Expect:** **Ownership verified** for `practicallydigital.co.uk`.

12. **The Azure address.** *Who:* nobody, this is a note. Read it once.
    The site is also served at `https://agreeable-coast-0dc03af0f.5.azurestaticapps.net`, the address Azure gave it. Once indexing is on, search engines could find pages there too. Every page already names `https://practicallydigital.co.uk/…` as its canonical address, and the sitemap lists only the custom domain. Since launch-prep, every deploy tests both. A canonical address tells search engines which copy of a page to show when the same page is reachable at two addresses.

    Azure does have a setting that would redirect the Azure address instead: **Custom domains → Set default**. Microsoft says that with a default domain set, "requests to other domains are automatically redirected to the default domain" ([Manage the default domain](https://learn.microsoft.com/en-us/azure/static-web-apps/custom-domain-default), last updated 14 February 2022, checked 5 December 2026). The plans page doesn't list it as a Standard-only feature ([hosting plans](https://learn.microsoft.com/en-us/azure/static-web-apps/plans), last updated 28 April 2025, checked 5 December 2026), so it looks available on Free. **Don't turn it on yet.** The Deploy and CI workflows test the site at its Azure address, and some of those checks deliberately don't follow redirects, so production deploys would start failing. Microsoft also doesn't say whether PR preview addresses would be redirected to the live site. If they were, PR checks would test production instead of the PR, and nothing would say so. It's on the post-launch list, to try together with a change to how the workflows test.
    **Expect:** nothing to do.

## Launch

13. **The launch PR.** *Who:* Claude, then Nikita.
    Claude prepares the launch commit (plan 3, Task 10). It changes `.github/workflows/deploy.yml`, so you push it from GitHub Desktop (**Push origin**); Claude's token can't push workflow files. Claude opens the PR. When its three checks are green, you say "merge" in chat.
    *What it does:* the production build stops adding `noindex` to every page, and `robots.txt` changes from `Disallow: /` to `Allow: /` with a `Sitemap:` line. PR previews stay `noindex`.
    **Expect:** a green Deploy run after the merge. Claude then checks `robots.txt`, the `noindex` tags and the sitemap on the live site.
    **Rollback:** the **Revert** button on the merged PR ([deployment guide](../deployment.md)) opens a PR that undoes the launch. It goes through the same three checks and is merged like any other PR. It stops Google indexing anything new, but it won't reliably take out pages already indexed. The revert also sets `robots.txt` back to `Disallow: /`, and Google says that when `robots.txt` blocks a page, "the crawler will never see the noindex rule, and the page can still appear in search results" ([Block indexing with noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing), last updated 10 December 2025, checked 5 December 2026).
    - *To hide a page quickly:* Search Console's **Removals** tool blocks a page of your own from Google's results, but "a successful request lasts only about six months" ([Removals tool](https://support.google.com/webmasters/answer/9689846), checked 5 December 2026).
    - *To take pages out for good:* the site has to serve `noindex` while `robots.txt` still lets Google crawl, until the pages drop out. Today one switch controls both, so that needs a small code change, which Claude would make in its own PR.

14. **Search Console, part 2.** *Who:* Nikita.
    Follow [runbook 09](09-search-console.md) part 2: submit the sitemap and request indexing for the home page and both articles.
    **Expect:** as in runbook 09.

15. **Social previews in LinkedIn.** *Who:* Nikita, once step 13's Deploy run is green.
    Open LinkedIn's Post Inspector at <https://www.linkedin.com/post-inspector/> (you'll need to be signed in to LinkedIn) and inspect `https://practicallydigital.co.uk/` and both article addresses.
    *What it does:* shows the title, description and image LinkedIn will use when someone shares a link. Before launch it can't: on 6 December 2026 it answered that it "did not re-scrape" the site because the address "is blocked by rules set in robots.txt", which is what the pre-launch `Disallow: /` is for.
    **Expect:** each page shows its own title and description and the site's preview image. If you still see the robots.txt message, check <https://practicallydigital.co.uk/robots.txt> shows `Allow: /` and try again later. If a preview looks wrong, tell Claude before sharing anything.

## Done when

- Steps 1 to 11 are ticked, with Claude's results and dates in the plan's ledger.
- The launch PR is merged and its Deploy run is green.
- Runbook 09 part 2 is done, and LinkedIn shows the previews (step 15).
