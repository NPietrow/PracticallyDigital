# Runbook 09: Search Console

**Who:** Nikita, in Google Search Console and the Cloudflare dashboard. Claude checks the DNS record and the live files from the terminal (read-only). **When:** part 1 any time, including before launch; part 2 only after the launch PR (plan 3, Task 10) is merged and its Deploy run is green. **Takes:** about 15 minutes of clicking, plus up to three days' wait for verification and a few days for Google to read the sitemap.

**What this sets up.** Google Search Console is Google's free dashboard for site owners. It shows which pages Google has indexed, what people searched for to find them, and any problems Google hit while crawling. This runbook adds the site as a *Domain property*, proves you own it with a DNS record, then, once the site is open to search engines, tells Google where the sitemap is and asks it to index the home page and both articles.

**Why a Domain property.** A Domain property "includes all subdomains (m, www, and so on) and multiple protocols (http, https, ftp)", so `www`, `http` and `https` all report into one place ([Add a website property](https://support.google.com/webmasters/answer/34592), checked 5 December 2026). The alternative, a URL-prefix property, covers one exact address such as `https://practicallydigital.co.uk/` and nothing else. The catch is that a Domain property can only be verified with a DNS record (same page), which is fine here because you control the DNS in Cloudflare.

**What it doesn't cover.** The site is also served at its Azure address, `agreeable-coast-0dc03af0f.5.azurestaticapps.net`. That's a different domain, so it isn't part of this property and you can't add it (you don't own `azurestaticapps.net`). It doesn't need to be: every page names `https://practicallydigital.co.uk` as its canonical address, and the sitemap lists only that domain. Runbook 10 explains why we're not redirecting the Azure address yet.

If any screen doesn't match what's written here, stop and tell Claude rather than guessing.

## Part 1: add and verify the property (any time)

1. **Add the property.** Open <https://search.google.com/search-console> and sign in with the Google account you want to own the property. Open the property selector at the top left, choose **+ Add property**, then **Website property**, then **Domain**. Enter `practicallydigital.co.uk` with no `https://`, no `www` and no slash, and continue.
   *What it does:* creates the property in your account. Google says adding a property "does not affect your website" on Google Search (same page as above).
   **Expect:** a verification dialog with the **Domain name provider** method already chosen.

2. **Copy the TXT record.** Under **Select record type**, choose **TXT** if it isn't already. If the dialog lists DNS providers with a **Start verification** button, ignore the list and use the manual instructions (**Any DNS provider**). Copy the value it shows, which starts `google-site-verification=`.
   *What it does:* the value is a one-off token that ties this property to your Google account. Google checks for it in the domain's DNS. The manual route means Google never needs a login to your Cloudflare account.
   **Expect:** one long string starting `google-site-verification=`. Keep the dialog open.

   *Why TXT and not CNAME:* Google's instructions say to use CNAME verification only if the domain has a CNAME record whose target is a parent domain of it, and TXT otherwise ([Verify your site ownership](https://support.google.com/webmasters/answer/9008080), checked 5 December 2026). The apex's CNAME in Cloudflare points at `agreeable-coast-0dc03af0f.5.azurestaticapps.net`, which isn't a parent of `practicallydigital.co.uk`, so TXT is the method.

3. **Add the record in Cloudflare.** In the Cloudflare dashboard, open the **practicallydigital.co.uk** zone (the `.co.uk` one, not `.uk`), then **DNS → Records → Add record**.
   - **Type:** `TXT`
   - **Name:** `@`
   - **TTL:** **Auto**
   - **Content:** the value you copied, pasted exactly

   **Save**.
   *What it does:* publishes the token in the domain's DNS, where Google can read it. Google says the name field can be blank or `@`, depending on the provider ([Verify your site ownership](https://support.google.com/webmasters/answer/9008080)). Here `@` means the domain itself. There's no proxy setting to choose: Cloudflare only offers proxying for A, AAAA and CNAME records ([Manage DNS records](https://developers.cloudflare.com/dns/manage-dns-records/how-to/create-dns-records/), last updated 6 May 2026, checked 5 December 2026).
   **Expect:** three TXT records named `practicallydigital.co.uk`: `v=spf1 -all` (the no-email record from runbook 07), Azure's domain validation token (a string of letters and digits, also from runbook 07), and the new `google-site-verification=…` one. Leave the first two alone.

   The token is public once it's in DNS, the same as every other record. It proves nothing on its own without your Google login, so it isn't a secret.

4. **Verify.** Back in Search Console, select **Verify**. Tell Claude when you've added the record: Claude can check from the terminal whether it's visible yet.
   *What it does:* Google looks up the domain's TXT records and checks for its token.
   **Expect:** **Ownership verified**. It can work within minutes, but Google says that for a record added by hand "it can take up to two or three days" before the provider serves it, and to wait a day or two and try again if it fails ([Verify your site ownership](https://support.google.com/webmasters/answer/9008080)). Cloudflare is usually quick, so if it still fails after a day, ask Claude to look before trying again.

   *If it says "Your verification DNS TXT record was not found":* the record isn't visible yet. Wait and retry. *If it says "Your verification record did not match":* the value was pasted with something missing or extra. Edit the Cloudflare record so it's exactly the string from step 2.

5. **Leave the record in place.** Don't delete the TXT record after verification succeeds. Google says "To stay verified, don't remove the DNS record from your provider, even after verification succeeds" ([Verify your site ownership](https://support.google.com/webmasters/answer/9008080)), because it re-checks from time to time.
   **Expect:** nothing to do. This is a note for whoever tidies the DNS records in future.

Until launch, the property will show little: the site tells search engines to stay away, so Google has nothing to report.

## Part 2: sitemap and indexing (after launch)

Start this only when the launch PR is merged, its Deploy run is green, and Claude has confirmed that <https://practicallydigital.co.uk/robots.txt> shows `Allow: /` and the `Sitemap:` line (plan 3, Task 10 Step 8).

6. **Submit the sitemap.** In Search Console, with the `practicallydigital.co.uk` property selected, open **Sitemaps** in the left menu. In **Add a new sitemap**, enter `https://practicallydigital.co.uk/sitemap-index.xml` and select **Submit**.
   *What it does:* tells Google where the list of pages is. You can't upload a sitemap to Google; "submitting" means telling it the address, and Google fetches the file itself ([Sitemaps report](https://support.google.com/webmasters/answer/7451001), checked 5 December 2026). The index file points at `sitemap-0.xml`, which lists every page.
   **Expect:** a row for `/sitemap-index.xml`. Google says the sitemap "should be fetched immediately", though crawling the pages in it takes longer (same page). The status should become **Success**, and **Discovered pages** should show the number of pages in the sitemap (19 on 5 December 2026; Claude can give you the current count).

   *If the status is "Couldn't fetch" on the first day:* most likely Google is still using its copy of the old `robots.txt`, which blocked everything. Google "generally caches the contents of a robots.txt file for up to 24 hours" ([How Google interprets robots.txt](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec), last updated 4 December 2026, checked 5 December 2026). Do step 7, then wait a day. Google retries a failed sitemap "for a few days" before giving up ([Sitemaps report](https://support.google.com/webmasters/answer/7451001)). *When to worry:* if it still says **Couldn't fetch** three days after launch, or it says **Has errors**, tell Claude.

7. **Only if step 6 or step 8 reports a robots.txt block: ask Google to re-read robots.txt.** In Search Console, open **Settings**, then the **robots.txt** report. Next to `https://practicallydigital.co.uk/robots.txt`, select the more-settings icon and then **Request a recrawl**.
   *What it does:* tells Google to fetch `robots.txt` again now instead of waiting for its cached copy to expire. Google suggests this for exactly this case: you changed the rules to unblock pages and want it to know quickly ([robots.txt report](https://support.google.com/webmasters/answer/6062598); [Update your robots.txt file](https://developers.google.com/crawling/docs/robots-txt/submit-updated-robots-txt), last updated 21 November 2025; both checked 5 December 2026).
   **Expect:** after a while, the report shows the new file, with `Allow: /`. Then resubmit the sitemap in step 6 if it had failed.

8. **Request indexing for the three main pages.** Paste each address into the inspection search bar at the top of any Search Console page, one at a time:
   - `https://practicallydigital.co.uk/`
   - `https://practicallydigital.co.uk/insights/data-foundations/`
   - `https://practicallydigital.co.uk/insights/industrial-ai/`

   For each, select **Request indexing**.
   *What it does:* puts the page in Google's queue to be crawled and indexed sooner than it would be through the sitemap alone. Google says a page that passes a quick check "will be submitted to the indexing queue", and that there's a daily limit on these requests ([URL Inspection tool](https://support.google.com/webmasters/answer/9012289), checked 5 December 2026). Three is well within it.
   **Expect:** a confirmation that indexing was requested.

   *What the first screen says, and what it means:*
   - **URL is not on Google.** Normal for a new site. Request indexing.
   - **Blocked by robots.txt** or **Excluded by 'noindex' tag.** That's what Google saw before launch. Select **Test live URL**. If the live test says the URL is available to Google, request indexing. If the live test itself still shows a block or `noindex`, stop and tell Claude: the launch deploy hasn't worked as expected. Google won't accept a request for a page the live test calls non-indexable (same page).

   Once per page is enough. Google says "requesting a recrawl multiple times for the same URL won't get it crawled any faster" ([Ask Google to recrawl your website](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl), last updated 10 December 2025, checked 5 December 2026).

9. **Check back in a week.** Open the **Page indexing** report (under **Indexing** in the left menu) and **Sitemaps**.
   *What it does:* shows how many pages Google has indexed and why any weren't.
   **Expect:** the three requested pages indexed within a week or two. Google says indexing "typically takes only a day or so, but can take much longer in some cases", and that a request "does not guarantee that the page will appear" ([URL Inspection tool](https://support.google.com/webmasters/answer/9012289)). Other pages follow as Google works through the sitemap; there's no guarantee every page gets indexed (same page). Tell Claude if any page is listed as blocked by robots.txt or excluded by `noindex` more than a week after launch.

## Optional: Bing Webmaster Tools

Bing Webmaster Tools does the same job for Bing. It can copy your verified property from Search Console, so there's no second DNS record.

10. **Import from Search Console.** Open <https://www.bing.com/webmasters>, sign in, and choose to import your sites from Google Search Console. Grant it access to your Search Console account when asked, tick `practicallydigital.co.uk`, and select **Import**.
    *What it does:* Bing lists the verified sites in your Search Console account "along with the Sitemaps", and the ones you import are "automatically verified" ([Add and verify site](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b), no date shown, checked 5 December 2026). It keeps checking ownership through that access and picks up new sitemaps from Search Console automatically. To stop it, use **Disconnect** in the **Profile** section of Bing Webmaster Tools (same page).
    **Expect:** the site listed in Bing Webmaster Tools as verified, with the sitemap. Bing says data usually takes 48 hours to appear (same page).

    Granting access is a permission on your Google account, so it's your call. Skipping Bing entirely is fine: it will still find the site through links and the `Sitemap:` line in `robots.txt`, just more slowly.

## Done when

- The `practicallydigital.co.uk` Domain property is verified, and its TXT record stays in Cloudflare.
- After launch: the sitemap shows **Success**, and indexing was requested for the home page and both articles.
- Optionally, the site is in Bing Webmaster Tools.

Back to the [launch checklist](10-launch-checklist.md).
