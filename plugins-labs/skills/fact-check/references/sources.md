# Sources

Use this when choosing where to look and deciding whether what you found counts. The order is: primary, then reputable secondary, then aggregators as leads only.

## What counts as primary, by claim type

| Claim type | Primary source | Reputable secondary | Leads only |
|---|---|---|---|
| Launch, release, feature, pricing | The company's announcement, docs, changelog, pricing page, package registry entry | Established trade or news outlet that names its source | Launch roundups, product directories, newsletters |
| Funding, acquisition, revenue | Filing, the company's or investor's announcement | Outlet with named sourcing | Funding databases, "raised X" tweets |
| A company's own metrics | The company's statement. Still a `company claim` | Outlet repeating it. Still a company claim | Anyone else repeating it |
| Research finding | The paper itself (note version, preprint or peer reviewed) | Science desk coverage that links the paper | Press release, thread, summary site |
| Statistic about a population or market | The original survey or official dataset, with method and sample | Report that cites it with a link | "Statistics" listicles, uncited infographics |
| Quote | The recording, full transcript or original post | Outlet that heard it first-hand | Quote sites, screenshots, clips without context |
| Law, regulation, policy | The official text and its effective date and jurisdiction | Law firm or regulator explainer | Blog summaries |
| Product behavior | Official docs for the installed version, or a test you ran and recorded | Vendor-neutral technical write-up | Forum answers, AI answers |
| Counts on a platform (installs, stars, followers, rankings) | The live platform page or API, with an "as of" date | None needed | Old screenshots |
| A person's role or title | The organization's page or the person's own profile at the time | Outlet bio | People-search sites |

## Never a source

These can tell you where to look. They cannot verify anything:

- search result snippets and previews;
- AI answers, including your own memory of a fact;
- SEO listicles, "X statistics for 2026" pages and content farms;
- uncited sentences in Wikipedia (follow its citation to the source instead);
- screenshots of posts or pages you cannot open yourself;
- quote aggregation sites;
- a press release wire copy presented as reporting (it is the company speaking).

If a number appears only in sources from this list, its status is `unverifiable`.

## Record for every source

- URL (the page itself, not a search result)
- publisher and title
- publish date, and updated date if the page shows one
- event date the claim is about
- check date (today)
- the supporting passage, quoted briefly, or its location (section, page, timestamp, cell)
- whether it is primary

## Hard cases

- **Paywall or login**: note "not read: paywalled". Do not mark verified from the abstract or the snippet. Look for the same fact in an open primary.
- **Dead link**: use an archived snapshot and record the snapshot date. If the archive predates the claim's event, it does not support it.
- **Pages that change**: docs, pricing and policy pages change without notice. Record the check date and the passage. For a volatile fact, re-check before publishing if the record is more than about 90 days old.
- **Conflicting sources**: show both in the row. Prefer the more direct source, then the later correction. If the conflict can't be resolved, the claim is `unverifiable` as a flat statement and can be written as the disagreement.
- **Corrections and updates**: look for a correction note or an updated date on the page before relying on it.
- **Announcement versus outcome**: a source published before its event date says what was planned. To state that it happened, find a source from on or after the event date. Until then the status is `target`.
- **Date on a page**: the page's date is the publish date. The event date is in the text. Day counts use the event date.
- **Translations**: label translated quotes and keep the original wording in the ledger.
- **Supplied sources**: in source-check mode the supplied source is primary for what was said, not for whether it is true. A speaker's wrong figure, quoted accurately, is accurate as a quote and `wrong` as a fact. Say which one the piece needs.
