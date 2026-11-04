# Technical search diagnostics

Use this reference for technical audit, implementation, or verification after the main skill defines site type and scope. Do not calculate an equal-weight readiness score.

## Contents

- [Evidence and sampling](#evidence-and-sampling)
- [Crawl and response behavior](#crawl-and-response-behavior)
- [Indexing signals](#indexing-signals)
- [Rendering and content](#rendering-and-content)
- [Structured data](#structured-data)
- [Site-type branches](#site-type-branches)
- [Implementation and verification](#implementation-and-verification)

## Evidence and sampling

Build a representative matrix by route template and state:

| Template/state | Example live URL | Index intent | Search job | Traffic/value evidence | Notes |
|---|---|---|---|---|---|

Include homepage, important landing/content/product pages, dynamic detail pages, pagination/facets, locale variants, redirects, not-found/soft-404 behavior, and authenticated/private boundaries as relevant.

Evidence sources can include live HTTP/rendered behavior, repository/configuration, Search Console/Bing, analytics, server/CDN logs, structured-data validators, field performance, and lab tests. Record date and source; absence from a search result is not proof of non-indexation.

## Crawl and response behavior

Check:

- status code, redirect target/count, and final canonical host/protocol;
- robots meta/header and `robots.txt` behavior for the actual user agent;
- sitemap/index availability, discoverable canonical URLs, truthful `lastmod`, and stale/redirect/error entries;
- internal-link discovery and orphan routes;
- URL parameter/facet/pagination behavior and crawl traps;
- soft 404s, server errors, timeouts, and CDN/WAF variation;
- response headers affecting indexing, caching, content type, or locale.

Do not assume every private route must be disallowed in robots. Robots exclusion does not provide access control and can prevent crawlers from seeing `noindex`; choose controls based on actual exposure.

## Indexing signals

For each route class, reconcile:

- intended indexability;
- HTTP status and robots directives;
- canonical target and redirect behavior;
- sitemap inclusion;
- hreflang cluster where applicable;
- search-platform inspected/coverage state when available;
- duplication or near-duplication.

Canonical URLs are hints, not commands. Avoid adding self-canonicals mechanically before resolving host, parameter, pagination, syndication, and locale semantics.

Sitemap `priority` and `changefreq` are not substitutes for architecture or truthful modification dates. Follow each search engine's sitemap documentation, fetched at run time, for supported fields.

## Rendering and content

Compare source and rendered HTML when JavaScript can affect:

- title, description, canonical, robots, hreflang, and structured data;
- primary content and headings;
- internal links and pagination;
- error/empty states;
- image/video content and alt/transcript support.

Use one clear page title and a logical heading structure, but do not fail pages solely for character counts, multiple H1 elements, absence of question headings, or arbitrary internal-link totals. Evaluate truncation risk, uniqueness, relevance, information scent, accessibility, and template duplication in context.

For performance, distinguish field data from lab data and name the tested device/network/template. Connect issues to crawl/render/user outcomes rather than treating framework patterns as proof of poor performance.

## Structured data

- Select schema types that match visible content and entity meaning.
- Check required/recommended properties against Google's search gallery and feature pages, fetched at run time. A type missing from the gallery earns no Google rich result.
- Validate JSON syntax/schema structure and search-feature eligibility separately.
- FAQ and HowTo markup earn no Google rich result. FAQ rich results stopped showing 7 May 2026 and Google removed the FAQ docs 15 Jun 2026. HowTo rich results were removed before that. Keep FAQ content where it answers real reader questions. Do not add FAQPage or HowTo markup to win a rich result, and do not report its absence as a defect. Existing valid markup earns nothing in Google and is not urgent to remove.
- Do not add Product, Review, or Organization markup merely to earn a checklist point.
- Keep values consistent with visible content and canonical URLs.

### Preferred image

Social cards, share links, and platform preview rules belong to the `social-sharing` skill. One overlap stays here: Google picks Search and Discover thumbnails from schema.org markup (`primaryImageOfPage`, or `image` on the main entity) and the `og:image` tag. Google advises a relevant, representative, high-resolution image and warns against generic images such as a site logo, images with text, and extreme aspect ratios. Flag a missing, generic, blocked, or tiny preferred image as a search finding and route the image fix to the `social-sharing` skill.

## Site-type branches

- **SaaS/docs:** docs discovery, integration/comparison pages, versioning, API references, status/changelog, subdomain strategy.
- **Editorial:** authorship, dates, archives, pagination, syndication, paywalls, news/article requirements.
- **Commerce:** product/variant/category URLs, availability/price consistency, merchant feeds, reviews, faceting, image search.
- **Local:** location entities, NAP consistency, location pages, business profiles, duplicate listings.
- **International:** locale URLs, hreflang reciprocity, language/region targeting, translation quality, fallback selectors.

Load only the branch relevant to the site.

## Implementation and verification

Before editing, identify shared metadata/layout components and route-generation sources. Prefer fixing the template or data source over patching pages individually. Ask before making changes unless implementation was explicitly requested.

After change:

1. run repository tests/build/lint relevant to the files;
2. deploy or use an authorized preview;
3. fetch final and representative edge URLs;
4. verify headers, redirects, rendered HTML, robots, sitemap, canonical/hreflang, metadata, and schema;
5. run the search engines' own validators where applicable (for Google: Rich Results Test and URL Inspection);
6. compare field/lab performance only with equivalent conditions;
7. record changes that require recrawl/reprocessing and avoid promising a timing outcome.

## Sources checked 2026-11-04

Re-check before relying on them if this date is more than about 90 days old.

- FAQ deprecation (8 May 2026 entry) and FAQ docs removal (15 Jun 2026 entry): https://developers.google.com/search/updates
- Rich results Google supports: https://developers.google.com/search/docs/appearance/structured-data/search-gallery
- Preferred image from schema.org or `og:image` (doc change 2 Mar 2026): https://developers.google.com/search/docs/appearance/google-images#specify-preferred-image
