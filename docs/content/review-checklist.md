# Article review checklist

The checklist goes in the article's pull request. Merging publishes the article. It has two parts:

- **For Nikita:** the checks that need his judgement. He ticks these before he says go.
- **Confirmed by Claude:** checks that a tool or Claude's own process covers. Claude ticks each one in the PR and adds the evidence, such as a check result or the fact-check section that resolves the flags.

CI runs the linter (`npm test`), the build and the end-to-end tests on every pull request, so they aren't on the list. The six items in the spec's minimum are all here: British English moved to Claude's part because the spelling check runs in en-GB. The other items come from the content workflow ([ADR-0008](../adr/0008-content-workflow-and-checks.md)). Nikita trimmed the list on 5 December 2026.

```markdown
## Review checklist

### For Nikita

- [ ] Every source link opened and checked: it says what the article says it says
- [ ] No invented numbers: every figure is linked to its source or labelled as an estimate
- [ ] "Would I say this out loud?"
- [ ] No client or NDA material
- [ ] Images licensed: diagrams are our own SVGs; any photo follows "Outside images" in docs/content/README.md and is credited in its caption
- [ ] Covers costs, limitations and when not to bother
- [ ] Tools and resources is vendor-neutral, and paid items are labelled
- [ ] Preview read at phone width
- [ ] Links the checker couldn't confirm ("check" links) opened by hand

### Confirmed by Claude

- [ ] British English: `npm run check:spelling` (en-GB) shows no typos
- [ ] Links go to the publisher's page for a document, not the file, wherever one exists (`npm run check:links` flags file links)
- [ ] Every fact-check flag resolved, or the claim removed (see `fact-check.md`)
- [ ] Humanizer run after the last edit
- [ ] `npm run check:links` shows no broken links
- [ ] `published` and `reviewed` dates set to the publish date
```
