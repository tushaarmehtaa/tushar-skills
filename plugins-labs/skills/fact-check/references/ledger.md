# Ledger and change list

Use this when writing the output. The ledger is a table the user can scan; the change list is what they approve.

## Header

```text
Fact-check: <piece name>
Mode: audit | source check | pre-publish gate
Checked: <today's date>. Publish date: <planned or actual>.
Central claim: <the one claim the piece stands on> (row <n>)
Not checked: <images not supplied, paywalled sources, no web access, ...>
```

## Ledger columns

| # | Claim as written | Type | Status | Source | Event date | Published | Checked | Action | Final wording |
|---|---|---|---|---|---|---|---|---|---|

- **Claim as written**: the exact words, or a short description for a visual ("logo strip, slide 4").
- **Type**: number, date, quote, attribution, superlative, causal, comparison, status, visual, framing.
- **Status**: one of verified, reported, company claim, target, opinion, stale, wrong, unverifiable. Add `not in source` in source-check mode where it applies.
- **Source**: publisher, title and URL, plus the passage or its location. In source-check mode, the timestamp, page, line or cell.
- **Event date / Published / Checked**: three separate dates. Leave a cell as `n/a` rather than guessing.
- **Action**: keep, attribute, relabel, add date, correct, narrow, cut, ask.
- **Final wording**: the text that will ship for this claim. Numbers and quotes here are what the verification step matches against.

Put derived arithmetic in the Source cell: "620 / 480 = 1.29, so 29% growth, not 30%".

## Worked example

Draft sentence: "Acme, the first AI notes app, now has 2 million users and grew 300% after its redesign, according to CEO Jane Roe."

| # | Claim as written | Type | Status | Source | Event date | Published | Checked | Action | Final wording |
|---|---|---|---|---|---|---|---|---|---|
| 1 | the first AI notes app | superlative | unverifiable | No source defines the set; two earlier products found | n/a | n/a | 2026-11-04 | cut | (removed) |
| 2 | 2 million users | number | company claim | Acme blog, "2 million people use Acme" | 2026-09-01 | 2026-09-02 | 2026-11-04 | attribute, add date | Acme says it had 2 million users in September 2026 |
| 3 | grew 300% after its redesign | causal | wrong | Same post: 300% growth over 12 months; redesign shipped in month 10 | 2025-09 to 2026-09 | 2026-09-02 | 2026-11-04 | narrow, ask | Needs you: keep the growth figure without the redesign link? |
| 4 | according to CEO Jane Roe | attribution | wrong | The post is signed by the head of growth; no CEO quote found | 2026-09-02 | 2026-09-02 | 2026-11-04 | correct | (attribution moves to the post) |

Counts: 4 claims: 0 verified, 0 reported, 1 company claim, 0 target, 0 opinion, 0 stale, 2 wrong, 1 unverifiable.

Row 3 is a causal claim. The supported wording is weaker and changes the sentence's point, so it goes to Needs you instead of being rewritten.

## Change list

One entry per change, in document order:

```text
<n>. <location: paragraph, slide, timestamp>  (row <#>)
   Before: <exact text>
   After:  <proposed text>
   Why:    <one line: status and source>
```

## Pre-publish gate result

```text
Gate: FAIL (2 blocking)
Blocking:
- row 3: causal claim not supported (wrong)
- row 4: misattributed quote (wrong)
Non-blocking:
- row 2: add "as of September 2026"
Re-checked from the earlier ledger: rows 2 and 7 (volatile). Unchanged rows reused: 14.
```

Blocking in the gate: any `wrong` row, a central claim that is `unverifiable` or an unlabelled `target`, an unattributed `company claim`, a quote that is not verbatim, and a volatile fact with no "as of".
