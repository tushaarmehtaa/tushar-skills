# Conditional AI-search patterns

Use only the pattern justified by the main workflow and primary documentation fetched at run time.

## Contents

- [Entity-oriented structured data](#entity-oriented-structured-data)
- [Optional `llms.txt` shape](#optional-llmstxt-shape)
- [Crawler policy record](#crawler-policy-record)
- [Answer/content evidence table](#answercontent-evidence-table)
- [Comparison content](#comparison-content)
- [Outreach evidence record](#outreach-evidence-record)

## Entity-oriented structured data

Prefer a small connected graph sourced from visible content over many disconnected blocks. Typical relationships can include:

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://example.com/#organization",
      "name": "Example",
      "url": "https://example.com/"
    },
    {
      "@type": "WebSite",
      "@id": "https://example.com/#website",
      "url": "https://example.com/",
      "publisher": { "@id": "https://example.com/#organization" }
    }
  ]
}
```

Adapt types and properties to the actual entity. Do not add an offer, rating, price, author, or claim that is absent or unsupported on the page.

## Optional `llms.txt` shape

Proposal v2, checked 2026-11-04. For agents only. Google Search does not read it. Ship it when agents fetch the site and the team will maintain it:

```markdown
# Product or documentation name

> Accurate definition for the intended audience.

Short notes an agent needs to read the links correctly.

## Documentation
- [Getting started](https://example.com/docs/start.md): Scope and contents.
- [API reference](https://example.com/docs/reference.md): Scope and contents.

## Policies or status
- [Security](https://example.com/security): Security contact and disclosure policy.
- [Status](https://status.example.com/): Service status.

## Optional
- [Changelog](https://example.com/changelog.md): Release history an agent can skip.
```

Only the H1 is required. A file at `/docs/llms.txt` covers `/docs/`. Point links at markdown copies of pages where they exist, and advertise them from each HTML page or as an HTTP header:

```text
Link: </docs/start.md>; rel="alternate"; type="text/markdown", </docs/llms.txt>; rel="describedby"
```

Use canonical, public, maintained URLs. A link description should describe the resource, not make a promotional claim. Re-check https://llmstxt.org/ before shipping if this date is more than about 90 days old.

## Crawler policy record

Before editing `robots.txt` or any AI control, record both robots rules and the controls that live elsewhere:

| Operator/user agent or control | Where it is set | Documented effect | Desired policy | Official source | Retrieved | Live verification |
|---|---|---|---|---|---|---|
| Each crawler token fetched from its operator's page | `robots.txt` | | | | | |
| Google Search generative AI control | Search Console > Settings > Search generative AI | AI Overviews, AI Mode, Discover generative AI features | owner decides | https://support.google.com/webmasters/answer/16908024 | | setting screenshot or export |
| Google-Extended | `robots.txt` token | training and grounding in other Google AI systems; no Search effect | | | | |
| `nosnippet`, `data-nosnippet`, `max-snippet`, `noindex` | page HTML or `X-Robots-Tag` | what Google may show, including in AI features | | https://developers.google.com/search/docs/appearance/ai-features | | URL Inspection |

Generate rules from this record and existing wildcard groups. Verify syntax and live CDN response. Do not copy a frozen universal bot list; fetch user agents from each operator's page on the day of the change.

## Answer/content evidence table

```text
Audience question
Live answer and URL on the check date
Observed result/source landscape and date
Missing evidence or clarity
Proposed user-facing improvement
Schema/entity change, if justified
Measurement and limitation
```

## Comparison content

Fair comparisons should state:

- audience/use case for each option;
- source and date for pricing/features;
- evaluation method and environment;
- limitations and conflicts of interest;
- where the competitor is a better fit.

Avoid unsourced feature checkmarks and pages generated only to capture competitor queries.

## Outreach evidence record

Keep outside the send-ready message:

- article/resource URL and last meaningful update;
- author/editor role and contact source;
- submission/link policy;
- exact omission or factual update;
- proof the proposed resource adds;
- disclosure or commercial relationship.
