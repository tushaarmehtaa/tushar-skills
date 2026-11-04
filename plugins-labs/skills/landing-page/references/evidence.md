# Evidence and standards

Use this reference before making standards, performance, reading-behavior or conversion claims. Before acting on a dated fact below, re-check its source if the check date is more than about 90 days old or the fact affects a release.

## Maintained sources

- [GOV.UK: identify user needs](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/plan-manage-content/identify-user-needs/): content should support a real task, based on user evidence rather than a solution invented first.
- [GOV.UK design principles](https://www.gov.uk/guidance/government-design-principles): start with user needs, use data, do less, and stay consistent without forcing uniformity.
- [Nielsen Norman Group: how users read on the web](https://www.nngroup.com/articles/how-users-read-on-the-web/): foundational usability research on scanning, concise structure and credibility cues. Treat its historical percentages as study findings, not current universal rates.
- [MECLABS research catalog (2012)](https://www.meclabs.com/misc/Research_Catalog_FULL_6-6-12.pdf): archived controlled tests showing that page changes need experiments. Do not generalize a reported lift to another product or audience. It is 14 years old; use it for method, not numbers.
- [web.dev: Largest Contentful Paint](https://web.dev/articles/lcp) and [web.dev: optimize LCP](https://web.dev/articles/optimize-lcp): a good LCP is 2.5 seconds or less, measured at the 75th percentile of page loads, segmented by mobile and desktop. A single local run does not establish field performance.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/): W3C Recommendation of 12 December 2024. The normative criteria for contrast, reflow, input, focus, motion and the rest.

## Sources checked 2026-11-04

Each URL above returned HTTP 200 on 4 Nov 2026. Facts confirmed on the page that day:

- web.dev LCP: "2.5 seconds or less" and "75th percentile of page loads, segmented across mobile and desktop devices". The optimize-LCP article shows "Last updated 2025-03-31".
- WCAG 2.2: title and status "W3C Recommendation 12 December 2024".
- GOV.UK design principles: first principle is "Start with user needs".
- NN/g, GOV.UK user needs and the MECLABS PDF: resolve. No volatile numbers are taken from them.

## How to use research

Separate four evidence classes:

1. **Standard:** a normative requirement such as a WCAG success criterion.
2. **Observed product evidence:** analytics, research, recordings, support questions and controlled tests from this product.
3. **External research:** a transferable hypothesis whose population and method must be considered.
4. **Heuristic:** experienced judgment to test, not a guaranteed conversion law.

Never present a benchmark, historical experiment or expert preference as a universal conversion rate or mandatory page pattern.

## Provenance

This package was reconstructed from Tushar Mehta's earlier `landing-page` draft. Its strongest page-architecture, proof, assets, conversion and review ideas remain, while fixed aesthetic defaults were removed. In November 2026 it absorbed the `landing-copy` skill (claim-first positioning, the swap test, the claim and proof ledger, copy patterns and experiment restraint) and the evidence-capture protocol from the `product-teardown` skill. The earlier draft credited Emil Kowalski and Jakub Krehel's MIT-licensed skill collections and Rauno Freiberg's interaction-design writing; this version keeps that attribution without copying their reference text.
