# AI-search evidence workflow

Use this reference only when the task includes answer engines, citations, AI crawler policy, AI controls, measurement, or content/entity work. Conventional crawlability, accessible HTML, useful content, and authority remain the foundation. Google's own guide says AI Overviews and AI Mode run on its core ranking systems and need no special files, chunking, or schema.

## Contents

- [Evidence confidence](#evidence-confidence)
- [Crawler policy](#crawler-policy)
- [Controls outside robots.txt](#controls-outside-robotstxt)
- [Content and entity analysis](#content-and-entity-analysis)
- [Structured data](#structured-data)
- [`llms.txt`](#llmstxt)
- [Citation and authority opportunities](#citation-and-authority-opportunities)
- [Measurement](#measurement)
- [Sources checked 2026-11-04](#sources-checked-2026-11-04)

## Evidence confidence

Classify recommendations:

1. **Provider documented:** official crawler identity, robots behavior, publisher controls, reports, or search documentation retrieved on a stated date.
2. **Open standard/established web practice:** semantic HTML, clear entities, canonical URLs, accessible content, source citation.
3. **Agent convention:** open proposals such as `llms.txt` that some agents and audit tools read on demand. Name the product that reads it, with source and date. Search engines do not use it for ranking.
4. **Speculation:** correlation studies, anecdotal prompt tests, or opaque ranking claims.

Do not present levels 3–4 as ranking or citation requirements.

## Crawler policy

Identify the operator's goals separately for:

- search/retrieval visibility;
- user-initiated fetching;
- model training use;
- copyright, licensing, privacy, bandwidth, and competitive concerns.

Fetch each operator's crawler documentation at run time from the primary sources table in the main skill file before naming user agents or claiming effects. Record source and retrieval date. An explicit `Allow` is usually unnecessary when a valid broader rule already permits crawling; avoid bloating policy files without a reason.

Remember:

- robots rules are crawler-specific voluntary controls, not access control;
- similarly named crawlers can have different purposes;
- blocking a crawler does not establish when previously processed content disappears;
- CDN/WAF behavior and authenticated content can differ from `robots.txt` intent.

## Controls outside robots.txt

Robots rules are not the lever for Google's AI features. Blocking Googlebot removes the site from Search entirely. Record these controls next to the robots policy:

- **Search generative AI control** (Search Console, Settings > Search generative AI): excludes a property's links and content from AI Overviews, AI Mode, and generative AI features in Discover. Include is the default. Child properties inherit from the closest configured parent. Exclusion takes effect in a few days. Google says it is not a ranking or inclusion signal for the rest of Search and does not affect training. Google-Extended limits training. `noindex` removes pages from Search. Rolled out worldwide 31 Aug 2026. Google's guide also says a site must be included to be eligible for these features, so check the setting before diagnosing missing AI visibility.
- **Page-level snippet controls:** `nosnippet`, `data-nosnippet`, `max-snippet`, and `noindex` limit what Google shows from a page, including in AI features. Verify with URL Inspection that Googlebot sees them; changes apply after recrawl.
- **Google-Extended** (a robots token, not a separate crawler): limits use of content for training and grounding in other Google AI systems. It has no effect on Google Search.

Each of these trades visibility and traffic for control. Recommend; do not change one without the owner's decision.

## Content and entity analysis

For important audience questions:

1. inspect the result and answer formats shown on the date of the check;
2. identify recurring source types and primary evidence;
3. map whether the site has an accurate, accessible answer;
4. clarify the named entity, terminology, author/publisher, dates, and provenance;
5. improve the page for the user, not an arbitrary word-count formula;
6. cite original evidence for material factual claims.

Direct answers near relevant headings can improve comprehension, but not every section must begin with a fixed-length answer. Do not force FAQs, comparisons, statistics, or refresh cycles without audience need and maintainable evidence.

## Structured data

Schema can clarify entities and content but does not guarantee AI citation. Google states structured data is not required for its generative AI features. Add only markup that:

- matches visible content;
- uses the correct entity type and relationships;
- is maintained from the same source of truth;
- passes relevant validation;
- matches a rich result the search engine documents today, if rich-result eligibility is a goal. FAQ and HowTo no longer qualify in Google (see the technical SEO reference).

Do not claim FAQPage, BlogPosting, HowTo, or BreadcrumbList is required for citation.

## `llms.txt`

What is documented:

- Google Search does not use `llms.txt` or other AI text files. Google says they have no positive or negative effect on rankings or its AI features, and it is fine to keep one for other systems.
- Chrome Lighthouse's experimental Agentic Browsing category (Chrome 150 or later) audits it. A 404 is marked not applicable. A server error is flagged.
- The proposal is at v2. A file can sit at the root or any subpath and covers pages under it; agents use the most specific file. Pages can offer markdown copies at `page.md` or `page.html.md`. Clients find them through `<link rel="alternate" type="text/markdown">` and `rel="describedby"` (or the same relations in an HTTP `Link` header). A `## Optional` section holds links an agent can skip. Agents read it on demand while helping a user.

Treat `llms.txt` as cheap, optional help for agents, never as a ranking lever. Recommend it when agents already fetch the site's docs, API reference, or product facts and the team can keep it current. Before shipping:

- curate canonical public links rather than duplicating a sitemap;
- avoid publishing secrets, private routes, unpublished pricing, or unsupported claims;
- serve it with a 200 response; a 5xx fails the Lighthouse audit;
- verify links, markdown alternates, and freshness;
- test it by giving an agent only the file and asking questions about the site.

## Citation and authority opportunities

Research the questions people ask and the sources answer systems surface on the date of the check. Opportunities may include original data/methods, reference documentation, accurate definitions, transparent comparisons, expert authorship, and inclusion in credible maintained resources.

For outreach, verify the publication, article freshness, editor/author, submission policy, and real differentiator. Follow the `cold-outreach` skill when installed. Do not buy deceptive placements, manufacture reviews, or create fake consensus.

## Measurement

Start with first-party reports, then add what can actually be observed:

1. **Search Console Generative AI performance report:** impressions in AI Overviews and AI Mode by page, country, device, and date, with a separate report for Discover. Available to all properties since 31 Aug 2026. A missing report usually means too few AI impressions or a site excluded by the Search generative AI control.
2. **Bing Webmaster Tools AI Performance:** citations, cited pages, and grounding queries across Microsoft Copilot, Bing AI summaries, and some partners. The data is sampled. A citation is not a click.
3. server-log requests by documented crawler user agent, with IP verification where the operator publishes ranges;
4. referral traffic and tagged conversions;
5. repeatable prompt samples with date, locale, account/model context, and citations;
6. branded/category search data;
7. third-party monitoring, with its limitations stated.

Prompt tests are volatile samples, not a complete visibility score. Record uncertainty and avoid causal claims from before/after observations without controls.

## Sources checked 2026-11-04

Re-check before relying on them if this date is more than about 90 days old.

- Google AI optimization guide (llms.txt note added 15 Jun 2026; page updated 10 Jul 2026): https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- Google AI features and snippet controls: https://developers.google.com/search/docs/appearance/ai-features
- Search generative AI control: https://support.google.com/webmasters/answer/16908024
- Generative AI performance report (Search): https://support.google.com/webmasters/answer/16984139 ; (Discover): https://support.google.com/webmasters/answer/16983858
- Google-Extended: https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers
- Bing AI Performance: https://www.bing.com/webmasters/help/ai-performance-9f8e7d6c
- Lighthouse llms.txt audit: https://developer.chrome.com/docs/lighthouse/agentic-browsing/llms-txt ; category scoring: https://developer.chrome.com/docs/lighthouse/agentic-browsing/scoring
- llms.txt proposal v2: https://llmstxt.org/
